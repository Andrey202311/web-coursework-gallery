<?php
declare(strict_types=1);

use Core\AdminSession;
use Core\Models\Painting;
use Core\Models\Section;
use Core\PaintingForm;
use Core\PaintingImage;
use Core\Response;

require_once __DIR__ . '/../../../config.php';
require_once __DIR__ . '/../../../core/models/Painting.php';
require_once __DIR__ . '/../../../core/models/Artist.php';
require_once __DIR__ . '/../../../core/models/Section.php';
require_once __DIR__ . '/../../../core/Response.php';
require_once __DIR__ . '/../../../core/AdminSession.php';
require_once __DIR__ . '/../../../core/PaintingImage.php';
require_once __DIR__ . '/../../../core/PaintingForm.php';

$method = $_SERVER['REQUEST_METHOD'];
if (!in_array($method, ['GET', 'POST', 'DELETE'], true)) {
    header('Allow: GET, POST, DELETE');
    Response::json(['error' => 'Метод не поддерживается.'], 405);
}
if ($method !== 'GET') {
    AdminSession::requireWriteAccess();
}
$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
if ($id === false || ($method === 'DELETE' && $id === null)) {
    Response::json(['error' => 'Укажите корректный идентификатор картины.'], 400);
}

$uploaded = null;
try {
    $db = gallery_db();
    $paintings = new Painting($db);
    $sections = new Section($db);

    if ($method === 'GET') {
        // Отправляет каталог или полную карточку для динамического отображения в React.
        if ($id === null) {
            Response::json(['sections' => $sections->getList(), 'paintings' => $paintings->getList()]);
        }
        $painting = $paintings->findById($id);
        if ($painting === null) {
            Response::json(['error' => 'Картина не найдена.'], 404);
        }
        Response::json(['painting' => $painting]);
    }

    if ($method === 'DELETE') {
        // Удаляет запись из MySQL, затем удаляет загруженный файл, если он есть.
        $previous = $db->transaction(function () use ($id, $paintings) {
            $image = $paintings->lockImage($id);
            if ($image !== null) {
                $paintings->delete($id);
            }
            return $image;
        });
        if ($previous === null) {
            Response::json(['error' => 'Картина не найдена.'], 404);
        }
        PaintingImage::remove($previous);
        Response::json(['deleted' => true]);
    }

    // Сохраняет файл в хранилище, а поля формы и путь к нему записывает в MySQL.
    $fields = PaintingForm::read($_POST);
    if (!$sections->exists($fields['section_id'])) {
        throw new InvalidArgumentException('Этот раздел не существует.');
    }
    $uploaded = PaintingImage::save($_FILES['image'] ?? null);

    if ($id === null) {
        if ($uploaded === null) {
            throw new InvalidArgumentException('Выберите изображение картины.');
        }
        $newId = $db->transaction(fn () => $paintings->create($fields + ['image' => $uploaded]));
        $uploaded = null;
        Response::json(['id' => $newId], 201);
    }

    $previous = $db->transaction(function () use ($id, $fields, $uploaded, $paintings) {
        $image = $paintings->lockImage($id);
        if ($image !== null) {
            $paintings->update($id, $fields + ['image' => $uploaded ?? $image]);
        }
        return $image;
    });
    if ($previous === null) {
        PaintingImage::remove($uploaded);
        Response::json(['error' => 'Картина не найдена.'], 404);
    }
    if ($uploaded !== null) {
        $uploaded = null;
        PaintingImage::remove($previous);
    }
    Response::json(['id' => $id]);
} catch (InvalidArgumentException $error) {
    PaintingImage::remove($uploaded);
    Response::json(['error' => $error->getMessage()], 422);
} catch (Throwable $error) {
    PaintingImage::remove($uploaded);
    error_log($error->getMessage());
    Response::json(['error' => 'Не удалось обработать запрос.'], 500);
}
