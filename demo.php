<?php
/**
 * Демо-режим. Открывает дашборд с моковыми данными, без подключения к Битрикс24.
 * Нужен для локального просмотра/скриншотов внешнего вида плиток.
 *
 * Запуск:  php -S 127.0.0.1:8080  и открыть http://127.0.0.1:8080/demo.php
 */
?>
<!doctype html>
<html lang="ru">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>CRM Дашборды — демо</title>
    <link rel="stylesheet" href="assets/style.css">
    <script>window.DASHBOARD_DEMO = true;</script>
</head>
<body>
    <div class="dash-wrap">
        <header class="dash-head">
            <h1>CRM Дашборды <span class="dash-badge">демо</span></h1>
            <div class="dash-head__right">
                <span id="dash-user" class="dash-user"></span>
                <button id="dash-refresh" class="dash-refresh" title="Обновить">↻</button>
            </div>
        </header>
        <main id="dash-grid" class="dash-grid"></main>
        <footer class="dash-foot">
            <span>CRM Дашборды</span>
            <a href="#" id="dash-more">Другие наши решения</a>
        </footer>
    </div>

    <script src="assets/mock.js"></script>
    <script src="assets/app.js"></script>
</body>
</html>
