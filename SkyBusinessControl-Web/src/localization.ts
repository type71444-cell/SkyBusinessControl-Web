// Display-only translations of known API enum values. Never alter IDs or user-entered names.
type Dictionary=Record<string,string>;
function translate(value:any,dict:Dictionary):any{
 if(typeof value!=='string')return value;
 return Object.prototype.hasOwnProperty.call(dict,value.trim().toLowerCase())?dict[value.trim().toLowerCase()]:value;
}
const status:Dictionary={authorized:'Авторизован',login_required:'Требуется авторизация',offline:'Недоступен',online:'В сети',stale:'Данные устарели',ok:'Работает',healthy:'Работает',unhealthy:'Ошибка',error:'Ошибка',failed:'Ошибка',success:'Успешно',completed:'Завершено',partial:'Частично выполнено',running:'Выполняется',pending:'Ожидает',confirmed:'Подтверждён',unverified:'Не подтверждён',not_configured:'Не настроен',unknown:'Неизвестно',active:'Активен',planned:'Запланировано',done:'Завершено',cancelled:'Отменено',canceled:'Отменено',paid:'Оплачен',unpaid:'Не оплачен',refunded:'Возврат',disabled:'Отключён',expired:'Срок истёк',queued:'В очереди'};
export const statusLabel=(v:any)=>translate(v,status);
const paymentStates:Dictionary={'5':'Ожидает оплаты','10':'Отменён','20':'Средства зарезервированы','50':'Зачисление','60':'Отказ в зачислении','80':'Приостановлен','100':'Оплачен',done:'Оплачен',paid:'Оплачен',hold:'Средства зарезервированы'};
export const paymentState=(v:any)=>statusLabel(translate(String(v??'—'),paymentStates));
export const bankDirection=(v:any)=>translate(v,{credit:'Поступление',debit:'Списание',income:'Поступление',outcome:'Списание',incoming:'Поступление',outgoing:'Списание'});
export const paymentMethod=(v:any)=>translate(v,{tinkoffpay:'Т-Pay',tpay:'Т-Pay',sbppsr:'СБП',sbp:'СБП',bankcard:'Банковская карта',card:'Банковская карта',applepay:'Apple Pay',googlepay:'Google Pay',mirpay:'Mir Pay',paybutton:'Платёжная кнопка',cash:'Наличные'});
const services:Dictionary={metrika:'Яндекс Метрика',tbank:'Т-Бизнес',tinkoff:'Т-Бизнес',robokassa:'Robokassa',telegram:'Telegram',cabinet:'Личный кабинет Robokassa'};
export function tableCell(header:any,v:any):any{
 switch(header){case 'Статус':case 'Состояние':return statusLabel(v);case 'Тип':return bankDirection(v);case 'Способ':return paymentMethod(v);case 'Сервис':return translate(v,services);default:return v;}
}
export const tableHeader=(v:any)=>v==='InvoiceID'?'Номер заказа':v;
const categories:Record<string,Dictionary>={
 devices:{desktop:'Компьютеры',pc:'Компьютеры',desktops:'Компьютеры',mobile:'Смартфоны','mobile phones':'Смартфоны',smartphones:'Смартфоны',tablets:'Планшеты',tablet:'Планшеты',smartphone:'Смартфоны',tv:'Телевизоры',other:'Другие устройства'},
 sources:{direct:'Прямые заходы','direct traffic':'Прямые заходы','search engine traffic':'Переходы из поисковых систем','search traffic':'Переходы из поисковых систем','referral traffic':'Переходы по ссылкам','ad traffic':'Рекламные переходы','social network traffic':'Социальные сети','internal traffic':'Внутренние переходы',organic:'Переходы из поисковых систем',search:'Переходы из поисковых систем',referral:'Переходы по ссылкам',ad:'Рекламные переходы',social:'Социальные сети',internal:'Внутренние переходы',email:'Рассылки',messenger:'Мессенджеры',recommend:'Рекомендательные системы',other:'Другие источники',undefined:'Не определено'},
 new:{new:'Новые посетители','new visitors':'Новые посетители','new users':'Новые посетители','returning visitors':'Вернувшиеся посетители','returning users':'Вернувшиеся посетители',returning:'Вернувшиеся посетители',return:'Вернувшиеся посетители'},
 gender:{male:'Мужчины',men:'Мужчины',female:'Женщины',women:'Женщины',m:'Мужчины',f:'Женщины',unknown:'Не определено'},
 age:{unknown:'Не определено',undefined:'Не определено'},
 countries:{russia:'Россия','russian federation':'Россия','united states':'США','united kingdom':'Великобритания',germany:'Германия',belarus:'Беларусь',kazakhstan:'Казахстан',ukraine:'Украина',china:'Китай',turkey:'Турция'},
 regions:{
  'moscow and moscow oblast':'Москва и Московская область','moscow and moscow region':'Москва и Московская область',
  'moscow oblast':'Московская область','moscow region':'Московская область','moscow':'Москва',
  'saint petersburg and leningrad oblast':'Санкт-Петербург и Ленинградская область','st. petersburg and leningrad oblast':'Санкт-Петербург и Ленинградская область','leningrad oblast':'Ленинградская область',
  'novosibirsk oblast':'Новосибирская область','stockholm county':'Лен Стокгольм','sverdlovsk oblast':'Свердловская область',
  'chelyabinsk oblast':'Челябинская область','republic of bashkortostan':'Республика Башкортостан','bashkortostan':'Республика Башкортостан',
  'krasnodar krai':'Краснодарский край','nizhny novgorod oblast':'Нижегородская область','bryansk oblast':'Брянская область',
  'kurgan oblast':'Курганская область','lipetsk oblast':'Липецкая область','rostov oblast':'Ростовская область',
  'samara oblast':'Самарская область','saratov oblast':'Саратовская область','voronezh oblast':'Воронежская область',
  'irkutsk oblast':'Иркутская область','kemerovo oblast':'Кемеровская область','omsk oblast':'Омская область',
  'tomsk oblast':'Томская область','tyumen oblast':'Тюменская область','tula oblast':'Тульская область',
  'tver oblast':'Тверская область','belgorod oblast':'Белгородская область','volgograd oblast':'Волгоградская область',
  'kaliningrad oblast':'Калининградская область','yaroslavl oblast':'Ярославская область','republic of tatarstan':'Республика Татарстан',
  'tatarstan':'Республика Татарстан','perm krai':'Пермский край','stavropol krai':'Ставропольский край','krasnoyarsk krai':'Красноярский край',
  'altai krai':'Алтайский край','primorsky krai':'Приморский край','khabarovsk krai':'Хабаровский край'
 },
 cities:{moscow:'Москва','saint petersburg':'Санкт-Петербург','st. petersburg':'Санкт-Петербург',novosibirsk:'Новосибирск',
  stockholm:'Стокгольм',yekaterinburg:'Екатеринбург',ekaterinburg:'Екатеринбург',chelyabinsk:'Челябинск',ufa:'Уфа',
  krasnodar:'Краснодар','nizhny novgorod':'Нижний Новгород',bryansk:'Брянск',kurgan:'Курган',lipetsk:'Липецк',
  kazan:'Казань',samara:'Самара',omsk:'Омск',perm:'Пермь','rostov-on-don':'Ростов-на-Дону',minsk:'Минск',
  berlin:'Берлин',london:'Лондон',paris:'Париж',budapest:'Будапешт',helsinki:'Хельсинки',almaty:'Алматы',astana:'Астана'},
 search:{other:'Другие поисковые системы'},
 browsers:{other:'Другие браузеры',unknown:'Не определено'},
 os:{other:'Другие ОС',unknown:'Не определено'}
};
export function metrikaLabel(report:string,dimension:any):string{
 const name=dimension?.name;
 if(name===null||name===undefined||name==='')return 'Не определено';
 const dict=Object.hasOwn(categories,report)?categories[report]:undefined;
 if(!dict)return String(name); // User-defined UTM values and URLs must remain unchanged.
 const unspecified=translate(String(name),{'not specified':'Не указано','not defined':'Не определено','undefined':'Не определено','unknown':'Не определено','(not set)':'Не указано'});
 return translate(unspecified,dict);
}
