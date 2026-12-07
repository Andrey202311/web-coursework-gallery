<?php
declare(strict_types=1);

namespace Core;

final class Response
{
    // Передаёт данные из PHP в React в формате JSON.
    public static function json(array $payload, int $status = 200): never
    {
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        http_response_code($status);
        echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        exit;
    }
}
