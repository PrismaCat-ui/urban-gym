"use strict";

const { site, trainers, classes, categories, plans, extras, faq, clubs, schedule } = require("./data");
const {
  esc,
  initials,
  trainerLinks,
  catName,
  trainerModalData,
  classCount,
  trainerCount
} = require("./shared");

const asset = (name) => (/^(https?:|data:)/.test(name) ? name : `../assets/img/${name}`);
const SITE_URL = "https://prismacat-ui.github.io/urban-gym/";
const SOCIAL_IMAGE = `${SITE_URL}assets/og-multi.jpg`;

const navItems = [
  ["index.html", "Главная"],
  ["classes.html", "Направления"],
  ["trainers.html", "Тренеры"],
  ["schedule.html", "Расписание"],
  ["prices.html", "Цены"],
  ["contacts.html", "Контакты"]
];

const head = (title, description) => `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#f3f0e7">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'self'; object-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self'; form-action 'self'; upgrade-insecure-requests">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Urban Gym">
  <meta property="og:locale" content="ru_RU">
  <meta property="og:url" content="${SITE_URL}multi/">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${SOCIAL_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Многостраничный сайт Urban Gym">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${SOCIAL_IMAGE}">
  <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@1,500;1,600&family=Unbounded:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
</head>`;

const header = (active) => `<header class="m-header" id="mHeader">
  <div class="m-topline">
    <div class="m-container m-topline-inner">
      <span>${esc(site.city)} · Удмуртская Республика</span>
      <div class="m-topline-links">
        <a href="tel:${clubs.one.phoneHref}">${esc(clubs.one.phone)}</a>
        <span class="m-dot"></span>
        <a href="${site.vk}" target="_blank" rel="noopener">ВКонтакте ↗</a>
      </div>
    </div>
  </div>
  <div class="m-container m-header-inner">
    <a class="m-logo" href="index.html" aria-label="Urban Gym — на главную">
      <span class="m-logo-mark">UG</span>
      <span class="m-logo-text">URBAN<br><b>GYM</b></span>
    </a>
    <nav class="m-nav" id="mNav" aria-label="Основная навигация">
      ${navItems
        .map(
          ([href, label]) =>
            `<a href="${href}"${href === active ? ' class="is-active" aria-current="page"' : ""}>${label}</a>`
        )
        .join("")}
    </nav>
    <div class="m-header-actions">
      <a class="m-header-phone" href="tel:${clubs.one.phoneHref}">${esc(clubs.one.phone)}</a>
      <a class="m-btn m-btn--dark m-btn--sm" href="contacts.html#form">Записаться</a>
      <button class="m-burger" id="mBurger" type="button" aria-label="Открыть меню" aria-controls="mNav" aria-expanded="false">
        <span></span><span></span>
      </button>
    </div>
  </div>
</header>`;

const footer = () => `<footer class="m-footer">
  <div class="m-container m-footer-top">
    <div class="m-footer-brand">
      <a class="m-logo m-logo--footer" href="index.html" aria-label="Urban Gym — на главную">
        <span class="m-logo-mark">UG</span>
        <span class="m-logo-text">URBAN<br><b>GYM</b></span>
      </a>
      <p>${esc(site.legalName)}.<br>Два клуба в ${esc(site.city)}: ${esc(clubs.one.address)} и ${esc(clubs.two.address)}.</p>
      <div class="m-social">
        <a href="${site.vk}" target="_blank" rel="noopener">ВКонтакте ↗</a>
        <a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">WhatsApp ↗</a>
      </div>
    </div>
    <nav class="m-footer-nav" aria-label="Навигация в подвале">
      <span>Разделы</span>
      ${navItems.map(([href, label]) => `<a href="${href}">${label}</a>`).join("")}
    </nav>
    <div class="m-footer-contacts">
      <span>Клубы</span>
      <a href="tel:${clubs.one.phoneHref}">${esc(clubs.one.name)} · ${esc(clubs.one.phone)}</a>
      <a href="tel:${clubs.two.phoneHref}">${esc(clubs.two.name)} · ${esc(clubs.two.phone)}</a>
      <p>Урбан-1: 8:00–23:00<br>Урбан-2: 7:00–23:00<br>Сб–Вс: 8:00–22:00</p>
    </div>
    <div class="m-footer-concept">
      <span>Концепт</span>
      <p>Многостраничный вариант сайта. Второй вариант — одностраничный.</p>
      <a class="m-footer-link" href="../one/index.html">Смотреть вариант 01 <b>↗</b></a>
      <a class="m-footer-link m-footer-link--muted" href="../index.html">Все концепты</a>
    </div>
  </div>
  <div class="m-container m-footer-bottom">
    <span>© 2026 ${esc(site.name)} · ${esc(site.city)}</span>
    <span>${esc(site.footerNote)}</span>
    <a href="#top">Наверх ↑</a>
  </div>
</footer>`;

const modal = () => `<div class="m-modal" id="mTrainerModal" aria-hidden="true">
  <div class="m-modal-backdrop" data-close-modal></div>
  <div class="m-modal-panel" role="dialog" aria-modal="true" aria-labelledby="mModalName">
    <button class="m-modal-close" type="button" data-close-modal aria-label="Закрыть">×</button>
    <div class="m-modal-visual">
      <img class="m-modal-photo" id="mModalPhoto" alt="" hidden>
      <span class="m-modal-initials" id="mModalInitials"></span>
      <span class="m-modal-badge" id="mModalBadge"></span>
      <span class="m-modal-quote" id="mModalQuote"></span>
    </div>
    <div class="m-modal-body">
      <p class="m-modal-role" id="mModalRole"></p>
      <h2 id="mModalName"></h2>
      <p class="m-modal-bio" id="mModalBio"></p>
      <div class="m-modal-tags" id="mModalTags"></div>
      <div class="m-modal-classes"><span>Ведёт занятия</span><ul id="mModalClasses"></ul></div>
      <a class="m-btn m-btn--dark m-btn--block" href="contacts.html#form" data-close-modal>Записаться <span>↗</span></a>
    </div>
  </div>
</div>`;

const scripts = (withTrainers = false, withSchedule = false) => {
  let out = "";
  if (withTrainers) {
    out += `<script type="application/json" id="trainers-data">${JSON.stringify(trainerModalData()).replace(/</g, "\\u003c")}</script>\n`;
  }
  if (withSchedule) {
    out += `<script type="application/json" id="schedule-data">${JSON.stringify(schedule).replace(/</g, "\\u003c")}</script>\n`;
  }
  out += `<script src="app.js"></script>`;
  return out;
};

const page = ({ title, description, active, body, withTrainers = false, withSchedule = false }) => `${head(title, description)}
<body id="top" class="page-multi">
  <a class="m-skip" href="#main">К содержанию</a>
  ${header(active)}
  <main id="main">
    ${body}
  </main>
  ${footer()}
  <a class="m-variant-pill" href="../one/index.html"><span>Вариант 01</span> One-page <b>↗</b></a>
  ${withTrainers ? modal() : ""}
  ${scripts(withTrainers, withSchedule)}
</body>
</html>
`;

const ticker = () => `<div class="m-ticker" aria-hidden="true">
  <div class="m-ticker-track">
    ${Array.from({ length: 4 }, (_, i) => `<span>СИЛА</span><i>✳</i><span>ГИБКОСТЬ</span><i>✳</i><span>ВЫНОСЛИВОСТЬ</span><i>✳</i><span>БАССЕЙН</span><i>✳</i><span>ЕДИНОБОРСТВА</span><i>✳</i><span>ДЕТИ</span><i>✳</i>`).join("")}
  </div>
</div>`;

const homeHero = () => `<section class="m-hero">
  <div class="m-container m-hero-grid">
    <div class="m-hero-copy">
      <p class="m-eyebrow"><span></span> ${esc(site.heroMulti.eyebrow)}</p>
      <h1 class="m-hero-title">${esc(site.heroMulti.line1)}<br>${esc(site.heroMulti.line2)} <em>${esc(site.heroMulti.accent)}</em></h1>
      <p class="m-lead">${esc(site.heroMulti.lead)}</p>
      <div class="m-hero-actions">
        <a class="m-btn m-btn--dark" href="classes.html">Выбрать тренировку <span>↗</span></a>
        <a class="m-link-arrow" href="prices.html">Смотреть цены <span>→</span></a>
      </div>
      <div class="m-hero-stats">
        <div><strong>2</strong><span>клуба</span></div>
        <div><strong>${classCount}</strong><span>направлений</span></div>
        <div><strong>${trainerCount}</strong><span>тренеров</span></div>
        <div><strong>2</strong><span>бассейна</span></div>
      </div>
    </div>
    <div class="m-hero-visual">
      <figure class="m-hero-main"><img src="${asset("hero-gym.jpg")}" alt="Тренажёрный зал Urban Gym" fetchpriority="high"></figure>
      <figure class="m-hero-small"><img src="${asset("pool.jpg")}" alt="Бассейн Urban Gym" loading="lazy"></figure>
      <div class="m-sticker"><strong>30+</strong><span>программ<br>в неделю</span></div>
      <div class="m-hero-note">с 7:00<br>до 23:00</div>
      <span class="m-hero-star" aria-hidden="true">✳</span>
    </div>
  </div>
  ${ticker()}
</section>`;

const about = () => `<section class="m-section m-about">
  <div class="m-container m-about-grid">
    <p class="m-section-label"><span>01</span> О клубе</p>
    <div class="m-about-copy">
      <h2 class="m-display">НЕ ПРОСТО ЗАЛ.<br><em>Территория</em> движения.</h2>
      <p class="m-about-lead">Urban Gym — два клуба в Глазове. На Первомайской — железо, групповые и единоборства. На Сулимовой — бассейн, сауна и большие залы. Один абонемент работает в обоих.</p>
      <div class="m-about-cols">
        <p>Современные силовые тренажёры Lifefitness, свободные веса, кардиозона, залы групповых программ и единоборств. Раздевалки, душевые, солярий и ИК-кабина.</p>
        <p>Групповые тренировки, детские направления, плавание и авторские проекты. Запись — через приложение fitness365, по телефону или во ВКонтакте.</p>
      </div>
      <div class="m-stats-row">
        <div><strong>Lifefitness</strong><span>силовые тренажёры</span></div>
        <div><strong>2 бассейна</strong><span>большой и малый</span></div>
        <div><strong>7 дней</strong><span>в неделю</span></div>
        <div><strong>fitness365</strong><span>запись на занятия</span></div>
      </div>
    </div>
  </div>
</section>`;

const directions = () => {
  const rows = [
    ["strength", "Сила", "Железо, функционал, пауэрлифтинг, персональные", "strength.jpg"],
    ["cardio", "Кардио", "Степ, сайкл, джампинг, силовая аэробика", "gym2.jpg"],
    ["flex", "Гибкость", "Пилатес, стретчинг, йога, здоровые суставы", "yoga.jpg"],
    ["water", "Вода", "Бассейн, аквафитнес, детское плавание", "pool.jpg"],
    ["kids", "Дети", "Фитнес, каратэ, Baby Dance, плавание", "kids.jpg"],
    ["fight", "Единоборства", "Бокс и каратэ для детей и взрослых", "boxing.jpg"]
  ];
  return `<section class="m-section m-directions">
    <div class="m-container">
      <div class="m-section-head">
        <p class="m-section-label"><span>02</span> Направления</p>
        <h2 class="m-display">Выбери <em>своё</em></h2>
        <a class="m-link-arrow" href="classes.html">Все занятия <span>↗</span></a>
      </div>
      <div class="m-dir-list">
        ${rows
          .map(
            ([cat, name, desc, img], index) => `<a class="m-dir-row" href="classes.html#${cat}">
          <span class="m-dir-num">0${index + 1}</span>
          <span class="m-dir-name">${name}</span>
          <span class="m-dir-desc">${desc}</span>
          <span class="m-dir-count">${classes.filter((c) => c.cat === cat).length} формата</span>
          <span class="m-dir-arrow" aria-hidden="true">↗</span>
          <img class="m-dir-img" src="${asset(img)}" alt="" loading="lazy">
        </a>`
          )
          .join("")}
      </div>
    </div>
  </section>`;
};

const coachCard = (t) => `<button class="m-coach-card" type="button" data-open-trainer="${t.id}" data-cat="${t.cat.join(" ")}">
  <span class="m-coach-top">
    ${t.photo ? `<img class="m-coach-photo" src="${asset(t.photo)}" alt="${esc(t.name)}" loading="lazy">` : `<span class="m-coach-initials">${esc(initials(t.name))}</span>`}
    ${t.badge ? `<span class="m-coach-badge">${esc(t.badge)}</span>` : '<span class="m-coach-badge m-coach-badge--empty"></span>'}
  </span>
  <span class="m-coach-name">${esc(t.name)}</span>
  <span class="m-coach-role">${esc(t.role)}</span>
  <span class="m-coach-tags">${t.tags.slice(0, 2).map((tag) => `<i>${esc(tag)}</i>`).join("")}</span>
  <span class="m-coach-more">Подробнее <b>↗</b></span>
</button>`;

const coachesPreview = () => {
  const selected = ["baikova", "isakov", "adaeva", "rylov"].map((id) => trainers.find((t) => t.id === id));
  return `<section class="m-section m-coaches">
    <div class="m-container">
      <div class="m-section-head">
        <p class="m-section-label"><span>03</span> Команда</p>
        <h2 class="m-display">Тренеры, <em>которые ведут</em></h2>
        <a class="m-link-arrow" href="trainers.html">Вся команда <span>↗</span></a>
      </div>
      <div class="m-coach-grid">${selected.map(coachCard).join("")}</div>
      <div class="m-coaches-bottom">
        <p>${trainerCount} тренеров: силовые, групповые, вода, единоборства, дети и wellness.</p>
        <a class="m-btn m-btn--outline" href="trainers.html">Познакомиться со всеми <span>↗</span></a>
      </div>
    </div>
  </section>`;
};

const schedulePreview = () => {
  const monday = schedule.one.days[0].items;
  return `<section class="m-section m-schedule-preview">
    <div class="m-container m-schedule-grid">
      <div class="m-schedule-copy">
        <p class="m-section-label"><span>04</span> Расписание</p>
        <h2 class="m-display">Неделя <em>в ритме</em></h2>
        <p>Групповые, вода, дети и единоборства. Выбери клуб и день — остальное покажет расписание.</p>
        <a class="m-btn m-btn--dark" href="schedule.html">Полное расписание <span>↗</span></a>
      </div>
      <div class="m-mini-schedule">
        <div class="m-mini-head"><span>${esc(schedule.one.days[0].label)} · ${esc(clubs.one.name)}</span><span>${esc(schedule.one.days[0].date)}</span></div>
        ${monday
          .map(
            (item) => `<div class="m-mini-row">
          <span class="m-mini-time">${esc(item.time)}</span>
          <span class="m-mini-title">${esc(item.title)}</span>
          <span class="m-mini-trainer">${esc(item.trainer)}</span>
        </div>`
          )
          .join("")}
        <a class="m-mini-link" href="schedule.html">Смотреть всю неделю <span>→</span></a>
      </div>
    </div>
  </section>`;
};

const priceTeaser = () => `<section class="m-section m-price-teaser">
  <div class="m-container">
    <div class="m-price-teaser-head">
      <p class="m-section-label"><span>05</span> Цены</p>
      <h2 class="m-display">От <em>450 ₽</em> за визит</h2>
      <a class="m-link-arrow" href="prices.html">Все тарифы <span>↗</span></a>
    </div>
    <div class="m-price-teaser-grid">
      ${plans
        .map(
          (plan) => `<a class="m-price-mini${plan.featured ? " is-featured" : ""}" href="prices.html">
        <span>${esc(plan.name)}</span>
        <strong>${esc(plan.price)} <small>${esc(plan.unit)}</small></strong>
        <i>${esc(plan.note)}</i>
      </a>`
        )
        .join("")}
    </div>
  </div>
</section>`;

const clubsSection = () => {
  const card = (club, index) => `<article class="m-club-card">
    <div class="m-club-media"><img src="${asset(club.image)}" alt="${esc(club.name)} — ${esc(club.address)}" loading="lazy"><span>0${index + 1}</span></div>
    <div class="m-club-body">
      <h3>${esc(club.name)}</h3>
      <p class="m-club-address">${esc(club.city)}, ${esc(club.address)}</p>
      <ul>${club.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
      <p class="m-club-hours">${club.hours.join("<br>")}</p>
      <div class="m-club-actions">
        <a href="tel:${club.phoneHref}">${esc(club.phone)}</a>
        <a href="${club.map}" target="_blank" rel="noopener">Маршрут <span>↗</span></a>
      </div>
    </div>
  </article>`;
  return `<section class="m-section m-clubs">
    <div class="m-container">
      <div class="m-section-head">
        <p class="m-section-label"><span>06</span> Клубы</p>
        <h2 class="m-display">Два адреса. <em>Один характер.</em></h2>
      </div>
      <div class="m-club-grid">${card(clubs.one, 0)}${card(clubs.two, 1)}</div>
    </div>
  </section>`;
};

const cta = () => `<section class="m-cta">
  <div class="m-container m-cta-inner">
    <div class="m-cta-copy">
      <p class="m-section-label"><span>07</span> Первый шаг</p>
      <h2>Приходи.<br><em>Дальше — наша работа.</em></h2>
    </div>
    <div class="m-cta-actions">
      <a class="m-btn m-btn--yellow" href="contacts.html#form">Записаться <span>↗</span></a>
      <a class="m-cta-phone" href="tel:${clubs.one.phoneHref}">${esc(clubs.one.phone)}</a>
      <p>Урбан-1: 8:00–23:00 · Урбан-2: 7:00–23:00 · Сб–Вс: 8:00–22:00</p>
    </div>
  </div>
</section>`;

function homePage() {
  return page({
    title: "Urban Gym — движение без пауз | Глазов",
    description: "Urban Gym — два спортивных клуба в Глазове: тренажёрный зал, групповые программы, бассейн, единоборства и детские занятия. Тренеры, расписание и цены.",
    active: "index.html",
    body: `${homeHero()}${about()}${directions()}${coachesPreview()}${schedulePreview()}${priceTeaser()}${clubsSection()}${cta()}`,
    withTrainers: true
  });
}

function pageHero({ crumbs, title, intro, aside }) {
  return `<section class="m-pagehero">
    <div class="m-container">
      <nav class="m-crumbs" aria-label="Хлебные крошки"><a href="index.html">Главная</a><span>/</span><span>${esc(crumbs)}</span></nav>
      <div class="m-pagehero-grid">
        <h1>${title}</h1>
        <div class="m-pagehero-side">
          <p>${intro}</p>
          ${aside || ""}
        </div>
      </div>
    </div>
  </section>`;
}

const classCard = (c) => `<article class="m-class-card">
  <div class="m-class-media"><img src="${asset(c.img)}" alt="${esc(c.title)}" loading="lazy"><span>${esc(catName(c.cat))}</span></div>
  <div class="m-class-body">
    <div class="m-class-top"><h3>${esc(c.title)}</h3><span class="m-class-arrow">↗</span></div>
    <p>${esc(c.desc)}</p>
    <div class="m-class-meta"><span>${esc(c.duration)}</span><span>${esc(c.level)}</span></div>
    <div class="m-class-trainers">${trainerLinks(c.trainers)}</div>
  </div>
</article>`;

function classesPage() {
  const order = ["strength", "cardio", "flex", "water", "kids", "fight", "wellness"];
  const sections = order
    .map((cat, index) => {
      const list = classes.filter((c) => c.cat === cat);
      return `<section class="m-class-section" id="${cat}">
      <div class="m-container">
        <div class="m-class-head">
          <span class="m-class-num">0${index + 1}</span>
          <h2>${esc(catName(cat))}</h2>
          <span class="m-class-count">${list.length} ${list.length === 1 ? "формат" : "формата"}</span>
        </div>
        <div class="m-class-grid">${list.map(classCard).join("")}</div>
      </div>
    </section>`;
    })
    .join("");

  const anchors = order
    .map((cat, index) => `<a href="#${cat}"><span>0${index + 1}</span>${esc(catName(cat))}</a>`)
    .join("");

  return page({
    title: "Направления — Urban Gym | Глазов",
    description: "Все направления Urban Gym: силовые, функциональные, гибкость, бассейн, единоборства, детские занятия и wellness. Тренеры и форматы.",
    active: "classes.html",
    body: `${pageHero({
      crumbs: "Направления",
      title: "НАПРАВЛЕНИЯ",
      intro: `${classCount} форматов: от первой силовой до пауэрлифтинга, от пилатеса до бокса. Выбери категорию — внутри каждый формат с тренером и описанием.`,
      aside: `<div class="m-anchor-nav">${anchors}</div>`
    })}
    <div class="m-class-sections">${sections}</div>
    ${cta()}`
  });
}

const trainerCard = (t) => `<button class="m-coach-card" type="button" id="${t.id}" data-open-trainer="${t.id}" data-cat="${t.cat.join(" ")}">
  <span class="m-coach-top">
    ${t.photo ? `<img class="m-coach-photo" src="${asset(t.photo)}" alt="${esc(t.name)}" loading="lazy">` : `<span class="m-coach-initials">${esc(initials(t.name))}</span>`}
    ${t.badge ? `<span class="m-coach-badge">${esc(t.badge)}</span>` : '<span class="m-coach-badge m-coach-badge--empty"></span>'}
  </span>
  <span class="m-coach-name">${esc(t.name)}</span>
  <span class="m-coach-role">${esc(t.role)}</span>
  <span class="m-coach-classes">${t.classes.slice(0, 3).map((c) => `<i>${esc(c)}</i>`).join("")}</span>
  <span class="m-coach-more">О тренере <b>↗</b></span>
</button>`;

function trainersPage() {
  const filters = [
    ["all", "Все"],
    ["strength", "Сила"],
    ["flex", "Гибкость"],
    ["water", "Вода"],
    ["kids", "Дети"],
    ["fight", "Единоборства"],
    ["wellness", "Wellness"]
  ];
  return page({
    title: `Тренеры — Urban Gym | Глазов`,
    description: `Команда Urban Gym: ${trainerCount} тренеров по силовым, групповым, водным, детским направлениям, единоборствам и wellness.`,
    active: "trainers.html",
    body: `${pageHero({
      crumbs: "Тренеры",
      title: "ТРЕНЕРЫ",
      intro: "Люди, которые ставят технику, считают подходы и знают, когда пора добавить вес, а когда — восстановиться. Нажми на карточку, чтобы узнать больше.",
      aside: `<p class="m-pagehero-note">${trainerCount} специалистов · 2 клуба · 7 дней в неделю</p>`
    })}
    <section class="m-section m-trainers-section">
      <div class="m-container">
        <div class="m-filter-row" role="group" aria-label="Фильтр тренеров">
          ${filters
            .map(
              ([id, label], index) =>
                `<button class="m-filter${index === 0 ? " is-active" : ""}" type="button" data-coach-filter="${id}">${label}</button>`
            )
            .join("")}
        </div>
        <div class="m-coach-grid m-coach-grid--all" id="coachGrid">
          ${trainers.map(trainerCard).join("")}
        </div>
        <p class="m-trainers-empty" id="coachEmpty" hidden>В этой категории пока нет тренеров. Покажи всех — там точно кто-то есть.</p>
      </div>
    </section>
    ${cta()}`
    ,
    withTrainers: true
  });
}

function schedulePage() {
  return page({
    title: "Расписание групповых занятий — Urban Gym | Глазов",
    description: "Расписание групповых занятий Urban Gym на неделю для двух клубов: Первомайская, 1 и Сулимова, 88. Выбери клуб и день.",
    active: "schedule.html",
    body: `${pageHero({
      crumbs: "Расписание",
      title: "РАСПИСАНИЕ",
      intro: `Групповые занятия на ${site.scheduleWeek} для двух клубов. Выбери клуб и день. Предварительная запись обязательна: приложение fitness365 или телефон клуба.`,
      aside: `<p class="m-pagehero-note">Расписание может меняться · уточняйте у администратора</p>`
    })}
    <section class="m-section m-schedule-page">
      <div class="m-container">
        <div class="m-schedule-board">
          <div class="m-club-switch" id="clubSwitch" role="tablist" aria-label="Выбор клуба">
            <button type="button" class="is-active" data-club="one" role="tab" aria-selected="true">
              <span>01</span><b>Урбан-1</b><small>Первомайская, 1</small>
            </button>
            <button type="button" data-club="two" role="tab" aria-selected="false">
              <span>02</span><b>Урбан-2</b><small>Сулимова, 88 · бассейн</small>
            </button>
          </div>
          <div class="m-day-switch" id="daySwitch" role="tablist" aria-label="Выбор дня"></div>
          <div class="m-schedule-list" id="scheduleList" aria-live="polite"></div>
          <div class="m-schedule-legend">
            <span><i class="m-legend-dot"></i> Зал 1, 2, 3 — групповые залы</span>
            <span><i class="m-legend-dot"></i> Бассейн — большой / малый</span>
            <span><i class="m-legend-dot"></i> Запись заранее обязательна</span>
          </div>
        </div>
        <div class="m-schedule-steps">
          <h2>Как записаться</h2>
          <div class="m-steps-grid">
            <div><span>01</span><h3>Выбери занятие</h3><p>В расписании или через администратора. Для бассейна нужна справка.</p></div>
            <div><span>02</span><h3>Забронируй место</h3><p>Позвони в клуб, напиши во ВКонтакте или открой приложение fitness365.</p></div>
            <div><span>03</span><h3>Приходи за 10 минут</h3><p>Возьми форму, воду и хорошее настроение. Остальное — в зале.</p></div>
          </div>
        </div>
      </div>
    </section>
    ${cta()}`,
    withSchedule: true
  });
}

function pricesPage() {
  const planCards = plans
    .map(
      (plan) => `<article class="m-plan${plan.featured ? " is-featured" : ""}">
      <div class="m-plan-top"><span>${esc(plan.name)}</span>${plan.featured ? '<i>Выбор большинства</i>' : ""}</div>
      <div class="m-plan-price"><strong>${esc(plan.price)}</strong><span>${esc(plan.unit)}</span></div>
      <p>${esc(plan.note)}</p>
      <ul>${plan.features.map((f) => `<li><i>✓</i>${esc(f)}</li>`).join("")}</ul>
      <a class="m-btn ${plan.featured ? "m-btn--yellow" : "m-btn--outline"} m-btn--block" href="contacts.html#form">Выбрать</a>
    </article>`
    )
    .join("");

  return page({
    title: "Цены и абонементы — Urban Gym | Глазов",
    description: "Цены Urban Gym: разовое посещение, месячный и годовой абонемент, персональные тренировки, детское плавание и дополнительные услуги.",
    active: "prices.html",
    body: `${pageHero({
      crumbs: "Цены",
      title: "ЦЕНЫ",
      intro: "Простые тарифы без скрытых платежей. «Месяц» и «Год» действуют в обоих клубах. Актуальные условия уточняйте у администратора.",
      aside: `<p class="m-pagehero-note">${esc(site.footerNote)}</p>`
    })}
    <section class="m-section m-plans-section">
      <div class="m-container">
        <div class="m-plans">${planCards}</div>
        <div class="m-price-includes">
          <div>
            <h2>Что входит в клубную карту</h2>
            <ul>
              <li>Тренажёрный зал и кардиозона</li>
              <li>Групповые занятия по расписанию</li>
              <li>Раздевалки, душевые, сушилки</li>
              <li>Сауна и ИК-кабина</li>
              <li>Солярий — по прайсу</li>
            </ul>
          </div>
          <div>
            <h2>Дополнительные услуги</h2>
            <ul class="m-extra-list">
              ${extras.map((item) => `<li><span>${esc(item.name)}</span><b>${esc(item.price)}</b></li>`).join("")}
            </ul>
          </div>
        </div>
        <div class="m-faq-wrap">
          <h2 class="m-display">Частые <em>вопросы</em></h2>
          <div class="m-faq">
            ${faq
              .map(
                (item) => `<details class="m-faq-item">
              <summary>${esc(item.q)}<span>+</span></summary>
              <div><p>${esc(item.a)}</p></div>
            </details>`
              )
              .join("")}
          </div>
        </div>
      </div>
    </section>
    ${cta()}`
  });
}

function contactsPage() {
  const recipients =
    Array.isArray(site.leadRecipients) && site.leadRecipients.length
      ? site.leadRecipients
      : [
          { id: "urban-1", label: clubs.one.name, note: clubs.one.address, wa: clubs.one.whatsapp || "79935284619", default: true },
          { id: "urban-2", label: clubs.two.name, note: clubs.two.address, wa: clubs.two.whatsapp || "79962181294", default: false }
        ];

  const card = (club, index) => `<article class="m-contact-club">
    <div class="m-contact-media"><img src="${asset(club.image)}" alt="${esc(club.name)}" loading="lazy"><span>0${index + 1}</span></div>
    <div class="m-contact-body">
      <h2>${esc(club.name)}</h2>
      <p class="m-contact-address">${esc(club.city)}, ${esc(club.address)}</p>
      <ul>${club.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
      <p class="m-contact-hours">${club.hours.join("<br>")}</p>
      <div class="m-contact-links">
        <a href="tel:${club.phoneHref}">${esc(club.phone)}</a>
        <a href="${club.map}" target="_blank" rel="noopener">Построить маршрут <span>↗</span></a>
      </div>
    </div>
  </article>`;

  return page({
    title: "Контакты — Urban Gym | Глазов",
    description: "Контакты Urban Gym в Глазове: Первомайская, 1 и Сулимова, 88. Телефоны, график работы, как добраться.",
    active: "contacts.html",
    body: `${pageHero({
      crumbs: "Контакты",
      title: "КОНТАКТЫ",
      intro: "Два клуба в Глазове. Позвони, напиши во ВКонтакте или оставь заявку — поможем выбрать клуб, направление и время.",
      aside: `<p class="m-pagehero-note">Пн–Пт: 7:00–23:00 · Сб–Вс: 8:00–22:00</p>`
    })}
    <section class="m-section m-contacts-section">
      <div class="m-container">
        <div class="m-contact-grid">${card(clubs.one, 0)}${card(clubs.two, 1)}</div>
        <div class="m-contact-form-wrap" id="form">
          <div class="m-contact-form-copy">
            <p class="m-section-label"><span>03</span> Заявка</p>
            <h2 class="m-display">Напиши <em>нам</em></h2>
            <p>Оставь имя и телефон — откроется WhatsApp с готовым сообщением. Или позвони напрямую: подскажем, с чего начать.</p>
            <div class="m-contact-direct">
              <a href="tel:${clubs.one.phoneHref}"><span>${esc(clubs.one.name)}</span>${esc(clubs.one.phone)}</a>
              <a href="tel:${clubs.two.phoneHref}"><span>${esc(clubs.two.name)}</span>${esc(clubs.two.phone)}</a>
              <a href="${site.vk}" target="_blank" rel="noopener"><span>ВКонтакте</span>@urban_gym ↗</a>
            </div>
          </div>
          <form class="m-lead-form js-lead-form" data-club="${esc(clubs.one.name)}" data-wa="${esc(clubs.one.whatsapp)}" novalidate>
            <label class="m-field"><span>Как тебя зовут</span><input type="text" name="name" autocomplete="name" placeholder="Имя" required></label>
            <label class="m-field"><span>Телефон</span><input type="tel" name="phone" autocomplete="tel" placeholder="+7 (___) ___-__-__" required></label>
            <label class="m-field"><span>Клуб</span>
              <select name="club"><option>${esc(clubs.one.name)} · ${esc(clubs.one.address)}</option><option>${esc(clubs.two.name)} · ${esc(clubs.two.address)}</option><option>Пока не выбрал</option></select>
            </label>
            <label class="m-field"><span>Куда отправить</span>
              <select name="recipient">
                ${recipients
                  .map(
                    (recipient) =>
                      `<option value="${esc(recipient.id)}" data-wa="${esc(recipient.wa)}"${recipient.default ? " selected" : ""}>${esc(recipient.label)}${recipient.note ? ` · ${esc(recipient.note)}` : ""}</option>`
                  )
                  .join("")}
              </select>
            </label>
            <label class="m-field"><span>Что интересует</span>
              <select name="goal">
                <option>Тренажёрный зал</option>
                <option>Групповые программы</option>
                <option>Бассейн и аквафитнес</option>
                <option>Единоборства</option>
                <option>Детские занятия</option>
                <option>Персональный тренер</option>
                <option>Пока не знаю — подскажите</option>
              </select>
            </label>
            <label class="m-field"><span>Комментарий</span><textarea name="message" rows="3" placeholder="Например: хочу начать с растяжки, удобно после 18:00"></textarea></label>
            <button class="m-btn m-btn--dark m-btn--block" type="submit">Отправить в WhatsApp <span>↗</span></button>
            <p class="m-form-note">Нажимая кнопку, вы соглашаетесь на обработку персональных данных. Сообщение откроется в WhatsApp — автоматически ничего не отправляется.</p>
          </form>
        </div>
      </div>
    </section>
    ${cta()}`
  });
}

module.exports = { homePage, classesPage, trainersPage, schedulePage, pricesPage, contactsPage };
