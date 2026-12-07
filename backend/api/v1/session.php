<?php
declare(strict_types=1);

use Core\AdminSession;
use Core\Response;

require_once __DIR__ . '/../../core/Response.php';
require_once __DIR__ . '/../../core/AdminSession.php';

AdminSession::start();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    Response::json(['admin' => AdminSession::active(), 'csrf' => AdminSession::token()]);
}
if (!in_array($method, ['POST', 'DELETE'], true)) {
    header('Allow: GET, POST, DELETE');
    Response::json(['error' => 'Метод не поддерживается.'], 405);
}
if (!AdminSession::validToken()) {
    Response::json(['error' => 'Обновите страницу и повторите действие.'], 403);
}

if ($method === 'POST') {
    $data = json_decode((string) file_get_contents('php://input'), true);
    $password = $data['password'] ?? null;
    if (!is_string($password) || !AdminSession::signIn($password)) {
        Response::json(['error' => 'Неверный пароль.'], 401);
    }
} else {
    AdminSession::signOut();
}

Response::json(['admin' => AdminSession::active(), 'csrf' => AdminSession::token()]);
