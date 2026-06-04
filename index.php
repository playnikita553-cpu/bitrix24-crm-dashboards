<?php
/**
 * Дашборд-страница. Открывается Битрикс24 в iframe (LEFT_MENU / MAIN_PAGE).
 * Данные тянутся на клиенте через BX24.js, поэтому серверу не нужно хранить токены.
 */
$config = require __DIR__ . '/settings.php';
?>
<!doctype html>
<html lang="ru">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= htmlspecialchars($config['menu_title']) ?></title>
    <script src="//api.bitrix24.com/api/v1/"></script>
    <link rel="stylesheet" href="assets/style.css">
</head>
<body>
    <div class="dash-wrap">
        <header class="dash-head">
            <h1>CRM Дашборды</h1>
            <div class="dash-head__right">
                <span id="dash-user" class="dash-user"></span>
                <button id="dash-refresh" class="dash-refresh" title="Обновить">↻</button>
            </div>
        </header>
        <main id="dash-grid" class="dash-grid"><!-- плитки строит app.js --></main>
        <footer class="dash-foot">
            <span>CRM Дашборды</span>
            <a href="#" id="dash-more">Другие наши решения</a>
        </footer>
    </div>

    <script src="assets/mock.js"></script>
    <script src="assets/app.js"></script>
</body>
</html>
