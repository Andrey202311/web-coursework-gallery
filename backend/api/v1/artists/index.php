<?php
declare(strict_types=1);

use Core\Models\Artist;
use Core\Response;

require_once __DIR__ . '/../../../config.php';
require_once __DIR__ . '/../../../core/models/Artist.php';
require_once __DIR__ . '/../../../core/Response.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    Response::json(['error' => 'Метод не поддерживается.'], 405);
}

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
if ($id === false) {
    Response::json(['error' => 'Некорректный идентификатор.'], 400);
}

try {
    $model = new Artist(gallery_db());
    if ($id === null) {
        Response::json(['items' => $model->getList()]);
    }
    $item = $model->findById($id);
    if ($item === null) {
        Response::json(['error' => 'Художник не найден.'], 404);
    }
    Response::json(['item' => $item]);
} catch (Throwable $error) {
    error_log($error->getMessage());
    Response::json(['error' => 'Не удалось загрузить данные.'], 500);
}
