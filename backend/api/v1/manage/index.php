<?php
declare(strict_types=1);

use Core\AdminSession;
use Core\Response;

require_once __DIR__ . '/../../../config.php';
require_once __DIR__ . '/../../../core/AdminSession.php';
require_once __DIR__ . '/../../../core/Response.php';

AdminSession::requireWriteAccess();
$table = $_GET['resource'] ?? '';
$resources = [
    'artists' => ['name' => 160, 'about' => 4000],
    'news' => ['title' => 160, 'summary' => 500, 'body' => 10000, 'published_on' => 10, 'painting_id' => 10],
    'sections' => ['title' => 120],
    'comments' => ['author' => 80, 'body' => 1000],
];
if (!is_string($table) || !isset($resources[$table])) {
    Response::json(['error' => 'Раздел не найден.'], 404);
}
$method = $_SERVER['REQUEST_METHOD'];
$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
if ($id === false || (in_array($method, ['PATCH', 'DELETE'], true) && $id === null)) {
    Response::json(['error' => 'Проверьте идентификатор записи.'], 400);
}
try {
    $db = gallery_db();
    if ($method === 'GET') {
        $sql = $table === 'comments'
            ? 'SELECT c.*, p.title AS painting_title FROM comments c JOIN paintings p ON p.id = c.painting_id ORDER BY c.id DESC'
            : "SELECT * FROM $table ORDER BY id DESC";
        Response::json(['items' => $db->select($sql)]);
    }
    if ($method === 'DELETE') {
        if (!$db->execute("DELETE FROM $table WHERE id = :id", ['id' => $id])) {
            Response::json(['error' => 'Запись не найдена.'], 404);
        }
        Response::json(['deleted' => true]);
    }
    if ($method !== 'PATCH' && ($method !== 'POST' || $table === 'comments')) {
        Response::json(['error' => 'Метод не поддерживается.'], 405);
    }
    $data = json_decode((string) file_get_contents('php://input'), true);
    $values = [];
    foreach ($resources[$table] as $field => $limit) {
        $value = is_string($data[$field] ?? null) ? trim($data[$field]) : '';
        $optional = in_array($field, ['painting_id', 'about'], true);
        if (!preg_match('/\A.{0,' . $limit . '}\z/us', $value) || (!$optional && $value === '')) {
            Response::json(['error' => 'Проверьте заполнение и длину полей.'], 422);
        }
        $values[$field] = $optional && $value === '' ? null : $value;
    }
    if ($table === 'news') {
        $date = DateTimeImmutable::createFromFormat('!Y-m-d', $values['published_on']);
        if (!$date || $date->format('Y-m-d') !== $values['published_on']
            || ($values['painting_id'] !== null && !ctype_digit($values['painting_id']))) {
            Response::json(['error' => 'Проверьте дату и выбранную картину.'], 422);
        }
    }
    $fields = array_keys($values);
    if ($method === 'POST') {
        $id = $db->insert("INSERT INTO $table (" . implode(', ', $fields) . ') VALUES (:'
            . implode(', :', $fields) . ')', $values);
        Response::json(['id' => $id], 201);
    }
    $assignments = array_map(fn ($field) => "$field = :$field", $fields);
    $count = $db->execute("UPDATE $table SET " . implode(', ', $assignments) . ' WHERE id = :id',
        $values + ['id' => $id]);
    if (!$count && $db->select("SELECT id FROM $table WHERE id = :id", ['id' => $id]) === []) {
        Response::json(['error' => 'Запись не найдена.'], 404);
    }
    Response::json(['id' => $id]);
} catch (PDOException $error) {
    $messages = [
        1062 => 'Запись с таким названием уже существует.',
        1451 => 'Сначала переназначьте картины, связанные с этой записью.',
        1452 => 'Связанная запись больше недоступна.',
    ];
    $message = $messages[$error->errorInfo[1] ?? 0] ?? null;
    if ($message !== null) {
        Response::json(['error' => $message], 409);
    }
    error_log($error->getMessage());
    Response::json(['error' => 'Не удалось обработать запрос.'], 500);
}
