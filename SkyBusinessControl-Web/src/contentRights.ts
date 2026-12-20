import React from 'react';
export const catalog:Record<string,Record<string,string>>={
  "home": {
    "widgets": "Виджеты разрешённых разделов",
    "sales": "Виджеты продаж",
    "bank": "Банковские виджеты",
    "metrika": "Виджеты Метрики",
    "other": "Остальные виджеты"
  },
  "dashboards": {
    "widgets": "Конструктор виджетов",
    "sales": "Виджеты продаж",
    "bank": "Банковские виджеты",
    "metrika": "Виджеты Метрики",
    "other": "Остальные виджеты"
  },
  "robokassa": {
    "invoice": "Номер заказа",
    "date": "Дата операции",
    "state": "Статус платежа",
    "nickname": "Никнейм покупателя",
    "item": "Товар",
    "description": "Описание заказа (может содержать другие данные)",
    "term": "Срок товара",
    "amount": "Сумма и валюта",
    "method": "Способ оплаты",
    "receiptStatus": "Статус чека",
    "receiptLink": "Ссылка на чек (внешний документ)",
    "operationLink": "Ссылка на операцию (внешний кабинет)",
    "count": "Количество заказов",
    "gross": "Выручка",
    "trend": "Динамика выручки (график и таблица)",
    "cabinetStatus": "Статус кабинета",
    "cabinetBalance": "Баланс кабинета",
    "currencies": "Справочник способов оплаты",
    "report": "Отчёты за период",
    "diagnostics": "Диагностика API",
    "lookup": "Проверка отдельного платежа",
    "receiptDownload": "Получение файла чека через личный чат бота",
    "average": "Плитка среднего чека (нужны выручка и количество)",
    "graph": "График динамики (нужны данные динамики)",
    "table": "Таблица динамики (нужны данные динамики)"
  },
  "orders": {
    "invoice": "Номер заказа",
    "date": "Дата операции",
    "state": "Статус платежа",
    "nickname": "Никнейм покупателя",
    "item": "Товар",
    "description": "Описание заказа (может содержать другие данные)",
    "term": "Срок товара",
    "amount": "Сумма и валюта",
    "method": "Способ оплаты",
    "receiptStatus": "Статус чека",
    "receiptLink": "Ссылка на чек (внешний документ)",
    "operationLink": "Ссылка на операцию (внешний кабинет)",
    "count": "Количество заказов",
    "gross": "Выручка"
  },
  "crm": {
    "invoice": "Номер заказа",
    "date": "Дата операции",
    "state": "Статус платежа",
    "nickname": "Никнейм покупателя",
    "item": "Товар",
    "description": "Описание заказа (может содержать другие данные)",
    "term": "Срок товара",
    "amount": "Сумма и валюта",
    "method": "Способ оплаты",
    "receiptStatus": "Статус чека",
    "receiptLink": "Ссылка на чек (внешний документ)",
    "operationLink": "Ссылка на операцию (внешний кабинет)",
    "count": "Количество заказов",
    "gross": "Выручка",
    "players": "Покупатели и количество покупок",
    "playerRevenue": "Выручка покупателей"
  },
  "finance": {
    "gross": "Общая выручка",
    "count": "Количество платежей",
    "trend": "Динамика выручки (график и таблица)",
    "average": "Плитка среднего чека (нужны выручка и количество)",
    "graph": "График динамики (нужны данные динамики)",
    "table": "Таблица динамики (нужны данные динамики)"
  },
  "metrics": {
    "gross": "Общая выручка",
    "count": "Количество платежей",
    "trend": "Динамика выручки (график и таблица)",
    "average": "Плитка среднего чека (нужны выручка и количество)",
    "graph": "График динамики (нужны данные динамики)",
    "table": "Таблица динамики (нужны данные динамики)"
  },
  "balance": {
    "account": "Номер счёта",
    "balance": "Баланс",
    "available": "Доступные средства",
    "statement": "Выписка",
    "date": "Дата операции",
    "type": "Тип операции",
    "amount": "Сумма операции",
    "purpose": "Назначение платежа",
    "counterparty": "Контрагент",
    "reconcile": "Банковская сверка",
    "export": "Кнопка экспорта выписки CSV"
  },
  "metrika": {
    "trend": "Динамика посещаемости",
    "behavior": "Поведение",
    "sources": "Источники трафика",
    "new": "Новые / вернувшиеся",
    "countries": "Страны",
    "regions": "Регионы",
    "cities": "Города",
    "devices": "Устройства",
    "browsers": "Браузеры",
    "os": "ОС",
    "utm": "UTM Source",
    "campaign": "UTM Campaign",
    "medium": "UTM Medium",
    "entry": "Страницы входа",
    "exit": "Страницы выхода",
    "pages": "Популярные страницы",
    "age": "Возраст",
    "gender": "Пол",
    "hours": "Часы посещения",
    "search": "Поисковые системы",
    "visits": "Визиты",
    "users": "Посетители",
    "views": "Просмотры",
    "bounce": "Отказы",
    "depth": "Глубина",
    "duration": "Время визита",
    "export": "Кнопка экспорта CSV",
    "graph": "Графики отчётов",
    "table": "Таблицы отчётов"
  },
  "products": {
    "sales": "Выручка по товарам",
    "details": "История цен покупок"
  },
  "players": {
    "players": "Ники и количество покупок",
    "playerRevenue": "Выручка покупателей",
    "details": "История покупок, даты и любимые товары"
  },
  "funnel": {
    "visits": "Визиты",
    "goals": "Целевые визиты",
    "conversion": "Конверсия"
  },
  "monitoring": {
    "status": "Состояние сервера",
    "sessions": "Количество сессий",
    "disk": "Свободное место на диске",
    "performance": "Локальная производительность браузера"
  },
  "budget": {
    "title": "Название записи",
    "detail": "Описание",
    "date": "Дата",
    "amount": "Сумма",
    "author": "Автор",
    "add": "Добавлять записи"
  },
  "documents": {
    "title": "Название записи",
    "detail": "Описание",
    "date": "Дата",
    "amount": "Сумма",
    "author": "Автор",
    "add": "Добавлять записи"
  },
  "calendar": {
    "title": "Название записи",
    "detail": "Описание",
    "date": "Дата",
    "amount": "Сумма",
    "author": "Автор",
    "add": "Добавлять записи",
    "details": "Категория, статус, периодичность и ответственный"
  },
  "marketing": {
    "title": "Название записи",
    "detail": "Описание",
    "date": "Дата",
    "amount": "Сумма",
    "author": "Автор",
    "add": "Добавлять записи",
    "details": "Канал, промокод, статус и UTM",
    "traffic": "UTM-отчёты Метрики"
  },
  "promos": {
    "title": "Название записи",
    "detail": "Описание",
    "date": "Дата",
    "amount": "Сумма",
    "author": "Автор",
    "add": "Добавлять записи"
  },
  "tasks": {
    "title": "Название записи",
    "detail": "Описание",
    "date": "Дата",
    "amount": "Сумма",
    "author": "Автор",
    "add": "Добавлять записи"
  },
  "risks": {
    "title": "Название записи",
    "detail": "Описание",
    "date": "Дата",
    "amount": "Сумма",
    "author": "Автор",
    "add": "Добавлять записи"
  },
  "sync": {
    "run": "Ручная синхронизация"
  }
};
export const ContentContext=React.createContext<ReadonlySet<string>>(new Set());
export function useRights(page:string){const rights=React.useContext(ContentContext);return (key:string)=>rights.has(page+'.'+key)}
export const contentFor=(pages:string[])=>['home',...pages].flatMap(p=>Object.keys(catalog[p]||{}).map(k=>p+'.'+k));
export function reportRight(report:string){return report==='trend-hour'?'trend':report}
export const metricKeys=(report:string)=>report==='behavior'?['bounce','depth','duration']:report==='pages'?['views']:['visits','users','views'];
export function effectiveDraft(pages:string[],content:string[]){
 const permitted=new Set(content.filter(k=>contentFor(pages).includes(k)));
 const has=(p:string,k:string)=>permitted.has(p+'.'+k),drop=(p:string,k:string)=>permitted.delete(p+'.'+k);
 for(const p of ['robokassa','orders','crm']){
  if(!['nickname','item','amount'].every(k=>has(p,k)))drop(p,'description');
  if(!has(p,'amount')||!has(p,'receiptStatus'))drop(p,'receiptLink');
  if(!has(p,'description'))drop(p,'operationLink');
 }
 if(!has('robokassa','amount')||!has('robokassa','receiptStatus'))drop('robokassa','receiptDownload');
 if(!has('robokassa','invoice'))drop('robokassa','lookup');
 for(const p of ['players','crm'])if(!has(p,'players'))drop(p,'playerRevenue');
 if(!has('balance','account')){drop('balance','statement');drop('balance','reconcile')}
 if(!has('balance','statement'))drop('balance','reconcile');
 return permitted;
}
