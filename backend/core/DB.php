<?php
declare(strict_types=1);

namespace Core;

use PDO;
use Throwable;

final class DB
{
    public function __construct(private PDO $connection)
    {
    }

    public static function connect(string $host, string $database, string $user, string $password): self
    {
        $pdo = new PDO("mysql:host=$host;dbname=$database;charset=utf8mb4", $user, $password, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);

        return new self($pdo);
    }

    // Читает строки из БД, передавая значения отдельно от SQL.
    public function select(string $sql, array $parameters = []): array
    {
        $statement = $this->connection->prepare($sql);
        $statement->execute($parameters);
        return $statement->fetchAll();
    }

    // Сохраняет изменения, подготовленные моделью.
    public function execute(string $sql, array $parameters): void
    {
        $statement = $this->connection->prepare($sql);
        $statement->execute($parameters);
    }

    public function lastInsertId(): int
    {
        return (int) $this->connection->lastInsertId();
    }

    public function transaction(callable $operation): mixed
    {
        $this->connection->beginTransaction();

        try {
            $result = $operation();
            $this->connection->commit();
            return $result;
        } catch (Throwable $error) {
            if ($this->connection->inTransaction()) {
                $this->connection->rollBack();
            }
            throw $error;
        }
    }
}
