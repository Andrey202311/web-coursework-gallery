<?php
declare(strict_types=1);

namespace Core\Models;

use Core\DB;

final class Section
{
    public function __construct(private DB $db)
    {
    }

    // Загружает разделы каталога для меню.
    public function getList(): array
    {
        return $this->db->select('SELECT id, title FROM sections ORDER BY id');
    }

    // Проверяет, что выбранный в форме раздел есть в базе.
    public function exists(int $id): bool
    {
        return $this->db->select('SELECT id FROM sections WHERE id = :id', ['id' => $id]) !== [];
    }
}
