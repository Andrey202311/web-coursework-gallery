<?php
declare(strict_types=1);

namespace Core\Models;

use Core\DB;

final class News
{
    public function __construct(private DB $db)
    {
    }

    public function getList(): array
    {
        return $this->db->select(
            'SELECT id, title, summary, published_on FROM news ORDER BY published_on DESC, id DESC'
        );
    }

    public function findById(int $id): ?array
    {
        return $this->db->select(
            'SELECT n.id, n.title, n.body, n.published_on, n.painting_id, p.title AS painting_title
             FROM news n LEFT JOIN paintings p ON p.id = n.painting_id WHERE n.id = :id',
            ['id' => $id]
        )[0] ?? null;
    }
}
