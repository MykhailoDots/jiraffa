import { useState, useEffect, useRef, useMemo, useCallback } from "react";

// ── TELEGRAM MINI APP ─────────────────────────────────────────────────────────
const tg = window?.Telegram?.WebApp ?? null;
const tgInit = () => { if (!tg) return; tg.ready(); tg.expand(); tg.enableClosingConfirmation?.(); };
const haptic = (type = "light") => tg?.HapticFeedback?.impactOccurred(type);
const tgColor = tg?.colorScheme; // 'dark' | 'light' | undefined

// ── STORAGE ───────────────────────────────────────────────────────────────────
const KEY = "giraffe_v3";
const save = d => { try { localStorage.setItem(KEY, btoa(unescape(encodeURIComponent(JSON.stringify(d))))); } catch(e){} };
const load = () => { try { const r = localStorage.getItem(KEY); return r ? JSON.parse(decodeURIComponent(escape(atob(r)))) : null; } catch(e) { return null; } };

// ── i18n ──────────────────────────────────────────────────────────────────────
const T = {
  ru: {
    appSub:"капсулы времени для себя", statFrozen:"заморожено", statOpen:"открыто", statTotal:"всего",
    tabAll:"Все", tabFrozen:"Заморожены", tabOpen:"Открыты", tabFriends:"Друзья", tabSettings:"Настройки",
    fabNew:"Новая капсула", emptyTitle:"Пусто", emptySub:"Создай первую капсулу —\nнапиши себе в будущее",
    badgeFrozen:"заморож.", badgeOpen:"открыта", cardBlur:"Сообщение заморожено до открытия",
    cardOpened:"✦ открылась", cardOpens:"откроется",
    sheetTitle:"Новая", sheetTitleEm:"капсула", sheetSub:"напиши себе в будущее",
    fldTitle:"Название", fldTitlePh:"Себе на день рождения...",
    fldMsg:"Сообщение", fldMsgPh:"Привет, будущий я...", fldWhen:"Когда открыть",
    fldPhoto:"Фото", fldPhotoHint:"Добавить фото", fldPhotoSub:"Будет доступно при открытии",
    btnFreeze:"Заморозить капсулу 🧊",
    quick:["1 нед","Месяц","3 мес","Год","На ДР"], quickDays:[7,30,90,365,null],
    quickFmt:d=>d?`через ${d} дн.`:"через год (ДР)",
    detailCreated:"Создана", detailOpened:"Открылась",
    bannerText:d=>`Открылась ${d} · сохрани этот момент`,
    lockedTitle:"Заморожено", lockedSub:"Откроется через",
    lockedDays:n=>n===1?"день":n<5?"дня":"дней", lockedLbl:"дней до открытия", progFrom:"создана",
    months:["Январь","Февраль","Март","Апрель","Май","Июнь","Июль","Август","Сентябрь","Октябрь","Ноябрь","Декабрь"],
    weekdays:["Пн","Вт","Ср","Чт","Пт","Сб","Вс"], calToday:"Сегодня",
    photoCount:n=>`${n} фото`,
    fldVisibility:"Видимость", visPublic:"Публичная", visPublicSub:"Друзья видят описание",
    visPrivate:"Приватная", visPrivateSub:"Никто кроме тебя не видит",
    fldPublicDesc:"Публичное описание", fldPublicDescPh:"Что увидят друзья...",
    fldSecret:"Скрыть от друзей", fldSecretSub:"Капсула полностью невидима для друзей",
    secretBadge:"личная",
    friendsTitle:"Друзья", friendsSub:"делись капсулами с друзьями",
    friendsEmpty:"Здесь пока никого нет", friendsEmptySub:"Добавь друзей чтобы делиться капсулами",
    addFriend:"Добавить друга", addFriendTitle:"Новый друг", addFriendPh:"Имя или @username", addFriendBtn:"Добавить",
    friendSince:"с", friendCapsules:n=>`${n} капсул${n===1?"а":n<5?"ы":""}`,
    myLink:"Моя ссылка", copyLink:"Скопировать", copied:"Скопировано!", pendingTitle:"Ожидают ответа",
    capBadgeOpen:"открыта", capBadgeFrozen:d=>`через ${d}д`,
    capPrivate:"приватная", capPublic:"публичная",
    privateCapTitle:"Личная капсула", privateCapSub:n=>`${n} сохранил эту капсулу только для себя`,
    settingsTitle:"Настройки", settingsSub:"персонализация приложения",
    sAppearance:"Внешний вид", sNotifs:"Уведомления", sPrivacy:"Приватность", sData:"Данные",
    sLang:"Язык", sTheme:"Тема", sThemeAuto:"Авто", sThemeDark:"Тёмная", sThemeLight:"Светлая",
    sNotifOpen:"Уведомление при открытии", sNotifRemind:"Напоминание за день",
    sPassLock:"Блокировка паролем", sBiometric:"Биометрия",
    sExport:"Экспорт данных", sImport:"Импорт данных",
    sClear:"Очистить все данные", sClearWarn:"Это действие нельзя отменить",
    sVersion:"Версия", sMadeWith:"Сделано с ❤️ для будущего тебя",
    pubDesc:"Публичное описание", author:"Автор",
  },
  en: {
    appSub:"time capsules for your future self", statFrozen:"frozen", statOpen:"opened", statTotal:"total",
    tabAll:"All", tabFrozen:"Frozen", tabOpen:"Opened", tabFriends:"Friends", tabSettings:"Settings",
    fabNew:"New capsule", emptyTitle:"Nothing here", emptySub:"Create your first capsule —\nwrite to your future self",
    badgeFrozen:"frozen", badgeOpen:"opened", cardBlur:"Message frozen until capsule opens",
    cardOpened:"✦ opened", cardOpens:"opens",
    sheetTitle:"New", sheetTitleEm:"capsule", sheetSub:"write to your future self",
    fldTitle:"Title", fldTitlePh:"For my birthday...",
    fldMsg:"Message", fldMsgPh:"Hey, future me...", fldWhen:"When to open",
    fldPhoto:"Photos", fldPhotoHint:"Add photo", fldPhotoSub:"Revealed when capsule opens",
    btnFreeze:"Freeze capsule 🧊",
    quick:["1 wk","Month","3 mo","Year","B-day"], quickDays:[7,30,90,365,null],
    quickFmt:d=>d?`in ${d} days`:"in a year (B-day)",
    detailCreated:"Created", detailOpened:"Opened",
    bannerText:d=>`Opened ${d} · treasure this moment`,
    lockedTitle:"Frozen", lockedSub:"Opens in",
    lockedDays:n=>n===1?"day":"days", lockedLbl:"days until opening", progFrom:"created",
    months:["January","February","March","April","May","June","July","August","September","October","November","December"],
    weekdays:["Mo","Tu","We","Th","Fr","Sa","Su"], calToday:"Today",
    photoCount:n=>`${n} photo${n>1?"s":""}`,
    fldVisibility:"Visibility", visPublic:"Public", visPublicSub:"Friends see description",
    visPrivate:"Private", visPrivateSub:"Only you can see this",
    fldPublicDesc:"Public description", fldPublicDescPh:"What friends see before it opens...",
    fldSecret:"Hide from friends", fldSecretSub:"Capsule is completely invisible to friends",
    secretBadge:"secret",
    friendsTitle:"Friends", friendsSub:"share capsules with friends",
    friendsEmpty:"No friends yet", friendsEmptySub:"Add friends to share capsules with them",
    addFriend:"Add friend", addFriendTitle:"New friend", addFriendPh:"Name or @username", addFriendBtn:"Add",
    friendSince:"since", friendCapsules:n=>`${n} capsule${n===1?"":"s"}`,
    myLink:"My invite link", copyLink:"Copy", copied:"Copied!", pendingTitle:"Pending",
    capBadgeOpen:"opened", capBadgeFrozen:d=>`in ${d}d`,
    capPrivate:"private", capPublic:"public",
    privateCapTitle:"Private capsule", privateCapSub:n=>`${n} kept this capsule just for themselves`,
    settingsTitle:"Settings", settingsSub:"personalize your experience",
    sAppearance:"Appearance", sNotifs:"Notifications", sPrivacy:"Privacy", sData:"Data",
    sLang:"Language", sTheme:"Theme", sThemeAuto:"Auto", sThemeDark:"Dark", sThemeLight:"Light",
    sNotifOpen:"Notify when capsule opens", sNotifRemind:"Remind me a day before",
    sPassLock:"Password lock", sBiometric:"Biometric unlock",
    sExport:"Export data", sImport:"Import data",
    sClear:"Clear all data", sClearWarn:"This action cannot be undone",
    sVersion:"Version", sMadeWith:"Made with ❤️ for your future self",
    pubDesc:"Public description", author:"Author",
  },
};

// ── HELPERS ───────────────────────────────────────────────────────────────────
const L = (val, lang) => val && typeof val === "object" ? (val[lang] ?? val.ru ?? val.en ?? "") : (val ?? "");

// ── DEFAULT DATA ──────────────────────────────────────────────────────────────
const DEFAULT_CAPS = [
  { id:1, emoji:"🎂", title:{ru:"Себе на день рождения",en:"For my birthday"}, body:{ru:"Привет, будущий я. Надеюсь, ты наконец решился — купил велик, позвонил маме. Я верю в тебя.",en:"Hey, future me. I hope you finally did it — got the bike, called mom. I believe in you."}, photos:[], createdAt:"01.03.2024", opensAt:"01.03.2025", daysLeft:0, progress:100, unlocked:true, visibility:"private", secret:false },
  { id:2, emoji:"📦", title:{ru:"Через месяц",en:"In a month"}, body:null, photos:[], createdAt:"01.02.2025", opensAt:"01.04.2025", daysLeft:28, progress:32, unlocked:false, visibility:"public", publicDesc:{ru:"Маленький эксперимент с собой",en:"A little self-experiment"}, secret:false },
  { id:3, emoji:"🎆", title:{ru:"Новый год 2026",en:"New Year 2026"}, body:null, photos:[], createdAt:"01.01.2025", opensAt:"01.01.2026", daysLeft:303, progress:17, unlocked:false, visibility:"private", secret:false },
  { id:4, emoji:"🤫", title:{ru:"Только для меня",en:"Just for me"}, body:{ru:"Это никто не увидит. Здесь можно писать всё.",en:"No one will see this. Write anything here."}, photos:[], createdAt:"04.03.2025", opensAt:"04.03.2026", daysLeft:365, progress:1, unlocked:false, visibility:"private", secret:true },
];
const DEFAULT_FRIENDS = [
  { id:1, name:"Саша", username:"@sasha_m", avatar:"S", color:"#7C6FFF", since:"Янв 2025", pending:false,
    caps:[
      { id:101, emoji:"🏔", title:"Поход в горы", publicDesc:{ru:"Воспоминание об июльском походе на Алтай",en:"Memory from July Altai hiking trip"}, body:{ru:"Это был лучший поход в моей жизни. Ты помнишь, как мы сидели у костра и смотрели на звёзды? Я хочу, чтобы ты никогда не забывал это чувство.",en:"This was the best hike of my life. Remember sitting by the fire watching stars? Never forget that feeling."}, opensAt:"01.07.2026", daysLeft:119, progress:12, unlocked:false, visibility:"public" },
      { id:102, emoji:"🎸", title:"Первый концерт", publicDesc:{ru:"Что-то личное про музыку",en:"Something personal about music"}, body:{ru:"Ты наконец-то выступил. Я так горжусь тобой.",en:"You finally performed. I'm so proud of you."}, opensAt:"15.03.2025", daysLeft:0, progress:100, unlocked:true, visibility:"private" },
      { id:103, emoji:"🎓", title:"После защиты", publicDesc:{ru:"Письмо на день защиты диплома",en:"Letter for graduation day"}, body:null, opensAt:"15.06.2025", daysLeft:103, progress:55, unlocked:false, visibility:"public" },
      { id:104, emoji:"🥂", title:"Новый год 2025", publicDesc:{ru:"Тост за себя из прошлого",en:"A toast from my past self"}, body:{ru:"Надеюсь, ты встретил новый год так, как и мечтал.",en:"Hope you rang in the new year just like you dreamed."}, opensAt:"01.01.2025", daysLeft:0, progress:100, unlocked:true, visibility:"public" },
    ]
  },
  { id:2, name:"Катя", username:"@katya_v", avatar:"K", color:"#F472B6", since:"Фев 2025", pending:false,
    caps:[
      { id:201, emoji:"🌸", title:"Следующая весна", publicDesc:{ru:"Письмо себе на следующую весну",en:"Letter to myself next spring"}, body:null, opensAt:"01.03.2026", daysLeft:362, progress:3, unlocked:false, visibility:"public" },
      { id:202, emoji:"✈️", title:"Из Парижа с любовью", publicDesc:{ru:"Написала прямо в аэропорту Шарля де Голля",en:"Written right at Charles de Gaulle airport"}, body:{ru:"Я сижу в аэропорту и думаю о том, как сильно изменилась за эту поездку. Надеюсь, ты помнишь это ощущение лёгкости.",en:"I'm at the airport thinking about how much this trip changed me. I hope you still feel that lightness."}, opensAt:"01.06.2025", daysLeft:0, progress:100, unlocked:true, visibility:"public" },
      { id:203, emoji:"🎨", title:"Когда закончу проект", publicDesc:{ru:"Про творческий проект",en:"About a creative project"}, body:null, opensAt:"30.09.2025", daysLeft:210, progress:18, unlocked:false, visibility:"public" },
      { id:204, emoji:"💌", title:"Секрет", publicDesc:null, body:{ru:"Это только для меня.",en:"This one's just for me."}, opensAt:"14.02.2026", daysLeft:317, progress:8, unlocked:false, visibility:"private" },
    ]
  },
  { id:3, name:"Денис", username:"@denis_k", avatar:"D", color:"#34D399", since:"", pending:true, caps:[] },
];
const DEFAULT_SETTINGS = { lang:"ru", theme:"auto", notifOpen:true, notifRemind:false, passLock:false, biometric:false };

// ── STYLES ────────────────────────────────────────────────────────────────────
const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Instrument+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap');
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent;-webkit-font-smoothing:antialiased;}
:root{
  --bg:#080809;--card:rgba(255,255,255,0.045);--border:rgba(255,255,255,0.09);
  --t1:#F2F0ED;--t2:rgba(242,240,237,0.5);--t3:rgba(242,240,237,0.25);
  --ice:#A8D4F5;--ice2:#6BB8F0;--ice-g:rgba(107,184,240,0.12);
  --grn:#9EF5C8;--grn-g:rgba(158,245,200,0.10);
  --srf:#0e0e10;--srf2:rgba(255,255,255,0.04);
  --nav-bg:rgba(8,8,9,0.97);
  --orb1:rgba(26,74,110,0.7);--orb2:rgba(13,61,46,0.6);--orb3:rgba(42,32,10,0.8);
}
.app.light{
  --bg:#F0EEF0;--card:rgba(255,255,255,0.8);--border:rgba(0,0,0,0.08);
  --t1:#1a1a1a;--t2:rgba(26,26,26,0.55);--t3:rgba(26,26,26,0.3);
  --ice:#1668B0;--ice2:#1A7FD4;--ice-g:rgba(26,127,212,0.1);
  --grn:#15803d;--grn-g:rgba(21,128,61,0.1);
  --srf:#FFFFFF;--srf2:rgba(0,0,0,0.04);
  --nav-bg:rgba(240,238,240,0.97);
  --orb1:rgba(168,212,245,0.5);--orb2:rgba(158,245,200,0.4);--orb3:rgba(255,220,150,0.4);
}
html,body{background:var(--bg);overflow-x:hidden;}
.app{font-family:'Instrument Sans',sans-serif;background:var(--bg);min-height:100svh;max-width:430px;margin:0 auto;color:var(--t1);overflow-x:hidden;position:relative;transition:background 0.3s;}

/* ORBS */
.orb{position:fixed;border-radius:50%;filter:blur(80px);pointer-events:none;z-index:0;}
.orb-1{width:320px;height:320px;background:radial-gradient(circle,var(--orb1) 0%,transparent 70%);top:-100px;right:-80px;animation:o1 10s ease-in-out infinite;}
.orb-2{width:240px;height:240px;background:radial-gradient(circle,var(--orb2) 0%,transparent 70%);bottom:25%;left:-80px;animation:o2 13s ease-in-out infinite;}
.orb-3{width:180px;height:180px;background:radial-gradient(circle,var(--orb3) 0%,transparent 70%);top:50%;right:-50px;animation:o3 8s ease-in-out infinite;}
@keyframes o1{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(-18px,28px) scale(1.07)}}
@keyframes o2{0%,100%{transform:translate(0,0)}50%{transform:translate(14px,-22px) scale(1.05)}}
@keyframes o3{0%,100%{transform:translate(0,0)}50%{transform:translate(-8px,18px)}}

/* LAYOUT */
.page{position:relative;z-index:1;padding-bottom:130px;}
.hdr{padding:54px 20px 0;}
.hdr-row{display:flex;justify-content:space-between;align-items:flex-start;}
.hdr-right{display:flex;flex-direction:column;align-items:flex-end;gap:8px;}
.app-title{font-family:'Syne',sans-serif;font-size:44px;font-weight:800;letter-spacing:-2.5px;line-height:0.95;}
.app-title .dot{background:linear-gradient(135deg,var(--ice),var(--grn));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
.app-sub{font-size:12px;color:var(--t3);margin-top:7px;}
.avatar{width:44px;height:44px;border-radius:14px;background:var(--card);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:22px;}

/* LANG SWITCH */
.lang-sw{display:flex;background:var(--srf2);border:1px solid var(--border);border-radius:100px;padding:3px;gap:2px;}
.lang-btn{padding:5px 11px;border-radius:100px;border:none;font-family:'Syne',sans-serif;font-size:12px;font-weight:700;cursor:pointer;transition:all 0.18s;background:transparent;color:var(--t3);}
.lang-btn.on{background:var(--t1);color:var(--bg);}

/* STATS */
.stats{display:flex;gap:9px;margin-top:20px;}
.stat{flex:1;background:var(--card);border-radius:16px;padding:13px 14px;border:1px solid var(--border);backdrop-filter:blur(20px);}
.stat-n{font-family:'Syne',sans-serif;font-size:26px;font-weight:800;letter-spacing:-1.2px;line-height:1;}
.stat-n.c-ice{color:var(--ice2);}
.stat-n.c-grn{color:var(--grn);}
.stat-l{font-size:10px;color:var(--t3);margin-top:3px;text-transform:uppercase;letter-spacing:0.6px;}

/* PILL TABS */
.pills{display:flex;gap:5px;padding:14px 20px 0;overflow-x:auto;scrollbar-width:none;}
.pills::-webkit-scrollbar{display:none;}
.pill{padding:7px 14px;border-radius:100px;font-size:13px;font-weight:500;cursor:pointer;border:1px solid var(--border);transition:all 0.16s;white-space:nowrap;background:transparent;color:var(--t3);}
.pill.on{background:var(--t1);color:var(--bg);border-color:var(--t1);}
.fpill{padding:6px 12px;border-radius:100px;font-size:12px;font-weight:500;cursor:pointer;border:1px solid transparent;transition:all 0.16s;white-space:nowrap;background:transparent;color:var(--t3);}
.fpill.on{background:var(--srf2);color:var(--t1);border-color:var(--border);}

/* LIST */
.list{padding:12px 14px 0;display:flex;flex-direction:column;gap:10px;}

/* CARD */
.card{background:var(--card);border:1px solid var(--border);border-radius:20px;cursor:pointer;position:relative;overflow:hidden;backdrop-filter:blur(24px);transition:transform 0.13s,opacity 0.13s;animation:cin 0.32s cubic-bezier(0.22,1,0.36,1) both;}
.card:active{transform:scale(0.974);opacity:0.85;}
@keyframes cin{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
.card.frozen{border-color:rgba(107,184,240,0.2);}
.card.frozen::after{content:'';position:absolute;top:-50%;left:-80%;width:45%;height:200%;background:linear-gradient(105deg,transparent,rgba(168,212,245,0.06),transparent);animation:shim 5s ease-in-out infinite;pointer-events:none;}
@keyframes shim{0%{left:-80%}100%{left:180%}}
.card.opened{border-color:rgba(158,245,200,0.2);}
.card.secret-card{border-color:rgba(200,200,200,0.15);}
.card-thumb{width:100%;height:140px;object-fit:cover;display:block;border-radius:18px 18px 0 0;}
.card-thumb-blur{width:100%;height:140px;border-radius:18px 18px 0 0;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;}
.card-thumb-blur img{width:100%;height:100%;object-fit:cover;}
.card-thumb-blur .bl{position:absolute;inset:0;backdrop-filter:blur(14px);background:rgba(8,8,9,0.45);}
.card-thumb-lock{position:absolute;z-index:1;font-size:28px;}
.card-in{padding:14px 17px 16px;}
.card-top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:9px;gap:8px;}
.card-tl{display:flex;align-items:flex-start;gap:9px;flex:1;min-width:0;}
.card-em{font-size:21px;flex-shrink:0;margin-top:1px;}
.card-name{font-family:'Syne',sans-serif;font-size:15px;font-weight:700;letter-spacing:-0.3px;color:var(--t1);line-height:1.25;}
.badge{display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:600;letter-spacing:0.4px;text-transform:uppercase;padding:4px 8px;border-radius:100px;flex-shrink:0;}
.badge.ice{color:var(--ice2);background:var(--ice-g);border:1px solid rgba(107,184,240,0.22);}
.badge.grn{color:var(--grn);background:var(--grn-g);border:1px solid rgba(158,245,200,0.22);}
.badge.sec{color:var(--t3);background:var(--srf2);border:1px solid var(--border);}
.card-prev{font-size:13px;color:var(--t2);line-height:1.6;margin-bottom:13px;padding-left:30px;}
.card-prev.blur{filter:blur(4px);user-select:none;color:var(--t3);font-style:italic;}
.card-foot{padding-left:30px;display:flex;flex-direction:column;gap:7px;}
.prog{width:100%;height:3px;background:var(--srf2);border-radius:100px;overflow:hidden;}
.prog-f{height:100%;border-radius:100px;background:linear-gradient(90deg,var(--ice2),var(--ice));transition:width 1.2s cubic-bezier(0.4,0,0.2,1);}
.card-dt{font-size:11px;color:var(--t3);display:flex;justify-content:space-between;}

/* COUNT ANIM */
.cnt{display:inline-block;animation:cpop 0.4s cubic-bezier(0.22,1,0.36,1);}
@keyframes cpop{from{transform:scale(1.4);opacity:0.4}to{transform:scale(1);opacity:1}}

/* FAB */
.fab{position:fixed;bottom:88px;left:50%;transform:translateX(-50%);width:calc(100% - 32px);max-width:398px;height:56px;border-radius:18px;background:var(--t1);border:none;color:var(--bg);font-family:'Syne',sans-serif;font-size:15px;font-weight:700;letter-spacing:-0.3px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:9px;z-index:90;box-shadow:0 8px 32px rgba(0,0,0,0.45);transition:all 0.14s;}
.fab:active{transform:translateX(-50%) scale(0.97);}

/* NAV BAR */
.nav-bar{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;z-index:95;background:var(--nav-bg);backdrop-filter:blur(20px);border-top:1px solid var(--border);padding:10px 20px 24px;display:flex;justify-content:space-around;align-items:center;}
.nav-btn{background:none;border:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;padding:4px 16px;border-radius:10px;transition:all 0.14s;opacity:0.35;}
.nav-btn.on{opacity:1;}
.nav-btn svg{transition:color 0.14s;}
.nav-lbl{font-size:9px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;color:var(--t1);font-family:'Syne',sans-serif;}

/* BOTTOM SHEET */
.backdrop{position:fixed;inset:0;background:rgba(0,0,0,0.6);backdrop-filter:blur(8px);z-index:200;animation:bdin 0.18s ease;}
.app.light .backdrop{background:rgba(0,0,0,0.4);}
@keyframes bdin{from{opacity:0}to{opacity:1}}
.sheet{position:absolute;bottom:0;left:0;right:0;background:var(--srf);border-radius:26px 26px 0 0;border-top:1px solid var(--border);animation:sup 0.28s cubic-bezier(0.32,0.72,0,1);max-height:94svh;overflow-y:auto;}
@keyframes sup{from{transform:translateY(100%)}to{transform:translateY(0)}}
.hdl{width:32px;height:3px;background:var(--border);border-radius:100px;margin:13px auto 0;}
.sh-in{padding:20px 20px 0;}
.sh-hd{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px;}
.sh-tit{font-family:'Syne',sans-serif;font-size:26px;font-weight:800;letter-spacing:-0.8px;color:var(--t1);}
.sh-tit em{font-style:normal;color:var(--ice2);}
.sh-sub{font-size:13px;color:var(--t3);margin-top:3px;}
.xbtn{width:34px;height:34px;border-radius:10px;background:var(--srf2);border:1px solid var(--border);color:var(--t2);display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:all 0.1s;}
.xbtn:active{transform:scale(0.88);}
.fld{margin-bottom:17px;}
.flbl{font-size:10px;font-weight:600;letter-spacing:0.8px;text-transform:uppercase;color:var(--t3);display:block;margin-bottom:8px;}
.fi,.ft{width:100%;background:var(--srf2);border:1px solid var(--border);border-radius:14px;padding:13px 15px;color:var(--t1);font-family:'Instrument Sans',sans-serif;font-size:15px;outline:none;transition:border-color 0.14s,box-shadow 0.14s;appearance:none;}
.fi:focus,.ft:focus{border-color:rgba(107,184,240,0.38);box-shadow:0 0 0 3px var(--ice-g);}
.fi::placeholder,.ft::placeholder{color:var(--t3);}
.ft{resize:none;line-height:1.65;min-height:102px;}
.qwrap{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:11px;}
.qbtn{padding:8px 13px;border-radius:100px;border:1px solid var(--border);background:transparent;color:var(--t2);font-family:'Instrument Sans',sans-serif;font-size:13px;font-weight:500;cursor:pointer;transition:all 0.12s;}
.qbtn.on{background:var(--ice-g);border-color:rgba(107,184,240,0.3);color:var(--ice2);}
.qbtn:active{transform:scale(0.94);}
.btnfr{width:100%;padding:15px;background:var(--t1);border:none;border-radius:14px;color:var(--bg);font-family:'Syne',sans-serif;font-size:16px;font-weight:700;cursor:pointer;transition:all 0.14s;margin-top:4px;}
.btnfr:active{transform:scale(0.98);opacity:0.88;}
.btnfr:disabled{opacity:0.28;cursor:not-allowed;}

/* VISIBILITY SELECTOR */
.vis-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
.vis-opt{padding:12px 14px;border-radius:14px;border:1px solid var(--border);background:var(--srf2);cursor:pointer;transition:all 0.14s;text-align:left;}
.vis-opt.on{border-color:rgba(107,184,240,0.35);background:var(--ice-g);}
.vis-tit{font-size:13px;font-weight:600;color:var(--t1);margin-bottom:3px;}
.vis-opt.on .vis-tit{color:var(--ice2);}
.vis-sub{font-size:10px;color:var(--t3);line-height:1.4;}
.dot-pub{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--grn);margin-right:5px;vertical-align:middle;}
.dot-prv{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--t3);margin-right:5px;vertical-align:middle;}
/* Secret toggle */
.secret-row{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:var(--srf2);border:1px solid var(--border);border-radius:14px;margin-top:8px;cursor:pointer;}
.secret-row.on{border-color:rgba(200,200,200,0.25);background:rgba(200,200,200,0.05);}
.secret-info{flex:1;}
.secret-lbl{font-size:13px;font-weight:600;color:var(--t1);}
.secret-sub{font-size:10px;color:var(--t3);margin-top:2px;}

/* TOGGLE */
.tog{width:44px;height:26px;border-radius:100px;position:relative;cursor:pointer;transition:background 0.2s;border:none;flex-shrink:0;}
.tog.on{background:var(--ice2);}
.tog.off{background:var(--border);}
.tog-th{position:absolute;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left 0.2s cubic-bezier(0.32,0.72,0,1);}
.tog.on .tog-th{left:21px;}
.tog.off .tog-th{left:3px;}

/* CALENDAR */
.cal{background:var(--srf2);border:1px solid var(--border);border-radius:16px;overflow:hidden;}
.cal-hd{display:flex;align-items:center;justify-content:space-between;padding:14px 16px 10px;}
.cal-mo{font-family:'Syne',sans-serif;font-size:15px;font-weight:700;letter-spacing:-0.3px;color:var(--t1);}
.cal-nav{width:32px;height:32px;border-radius:10px;background:var(--srf2);border:1px solid var(--border);color:var(--t2);display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all 0.12s;}
.cal-wds{display:grid;grid-template-columns:repeat(7,1fr);padding:0 10px 6px;}
.cal-wd{text-align:center;font-size:10px;font-weight:600;letter-spacing:0.5px;text-transform:uppercase;color:var(--t3);padding:4px 0;}
.cal-days{display:grid;grid-template-columns:repeat(7,1fr);padding:0 10px 12px;gap:2px;}
.cal-day{aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:10px;font-size:13px;font-weight:500;cursor:pointer;transition:all 0.12s;color:var(--t2);position:relative;}
.cal-day.other{color:var(--t3);}
.cal-day.today{color:var(--ice2);font-weight:700;}
.cal-day.today::after{content:'';position:absolute;bottom:4px;left:50%;transform:translateX(-50%);width:4px;height:4px;border-radius:50%;background:var(--ice2);}
.cal-day.sel{background:var(--ice2);color:#fff !important;font-weight:700;}
.cal-day.sel::after{display:none;}
.cal-day.past{color:var(--t3);opacity:0.4;cursor:default;}
.cal-today-btn{display:flex;justify-content:center;padding:0 10px 12px;}
.cal-tp{padding:7px 20px;border-radius:100px;background:var(--srf2);border:1px solid var(--border);color:var(--t3);font-size:12px;cursor:pointer;}

/* PHOTO UPLOAD */
.pz{border:1.5px dashed var(--border);border-radius:16px;padding:20px;display:flex;flex-direction:column;align-items:center;gap:8px;cursor:pointer;transition:all 0.18s;background:var(--srf2);}
.pz.drag,.pz:active{background:var(--ice-g);border-color:rgba(168,212,245,0.4);}
.pgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}
.pi{position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;}
.pi img{width:100%;height:100%;object-fit:cover;display:block;}
.pi-rm{position:absolute;top:5px;right:5px;width:22px;height:22px;border-radius:50%;background:rgba(0,0,0,0.7);border:none;color:#fff;font-size:12px;display:flex;align-items:center;justify-content:center;cursor:pointer;}
.pi-add{aspect-ratio:1;border-radius:12px;border:1.5px dashed var(--border);background:var(--srf2);display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--t3);font-size:22px;}

/* DETAIL SCREEN (renders at app level = covers nav) */
.detail{position:fixed;inset:0;max-width:430px;margin:0 auto;background:var(--bg);z-index:300;overflow-y:auto;animation:dslide 0.24s cubic-bezier(0.32,0.72,0,1);}
@keyframes dslide{from{transform:translateX(40px);opacity:0}to{transform:translateX(0);opacity:1}}
.d-orb{position:fixed;border-radius:50%;filter:blur(90px);pointer-events:none;opacity:0.5;top:-70px;right:-90px;width:320px;height:320px;}
.d-hd{padding:52px 20px 18px;display:flex;align-items:center;gap:12px;position:relative;z-index:1;}
.bbtn{width:40px;height:40px;border-radius:12px;background:var(--card);border:1px solid var(--border);color:var(--t1);display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;backdrop-filter:blur(14px);transition:all 0.12s;}
.bbtn:active{transform:scale(0.88);}
.d-title{font-family:'Syne',sans-serif;font-size:19px;font-weight:800;letter-spacing:-0.5px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--t1);}
.d-sub{font-size:11px;color:var(--t3);margin-top:1px;display:flex;align-items:center;gap:4px;}
.dbody{padding:0 20px 60px;position:relative;z-index:1;}
.ddiv{height:1px;background:var(--border);margin-bottom:26px;}
.lcenter{display:flex;flex-direction:column;align-items:center;text-align:center;padding:32px 16px;}
.bigemoji{font-size:76px;line-height:1;margin-bottom:22px;animation:bfl 3.5s ease-in-out infinite;}
@keyframes bfl{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-10px) rotate(3deg)}}
.lktit{font-family:'Syne',sans-serif;font-size:32px;font-weight:800;letter-spacing:-1.2px;margin-bottom:8px;color:var(--t1);}
.lksub{font-size:15px;color:var(--t2);line-height:1.65;margin-bottom:28px;}
.lksub strong{color:var(--ice2);}
.dayscell{width:100%;background:var(--ice-g);border:1px solid rgba(107,184,240,0.18);border-radius:20px;padding:22px;margin-bottom:16px;}
.daysnum{font-family:'Syne',sans-serif;font-size:60px;font-weight:800;letter-spacing:-3.5px;color:var(--ice2);line-height:1;}
.dayslbl{font-size:11px;color:var(--t3);text-transform:uppercase;letter-spacing:1px;margin-top:4px;}
.pmeta{display:flex;justify-content:space-between;font-size:11px;color:var(--t3);margin-bottom:8px;}
.obanner{display:flex;align-items:center;gap:10px;background:var(--grn-g);border:1px solid rgba(158,245,200,0.2);border-radius:14px;padding:13px 15px;margin-bottom:26px;font-size:13px;color:var(--grn);font-weight:500;}
.msgblock{background:var(--card);border:1px solid var(--border);border-radius:18px;padding:22px 19px;}
.msgtxt{font-family:'Instrument Sans',sans-serif;font-size:17px;font-style:italic;color:var(--t1);line-height:1.82;}
.metarow{display:flex;gap:9px;margin-top:18px;}
.mchip{flex:1;background:var(--card);border:1px solid var(--border);border-radius:12px;padding:11px 13px;}
.mcl{font-size:10px;color:var(--t3);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px;}
.mcv{font-size:13px;color:var(--t2);font-weight:500;}
.photogrid2{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:10px;}
.pg2-img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:14px;display:block;}
.pg2-blur{width:100%;aspect-ratio:1;border-radius:14px;overflow:hidden;position:relative;}
.pg2-blur img{width:100%;height:100%;object-fit:cover;filter:blur(14px);transform:scale(1.1);}
.pg2-blur::after{content:'🔒';position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:28px;background:rgba(0,0,0,0.25);}

/* SECRET CAPSULE DETAIL */
.secret-detail{text-align:center;padding:48px 24px;}
.secret-detail-icon{font-size:64px;margin-bottom:20px;animation:bfl 3.5s ease-in-out infinite;}
.secret-detail-tit{font-family:'Syne',sans-serif;font-size:24px;font-weight:800;letter-spacing:-0.5px;margin-bottom:10px;color:var(--t1);}
.secret-detail-sub{font-size:14px;color:var(--t3);line-height:1.6;}

/* FRIENDS PAGE */
.pg-body{padding:0 16px 0;}
.invite-card{background:linear-gradient(135deg,var(--ice-g),var(--grn-g));border:1px solid rgba(168,212,245,0.2);border-radius:18px;padding:16px;margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;gap:12px;}
.inv-lbl{font-size:11px;color:var(--t3);text-transform:uppercase;letter-spacing:0.6px;margin-bottom:4px;}
.inv-link{font-size:13px;color:var(--ice2);font-weight:500;}
.copy-btn{padding:8px 14px;border-radius:100px;background:var(--ice-g);border:1px solid rgba(168,212,245,0.25);color:var(--ice2);font-family:'Instrument Sans',sans-serif;font-size:12px;font-weight:600;cursor:pointer;transition:all 0.12s;white-space:nowrap;flex-shrink:0;}
.copy-btn.coped{color:var(--grn);background:var(--grn-g);border-color:rgba(158,245,200,0.25);}
.sec-lbl{font-size:10px;font-weight:600;letter-spacing:0.8px;text-transform:uppercase;color:var(--t3);margin-bottom:12px;padding:0 2px;}
.fc{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:14px 16px;display:flex;align-items:center;gap:12px;backdrop-filter:blur(20px);}
.fc.top{border-radius:16px 16px 0 0;border-bottom:none;}
.fc.only{border-radius:16px;}
.avi{width:44px;height:44px;border-radius:13px;display:flex;align-items:center;justify-content:center;font-family:'Syne',sans-serif;font-size:17px;font-weight:800;color:#fff;flex-shrink:0;}
.fi-info{flex:1;min-width:0;}
.fi-name{font-family:'Syne',sans-serif;font-size:15px;font-weight:700;letter-spacing:-0.3px;color:var(--t1);}
.fi-meta{font-size:11px;color:var(--t3);margin-top:2px;}
.f-pend{display:inline-flex;align-items:center;gap:4px;font-size:10px;color:rgba(200,255,71,0.9);background:rgba(200,255,71,0.08);border:1px solid rgba(200,255,71,0.2);border-radius:100px;padding:3px 8px;font-weight:600;text-transform:uppercase;}
.frm{width:30px;height:30px;border-radius:9px;background:var(--srf2);border:1px solid var(--border);color:var(--t3);display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:14px;transition:all 0.12s;flex-shrink:0;}
.frm:active{background:rgba(255,60,60,0.1);border-color:rgba(255,60,60,0.2);color:#ff6060;}
/* FRIEND CAP CARDS (inside friend row) */
.f-caps{background:var(--srf2);border:1px solid var(--border);border-top:none;border-radius:0 0 16px 16px;padding:8px 10px 10px;}
.fcc{display:flex;align-items:flex-start;gap:10px;padding:10px 10px;border-radius:12px;cursor:pointer;transition:background 0.12s;border:1px solid transparent;}
.fcc:active{background:var(--card);}
.fcc.fcc-open{background:var(--grn-g);border-color:rgba(158,245,200,0.1);}
.fcc.fcc-frozen{background:var(--ice-g);border-color:rgba(107,184,240,0.08);}
.fcc+.fcc{margin-top:4px;}
.fcc-em{font-size:17px;flex-shrink:0;margin-top:1px;}
.fcc-info{flex:1;min-width:0;}
.fcc-tit{font-family:'Syne',sans-serif;font-size:13px;font-weight:700;letter-spacing:-0.2px;color:var(--t1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.fcc-desc{font-size:11px;color:var(--t3);margin-top:2px;line-height:1.4;}
.fcc-body{font-size:11px;color:var(--t2);margin-top:2px;font-style:italic;line-height:1.4;}
.fcc-blur{font-size:11px;color:var(--t3);margin-top:2px;filter:blur(3px);user-select:none;}
.fcc-meta{display:flex;align-items:center;gap:5px;margin-top:5px;}
.fcc-badge{font-size:9px;font-weight:700;letter-spacing:0.4px;text-transform:uppercase;padding:3px 7px;border-radius:100px;}
.fcc-badge.open{color:var(--grn);background:var(--grn-g);border:1px solid rgba(158,245,200,0.2);}
.fcc-badge.frozen{color:var(--ice2);background:var(--ice-g);border:1px solid rgba(107,184,240,0.2);}
.fcc-vis{font-size:9px;font-weight:600;color:var(--t3);text-transform:uppercase;}
.fcc-prog{width:100%;height:2px;background:var(--border);border-radius:100px;overflow:hidden;margin:5px 0 3px;}
.fcc-prog-f{height:100%;border-radius:100px;background:linear-gradient(90deg,var(--ice2),var(--ice));}
.fe-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:50px 32px;text-align:center;}

/* SETTINGS */
.sg-body{padding:0 16px 0;}
.sg-sec{margin-bottom:24px;}
.sg-sec-lbl{font-size:10px;font-weight:600;letter-spacing:0.8px;text-transform:uppercase;color:var(--t3);margin-bottom:8px;padding:0 4px;}
.sr{background:var(--card);border:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;padding:14px 16px;backdrop-filter:blur(20px);transition:background 0.12s;}
.sr:first-child{border-radius:16px 16px 0 0;}
.sr:last-child{border-radius:0 0 16px 16px;}
.sr:only-child{border-radius:16px;}
.sr+.sr{border-top:none;}
.sr:active{background:var(--srf2);}
.sr-lbl{font-size:14px;color:var(--t1);font-weight:500;}
.sr-sub{font-size:11px;color:var(--t3);margin-top:2px;}
.theme-segs{display:flex;background:var(--srf2);border-radius:10px;padding:3px;gap:2px;}
.tseg{padding:5px 9px;border-radius:8px;font-size:12px;font-weight:500;cursor:pointer;transition:all 0.14s;border:none;color:var(--t3);background:transparent;}
.tseg.on{background:var(--card);color:var(--t1);}
.danger-btn{width:100%;padding:14px;background:rgba(255,60,60,0.06);border:1px solid rgba(255,60,60,0.15);border-radius:14px;color:#ff6b6b;font-family:'Instrument Sans',sans-serif;font-size:15px;font-weight:500;cursor:pointer;transition:all 0.14s;display:flex;align-items:center;justify-content:center;gap:8px;}
.sg-footer{text-align:center;padding:24px 0;color:var(--t3);font-size:12px;line-height:2;}

/* EMPTY STATE */
.empty{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:80px 32px;text-align:center;}
.empty-e{font-size:48px;margin-bottom:16px;}
.empty-t{font-family:'Syne',sans-serif;font-size:22px;font-weight:800;letter-spacing:-0.5px;margin-bottom:8px;color:var(--t1);}
.empty-s{font-size:14px;color:var(--t3);line-height:1.6;white-space:pre-line;}
*{scrollbar-width:none;}
::-webkit-scrollbar{display:none;}
`;

// ── INJECT STYLES ─────────────────────────────────────────────────────────────
const injectStyles = () => {
  if (document.getElementById("g-st")) return;
  const s = document.createElement("style");
  s.id = "g-st"; s.textContent = STYLES;
  document.head.appendChild(s);
};

// ── ANIMATED NUMBER ───────────────────────────────────────────────────────────
function Num({ value }) {
  const [v, setV] = useState(0);
  const [k, setK] = useState(0);
  const raf = useRef();
  useEffect(() => {
    const n = Number(value) || 0;
    if (!n) { setV(0); return; }
    const t0 = performance.now();
    const run = now => {
      const p = Math.min((now - t0) / 600, 1);
      setV(Math.round(n * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf.current = requestAnimationFrame(run);
    };
    raf.current = requestAnimationFrame(run);
    setK(k => k + 1);
    return () => cancelAnimationFrame(raf.current);
  }, [value]);
  return <span key={k} className="cnt">{v}</span>;
}

// ── ICONS ─────────────────────────────────────────────────────────────────────
const IcoBack    = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>;
const IcoX       = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const IcoPlus    = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const IcoSnow    = ({s=11}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><polyline points="6 6 12 2 18 6"/><polyline points="6 18 12 22 18 18"/><polyline points="2 6 6 12 2 18"/><polyline points="22 6 18 12 22 18"/></svg>;
const IcoChk     = ({s=10}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
const IcoStar    = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>;
const IcoChevL   = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>;
const IcoChevR   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>;
const IcoImg     = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>;
const IcoTrash   = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>;
const NavCapsule = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>;
const NavFriends = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="7" r="3.5"/><path d="M2 21v-1.5A5.5 5.5 0 0 1 7.5 14h3A5.5 5.5 0 0 1 16 19.5V21"/><circle cx="18" cy="8" r="2.5"/><path d="M18.5 13.5c1.5.3 3 1.5 3 3.5v.5"/></svg>;
const NavSettings= () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>;

// ── CALENDAR ─────────────────────────────────────────────────────────────────
function Calendar({ value, onChange, lang }) {
  const t = T[lang];
  const today = new Date(); today.setHours(0,0,0,0);
  const [view, setView] = useState({ y: (value||today).getFullYear(), m: (value||today).getMonth() });
  const prev = () => setView(v => v.m===0 ? {y:v.y-1,m:11} : {y:v.y,m:v.m-1});
  const next = () => setView(v => v.m===11 ? {y:v.y+1,m:0} : {y:v.y,m:v.m+1});
  const first = new Date(view.y, view.m, 1);
  let dow = first.getDay(); dow = dow===0?6:dow-1;
  const dim = new Date(view.y, view.m+1, 0).getDate();
  const diPrev = new Date(view.y, view.m, 0).getDate();
  const cells = [];
  for (let i=dow-1;i>=0;i--) cells.push({d:diPrev-i,o:true});
  for (let d=1;d<=dim;d++) cells.push({d,o:false});
  while(cells.length%7) cells.push({d:cells.length-dim-dow+1,o:true});
  const isSel = c => !c.o&&value&&value.getFullYear()===view.y&&value.getMonth()===view.m&&value.getDate()===c.d;
  const isToday = c => !c.o&&today.getFullYear()===view.y&&today.getMonth()===view.m&&today.getDate()===c.d;
  const isPast  = c => !c.o&&new Date(view.y,view.m,c.d)<today;
  return (
    <div className="cal">
      <div className="cal-hd">
        <button className="cal-nav" onClick={prev}><IcoChevL/></button>
        <span className="cal-mo">{t.months[view.m]} {view.y}</span>
        <button className="cal-nav" onClick={next}><IcoChevR/></button>
      </div>
      <div className="cal-wds">{t.weekdays.map(w=><div key={w} className="cal-wd">{w}</div>)}</div>
      <div className="cal-days">
        {cells.map((c,i)=>(
          <div key={i} className={["cal-day",c.o?"other":"",isToday(c)?"today":"",isSel(c)?"sel":"",isPast(c)?"past":""].filter(Boolean).join(" ")}
            onClick={()=>{ if(!c.o&&!isPast(c)){ haptic(); onChange(new Date(view.y,view.m,c.d)); } }}>{c.d}
          </div>
        ))}
      </div>
      <div className="cal-today-btn">
        <button className="cal-tp" onClick={()=>{ setView({y:today.getFullYear(),m:today.getMonth()}); onChange(today); }}>{t.calToday}</button>
      </div>
    </div>
  );
}

// ── PHOTO UPLOAD ──────────────────────────────────────────────────────────────
function PhotoUpload({ photos, setPhotos, lang }) {
  const t = T[lang], ref = useRef(), [drag, setDrag] = useState(false);
  const process = files => Array.from(files).filter(f=>f.type.startsWith("image/")).forEach(f=>{ const r=new FileReader(); r.onload=e=>setPhotos(p=>[...p,e.target.result].slice(0,6)); r.readAsDataURL(f); });
  if (!photos.length) return (
    <>
      <div className={`pz${drag?" drag":""}`} onClick={()=>ref.current.click()} onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);process(e.dataTransfer.files);}}>
        <span style={{fontSize:28}}>📸</span>
        <span style={{fontSize:14,fontWeight:500,color:"var(--t2)"}}>{t.fldPhotoHint}</span>
        <span style={{fontSize:11,color:"var(--t3)"}}>{t.fldPhotoSub}</span>
      </div>
      <input ref={ref} type="file" accept="image/*" multiple style={{display:"none"}} onChange={e=>process(e.target.files)}/>
    </>
  );
  return (
    <>
      <div className="pgrid">
        {photos.map((src,i)=><div key={i} className="pi"><img src={src} alt=""/><button className="pi-rm" onClick={()=>setPhotos(p=>p.filter((_,j)=>j!==i))}>×</button></div>)}
        {photos.length<6&&<div className="pi-add" onClick={()=>ref.current.click()}><IcoPlus/></div>}
      </div>
      <input ref={ref} type="file" accept="image/*" multiple style={{display:"none"}} onChange={e=>process(e.target.files)}/>
    </>
  );
}

// ── TOGGLE ────────────────────────────────────────────────────────────────────
const Toggle = ({on, toggle}) => <button className={`tog ${on?"on":"off"}`} onClick={toggle}><div className="tog-th"/></button>;

// ── CAPSULE CARD ──────────────────────────────────────────────────────────────
function CapsuleCard({ cap, delay, onClick, lang }) {
  const t = T[lang];
  const title = L(cap.title, lang), body = L(cap.body, lang);
  const hp = cap.photos?.length > 0;
  const isSecret = cap.secret;
  return (
    <div className={`card ${cap.unlocked?"opened":isSecret?"secret-card":"frozen"}`}
      style={{animationDelay:`${delay}ms`}}
      onClick={()=>{ haptic(); onClick(cap.id); }}>
      {hp && (cap.unlocked
        ? <img className="card-thumb" src={cap.photos[0]} alt=""/>
        : <div className="card-thumb-blur"><img src={cap.photos[0]} alt=""/><div className="bl"/><span className="card-thumb-lock">🔒</span></div>
      )}
      <div className="card-in">
        <div className="card-top">
          <div className="card-tl">
            <span className="card-em">{cap.emoji}</span>
            <span className="card-name">{title}</span>
          </div>
          {isSecret
            ? <span className="badge sec">🤫 {t.secretBadge}</span>
            : cap.unlocked
              ? <span className="badge grn"><IcoChk s={9}/> {t.badgeOpen}</span>
              : <span className="badge ice"><IcoSnow s={9}/> {cap.daysLeft}d</span>
          }
        </div>
        <div className={`card-prev ${!cap.unlocked?"blur":""}`}>
          {cap.unlocked ? (body?.slice(0,72)+(body?.length>72?"…":"")) : isSecret ? "🔒 " + t.cardBlur : t.cardBlur}
        </div>
        <div className="card-foot">
          {!cap.unlocked&&<div className="prog"><div className="prog-f" style={{width:`${cap.progress}%`}}/></div>}
          <div className="card-dt">
            <span>{cap.unlocked?`${t.cardOpened} ${cap.opensAt}`:`${t.cardOpens} ${cap.opensAt}`}</span>
            <span>{hp?`📷 ${cap.photos.length}`:cap.createdAt}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── CREATE SHEET ──────────────────────────────────────────────────────────────
function CreateSheet({ onClose, onCreate, lang }) {
  const t = T[lang];
  const [title, setTitle] = useState(""), [body, setBody] = useState("");
  const [qi, setQi] = useState(null), [selDate, setSelDate] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [vis, setVis] = useState("private"), [pubDesc, setPubDesc] = useState("");
  const [secret, setSecret] = useState(false);
  const submit = () => {
    if (!title.trim()) return;
    haptic("medium");
    const days = qi!=null ? (t.quickDays[qi]??365) : selDate ? Math.max(1,Math.round((selDate-new Date())/86400000)) : 30;
    const opensAt = selDate ? selDate.toLocaleDateString(lang==="ru"?"ru-RU":"en-GB",{day:"2-digit",month:"2-digit",year:"numeric"}) : t.quickFmt(t.quickDays[qi]??null);
    onCreate({ id:Date.now(), emoji:"📬", title, body:body||null, photos, publicDesc:pubDesc||null, visibility:vis, secret, createdAt:lang==="ru"?"сегодня":"today", opensAt, daysLeft:days, progress:Math.max(1,Math.round(1/days*100)), unlocked:false });
    onClose();
  };
  return (
    <div className="backdrop" onClick={e=>e.target.classList.contains("backdrop")&&onClose()}>
      <div className="sheet">
        <div className="hdl"/>
        <div className="sh-in">
          <div className="sh-hd">
            <div><div className="sh-tit">{t.sheetTitle} <em>{t.sheetTitleEm}</em></div><div className="sh-sub">{t.sheetSub}</div></div>
            <button className="xbtn" onClick={onClose}><IcoX/></button>
          </div>
          <div className="fld"><label className="flbl">{t.fldTitle}</label><input className="fi" placeholder={t.fldTitlePh} value={title} onChange={e=>setTitle(e.target.value)}/></div>
          <div className="fld"><label className="flbl">{t.fldMsg}</label><textarea className="ft" placeholder={t.fldMsgPh} value={body} onChange={e=>setBody(e.target.value)} rows={4}/></div>
          <div className="fld">
            <label className="flbl" style={{display:"flex",alignItems:"center",gap:5}}><IcoImg/> {t.fldPhoto}{photos.length>0&&<span style={{color:"var(--ice2)",marginLeft:2}}>{t.photoCount(photos.length)}</span>}</label>
            <PhotoUpload photos={photos} setPhotos={setPhotos} lang={lang}/>
          </div>
          <div className="fld">
            <label className="flbl">{t.fldVisibility}</label>
            <div className="vis-opts">
              <div className={`vis-opt ${vis==="private"?"on":""}`} onClick={()=>{ haptic(); setVis("private"); }}><div className="vis-tit"><span className="dot-prv"/>{t.visPrivate}</div><div className="vis-sub">{t.visPrivateSub}</div></div>
              <div className={`vis-opt ${vis==="public"?"on":""}`} onClick={()=>{ haptic(); setVis("public"); }}><div className="vis-tit"><span className="dot-pub"/>{t.visPublic}</div><div className="vis-sub">{t.visPublicSub}</div></div>
            </div>
            {vis==="public"&&<div style={{marginTop:8}}><input className="fi" placeholder={t.fldPublicDescPh} value={pubDesc} onChange={e=>setPubDesc(e.target.value)}/></div>}
            <div className={`secret-row ${secret?"on":""}`} onClick={()=>{ haptic(); setSecret(s=>!s); }}>
              <div className="secret-info"><div className="secret-lbl">🤫 {t.fldSecret}</div><div className="secret-sub">{t.fldSecretSub}</div></div>
              <Toggle on={secret} toggle={()=>{ haptic(); setSecret(s=>!s); }}/>
            </div>
          </div>
          <div className="fld">
            <label className="flbl">{t.fldWhen}</label>
            <div className="qwrap">{t.quick.map((l,i)=><button key={i} className={`qbtn ${qi===i&&!selDate?"on":""}`} onClick={()=>{ haptic(); setQi(i); setSelDate(null); }}>{l}</button>)}</div>
            <Calendar value={selDate} onChange={d=>{setSelDate(d);setQi(null);}} lang={lang}/>
            {selDate&&<div style={{marginTop:8,padding:"10px 14px",background:"var(--ice-g)",borderRadius:12,border:"1px solid rgba(107,184,240,0.2)",display:"flex",justifyContent:"space-between",alignItems:"center"}}><span style={{fontSize:13,color:"var(--ice2)",fontWeight:500}}>📅 {selDate.toLocaleDateString(lang==="ru"?"ru-RU":"en-GB",{day:"numeric",month:"long",year:"numeric"})}</span><button onClick={()=>setSelDate(null)} style={{background:"none",border:"none",color:"var(--t3)",cursor:"pointer",fontSize:16}}>×</button></div>}
          </div>
          <button className="btnfr" disabled={!title.trim()} onClick={submit}>{t.btnFreeze}</button>
          <div style={{height:28}}/>
        </div>
      </div>
    </div>
  );
}

// ── CAPSULE DETAIL ────────────────────────────────────────────────────────────
function CapsuleDetail({ cap, onBack, lang }) {
  const t = T[lang];
  const title = L(cap.title,lang), body = L(cap.body,lang);
  const hp = cap.photos?.length>0;
  return (
    <div className="detail">
      <div className="d-orb" style={{background:`radial-gradient(circle,${cap.unlocked?"rgba(13,61,46,0.7)":"rgba(13,42,69,0.7)"} 0%,transparent 70%)`}}/>
      <div className="d-hd">
        <button className="bbtn" onClick={()=>{ haptic(); onBack(); }}><IcoBack/></button>
        <div style={{flex:1,minWidth:0}}><div className="d-title">{cap.emoji} {title}</div>{cap.secret&&<div className="d-sub">🤫 {t.secretBadge}</div>}</div>
        {cap.unlocked?<span className="badge grn"><IcoChk s={9}/> {t.badgeOpen}</span>:<span className="badge ice"><IcoSnow s={9}/> {cap.daysLeft}d</span>}
      </div>
      <div className="dbody">
        <div className="ddiv"/>
        {cap.unlocked ? (
          <>
            <div className="obanner"><IcoStar/> {t.bannerText(cap.opensAt)}</div>
            {body&&<div className="msgblock" style={{marginBottom:20}}><p className="msgtxt">"{body}"</p></div>}
            {hp&&<><div style={{fontSize:10,fontWeight:600,letterSpacing:"0.8px",textTransform:"uppercase",color:"var(--t3)",marginBottom:8}}>{t.fldPhoto} · {t.photoCount(cap.photos.length)}</div><div className="photogrid2">{cap.photos.map((s,i)=><img key={i} className="pg2-img" src={s} alt=""/>)}</div></>}
            <div className="metarow"><div className="mchip"><div className="mcl">{t.detailCreated}</div><div className="mcv">{cap.createdAt}</div></div><div className="mchip"><div className="mcl">{t.detailOpened}</div><div className="mcv">{cap.opensAt}</div></div></div>
          </>
        ) : cap.secret ? (
          <div className="secret-detail">
            <div className="secret-detail-icon">🤫</div>
            <div className="secret-detail-tit">{lang==="ru"?"Только для тебя":"Just for you"}</div>
            <div className="secret-detail-sub">{lang==="ru"?"Эта капсула скрыта от всех друзей. Только ты знаешь о её существовании.":"This capsule is hidden from all friends. Only you know it exists."}</div>
            <div className="dayscell" style={{marginTop:28}}><div className="daysnum"><Num value={cap.daysLeft}/></div><div className="dayslbl">{t.lockedLbl}</div></div>
            <div style={{width:"100%",marginTop:12}}><div className="pmeta"><span>{t.progFrom} {cap.createdAt}</span><span style={{color:"var(--ice2)"}}>{cap.progress}%</span><span>{cap.opensAt}</span></div><div className="prog" style={{height:4}}><div className="prog-f" style={{width:`${cap.progress}%`}}/></div></div>
          </div>
        ) : (
          <div className="lcenter">
            <div className="bigemoji" style={{filter:`drop-shadow(0 0 28px rgba(107,184,240,0.3))`}}>🧊</div>
            <div className="lktit">{t.lockedTitle}</div>
            <p className="lksub">{t.lockedSub}<br/><strong>{cap.daysLeft} {t.lockedDays(cap.daysLeft)}</strong><br/><span style={{fontSize:13,color:"var(--t3)"}}>{cap.opensAt}</span></p>
            <div className="dayscell"><div className="daysnum"><Num value={cap.daysLeft}/></div><div className="dayslbl">{t.lockedLbl}</div></div>
            <div style={{width:"100%"}}><div className="pmeta"><span>{t.progFrom} {cap.createdAt}</span><span style={{color:"var(--ice2)"}}>{cap.progress}%</span><span>{cap.opensAt}</span></div><div className="prog" style={{height:4}}><div className="prog-f" style={{width:`${cap.progress}%`}}/></div></div>
            {hp&&<div style={{width:"100%",marginTop:20}}><div style={{fontSize:10,fontWeight:600,letterSpacing:"0.8px",textTransform:"uppercase",color:"var(--t3)",marginBottom:8}}>📷 {t.photoCount(cap.photos.length)} · {lang==="ru"?"скрыто":"hidden"}</div><div className="photogrid2">{cap.photos.map((s,i)=><div key={i} className="pg2-blur"><img src={s} alt=""/></div>)}</div></div>}
          </div>
        )}
      </div>
    </div>
  );
}

// ── FRIEND CAPSULE DETAIL — rendered at App level ─────────────────────────────
function FriendCapDetail({ cap, friend, onBack, lang }) {
  const t = T[lang];
  const desc = L(cap.publicDesc, lang), body = L(cap.body, lang);
  const isPriv = cap.visibility === "private";
  return (
    <div className="detail">
      <div className="d-orb" style={{background:`radial-gradient(circle,${cap.unlocked?"rgba(13,61,46,0.75)":"rgba(13,42,69,0.75)"} 0%,transparent 70%)`}}/>
      <div className="d-hd">
        <button className="bbtn" onClick={()=>{ haptic(); onBack(); }}><IcoBack/></button>
        <div style={{flex:1,minWidth:0}}>
          <div className="d-title">{cap.emoji} {cap.title}</div>
          <div className="d-sub">
            <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:16,height:16,borderRadius:5,background:friend.color,fontSize:8,fontWeight:800,color:"#fff",flexShrink:0}}>{friend.avatar}</span>
            {friend.name}
          </div>
        </div>
        {cap.unlocked?<span className="badge grn"><IcoChk s={9}/> {t.capBadgeOpen}</span>:<span className="badge ice"><IcoSnow s={9}/> {cap.daysLeft}d</span>}
      </div>
      <div className="dbody">
        <div className="ddiv"/>
        {cap.unlocked ? (
          isPriv ? (
            <div style={{textAlign:"center",padding:"40px 20px"}}>
              <div style={{fontSize:52,marginBottom:16}}>🔒</div>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:800,marginBottom:8,color:"var(--t1)"}}>{t.privateCapTitle}</div>
              <div style={{fontSize:14,color:"var(--t3)",lineHeight:1.6}}>{t.privateCapSub(friend.name)}</div>
            </div>
          ) : (
            <>
              <div className="obanner"><IcoStar/> {lang==="ru"?`Открылась ${cap.opensAt} · капсула ${friend.name}`:`Opened ${cap.opensAt} · ${friend.name}'s capsule`}</div>
              {body&&<div className="msgblock" style={{marginBottom:20}}><p className="msgtxt">"{body}"</p></div>}
              {!body&&desc&&<div style={{padding:"16px",background:"var(--card)",border:"1px solid var(--border)",borderRadius:18,marginBottom:20}}><div style={{fontSize:10,fontWeight:600,letterSpacing:"0.8px",textTransform:"uppercase",color:"var(--t3)",marginBottom:8}}>{t.pubDesc}</div><p style={{fontSize:15,color:"var(--t2)",lineHeight:1.65}}>{desc}</p></div>}
              <div className="metarow"><div className="mchip"><div className="mcl">{t.author}</div><div className="mcv">{friend.name}</div></div><div className="mchip"><div className="mcl">{t.detailOpened}</div><div className="mcv">{cap.opensAt}</div></div></div>
            </>
          )
        ) : (
          <div className="lcenter">
            <div className="bigemoji">🧊</div>
            <div className="lktit">{t.lockedTitle}</div>
            {!isPriv&&desc&&<div style={{marginBottom:20,padding:"14px 16px",background:"var(--card)",border:"1px solid var(--border)",borderRadius:16,width:"100%",textAlign:"left"}}><div style={{fontSize:9,fontWeight:700,letterSpacing:"0.8px",textTransform:"uppercase",color:"var(--t3)",marginBottom:6}}>{t.pubDesc}</div><div style={{fontSize:14,color:"var(--t2)",lineHeight:1.6}}>{desc}</div></div>}
            <p className="lksub">{t.lockedSub}<br/><strong>{cap.daysLeft} {t.lockedDays(cap.daysLeft)}</strong><br/><span style={{fontSize:13,color:"var(--t3)"}}>{cap.opensAt}</span></p>
            <div className="dayscell"><div className="daysnum"><Num value={cap.daysLeft}/></div><div className="dayslbl">{t.lockedLbl}</div></div>
            <div style={{width:"100%"}}><div className="pmeta"><span style={{display:"flex",alignItems:"center",gap:4}}><span className={isPriv?"dot-prv":"dot-pub"} style={{display:"inline-block",width:6,height:6,borderRadius:"50%",background:isPriv?"var(--t3)":"var(--grn)"}}/>{isPriv?t.capPrivate:t.capPublic}</span><span style={{color:"var(--ice2)"}}>{cap.progress||5}%</span><span>{cap.opensAt}</span></div><div className="prog" style={{height:4}}><div className="prog-f" style={{width:`${cap.progress||5}%`}}/></div></div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── CAPSULES PAGE ─────────────────────────────────────────────────────────────
function CapsulesPage({ caps, lang, onOpenCap, onNewCap }) {
  const t = T[lang];
  const [filter, setFilter] = useState("all");
  const frozen = caps.filter(c=>!c.unlocked).length;
  const opened = caps.filter(c=>c.unlocked).length;
  const filtered = useMemo(()=>caps.filter(c=>filter==="frozen"?!c.unlocked:filter==="open"?c.unlocked:true), [caps,filter]);
  return (
    <div className="page">
      <div className="hdr">
        <div className="hdr-row">
          <div><div className="app-title">Giraffe<span className="dot">.</span></div><div className="app-sub">{t.appSub}</div></div>
          <div className="avatar">🦒</div>
        </div>
        <div className="stats">
          <div className="stat"><div className="stat-n c-ice"><Num value={frozen}/></div><div className="stat-l">{t.statFrozen}</div></div>
          <div className="stat"><div className="stat-n c-grn"><Num value={opened}/></div><div className="stat-l">{t.statOpen}</div></div>
          <div className="stat"><div className="stat-n"><Num value={caps.length}/></div><div className="stat-l">{t.statTotal}</div></div>
        </div>
      </div>
      <div style={{display:"flex",gap:5,padding:"12px 20px 0",overflowX:"auto",scrollbarWidth:"none"}}>
        {[["all",t.tabAll],["frozen",t.tabFrozen],["open",t.tabOpen]].map(([k,l])=>(
          <button key={k} className={`fpill ${filter===k?"on":""}`} onClick={()=>{ haptic(); setFilter(k); }}>{l}</button>
        ))}
      </div>
      <div className="list">
        {filtered.length===0
          ? <div className="empty"><div className="empty-e">📭</div><div className="empty-t">{t.emptyTitle}</div><div className="empty-s">{t.emptySub}</div></div>
          : filtered.map((c,i)=><CapsuleCard key={c.id} cap={c} delay={i*55} onClick={onOpenCap} lang={lang}/>)
        }
      </div>
    </div>
  );
}

// ── FRIENDS PAGE ──────────────────────────────────────────────────────────────
function FriendsPage({ friends, setFriends, lang, onViewCap }) {
  const t = T[lang];
  const [showAdd, setShowAdd] = useState(false), [name, setName] = useState(""), [copied, setCopied] = useState(false);
  const active = friends.filter(f=>!f.pending), pending = friends.filter(f=>f.pending);
  const addFriend = () => {
    if (!name.trim()) return; haptic("medium");
    setFriends(p=>[...p,{id:Date.now(),name:name.trim(),username:"@"+name.trim().toLowerCase().replace(/\s+/g,"_"),avatar:name.trim()[0].toUpperCase(),color:"#6BB8F0",since:new Date().toLocaleDateString(lang==="ru"?"ru-RU":"en-GB",{month:"short",year:"numeric"}),pending:false,caps:[]}]);
    setName(""); setShowAdd(false);
  };
  return (
    <div className="page">
      <div className="hdr">
        <div className="hdr-row"><div><div className="app-title" style={{fontSize:30}}>{t.friendsTitle}<span className="dot">.</span></div><div className="app-sub">{t.friendsSub}</div></div></div>
      </div>
      <div className="pg-body" style={{paddingTop:20}}>
        <div className="invite-card">
          <div style={{flex:1,minWidth:0}}><div className="inv-lbl">{t.myLink}</div><div className="inv-link">giraffe.app/invite/abc123</div></div>
          <button className={`copy-btn ${copied?"coped":""}`} onClick={()=>{ haptic(); navigator.clipboard?.writeText("https://giraffe.app/invite/abc123").catch(()=>{}); setCopied(true); setTimeout(()=>setCopied(false),2000); }}>{copied?t.copied:t.copyLink}</button>
        </div>
        {pending.length>0&&(
          <div style={{marginBottom:20}}>
            <div className="sec-lbl">{t.pendingTitle}</div>
            {pending.map((f,i)=>(
              <div key={f.id} style={{marginBottom:9,animation:`cin 0.3s cubic-bezier(0.22,1,0.36,1) ${i*50}ms both`}}>
                <div className="fc only"><div className="avi" style={{background:f.color}}>{f.avatar}</div><div className="fi-info"><div className="fi-name">{f.name}</div><div className="fi-meta">{f.username}</div></div><span className="f-pend">⏳ pending</span><button className="frm" onClick={()=>setFriends(p=>p.filter(x=>x.id!==f.id))}><IcoTrash/></button></div>
              </div>
            ))}
          </div>
        )}
        {active.length>0 ? (
          <div>
            <div className="sec-lbl">{t.friendsTitle} · {active.length}</div>
            {active.map((f,i)=>(
              <div key={f.id} style={{marginBottom:14,animation:`cin 0.3s cubic-bezier(0.22,1,0.36,1) ${i*60}ms both`}}>
                <div className={`fc ${f.caps?.length>0?"top":"only"}`}>
                  <div className="avi" style={{background:f.color}}>{f.avatar}</div>
                  <div className="fi-info"><div className="fi-name">{f.name}</div><div className="fi-meta">{f.username}{f.since?` · ${t.friendSince} ${f.since}`:""} · {t.friendCapsules(f.caps?.length||0)}</div></div>
                  <button className="frm" onClick={()=>{ haptic(); setFriends(p=>p.filter(x=>x.id!==f.id)); }}><IcoTrash/></button>
                </div>
                {f.caps?.length>0&&(
                  <div className="f-caps">
                    {f.caps.map(cap=>{
                      const desc = L(cap.publicDesc,lang), body = L(cap.body,lang);
                      const isPriv = cap.visibility==="private";
                      return (
                        <div key={cap.id} className={`fcc ${cap.unlocked?"fcc-open":"fcc-frozen"}`} onClick={()=>{ haptic(); onViewCap(cap,f); }}>
                          <span className="fcc-em">{cap.emoji}</span>
                          <div className="fcc-info">
                            <div className="fcc-tit">{cap.title}</div>
                            {cap.unlocked&&!isPriv&&body&&<div className="fcc-body">"{body.slice(0,70)}{body.length>70?"…":""}"</div>}
                            {!cap.unlocked&&!isPriv&&desc&&<div className="fcc-desc">{desc}</div>}
                            {!cap.unlocked&&isPriv&&<div className="fcc-blur">••••• ••••••• •••••</div>}
                            {!cap.unlocked&&<div className="fcc-prog"><div className="fcc-prog-f" style={{width:`${cap.progress||5}%`}}/></div>}
                            <div className="fcc-meta">
                              <span className={`fcc-badge ${cap.unlocked?"open":"frozen"}`}>{cap.unlocked?t.capBadgeOpen:t.capBadgeFrozen(cap.daysLeft)}</span>
                              <span className="fcc-vis"><span style={{display:"inline-block",width:5,height:5,borderRadius:"50%",background:isPriv?"var(--t3)":"var(--grn)",marginRight:4,verticalAlign:"middle"}}/>{isPriv?t.capPrivate:t.capPublic}</span>
                              {!cap.unlocked&&<span style={{fontSize:9,color:"var(--t3)"}}>· {cap.opensAt}</span>}
                            </div>
                          </div>
                          <IcoChevR/>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : !pending.length&&(
          <div className="fe-empty"><div style={{fontSize:48,marginBottom:16}}>👥</div><div style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:800,marginBottom:8,color:"var(--t1)"}}>{t.friendsEmpty}</div><div style={{fontSize:14,color:"var(--t3)",lineHeight:1.6}}>{t.friendsEmptySub}</div></div>
        )}
      </div>
      <button className="fab" onClick={()=>{ haptic(); setShowAdd(true); }}><IcoPlus/> {t.addFriend}</button>
      {showAdd&&(
        <div className="backdrop" onClick={e=>e.target.classList.contains("backdrop")&&setShowAdd(false)}>
          <div className="sheet">
            <div className="hdl"/>
            <div className="sh-in">
              <div className="sh-hd"><div><div className="sh-tit">{t.addFriendTitle}</div></div><button className="xbtn" onClick={()=>setShowAdd(false)}><IcoX/></button></div>
              <div className="fld"><input className="fi" placeholder={t.addFriendPh} value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addFriend()}/></div>
              <button className="btnfr" disabled={!name.trim()} onClick={addFriend}>{t.addFriendBtn} 👋</button>
              <div style={{height:28}}/>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── SETTINGS PAGE ─────────────────────────────────────────────────────────────
function SettingsPage({ settings, setSettings, lang, setLang }) {
  const t = T[lang];
  const set = useCallback((k,v)=>setSettings(p=>({...p,[k]:v})),[setSettings]);
  const Row = ({label, sub, right}) => <div className="sr"><div><div className="sr-lbl">{label}</div>{sub&&<div className="sr-sub">{sub}</div>}</div>{right}</div>;
  return (
    <div className="page">
      <div className="hdr"><div className="hdr-row"><div><div className="app-title" style={{fontSize:30}}>{t.settingsTitle}<span className="dot">.</span></div><div className="app-sub">{t.settingsSub}</div></div></div></div>
      <div className="sg-body" style={{paddingTop:20}}>
        <div className="sg-sec">
          <div className="sg-sec-lbl">{t.sAppearance}</div>
          <Row label={t.sLang} right={<div className="lang-sw">{["ru","en"].map(l=><button key={l} className={`lang-btn ${lang===l?"on":""}`} onClick={()=>{ haptic(); setLang(l); }}>{l.toUpperCase()}</button>)}</div>}/>
          <Row label={t.sTheme} right={<div className="theme-segs">{[["auto",t.sThemeAuto],["dark",t.sThemeDark],["light",t.sThemeLight]].map(([k,l])=><button key={k} className={`tseg ${settings.theme===k?"on":""}`} onClick={()=>{ haptic(); set("theme",k); }}>{l}</button>)}</div>}/>
        </div>
        <div className="sg-sec">
          <div className="sg-sec-lbl">{t.sNotifs}</div>
          <Row label={t.sNotifOpen} right={<Toggle on={settings.notifOpen} toggle={()=>{ haptic(); set("notifOpen",!settings.notifOpen); }}/>}/>
          <Row label={t.sNotifRemind} right={<Toggle on={settings.notifRemind} toggle={()=>{ haptic(); set("notifRemind",!settings.notifRemind); }}/>}/>
        </div>
        <div className="sg-sec">
          <div className="sg-sec-lbl">{t.sPrivacy}</div>
          <Row label={t.sPassLock} right={<Toggle on={settings.passLock} toggle={()=>{ haptic(); set("passLock",!settings.passLock); }}/>}/>
          <Row label={t.sBiometric} right={<Toggle on={settings.biometric} toggle={()=>{ haptic(); set("biometric",!settings.biometric); }}/>}/>
        </div>
        <div className="sg-sec">
          <div className="sg-sec-lbl">{t.sData}</div>
          <Row label={t.sExport} right={<span style={{fontSize:18,color:"var(--t3)"}}>↗</span>}/>
          <Row label={t.sImport} right={<span style={{fontSize:18,color:"var(--t3)"}}>↙</span>}/>
          <div style={{marginTop:10}}><button className="danger-btn" onClick={()=>{ haptic("heavy"); if(confirm(t.sClearWarn)){localStorage.removeItem(KEY);window.location.reload();} }}><IcoTrash/> {t.sClear}</button></div>
        </div>
        <div className="sg-footer">
          <div style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:800,letterSpacing:"-0.5px"}}>Giraffe<span style={{background:"linear-gradient(135deg,var(--ice),var(--grn))",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"}}>.</span></div>
          <div>{t.sVersion} 1.0.0</div>
          <div>{t.sMadeWith}</div>
        </div>
      </div>
    </div>
  );
}

// ── ROOT APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const stored = load();
  const [caps,     setCaps]     = useState(stored?.caps     ?? DEFAULT_CAPS);
  const [friends,  setFriends]  = useState(stored?.friends  ?? DEFAULT_FRIENDS);
  const [settings, setSettings] = useState(stored?.settings ?? DEFAULT_SETTINGS);
  const [lang,     setLang]     = useState(stored?.settings?.lang ?? "ru");

  // ── Navigation — all at app level ──────────────────────────────────────────
  const [nav,         setNav]         = useState("capsules");   // capsules|friends|settings
  const [detailCap,   setDetailCap]   = useState(null);         // own capsule id
  const [friendDetail,setFriendDetail]= useState(null);         // { cap, friend }
  const [showCreate,  setShowCreate]  = useState(false);

  useEffect(()=>{ injectStyles(); tgInit(); }, []);
  useEffect(()=>{ save({caps,friends,settings:{...settings,lang}}); }, [caps,friends,settings,lang]);

  const handleLang = useCallback(l=>{ setLang(l); setSettings(p=>({...p,lang:l})); },[]);

  // Resolve theme: auto → detect from TG or system
  const resolvedTheme = useMemo(()=>{
    if (settings.theme==="light") return "light";
    if (settings.theme==="dark")  return "dark";
    if (tgColor) return tgColor;
    return window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }, [settings.theme]);

  const selCap = caps.find(c=>c.id===detailCap);

  // TG Back button integration
  useEffect(()=>{
    if (!tg) return;
    const hasOverlay = detailCap || friendDetail || showCreate;
    if (hasOverlay) {
      tg.BackButton.show();
      const handler = () => { setDetailCap(null); setFriendDetail(null); setShowCreate(false); };
      tg.BackButton.onClick(handler);
      return ()=>tg.BackButton.offClick(handler);
    } else {
      tg.BackButton.hide();
    }
  }, [detailCap, friendDetail, showCreate]);

  return (
    <div className={`app ${resolvedTheme==="light"?"light":""}`}>
      {/* Background orbs */}
      <div className="orb orb-1"/><div className="orb orb-2"/><div className="orb orb-3"/>

      {/* Page content — swaps based on nav */}
      {nav==="capsules" && (
        <CapsulesPage caps={caps} lang={lang} onOpenCap={id=>{haptic();setDetailCap(id);}} onNewCap={()=>setShowCreate(true)}/>
      )}
      {nav==="friends" && (
        <FriendsPage friends={friends} setFriends={setFriends} lang={lang} onViewCap={(cap,f)=>{ haptic(); setFriendDetail({cap,f}); }}/>
      )}
      {nav==="settings" && (
        <SettingsPage settings={settings} setSettings={setSettings} lang={lang} setLang={handleLang}/>
      )}

      {/* Nav bar — always visible */}
      <div className="nav-bar">
        {[[["capsules",<NavCapsule/>,T[lang].tabAll],["friends",<NavFriends/>,T[lang].tabFriends],["settings",<NavSettings/>,T[lang].tabSettings]]].flat().map(([k,ico,lbl])=>(
          <button key={k} className={`nav-btn ${nav===k?"on":""}`} onClick={()=>{ haptic(); setNav(k); }}>
            {ico}<span className="nav-lbl">{lbl}</span>
          </button>
        ))}
      </div>

      {/* FAB — only on capsules */}
      {nav==="capsules"&&(
        <button className="fab" onClick={()=>{ haptic("medium"); setShowCreate(true); }}>
          <IcoPlus/> {T[lang].fabNew}
        </button>
      )}

      {/* Lang switch in header for capsules page */}
      {nav==="capsules"&&(
        <div style={{position:"fixed",top:54,right:20,zIndex:50}}>
          <div className="lang-sw">{["ru","en"].map(l=><button key={l} className={`lang-btn ${lang===l?"on":""}`} onClick={()=>handleLang(l)}>{l.toUpperCase()}</button>)}</div>
        </div>
      )}

      {/* ── OVERLAYS — z-index 300, cover nav bar ── */}
      {showCreate && <CreateSheet onClose={()=>setShowCreate(false)} onCreate={cap=>setCaps(p=>[cap,...p])} lang={lang}/>}
      {selCap     && <CapsuleDetail cap={selCap} onBack={()=>setDetailCap(null)} lang={lang}/>}
      {friendDetail && <FriendCapDetail cap={friendDetail.cap} friend={friendDetail.f} onBack={()=>setFriendDetail(null)} lang={lang}/>}
    </div>
  );
}
