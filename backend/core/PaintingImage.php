<?php
declare(strict_types=1);

namespace Core;

use InvalidArgumentException;
use RuntimeException;

final class PaintingImage
{
    private const PREFIX = '/img/uploads/';
    private const DIRECTORY = __DIR__ . '/../img/uploads';
    private const TYPES = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

    // Проверяет загруженную репродукцию и возвращает её публичный путь.
    public static function save(?array $file): ?string
    {
        $error = $file['error'] ?? UPLOAD_ERR_NO_FILE;
        if ($error === UPLOAD_ERR_NO_FILE) {
            return null;
        }
        if ($error !== UPLOAD_ERR_OK || $file['size'] < 1 || $file['size'] > 5 * 1024 * 1024) {
            throw new InvalidArgumentException('Загрузите изображение размером до 5 МБ.');
        }

        $image = @getimagesize($file['tmp_name']);
        $extension = self::TYPES[$image['mime'] ?? ''] ?? null;
        if ($extension === null) {
            throw new InvalidArgumentException('Выберите изображение JPEG, PNG или WebP.');
        }

        $name = bin2hex(random_bytes(16)) . '.' . $extension;
        if (!move_uploaded_file($file['tmp_name'], self::DIRECTORY . '/' . $name)) {
            throw new RuntimeException('Не удалось сохранить изображение.');
        }
        return self::PREFIX . $name;
    }

    public static function remove(?string $path): void
    {
        if ($path === null || !str_starts_with($path, self::PREFIX)) {
            return;
        }

        $name = substr($path, strlen(self::PREFIX));
        if (preg_match('/\A[a-f0-9]{32}\.(jpg|png|webp)\z/', $name)) {
            $file = self::DIRECTORY . '/' . $name;
            if (is_file($file) && !@unlink($file)) {
                error_log('Could not remove gallery upload: ' . $name);
            }
        }
    }
}
