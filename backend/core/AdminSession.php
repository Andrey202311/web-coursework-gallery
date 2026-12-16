<?php
declare(strict_types=1);

namespace Core;

final class AdminSession
{
    public static function start(): void
    {
        session_start([
            'use_strict_mode' => 1,
            'cookie_httponly' => true,
            'cookie_samesite' => 'Strict',
            'cookie_secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        ]);
    }

    public static function active(): bool
    {
        return ($_SESSION['gallery_admin_authenticated'] ?? false) === true;
    }

    public static function token(): string
    {
        return $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
    }

    public static function validToken(): bool
    {
        return isset($_SESSION['csrf'])
            && hash_equals($_SESSION['csrf'], $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    }

    public static function signIn(string $login, string $password): bool
    {
        $expectedLogin = getenv('ADMIN_LOGIN');
        $expectedPassword = getenv('ADMIN_PASSWORD');
        if ($expectedLogin === false || $expectedLogin === ''
            || $expectedPassword === false || $expectedPassword === ''
            || !hash_equals($expectedLogin, $login)
            || !hash_equals($expectedPassword, $password)) {
            return false;
        }

        session_regenerate_id(true);
        $_SESSION = ['gallery_admin_authenticated' => true];
        return true;
    }

    public static function signOut(): void
    {
        $_SESSION = [];
        session_regenerate_id(true);
    }

    public static function requireWriteAccess(): void
    {
        self::start();
        if (!self::active()) {
            Response::json(['error' => 'Войдите как администратор.'], 401);
        }
        if (!self::validToken()) {
            Response::json(['error' => 'Обновите страницу и повторите действие.'], 403);
        }
    }
}
