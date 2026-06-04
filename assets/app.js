/**
 * CRM Дашборды — построение и наполнение плиток.
 *
 * В рабочем режиме данные берутся через BX24.callMethod (REST Битрикс24).
 * В демо-режиме (window.DASHBOARD_DEMO) или если BX24 недоступен — из mock.js.
 */
(function () {
    'use strict';

    var DEMO = !!window.DASHBOARD_DEMO || typeof BX24 === 'undefined';
    var MOCK = window.MOCK || { user: {}, tiles: {} };
    var currentUserId = null;

    /* ---------- утилиты ---------- */

    function money(n) {
        n = Number(n) || 0;
        return n.toLocaleString('ru-RU') + ' ₽';
    }

    function el(html) {
        var d = document.createElement('div');
        d.innerHTML = html.trim();
        return d.firstChild;
    }

    // Промис-обёртка над BX24.callMethod (с постраничным total).
    function rest(method, params) {
        return new Promise(function (resolve, reject) {
            BX24.callMethod(method, params || {}, function (res) {
                if (res.error()) { reject(res.error()); return; }
                resolve({ items: res.data() || [], total: res.total() || 0 });
            });
        });
    }

    // Кол-во записей по фильтру (тянем только ID, читаем total).
    function count(method, filter) {
        return rest(method, { filter: filter, select: ['ID'] }).then(function (r) {
            return r.total;
        });
    }

    function myFilter(extra) {
        var f = { ASSIGNED_BY_ID: currentUserId };
        if (extra) { for (var k in extra) { f[k] = extra[k]; } }
        return f;
    }

    /* ---------- определения плиток ---------- */

    var TILES = [
        {
            id: 'deals_summary', title: 'Мои сделки', icon: '🤝', type: 'grid',
            load: function () {
                if (DEMO) return Promise.resolve(MOCK.tiles.deals_summary);
                return Promise.all([
                    count('crm.deal.list', myFilter()),
                    count('crm.deal.list', myFilter({ STAGE_SEMANTIC_ID: 'P' })),
                    count('crm.deal.list', myFilter({ STAGE_SEMANTIC_ID: 'S' })),
                    count('crm.deal.list', myFilter({ STAGE_SEMANTIC_ID: 'F' }))
                ]).then(function (r) {
                    return { all: r[0], inwork: r[1], won: r[2], lost: r[3] };
                });
            },
            cells: function (d) {
                return [
                    { label: 'Всего', value: d.all },
                    { label: 'В работе', value: d.inwork, cls: 'is-info' },
                    { label: 'Выиграно', value: d.won, cls: 'is-ok' },
                    { label: 'Проиграно', value: d.lost, cls: 'is-bad' }
                ];
            }
        },
        {
            id: 'deals_active', title: 'Активные сделки', icon: '💰', type: 'grid',
            load: function () {
                if (DEMO) return Promise.resolve(MOCK.tiles.deals_active);
                var f = myFilter({ STAGE_SEMANTIC_ID: 'P' });
                return Promise.all([
                    rest('crm.deal.list', { filter: f, select: ['ID', 'OPPORTUNITY'] }),
                    count('crm.deal.list', myFilter({ STAGE_SEMANTIC_ID: 'P', IS_REPEATED_APPROACH: 'N' })),
                    count('crm.deal.list', myFilter({ STAGE_SEMANTIC_ID: 'P', IS_REPEATED_APPROACH: 'Y' }))
                ]).then(function (r) {
                    var sum = (r[0].items || []).reduce(function (s, x) { return s + (Number(x.OPPORTUNITY) || 0); }, 0);
                    return { count: r[0].total, sum: sum, fresh: r[1], repeat: r[2] };
                });
            },
            cells: function (d) {
                return [
                    { label: 'Активных', value: d.count, cls: 'is-info' },
                    { label: 'На сумму', value: money(d.sum), cls: 'is-ok', small: true },
                    { label: 'Новые', value: d.fresh },
                    { label: 'Повторные', value: d.repeat }
                ];
            }
        },
        {
            id: 'leads_summary', title: 'Мои лиды', icon: '🎯', type: 'grid',
            load: function () {
                if (DEMO) return Promise.resolve(MOCK.tiles.leads_summary);
                return Promise.all([
                    count('crm.lead.list', myFilter()),
                    count('crm.lead.list', myFilter({ STATUS_SEMANTIC_ID: 'P' })),
                    count('crm.lead.list', myFilter({ STATUS_SEMANTIC_ID: 'S' })),
                    count('crm.lead.list', myFilter({ STATUS_SEMANTIC_ID: 'F' }))
                ]).then(function (r) {
                    return { all: r[0], inwork: r[1], won: r[2], lost: r[3] };
                });
            },
            cells: function (d) {
                return [
                    { label: 'Всего', value: d.all },
                    { label: 'В работе', value: d.inwork, cls: 'is-info' },
                    { label: 'Сконверт.', value: d.won, cls: 'is-ok' },
                    { label: 'Закрыто', value: d.lost, cls: 'is-bad' }
                ];
            }
        },
        {
            id: 'tasks_summary', title: 'Мои дела', icon: '✅', type: 'grid',
            load: function () {
                if (DEMO) return Promise.resolve(MOCK.tiles.tasks_summary);
                var nowIso = new Date().toISOString();
                return Promise.all([
                    taskCount({ RESPONSIBLE_ID: currentUserId }),
                    taskCount({ RESPONSIBLE_ID: currentUserId, '!STATUS': [4, 5, 6] }),
                    taskCount({ RESPONSIBLE_ID: currentUserId, '<DEADLINE': nowIso, '!STATUS': [4, 5, 6] }),
                    taskCount({ RESPONSIBLE_ID: currentUserId, STATUS: 5 })
                ]).then(function (r) {
                    return { all: r[0], inwork: r[1], overdue: r[2], done: r[3] };
                });
            },
            cells: function (d) {
                return [
                    { label: 'Всего', value: d.all },
                    { label: 'В работе', value: d.inwork, cls: 'is-info' },
                    { label: 'Просрочено', value: d.overdue, cls: 'is-bad' },
                    { label: 'Завершено', value: d.done, cls: 'is-ok' }
                ];
            }
        },
        {
            id: 'plan_fact', title: 'План-факт месяца', icon: '📈', type: 'plan',
            load: function () {
                var plan = Number(localStorage.getItem('dash_plan')) || (DEMO ? MOCK.tiles.plan_fact.plan : 1000000);
                if (DEMO) return Promise.resolve({ fact: MOCK.tiles.plan_fact.fact, plan: plan });
                var from = new Date(); from.setDate(1); from.setHours(0, 0, 0, 0);
                return rest('crm.deal.list', {
                    filter: myFilter({ STAGE_SEMANTIC_ID: 'S', '>=CLOSEDATE': from.toISOString() }),
                    select: ['ID', 'OPPORTUNITY']
                }).then(function (r) {
                    var fact = (r.items || []).reduce(function (s, x) { return s + (Number(x.OPPORTUNITY) || 0); }, 0);
                    return { fact: fact, plan: plan };
                });
            }
        },
        {
            id: 'overview', title: 'Сводка', icon: '🧭', type: 'grid',
            load: function () {
                if (DEMO) return Promise.resolve(MOCK.tiles.overview);
                return Promise.all([
                    count('crm.lead.list', myFilter()),
                    count('crm.deal.list', myFilter()),
                    count('crm.contact.list', myFilter()),
                    count('crm.company.list', myFilter())
                ]).then(function (r) {
                    return { leads: r[0], deals: r[1], contacts: r[2], companies: r[3] };
                });
            },
            cells: function (d) {
                return [
                    { label: 'Лиды', value: d.leads },
                    { label: 'Сделки', value: d.deals },
                    { label: 'Контакты', value: d.contacts },
                    { label: 'Компании', value: d.companies }
                ];
            }
        },
        {
            id: 'funnel', title: 'Воронка по стадиям', icon: '🔻', type: 'funnel',
            load: function () {
                if (DEMO) return Promise.resolve(MOCK.tiles.funnel);
                return rest('crm.status.list', { filter: { ENTITY_ID: 'DEAL_STAGE' } }).then(function (r) {
                    var stages = r.items || [];
                    return Promise.all(stages.map(function (st) {
                        return count('crm.deal.list', myFilter({ STAGE_ID: st.STATUS_ID })).then(function (c) {
                            return { label: st.NAME, value: c };
                        });
                    }));
                });
            }
        },
        {
            id: 'stuck_deals', title: 'Зависшие сделки', icon: '🐌', type: 'list',
            load: function () {
                if (DEMO) return Promise.resolve(MOCK.tiles.stuck_deals);
                var d = new Date(); d.setDate(d.getDate() - 7);
                return rest('crm.deal.list', {
                    filter: myFilter({ STAGE_SEMANTIC_ID: 'P', '<=DATE_MODIFY': d.toISOString() }),
                    select: ['ID', 'TITLE', 'OPPORTUNITY', 'DATE_MODIFY'],
                    order: { DATE_MODIFY: 'ASC' }
                }).then(function (r) {
                    return (r.items || []).slice(0, 6).map(function (x) {
                        var days = Math.floor((Date.now() - new Date(x.DATE_MODIFY)) / 86400000);
                        return { title: x.TITLE || ('Сделка #' + x.ID), sum: Number(x.OPPORTUNITY) || 0, days: days };
                    });
                });
            },
            row: function (it) {
                return '<div class="row"><span class="row__main">' + esc(it.title) + '</span>' +
                    '<span class="row__meta">' + money(it.sum) + '</span>' +
                    '<span class="tag is-bad">' + it.days + ' дн.</span></div>';
            }
        },
        {
            id: 'upcoming', title: 'Ближайшие дела', icon: '⏰', type: 'list',
            load: function () {
                if (DEMO) return Promise.resolve(MOCK.tiles.upcoming);
                return rest('crm.activity.list', {
                    filter: { RESPONSIBLE_ID: currentUserId, COMPLETED: 'N', '>=DEADLINE': new Date().toISOString() },
                    select: ['ID', 'SUBJECT', 'DEADLINE', 'TYPE_ID'],
                    order: { DEADLINE: 'ASC' }
                }).then(function (r) {
                    var types = { 1: 'Встреча', 2: 'Звонок', 3: 'Задача', 4: 'Письмо' };
                    return (r.items || []).slice(0, 6).map(function (x) {
                        return { title: x.SUBJECT || ('Дело #' + x.ID), type: types[x.TYPE_ID] || 'Дело', when: fmtDate(x.DEADLINE) };
                    });
                });
            },
            row: function (it) {
                return '<div class="row"><span class="row__main">' + esc(it.title) + '</span>' +
                    '<span class="tag is-info">' + esc(it.type) + '</span>' +
                    '<span class="row__meta">' + esc(it.when) + '</span></div>';
            }
        },
        {
            id: 'new_deals', title: 'Новые сделки в работе', icon: '🆕', type: 'list',
            load: function () {
                if (DEMO) return Promise.resolve(MOCK.tiles.new_deals);
                return rest('crm.deal.list', {
                    filter: myFilter({ STAGE_SEMANTIC_ID: 'P' }),
                    select: ['ID', 'TITLE', 'OPPORTUNITY', 'STAGE_ID'],
                    order: { DATE_CREATE: 'DESC' }
                }).then(function (r) {
                    return (r.items || []).slice(0, 6).map(function (x) {
                        return { title: x.TITLE || ('Сделка #' + x.ID), sum: Number(x.OPPORTUNITY) || 0, stage: x.STAGE_ID };
                    });
                });
            },
            row: function (it) {
                return '<div class="row"><span class="row__main">' + esc(it.title) + '</span>' +
                    '<span class="row__meta">' + money(it.sum) + '</span></div>';
            }
        }
    ];

    function taskCount(filter) {
        return new Promise(function (resolve, reject) {
            BX24.callMethod('tasks.task.list', { filter: filter, select: ['ID'] }, function (res) {
                if (res.error()) { reject(res.error()); return; }
                var t = res.total();
                resolve(typeof t === 'number' ? t : ((res.data() && res.data().tasks) || []).length);
            });
        });
    }

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
        });
    }

    function fmtDate(iso) {
        try {
            var d = new Date(iso);
            return d.toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
        } catch (e) { return ''; }
    }

    /* ---------- рендеринг ---------- */

    function tileShell(tile) {
        var card = el(
            '<section class="tile" data-id="' + tile.id + '">' +
            '<div class="tile__head"><span class="tile__icon">' + tile.icon + '</span>' +
            '<span class="tile__title">' + esc(tile.title) + '</span></div>' +
            '<div class="tile__body"><div class="tile__loading">Загрузка…</div></div>' +
            '</section>'
        );
        return card;
    }

    function renderGrid(cells) {
        var html = '<div class="metrics">';
        cells.forEach(function (c) {
            html += '<div class="metric ' + (c.cls || '') + '">' +
                '<div class="metric__value' + (c.small ? ' is-small' : '') + '">' + esc(c.value) + '</div>' +
                '<div class="metric__label">' + esc(c.label) + '</div></div>';
        });
        return html + '</div>';
    }

    function renderPlan(d) {
        var pct = d.plan > 0 ? Math.min(100, Math.round(d.fact / d.plan * 100)) : 0;
        return '<div class="plan">' +
            '<div class="plan__bar"><span style="width:' + pct + '%"></span></div>' +
            '<div class="plan__nums"><b>' + money(d.fact) + '</b> из ' + money(d.plan) + ' <em>(' + pct + '%)</em></div>' +
            '<button class="plan__edit" data-edit-plan>Изменить план</button>' +
            '</div>';
    }

    function renderFunnel(rows) {
        var max = rows.reduce(function (m, r) { return Math.max(m, r.value); }, 1);
        var html = '<div class="funnel">';
        rows.forEach(function (r) {
            var w = Math.round(r.value / max * 100);
            html += '<div class="funnel__row"><span class="funnel__lbl">' + esc(r.label) + '</span>' +
                '<span class="funnel__track"><span class="funnel__fill" style="width:' + w + '%"></span></span>' +
                '<span class="funnel__val">' + r.value + '</span></div>';
        });
        return html + '</div>';
    }

    function renderList(rows, tile) {
        if (!rows.length) return '<div class="empty">Нет данных</div>';
        return '<div class="list">' + rows.map(tile.row).join('') + '</div>';
    }

    function fillTile(card, tile) {
        var body = card.querySelector('.tile__body');
        tile.load().then(function (data) {
            if (tile.type === 'grid') body.innerHTML = renderGrid(tile.cells(data));
            else if (tile.type === 'plan') { body.innerHTML = renderPlan(data); bindPlanEdit(body, card, tile); }
            else if (tile.type === 'funnel') body.innerHTML = renderFunnel(data);
            else if (tile.type === 'list') body.innerHTML = renderList(data, tile);
        }).catch(function (err) {
            body.innerHTML = '<div class="error">Ошибка: ' + esc(typeof err === 'string' ? err : JSON.stringify(err)) + '</div>';
        });
    }

    function bindPlanEdit(body, card, tile) {
        var btn = body.querySelector('[data-edit-plan]');
        if (!btn) return;
        btn.addEventListener('click', function () {
            var cur = localStorage.getItem('dash_plan') || '';
            var val = prompt('План по сумме выигранных сделок за месяц (₽):', cur);
            if (val !== null) { localStorage.setItem('dash_plan', String(Number(val) || 0)); fillTile(card, tile); }
        });
    }

    function build() {
        var grid = document.getElementById('dash-grid');
        grid.innerHTML = '';
        TILES.forEach(function (tile) {
            var card = tileShell(tile);
            grid.appendChild(card);
            fillTile(card, tile);
        });
    }

    function setUser(name) {
        var u = document.getElementById('dash-user');
        if (u && name) u.textContent = name;
    }

    function start() {
        document.getElementById('dash-refresh').addEventListener('click', build);
        if (DEMO) {
            setUser((MOCK.user && MOCK.user.name) || 'Демо-пользователь');
            build();
            return;
        }
        BX24.init(function () {
            BX24.callMethod('user.current', {}, function (res) {
                if (!res.error()) {
                    var u = res.data();
                    currentUserId = u.ID;
                    setUser([u.NAME, u.LAST_NAME].filter(Boolean).join(' '));
                }
                build();
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else { start(); }
})();
