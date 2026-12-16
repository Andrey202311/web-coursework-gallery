<?php
declare(strict_types=1);

use Core\AdminSession;
use Core\Models\Comment;
use Core\Models\Painting;
use Core\Response;

require_once __DIR__ . '/../../../config.php';
require_once __DIR__ . '/../../../core/models/Comment.php';
require_once __DIR__ . '/../../../core/models/Painting.php';
require_once __DIR__ . '/../../../core/Response.php';
require_once __DIR__ . '/../../../core/AdminSession.php';

$method = $_SERVER['REQUEST_METHOD'];
if (!in_array($method, ['GET', 'POST', 'DELETE'], true)) {
    header('Allow: GET, POST, DELETE');
    Response::json(['error' => 'Метод не поддерживается.'], 405);
}
if ($method === 'DELETE') {
    AdminSession::requireWriteAccess();
}
if ($method === 'POST') {
    AdminSession::start();
    if (!AdminSession::validToken()) {
        Response::json(['error' => 'Обновите страницу и повторите действие.'], 403);
    }
}

$paintingId = filter_input(INPUT_GET, 'painting_id', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
if (!$paintingId) {
    Response::json(['error' => 'Укажите корректный идентификатор картины.'], 400);
}

try {
    $db = gallery_db();
    $comments = new Comment($db);
    $paintings = new Painting($db);

    if ($method === 'GET') {
        // Передаёт посетителю список комментариев к выбранной картине.
        if ($paintings->findById($paintingId) === null) {
            Response::json(['error' => 'Картина не найдена.'], 404);
        }
        Response::json(['comments' => $comments->getList($paintingId)]);
    }

    if ($method === 'DELETE') {
        $id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        if (!$id) {
            Response::json(['error' => 'Укажите корректный идентификатор комментария.'], 400);
        }
        if (!$comments->delete($paintingId, $id)) {
            Response::json(['error' => 'Комментарий не найден.'], 404);
        }
        Response::json(['deleted' => true]);
    }

    // Проверяет данные формы комментария, полученные из React.
    $data = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($data)) {
        Response::json(['error' => 'Передайте данные комментария.'], 422);
    }
    $author = is_string($data['author'] ?? null) ? trim($data['author']) : '';
    $body = is_string($data['body'] ?? null) ? trim($data['body']) : '';
    if (!preg_match('/\A.{1,80}\z/u', $author)) {
        Response::json(['error' => 'Укажите имя длиной от 1 до 80 символов.'], 422);
    }
    if (!preg_match('/\A.{1,1000}\z/us', $body)) {
        Response::json(['error' => 'Введите комментарий длиной от 1 до 1000 символов.'], 422);
    }

    // Блокировка картины сохраняет связь с комментарием при одновременном удалении.
    $comment = $db->transaction(function () use ($paintings, $comments, $paintingId, $author, $body) {
        if ($paintings->lockImage($paintingId) === null) {
            return null;
        }
        return $comments->create($paintingId, $author, $body);
    });
    if ($comment === null) {
        Response::json(['error' => 'Картина не найдена.'], 404);
    }
    Response::json(['comment' => $comment], 201);
} catch (Throwable $error) {
    error_log($error->getMessage());
    Response::json(['error' => 'Не удалось обработать запрос.'], 500);
}
