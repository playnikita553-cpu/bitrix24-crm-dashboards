/**
 * Моковые данные для демо-режима (demo.php) и как фолбэк, если BX24 недоступен.
 * Структуры совпадают с тем, что отдают load()-функции плиток в app.js.
 */
window.MOCK = {
    user: { name: 'Алексей Менеджеров' },

    tiles: {
        deals_summary: { all: 128, inwork: 43, won: 61, lost: 24 },

        deals_active:  { count: 43, sum: 4185000, fresh: 17, repeat: 26 },

        leads_summary: { all: 95, inwork: 38, won: 41, lost: 16 },

        tasks_summary: { all: 52, inwork: 19, overdue: 7, done: 26 },

        plan_fact: { fact: 4185000, plan: 6000000 },

        overview: { leads: 95, deals: 128, contacts: 210, companies: 64 },

        funnel: [
            { label: 'Новая',            value: 31 },
            { label: 'Квалификация',     value: 24 },
            { label: 'КП отправлено',    value: 18 },
            { label: 'Переговоры',       value: 12 },
            { label: 'Счёт выставлен',   value: 9  },
            { label: 'Успешно',          value: 61 }
        ],

        stuck_deals: [
            { title: 'ООО «Ромашка» — поставка', sum: 320000, days: 21 },
            { title: 'ИП Сидоров — внедрение',   sum: 150000, days: 17 },
            { title: 'АО «Вектор» — лицензии',   sum: 540000, days: 14 },
            { title: 'ООО «Свет» — сервис',      sum: 90000,  days: 12 },
            { title: 'ООО «Гранит» — проект',    sum: 410000, days: 9  }
        ],

        upcoming: [
            { title: 'Позвонить ООО «Ромашка»', type: 'Звонок',  when: 'Сегодня 14:00' },
            { title: 'Встреча с ИП Сидоров',    type: 'Встреча', when: 'Сегодня 16:30' },
            { title: 'Отправить КП АО «Вектор»', type: 'Дело',   when: 'Завтра 10:00' },
            { title: 'Контроль оплаты ООО «Свет»', type: 'Дело', when: 'Завтра 12:00' },
            { title: 'Демо для ООО «Гранит»',   type: 'Встреча', when: '06 июн 11:00' }
        ],

        new_deals: [
            { title: 'ООО «Заря» — поставка',    sum: 230000, stage: 'Новая' },
            { title: 'ИП Котов — подписка',      sum: 48000,  stage: 'Новая' },
            { title: 'АО «Север» — интеграция',  sum: 760000, stage: 'Квалификация' },
            { title: 'ООО «Луч» — обслуживание', sum: 120000, stage: 'Новая' },
            { title: 'ООО «Темп» — апгрейд',     sum: 95000,  stage: 'КП отправлено' }
        ]
    }
};
