# MYBOX kiosk
Новая независимая реализация. Без сборщика и внешних зависимостей.

Запуск из корня: `python3 -m http.server 8000`, открыть http://localhost:8000.
Vercel: Framework Preset — Other, корневая папка проекта, без build command.

Графика и шрифты хранятся в assets/. Порядок баннеров задаётся в js/config.js. Каталог доступен через обе кнопки или catalog.html. Данные в js/catalog-data.js.
Корзина доступна по кнопке суммы или через cart.html. Её данные находятся в js/cart-data.js.
Оформление, оплата и экран после неё в V3 — checkout.html, payment.html и done.html, демонстрационные, запросов на сервер нет.
