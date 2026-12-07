<?php
declare(strict_types=1);

namespace Core;

use InvalidArgumentException;

final class PaintingForm
{
    // Преобразует данные формы в параметры вставки или обновления.
    public static function read(array $input): array
    {
        $limits = [
            'title' => ['Название', 160],
            'author' => ['Автор', 160],
            'year' => ['Год или период', 40],
            'genre' => ['Жанр', 100],
            'short_text' => ['Краткое описание', 500],
            'full_text' => ['Полное описание', 10000],
        ];
        $fields = [];
        foreach ($limits as $field => [$label, $limit]) {
            $value = $input[$field] ?? null;
            $value = is_string($value) ? trim($value) : '';
            if ($value === '') {
                throw new InvalidArgumentException("Заполните поле «{$label}».");
            }
            if (!preg_match('/\A.{1,' . $limit . '}\z/us', $value)) {
                throw new InvalidArgumentException("Допустимая длина поля «{$label}» — до {$limit} символов.");
            }
            $fields[$field] = $value;
        }

        $section = filter_var($input['section_id'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        if ($section === false) {
            throw new InvalidArgumentException('Выберите раздел.');
        }

        $fields['section_id'] = $section;
        return $fields;
    }
}
