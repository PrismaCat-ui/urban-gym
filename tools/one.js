"use strict";

const { site, trainers, classes, categories, plans, extras, clubs, schedule } = require("./data");
const {
  esc,
  initials,
  trainerNames,
  catName,
  trainerModalData,
  classCount,
  trainerCount
} = require("./shared");

const asset = (name) => (/^(https?:|data:)/.test(name) ? name : `../assets/img/${name}`);
const SITE_URL = "https://prismacat-ui.github.io/urban-gym/";
const SOCIAL_IMAGE = `${SITE_URL}assets/og-one.jpg`;

const head = () => `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Urban Gym — твой город. Твоя форма. | Глазов</title>
  <meta name="description" content="Urban Gym — два спортивных клуба в Глазове: тренажёрный зал, групповые программы, бассейн, единоборства и детские занятия. Тренеры, расписание, цены.">
  <meta name="theme-color" content="#0b0b0b">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'self'; object-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self'; form-action 'self'; upgrade-insecure-requests">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Urban Gym">
  <meta property="og:locale" content="ru_RU">
  <meta property="og:url" content="${SITE_URL}one/">
  <meta property="og:title" content="Urban Gym — твой город. Твоя форма.">
  <meta property="og:description" content="Железо, групповые, бассейн, единоборства и дети. Два клуба в Глазове.">
  <meta property="og:image" content="${SOCIAL_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Одностраничный сайт Urban Gym">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Urban Gym — твой город. Твоя форма.">
  <meta name="twitter:description" content="Железо, групповые, бассейн, единоборства и дети. Два клуба в Глазове.">
  <meta name="twitter:image" content="${SOCIAL_IMAGE}">
  <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Unbounded:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
</head>`;

const header = () => `<header class="header" id="header">
  <div class="container header-inner">
    <a class="logo" href="#top" aria-label="Urban Gym — наверх">
      <span class="logo-urban">URBAN</span>
      <span class="logo-gym">GYM</span>
    </a>
    <nav class="nav" id="nav" aria-label="Основная навигация">
      <a href="#directions">Направления</a>
      <a href="#trainers">Тренеры</a>
      <a href="#schedule">Расписание</a>
      <a href="#prices">Цены</a>
      <a href="#clubs">Клубы</a>
      <a href="#contacts">Контакты</a>
    </nav>
    <div class="header-actions">
      <a class="header-phone" href="tel:${clubs.one.phoneHref}">${esc(clubs.one.phone)}</a>
      <a class="btn btn-yellow btn-sm header-cta" href="#contacts">Записаться</a>
      <button class="burger" id="burger" type="button" aria-label="Открыть меню" aria-controls="nav" aria-expanded="false">
        <span></span><span></span>
      </button>
    </div>
  </div>
</header>`;

const hero = () => `<section class="hero" aria-labelledby="hero-title">
  <div class="hero-media">
    <img src="${asset("hero-gym.jpg")}" alt="Тренажёрный зал Urban Gym: стойка с гантелями" fetchpriority="high">
  </div>
  <div class="hero-shade"></div>
  <div class="hero-stripes" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="container hero-inner">
    <div class="hero-copy">
      <p class="hero-kicker"><span class="dot"></span> ${esc(site.heroOne.kicker)}</p>
      <h1 class="hero-title" id="hero-title">
        <span class="hero-line">${esc(site.heroOne.line1)}</span>
        <span class="hero-line hero-line--outline">${esc(site.heroOne.line2)}</span>
        <span class="hero-line hero-line--accent">${esc(site.heroOne.line3)}</span>
      </h1>
      <p class="hero-lead">${esc(site.heroOne.lead)}</p>
      <div class="hero-actions">
        <a class="btn btn-yellow btn-lg" href="#contacts">Первая тренировка <span>↗</span></a>
        <a class="btn btn-ghost btn-lg" href="#directions">Смотреть направления</a>
      </div>
      <div class="hero-stats">
        <div class="hero-stat"><strong>2</strong><span>клуба</span></div>
        <div class="hero-stat"><strong>${classCount}</strong><span>направлений</span></div>
        <div class="hero-stat"><strong>${trainerCount}</strong><span>тренеров</span></div>
        <div class="hero-stat"><strong>7</strong><span>дней в неделю</span></div>
      </div>
    </div>
  </div>
  <div class="hero-side-note" aria-hidden="true">
    <span>STRENGTH</span><span>FLEXIBILITY</span><span>ENDURANCE</span>
  </div>
  <div class="ticker" aria-hidden="true">
    <div class="ticker-track">
      ${Array.from({ length: 4 }, () => `<span>СИЛА</span><i></i><span>ГИБКОСТЬ</span><i></i><span>ВЫНОСЛИВОСТЬ</span><i></i><span>БАССЕЙН</span><i></i><span>ЕДИНОБОРСТВА</span><i></i><span>ДЕТИ</span><i></i>`).join("")}
    </div>
  </div>
</section>`;

const directions = () => {
  const cards = classes
    .map((c, index) => {
      const names = trainerNames(c.trainers, 2);
      return `<article class="dir-card" data-cat="${c.cat}" data-index="${index}">
        <div class="dir-media">
          <img src="${asset(c.img)}" alt="${esc(c.title)}" loading="lazy">
          <span class="dir-cat">${esc(catName(c.cat))}</span>
          <span class="dir-arrow" aria-hidden="true">↗</span>
        </div>
        <div class="dir-body">
          <h3>${esc(c.title)}</h3>
          <p>${esc(c.desc)}</p>
          <div class="dir-meta"><span>${esc(c.duration)}</span><span>${esc(names)}</span></div>
        </div>
        <a class="dir-hit" href="#contacts" aria-label="Записаться на направление «${esc(c.title)}»"></a>
      </article>`;
    })
    .join("");

  return `<section class="section directions" id="directions" aria-labelledby="directions-title">
    <div class="container">
      <div class="section-head">
        <p class="section-label"><span>01</span> Направления</p>
        <div class="section-title-row">
          <h2 class="section-title" id="directions-title">НАЙДИ <em>СВОЁ</em></h2>
          <p class="section-desc">От первой тренировки до соревновательного пауэрлифтинга. Выбери формат — остальное подскажет тренер.</p>
        </div>
      </div>
      <div class="filters" role="group" aria-label="Фильтр направлений">
        ${categories
          .map(
            (cat) =>
              `<button class="filter${cat.id === "all" ? " is-active" : ""}" type="button" data-filter="${cat.id}">${esc(cat.label)}</button>`
          )
          .join("")}
      </div>
      <div class="dir-grid" id="dirGrid">
        ${cards}
      </div>
      <div class="dir-more">
        <button class="btn btn-outline" type="button" id="showAll">Показать все ${classCount} направлений <span>↓</span></button>
        <span class="dir-count" id="dirCount">Показано 9 из ${classCount}</span>
      </div>
    </div>
  </section>`;
};

const trainerCard = (t, index) => `<article class="trainer-card" data-trainer="${t.id}">
  ${t.photo ? `<img class="trainer-photo" src="${asset(t.photo)}" alt="${esc(t.name)}" loading="lazy">` : ""}
  <div class="trainer-top">
    <span class="trainer-index">${String(index + 1).padStart(2, "0")}</span>
    ${t.photo ? "" : `<span class="trainer-initials" aria-hidden="true">${esc(initials(t.name))}</span>`}
    ${t.badge ? `<span class="trainer-badge">${esc(t.badge)}</span>` : ""}
  </div>
  <div class="trainer-info">
    <h3>${esc(t.name)}</h3>
    <p class="trainer-role">${esc(t.role)}</p>
    <div class="trainer-tags">${t.tags.slice(0, 2).map((tag) => `<span>${esc(tag)}</span>`).join("")}</div>
    <button class="trainer-more" type="button" data-open-trainer="${t.id}">О тренере <span aria-hidden="true">↗</span></button>
  </div>
</article>`;

const trainersSection = () => `<section class="section trainers" id="trainers" aria-labelledby="trainers-title">
  <div class="container">
    <div class="section-head">
      <p class="section-label"><span>02</span> Команда</p>
      <div class="section-title-row">
        <h2 class="section-title" id="trainers-title">ТЕ, КТО <em>ВЕДЁТ</em></h2>
        <p class="section-desc">${trainerCount} тренеров: силовые, групповые, вода, единоборства, дети и wellness. Нажми на карточку — расскажем подробнее.</p>
      </div>
    </div>
    <div class="trainers-controls">
      <button class="round-btn" type="button" id="trainersPrev" aria-label="Предыдущие тренеры">←</button>
      <button class="round-btn" type="button" id="trainersNext" aria-label="Следующие тренеры">→</button>
    </div>
  </div>
  <div class="trainers-viewport">
    <div class="trainers-track" id="trainersTrack">
      ${trainers.map(trainerCard).join("")}
    </div>
  </div>
  <div class="container">
    <p class="trainers-hint"><span>←</span> Листай карточки <span>→</span></p>
  </div>
</section>`;

const scheduleSection = () => `<section class="section schedule" id="schedule" aria-labelledby="schedule-title">
  <div class="container">
    <div class="section-head">
      <p class="section-label section-label--dark"><span>03</span> Расписание</p>
      <div class="section-title-row">
        <h2 class="section-title section-title--light" id="schedule-title">НЕДЕЛЯ <em>В РИТМЕ</em></h2>
        <p class="section-desc section-desc--light">Групповые занятия на ${esc(site.scheduleWeek)}. Выбери клуб и день. Запись обязательна — в приложении fitness365 или по телефону.</p>
      </div>
    </div>
    <div class="schedule-shell">
      <div class="club-switch" id="clubSwitch" role="tablist" aria-label="Выбор клуба">
        <button class="club-tab is-active" type="button" data-club="one" role="tab" aria-selected="true">
          <span class="club-tab-index">01</span>
          <span><b>Урбан-1</b><small>Первомайская, 1</small></span>
          <span class="club-tab-arrow" aria-hidden="true">↗</span>
        </button>
        <button class="club-tab" type="button" data-club="two" role="tab" aria-selected="false">
          <span class="club-tab-index">02</span>
          <span><b>Урбан-2</b><small>Сулимова, 88 · бассейн</small></span>
          <span class="club-tab-arrow" aria-hidden="true">↗</span>
        </button>
      </div>
      <div class="day-switch" id="daySwitch" role="tablist" aria-label="Выбор дня"></div>
      <div class="schedule-list" id="scheduleList" aria-live="polite"></div>
      <div class="schedule-foot">
        <p>Расписание может меняться. Актуальные занятия и запись — в <a href="${site.vk}" target="_blank" rel="noopener">сообществе ВКонтакте</a> и по телефону клуба.</p>
        <a class="btn btn-yellow btn-sm" href="#contacts">Записаться</a>
      </div>
    </div>
  </div>
</section>`;

const clubsSection = () => {
  const card = (club, index) => `<article class="club-card">
    <div class="club-media">
      <img src="${asset(club.image)}" alt="${esc(club.name)} — ${esc(club.address)}" loading="lazy">
      <span class="club-index">0${index + 1}</span>
    </div>
    <div class="club-body">
      <div class="club-heading">
        <h3>${esc(club.name)}</h3>
        <span class="club-city">${esc(club.city)}</span>
      </div>
      <p class="club-address">${esc(club.address)}</p>
      <ul class="club-features">${club.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
      <div class="club-hours">${club.hours.map((h) => `<span>${esc(h)}</span>`).join("")}</div>
      <div class="club-actions">
        <a class="club-phone" href="tel:${club.phoneHref}">${esc(club.phone)}</a>
        <a class="club-map" href="${club.map}" target="_blank" rel="noopener">Маршрут <span>↗</span></a>
      </div>
    </div>
  </article>`;
  return `<section class="section clubs" id="clubs" aria-labelledby="clubs-title">
    <div class="container">
      <div class="section-head">
        <p class="section-label"><span>04</span> Клубы</p>
        <div class="section-title-row">
          <h2 class="section-title" id="clubs-title">ДВА АДРЕСА.<br><em>ОДИН ХАРАКТЕР.</em></h2>
          <p class="section-desc">Первомайская — железо, групповые и единоборства. Сулимова — бассейн, сауна и большие залы. Абонемент «Месяц» действует в обоих.</p>
        </div>
      </div>
      <div class="club-grid">${clubs.one ? card(clubs.one, 0) : ""}${clubs.two ? card(clubs.two, 1) : ""}</div>
    </div>
  </section>`;
};

const pricesSection = () => {
  const cards = plans.map((plan) => `<article class="price-card${plan.featured ? " is-featured" : ""}">
    <div class="price-top">
      <span class="price-name">${esc(plan.name)}</span>
      ${plan.featured ? `<span class="price-badge">Выбор большинства</span>` : ""}
    </div>
    <div class="price-value"><strong>${esc(plan.price)}</strong><span>${esc(plan.unit)}</span></div>
    <p class="price-note">${esc(plan.note)}</p>
    <ul class="price-features">${plan.features.map((f) => `<li><i aria-hidden="true">✓</i>${esc(f)}</li>`).join("")}</ul>
    <a class="btn ${plan.featured ? "btn-dark" : "btn-outline"} btn-block" href="#contacts">Выбрать тариф</a>
  </article>`).join("");

  const extraRows = extras
    .map((item) => `<li><span>${esc(item.name)}</span><b>${esc(item.price)}</b></li>`)
    .join("");

  return `<section class="section prices" id="prices" aria-labelledby="prices-title">
    <div class="container">
      <div class="section-head">
        <p class="section-label"><span>05</span> Цены</p>
        <div class="section-title-row">
          <h2 class="section-title" id="prices-title">БЕЗ <em>СКРЫТЫХ</em> ПЛАТЕЖЕЙ</h2>
          <p class="section-desc">Три простых тарифа. Групповые включены в «Месяц» и «Год». Актуальные условия и справки — по телефону клуба.</p>
        </div>
      </div>
      <div class="price-grid">${cards}</div>
      <div class="price-extra">
        <div class="price-extra-head">
          <span>Дополнительно</span>
          <a href="#contacts">Уточнить →</a>
        </div>
        <ul class="price-extra-list">${extraRows}</ul>
      </div>
    </div>
  </section>`;
};

const gallery = () => {
  const items = [
    ["gym2.jpg", "Тренажёрный зал"],
    ["stretch.jpg", "Групповые программы"],
    ["pool.jpg", "Бассейн"],
    ["boxing.jpg", "Единоборства"],
    ["kids.jpg", "Детские занятия"],
    ["yoga.jpg", "Гибкость и восстановление"]
  ];
  const row = items.map(([img, caption]) => `<figure class="gallery-item"><img src="${asset(img)}" alt="${esc(caption)}" loading="lazy"><figcaption>${esc(caption)}</figcaption></figure>`).join("");
  return `<section class="gallery-section" aria-label="Атмосфера клуба">
    <div class="gallery-head container">
      <p class="section-label"><span>06</span> Атмосфера</p>
      <p class="gallery-note">Здесь не надо быть готовым. Здесь надо начать.</p>
    </div>
    <div class="gallery-marquee">
      <div class="gallery-track">${row}${row}</div>
    </div>
  </section>`;
};

const contacts = () => {
  const recipients =
    Array.isArray(site.leadRecipients) && site.leadRecipients.length
      ? site.leadRecipients
      : [
          { id: "urban-1", label: clubs.one.name, note: clubs.one.address, wa: clubs.one.whatsapp || "79935284619", default: true },
          { id: "urban-2", label: clubs.two.name, note: clubs.two.address, wa: clubs.two.whatsapp || "79962181294", default: false }
        ];

  return `<section class="cta" id="contacts" aria-labelledby="cta-title">
  <div class="container cta-inner">
    <div class="cta-copy">
      <p class="section-label"><span>07</span> Запись</p>
      <h2 id="cta-title">ПЕРВЫЙ ШАГ<br><em>ЗА ТОБОЙ.</em></h2>
      <p>Оставь имя и телефон — откроется WhatsApp с готовым сообщением. Или позвони напрямую: подскажем клуб, направление и время.</p>
      <div class="cta-contacts">
        <a href="tel:${clubs.one.phoneHref}"><span>${esc(clubs.one.name)}</span>${esc(clubs.one.phone)}</a>
        <a href="tel:${clubs.two.phoneHref}"><span>${esc(clubs.two.name)}</span>${esc(clubs.two.phone)}</a>
      </div>
    </div>
    <form class="lead-form js-lead-form" data-club="${esc(clubs.one.name)}" data-wa="${esc(clubs.one.whatsapp)}" novalidate>
      <div class="form-row">
        <label class="field"><span>Как тебя зовут</span><input type="text" name="name" autocomplete="name" placeholder="Имя" required></label>
        <label class="field"><span>Телефон</span><input type="tel" name="phone" autocomplete="tel" placeholder="+7 (___) ___-__-__" required></label>
      </div>
      <div class="form-row">
        <label class="field"><span>Клуб</span>
          <select name="club">
            <option value="${esc(clubs.one.name)}" selected>${esc(clubs.one.name)} · ${esc(clubs.one.address)}</option>
            <option value="${esc(clubs.two.name)}">${esc(clubs.two.name)} · ${esc(clubs.two.address)}</option>
            <option value="Пока не выбрал">Пока не выбрал</option>
          </select>
        </label>
        <label class="field"><span>Куда отправить</span>
          <select name="recipient">
            ${recipients
              .map(
                (recipient) =>
                  `<option value="${esc(recipient.id)}" data-wa="${esc(recipient.wa)}"${recipient.default ? " selected" : ""}>${esc(recipient.label)}${recipient.note ? ` · ${esc(recipient.note)}` : ""}</option>`
              )
              .join("")}
          </select>
        </label>
      </div>
      <label class="field"><span>Что интересует</span>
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
      <button class="btn btn-dark btn-block" type="submit">Записаться в WhatsApp <span>↗</span></button>
      <p class="form-note">Нажимая кнопку, вы соглашаетесь на обработку персональных данных. Сообщение откроется в WhatsApp — автоматически ничего не отправляется.</p>
    </form>
  </div>
</section>`;
};

const footer = () => `<footer class="footer">
  <div class="container footer-top">
    <div class="footer-brand">
      <a class="logo logo--footer" href="#top" aria-label="Urban Gym — наверх"><span class="logo-urban">URBAN</span><span class="logo-gym">GYM</span></a>
      <p>${esc(site.legalName)}.<br>${esc(site.city)}, Удмуртская Республика.</p>
      <div class="footer-social">
        <a href="${site.vk}" target="_blank" rel="noopener">ВКонтакте ↗</a>
        <a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">WhatsApp ↗</a>
      </div>
    </div>
    <nav class="footer-nav" aria-label="Навигация в подвале">
      <span>Разделы</span>
      <a href="#directions">Направления</a>
      <a href="#trainers">Тренеры</a>
      <a href="#schedule">Расписание</a>
      <a href="#prices">Цены</a>
      <a href="#clubs">Клубы</a>
    </nav>
    <div class="footer-contacts">
      <span>Клубы</span>
      <a href="tel:${clubs.one.phoneHref}">${esc(clubs.one.name)} · ${esc(clubs.one.phone)}</a>
      <a href="tel:${clubs.two.phoneHref}">${esc(clubs.two.name)} · ${esc(clubs.two.phone)}</a>
      <p>Урбан-1: 8:00–23:00<br>Урбан-2: 7:00–23:00<br>Сб–Вс: 8:00–22:00</p>
    </div>
    <div class="footer-concept">
      <span>Концепт</span>
      <p>Одностраничный вариант сайта. Второй вариант — многостраничный.</p>
      <a class="footer-concept-link" href="../multi/index.html">Смотреть вариант 02 <b>↗</b></a>
      <a class="footer-concept-link footer-concept-link--muted" href="../index.html">Все концепты</a>
    </div>
  </div>
  <div class="container footer-bottom">
    <span>© 2026 ${esc(site.name)} · ${esc(site.city)}</span>
    <span>${esc(site.footerNote)}</span>
    <a href="#top">Наверх ↑</a>
  </div>
</footer>`;

const modal = () => `<div class="modal" id="trainerModal" aria-hidden="true">
  <div class="modal-backdrop" data-close-modal></div>
  <div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="modalName">
    <button class="modal-close" type="button" data-close-modal aria-label="Закрыть">×</button>
    <div class="modal-visual">
      <img class="modal-photo" id="modalPhoto" alt="" hidden>
      <span class="modal-initials" id="modalInitials"></span>
      <span class="modal-badge" id="modalBadge"></span>
      <span class="modal-quote" id="modalQuote"></span>
    </div>
    <div class="modal-body">
      <p class="modal-role" id="modalRole"></p>
      <h2 id="modalName"></h2>
      <p class="modal-bio" id="modalBio"></p>
      <div class="modal-tags" id="modalTags"></div>
      <div class="modal-classes"><span>Ведёт занятия</span><ul id="modalClasses"></ul></div>
      <a class="btn btn-yellow btn-block" href="#contacts" data-close-modal>Записаться <span>↗</span></a>
    </div>
  </div>
</div>`;

const scripts = () => {
  const trainerJson = JSON.stringify(trainerModalData()).replace(/</g, "\\u003c");
  const scheduleJson = JSON.stringify(schedule).replace(/</g, "\\u003c");
  return `<script type="application/json" id="trainers-data">${trainerJson}</script>
<script type="application/json" id="schedule-data">${scheduleJson}</script>
<script src="app.js"></script>`;
};

function buildOne() {
  return `${head()}
<body id="top" class="page-one">
  <a class="skip-link" href="#main">К содержанию</a>
  <div class="grain" aria-hidden="true"></div>
  ${header()}
  <main id="main">
    ${hero()}
    ${directions()}
    ${trainersSection()}
    ${scheduleSection()}
    ${clubsSection()}
    ${pricesSection()}
    ${gallery()}
    ${contacts()}
  </main>
  ${footer()}
  <a class="variant-pill" href="../multi/index.html"><span>Вариант 02</span> Multi-page <b>↗</b></a>
  ${modal()}
  ${scripts()}
</body>
</html>
`;
}

module.exports = { buildOne };
