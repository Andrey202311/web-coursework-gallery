<?php
declare(strict_types=1);

namespace Core\Models;

use Core\DB;

final class Painting
{
    public function __construct(private DB $db)
    {
    }

    // Загружает данные карточек каталога.
    public function getList(): array
    {
        return $this->db->select(
            'SELECT id, section_id, title, author, year, genre, image, short_text
             FROM paintings ORDER BY id'
        );
    }

    // Загружает полное описание выбранной картины.
    public function findById(int $id): ?array
    {
        $rows = $this->db->select(
            'SELECT p.*, a.id AS artist_id FROM paintings p
             LEFT JOIN artists a ON a.name = p.author WHERE p.id = :id',
            ['id' => $id]
        );

        return $rows[0] ?? null;
    }

    // Удерживает строку до завершения изменения или удаления.
    public function lockImage(int $id): ?string
    {
        return $this->db->select(
            'SELECT image FROM paintings WHERE id = :id FOR UPDATE', ['id' => $id]
        )[0]['image'] ?? null;
    }

    // Добавляет карточку и возвращает её идентификатор.
    public function create(array $fields): int
    {
        (new Artist($this->db))->ensureExists($fields['author']);
        return $this->db->insert(
            'INSERT INTO paintings (section_id, title, author, year, genre, image, short_text, full_text)
             VALUES (:section_id, :title, :author, :year, :genre, :image, :short_text, :full_text)',
            $fields
        );
    }

    // Обновляет данные указанной карточки.
    public function update(int $id, array $fields): void
    {
        (new Artist($this->db))->ensureExists($fields['author']);
        $this->db->execute(
            'UPDATE paintings SET section_id = :section_id, title = :title, author = :author,
             year = :year, genre = :genre, image = :image, short_text = :short_text, full_text = :full_text
             WHERE id = :id',
            $fields + ['id' => $id]
        );
    }

    // Удаляет указанную запись из таблицы картин.
    public function delete(int $id): void
    {
        $this->db->execute('DELETE FROM paintings WHERE id = :id', ['id' => $id]);
    }
}
