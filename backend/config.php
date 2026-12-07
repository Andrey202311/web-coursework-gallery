<?php
declare(strict_types=1);

use Core\DB;

require_once __DIR__ . '/core/DB.php';

function gallery_db(): DB
{
    static $db;
    return $db ??= DB::connect(
        (string) getenv('DB_HOST'),
        (string) getenv('DB_NAME'),
        (string) getenv('DB_USER'),
        (string) getenv('DB_PASSWORD')
    );
}
