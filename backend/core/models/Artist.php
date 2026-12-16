<?php
declare(strict_types=1);

namespace Core\Models;

use Core\DB;

final class Artist
{
    public function __construct(private DB $db)
    {
    }

    public function ensureExists(string $name): void
    {
        $this->db->execute(
            'INSERT INTO artists (name) VALUES (:name) ON DUPLICATE KEY UPDATE id = id',
            ['name' => $name]
        );
    }

    public function getList(): array
    {
        return $this->db->select('SELECT id, name, about FROM artists ORDER BY name');
    }

    public function findById(int $id): ?array
    {
        $artist = $this->db->select(
            'SELECT id, name, about FROM artists WHERE id = :id', ['id' => $id]
        )[0] ?? null;
        if ($artist === null) {
            return null;
        }
        $artist['paintings'] = $this->db->select(
            'SELECT id, title, year, image FROM paintings WHERE author = :name ORDER BY id',
            ['name' => $artist['name']]
        );
        return $artist;
    }
}
