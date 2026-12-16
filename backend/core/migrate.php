<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    exit;
}

require_once __DIR__ . '/../config.php';

$db = gallery_db();
// Добавляет таблицы и начальные записи в новой или существующей базе.
$needsEditorial = $db->select(
    "SELECT 1 FROM information_schema.REFERENTIAL_CONSTRAINTS
     WHERE CONSTRAINT_SCHEMA = DATABASE() AND CONSTRAINT_NAME = 'paintings_artist_fk'"
) === [];
foreach ($needsEditorial ? ['comments.sql', 'editorial.sql'] : ['comments.sql'] as $file) {
    $sql = file_get_contents('/opt/gallery/' . $file);
    if ($sql === false) {
        throw new RuntimeException('Не удалось прочитать ' . $file);
    }
    foreach (preg_split('/;\s*(?:\r?\n|$)/', trim($sql), -1, PREG_SPLIT_NO_EMPTY) as $statement) {
        $db->execute($statement, []);
    }
}

if ($needsEditorial) {
    $db->execute(
        'ALTER TABLE paintings ADD CONSTRAINT paintings_artist_fk FOREIGN KEY (author) REFERENCES artists(name) ON UPDATE CASCADE',
        []
    );
}

// Применяет пополнение каталога один раз, сохраняя решения администратора.
$sql = file_get_contents('/opt/gallery/catalog-expansion.sql');
if ($sql === false) {
    throw new RuntimeException('Не удалось прочитать пополнение каталога.');
}
foreach (preg_split('/;\s*(?:\r?\n|$)/', trim($sql), -1, PREG_SPLIT_NO_EMPTY) as $statement) {
    $db->execute($statement, []);
}
