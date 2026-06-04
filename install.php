<?php
/**
 * Установка приложения «CRM Дашборды».
 *
 * Битрикс24 открывает этот файл в iframe при установке и присылает токены
 * (AUTH_ID, member_id, DOMAIN ...). Здесь мы регистрируем места встройки
 * (LEFT_MENU и, если доступно, MAIN_PAGE), указывающие на дашборд-страницу.
 */

require __DIR__ . '/lib/bitrix.php';
$config = require __DIR__ . '/settings.php';

$req    = $_REQUEST;
$domain = b24_domain_from_request($req);
$authId = $req['AUTH_ID'] ?? '';

// Базовый URL приложения (туда же ведёт обработчик виджета).
$scheme  = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$baseUrl = $scheme . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost') . dirname($_SERVER['SCRIPT_NAME']);
$handler = rtrim($baseUrl, '/') . '/index.php';

$results = [];
$ok      = false;

if ($domain && $authId) {
    // Левое меню — надёжное, официально документированное место встройки.
    $results['LEFT_MENU'] = b24_call($domain, 'placement.bind', [
        'PLACEMENT'   => 'LEFT_MENU',
        'HANDLER'     => $handler,
        'TITLE'       => $config['menu_title'],
        'DESCRIPTION' => 'Дашборды по сделкам, лидам и задачам',
    ], $authId);

    // Главная страница портала — поддерживается не на всех порталах/тарифах,
    // поэтому ошибку здесь не считаем фатальной.
    $results['MAIN_PAGE'] = b24_call($domain, 'placement.bind', [
        'PLACEMENT'   => 'MAIN_PAGE',
        'HANDLER'     => $handler,
        'TITLE'       => $config['menu_title'],
        'DESCRIPTION' => 'Дашборды по сделкам, лидам и задачам',
    ], $authId);

    $ok = isset($results['LEFT_MENU']['result']) && $results['LEFT_MENU']['result'] === true;
}
?>
<!doctype html>
<html lang="ru">
<head>
    <meta charset="utf-8">
    <title>Установка — CRM Дашборды</title>
    <script src="//api.bitrix24.com/api/v1/"></script>
    <link rel="stylesheet" href="assets/style.css">
</head>
<body class="install-page">
    <div class="install-card">
        <?php if ($ok): ?>
            <div class="install-icon ok">✓</div>
            <h1>Приложение установлено</h1>
            <p>Пункт «<?= htmlspecialchars($config['menu_title']) ?>» появился в левом меню Битрикс24.
               Откройте его, чтобы увидеть дашборды.</p>
        <?php else: ?>
            <div class="install-icon err">!</div>
            <h1>Не удалось завершить установку</h1>
            <p>Проверьте, что приложение открыто из Битрикс24 и у вас есть права администратора.</p>
            <pre class="install-debug"><?= htmlspecialchars(json_encode($results, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) ?></pre>
        <?php endif; ?>
    </div>
    <script>
        try { BX24.init(function () { BX24.installFinish(); }); } catch (e) {}
    </script>
</body>
</html>
