<?php
declare(strict_types=1);

namespace Core\Models;

use Core\DB;

final class Comment
{
    public function __construct(private DB $db)
    {
    }

    // Загружает комментарии только выбранной картины.
    public function getList(int $paintingId): array
    {
        return $this->db->select(
            'SELECT id, author, body, created_at FROM comments
             WHERE painting_id = :painting_id ORDER BY id DESC',
            ['painting_id' => $paintingId]
        );
    }

    public function findById(int $id): ?array
    {
        return $this->db->select(
            'SELECT id, author, body, created_at FROM comments WHERE id = :id',
            ['id' => $id]
        )[0] ?? null;
    }

    // Записывает отзыв посетителя и возвращает его для отображения.
    public function create(int $paintingId, string $author, string $body): array
    {
        $id = $this->db->insert(
            'INSERT INTO comments (painting_id, author, body) VALUES (:painting_id, :author, :body)',
            ['painting_id' => $paintingId, 'author' => $author, 'body' => $body]
        );
        return $this->findById($id);
    }

    // Удаляет комментарий конкретной картины.
    public function delete(int $paintingId, int $id): bool
    {
        return $this->db->execute(
            'DELETE FROM comments WHERE painting_id = :painting_id AND id = :id',
            ['painting_id' => $paintingId, 'id' => $id]
        ) > 0;
    }
}
