<?php
declare(strict_types=1);

namespace Core;

use PDO;
use PDOStatement;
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
        return $this->prepare($sql, $parameters)->fetchAll();
    }

    // Добавляет запись и возвращает её идентификатор.
    public function insert(string $sql, array $parameters): int
    {
        $this->prepare($sql, $parameters);
        return (int) $this->connection->lastInsertId();
    }

    // Выполняет изменение и возвращает число затронутых строк.
    public function execute(string $sql, array $parameters): int
    {
        return $this->prepare($sql, $parameters)->rowCount();
    }

    private function prepare(string $sql, array $parameters): PDOStatement
    {
        $statement = $this->connection->prepare($sql);
        $statement->execute($parameters);
        return $statement;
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
