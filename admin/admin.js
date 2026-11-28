(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const esc = (value) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const initials = (name) =>
    String(name || "")
      .replace(/\./g, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  const photoSrc = (value) => {
    const text = String(value || "");
    if (!text) return "";
    if (/^(https?:|data:)/.test(text)) return text;
    return `../assets/img/${text}`;
  };
  const formatPhone = (value) => {
    const digits = String(value || "").replace(/\D/g, "");
    if (digits.length === 11) {
      return `+${digits[0]} (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9, 11)}`;
    }
    return String(value || "");
  };
  const utf8ToBase64 = (text) => {
    const bytes = new TextEncoder().encode(text);
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
  };
  const base64ToUtf8 = (value) => {
    const binary = atob(String(value).replace(/\s/g, ""));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  };
  const todayText = () => {
    const date = new Date();
    return date.toLocaleDateString("ru-RU", { day: "2-digit", month: "long", year: "numeric" });
  };

  const KEYS = {
    draft: "ug_admin_draft_v1",
    token: "ug_admin_token",
    owner: "ug_admin_owner",
    repo: "ug_admin_repo",
    branch: "ug_admin_branch",
    published: "ug_admin_last_published"
  };

  const state = {
    content: null,
    remote: null,
    section: "dashboard",
    mode: "demo",
    token: localStorage.getItem(KEYS.token) || "",
    owner: localStorage.getItem(KEYS.owner) || "PrismaCat-ui",
    repo: localStorage.getItem(KEYS.repo) || "urban-gym",
    branch: localStorage.getItem(KEYS.branch) || "main",
    sha: null,
    baseSha: null,
    dirty: false,
    scheduleClub: "one",
    scheduleDay: "mon",
    formFields: null,
    lastPublished: localStorage.getItem(KEYS.published) || ""
  };

  const sectionMeta = {
    dashboard: ["Обзор", "Сводка и быстрые действия"],
    trainers: ["Тренеры", "Фото, биографии и специализации"],
    classes: ["Направления", "Карточки занятий и привязка тренеров"],
    schedule: ["Расписание", "Записи по клубам и дням"],
    prices: ["Цены", "Тарифы и дополнительные услуги"],
    clubs: ["Клубы", "Адреса, телефоны и график"],
    leads: ["Заявки", "Куда уходят сообщения из формы"],
    faq: ["FAQ", "Вопросы и ответы на странице цен"],
    settings: ["Настройки", "Тексты, контакты и публикация"]
  };

  const catLabel = (id) => {
    const category = (state.content?.categories || []).find((item) => item.id === id);
    return category ? category.label : id;
  };
  const trainerName = (id) => {
    const trainer = (state.content?.trainers || []).find((item) => item.id === id);
    return trainer ? trainer.name : id;
  };
  const leadRecipients = () => {
    if (!state.content) return [];
    if (!Array.isArray(state.content.site.leadRecipients)) state.content.site.leadRecipients = [];
    return state.content.site.leadRecipients;
  };
  const scheduleClub = () => {
    const clubs = state.content.schedule;
    if (!clubs[state.scheduleClub]) state.scheduleClub = Object.keys(clubs)[0];
    return clubs[state.scheduleClub];
  };
  const scheduleDay = () => {
    const club = scheduleClub();
    let day = club.days.find((item) => item.id === state.scheduleDay);
    if (!day) {
      day = club.days[0];
      state.scheduleDay = day.id;
    }
    return day;
  };

  let toastTimer = null;
  function toast(message, type = "ok") {
    const node = $("#toast");
    if (!node) return;
    node.textContent = message;
    node.classList.toggle("is-error", type === "error");
    node.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      node.hidden = true;
    }, 4200);
  }

  /* ---------- draft ---------- */

  function readDraft() {
    const raw = localStorage.getItem(KEYS.draft);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.content) return null;
      return parsed;
    } catch (error) {
      return null;
    }
  }

  function saveDraft() {
    try {
      localStorage.setItem(KEYS.draft, JSON.stringify({ content: state.content, savedAt: Date.now() }));
    } catch (error) {
      toast("Черновик не сохранился: в браузере закончилось место. Уменьшите фото.", "error");
    }
  }

  function markDirty() {
    state.dirty = true;
    saveDraft();
    updateChrome();
  }

  function dropDraft() {
    localStorage.removeItem(KEYS.draft);
    state.dirty = false;
  }

  /* ---------- GitHub ---------- */

  async function gh(method, path, body) {
    if (!state.token) throw new Error("Нет GitHub-токена");
    const response = await fetch(`https://api.github.com/repos/${state.owner}/${state.repo}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${state.token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json"
      },
      body: body ? JSON.stringify(body) : undefined
    });
    if (response.status === 404) throw new Error("Репозиторий или файл не найден. Проверьте владельца, имя и ветку.");
    if (response.status === 401) throw new Error("GitHub не принял токен. Проверьте, что он действует и имеет scope repo.");
    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      throw new Error(payload?.message || `GitHub API вернул ${response.status}`);
    }
    if (response.status === 204) return null;
    return response.json();
  }

  async function fetchRemoteContent() {
    const file = await gh("GET", `/contents/content.json?ref=${encodeURIComponent(state.branch)}`);
    return {
      content: JSON.parse(base64ToUtf8(file.content)),
      sha: file.sha
    };
  }

  async function connectSilent() {
    if (!state.token) throw new Error("Нет токена");
    const remote = await fetchRemoteContent();
    state.mode = "github";
    state.sha = remote.sha;
    state.baseSha = remote.sha;
    if (!state.dirty) state.content = remote.content;
  }

  function saveConnection() {
    localStorage.setItem(KEYS.owner, state.owner);
    localStorage.setItem(KEYS.repo, state.repo);
    localStorage.setItem(KEYS.branch, state.branch);
    if (state.token) localStorage.setItem(KEYS.token, state.token);
    else localStorage.removeItem(KEYS.token);
  }

  /* ---------- boot ---------- */

  async function boot() {
    bindGlobal();
    let siteContent = null;
    try {
      const response = await fetch(`../content.json?ts=${Date.now()}`, { cache: "no-store" });
      if (!response.ok) throw new Error("content.json не найден");
      siteContent = await response.json();
    } catch (error) {
      $("#view").innerHTML = `<div class="empty">Не удалось загрузить <code>content.json</code>. Проверьте, что файл лежит в корне сайта и откройте админку по адресу <code>/admin/</code>.</div>`;
      return;
    }

    state.remote = siteContent;
    const draft = readDraft();
    if (draft) {
      state.content = draft.content;
      state.dirty = true;
    } else {
      state.content = siteContent;
    }

    if (state.token) {
      try {
        await connectSilent();
      } catch (error) {
        state.mode = "demo";
      }
    }
    render();
  }

  /* ---------- chrome ---------- */

  function updateChrome() {
    const [title, subtitle] = sectionMeta[state.section] || sectionMeta.dashboard;
    $("#pageTitle").textContent = title;
    $("#pageSubtitle").textContent = subtitle;

    $$("#sideNav [data-section]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.section === state.section);
    });

    const counts = {
      trainers: state.content?.trainers?.length || 0,
      classes: state.content?.classes?.length || 0,
      leads: leadRecipients().length
    };
    $("#navTrainers").textContent = counts.trainers;
    $("#navClasses").textContent = counts.classes;
    $("#navLeads").textContent = counts.leads;

    $("#dirtyBadge").hidden = !state.dirty;
    const connCard = $("#connCard");
    connCard.classList.toggle("is-live", state.mode === "github");
    $("#connTitle").textContent = state.mode === "github" ? "GitHub подключён" : "Демо-режим";
    $("#connSub").textContent = state.mode === "github" ? `${state.owner}/${state.repo}` : "Изменения в браузере";
    $("#openConnect").textContent = state.mode === "github" ? "Настройки GitHub" : "Подключить GitHub";

    const banner = $("#modeBanner");
    banner.hidden = false;
    banner.classList.toggle("is-live", state.mode === "github");
    const dirtyText = state.dirty ? " · есть черновик" : "";
    banner.innerHTML =
      state.mode === "github"
        ? `<span>Публикация в <b>${esc(state.owner)}/${esc(state.repo)}</b> · ветка <b>${esc(state.branch)}</b>${dirtyText}. Изменения уйдут на сайт после кнопки «Опубликовать».</span><button type="button" data-action="open-connect">Настроить</button>`
        : `<span><b>Демо-режим:</b> правки сохраняются только в этом браузере${dirtyText}. Подключите GitHub, чтобы обновить сайт.</span><button type="button" data-action="open-connect">Подключить GitHub</button>`;
  }

  function render() {
    if (!state.content) return;
    updateChrome();
    const renderers = {
      dashboard: renderDashboard,
      trainers: renderTrainers,
      classes: renderClasses,
      schedule: renderSchedule,
      prices: renderPrices,
      clubs: renderClubs,
      leads: renderLeads,
      faq: renderFaq,
      settings: renderSettings
    };
    $("#view").innerHTML = (renderers[state.section] || renderDashboard)();
  }

  /* ---------- dashboard ---------- */

  function renderDashboard() {
    const content = state.content;
    const scheduleRows = Object.values(content.schedule).reduce(
      (sum, club) => sum + club.days.reduce((count, day) => count + day.items.length, 0),
      0
    );
    const photoCount = content.trainers.filter((trainer) => trainer.photo).length;
    const leads = leadRecipients();
    const defaultLead = leads.find((lead) => lead.default);
    return `
      <div class="stats-grid">
        <div class="stat-card"><span>Тренеры</span><strong>${content.trainers.length}</strong><small>${photoCount} с фото</small></div>
        <div class="stat-card"><span>Направления</span><strong>${content.classes.length}</strong><small>в ${content.categories.length - 1} категориях</small></div>
        <div class="stat-card"><span>Занятия в расписании</span><strong>${scheduleRows}</strong><small>на неделю</small></div>
        <div class="stat-card"><span>Получатели заявок</span><strong>${leads.length}</strong><small>${defaultLead ? `по умолчанию: ${esc(defaultLead.label)}` : "выберите основного"}</small></div>
      </div>

      <div class="dash-grid">
        <div class="panel">
          <div class="panel-head"><h2>Быстрые действия</h2><span class="chip">Черновик</span></div>
          <div class="panel-body">
            <div class="quick-actions">
              <button type="button" data-action="add-trainer">+ Добавить тренера</button>
              <button type="button" data-action="add-class">+ Добавить направление</button>
              <button type="button" data-action="add-lead">+ Добавить получателя</button>
              <button type="button" data-action="go-schedule">Редактировать расписание</button>
            </div>
            <div class="note">Фото тренеров и направлений загружаются прямо в админке. Файлы уйдут в репозиторий при публикации.</div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><h2>Публикация</h2><span class="badge ${state.mode === "github" ? "" : "muted"}">${state.mode === "github" ? "GitHub" : "Демо"}</span></div>
          <div class="panel-body">
            <div class="status-list">
              <div><span>Режим</span><b>${state.mode === "github" ? "GitHub" : "Браузер"}</b></div>
              <div><span>Репозиторий</span><b>${esc(state.owner)}/${esc(state.repo)}</b></div>
              <div><span>Ветка</span><b>${esc(state.branch)}</b></div>
              <div><span>Последняя публикация</span><b>${state.lastPublished ? new Date(state.lastPublished).toLocaleString("ru-RU") : "ещё не было"}</b></div>
              <div><span>Черновик</span><b>${state.dirty ? "не опубликован" : "нет"}</b></div>
            </div>
            <div class="note">После публикации GitHub Actions пересобирает HTML из content.json. Обычно 1–2 минуты.</div>
          </div>
        </div>
      </div>

      <div class="panel" style="margin-top:14px">
        <div class="panel-head"><h2>Что можно редактировать</h2><span class="badge muted">без кода</span></div>
        <div class="panel-body">
          <ul class="check-list">
            <li><i>✓</i><span><b>Тренеры:</b> имя, роль, теги, фото, био, цитата, список занятий.</span></li>
            <li><i>✓</i><span><b>Направления:</b> название, категория, описание, длительность, уровень, тренеры и фото.</span></li>
            <li><i>✓</i><span><b>Расписание:</b> время, занятие, тренер и зал для каждого дня и клуба.</span></li>
            <li><i>✓</i><span><b>Цены:</b> тарифы, состав, дополнительные услуги; FAQ.</span></li>
            <li><i>✓</i><span><b>Заявки:</b> список получателей WhatsApp, включая ваш номер <b>+7 980 928-96-68</b>.</span></li>
          </ul>
          <div class="note">Превью на главной странице сайта — статичные скриншоты. После крупных изменений их можно переснять отдельно; текстовые правки на сами страницы попадают сразу после сборки.</div>
        </div>
      </div>`;
  }

  /* ---------- trainers ---------- */

  function renderTrainers() {
    const rows = state.content.trainers
      .map(
        (trainer) => `<tr data-search-row data-text="${esc(`${trainer.name} ${trainer.role} ${(trainer.tags || []).join(" ")}`)}">
          <td><div class="row-person">
            <span class="row-avatar">${trainer.photo ? `<img src="${esc(photoSrc(trainer.photo))}" alt="">` : esc(initials(trainer.name))}</span>
            <div><b>${esc(trainer.name)}</b><span>${esc(trainer.role)}</span></div>
          </div></td>
          <td><div class="chips">${(trainer.tags || []).slice(0, 3).map((tag) => `<span class="chip">${esc(tag)}</span>`).join("") || '<span class="chip">—</span>'}</div></td>
          <td>${trainer.photo ? '<span class="badge">Фото</span>' : '<span class="badge muted">Без фото</span>'}</td>
          <td><div class="row-actions">
            <button class="icon-btn" type="button" data-action="edit-trainer" data-id="${esc(trainer.id)}" aria-label="Редактировать">✎</button>
            <button class="icon-btn danger" type="button" data-action="delete-trainer" data-id="${esc(trainer.id)}" aria-label="Удалить">×</button>
          </div></td>
        </tr>`
      )
      .join("");
    return `<div class="toolbar">
      <div class="search"><input type="search" data-search-input placeholder="Поиск по имени или роли"></div>
      <button class="btn btn-dark" type="button" data-action="add-trainer">+ Добавить тренера</button>
    </div>
    ${rows ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Тренер</th><th>Теги</th><th>Фото</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>` : '<div class="empty">Тренеров пока нет.</div>'}`;
  }

  /* ---------- classes ---------- */

  function renderClasses() {
    const rows = state.content.classes
      .map(
        (item, index) => `<tr data-search-row data-text="${esc(`${item.title} ${catLabel(item.cat)} ${(item.trainers || []).map(trainerName).join(" ")}`)}">
          <td><div class="row-person">
            <span class="row-thumb">${item.img ? `<img src="${esc(photoSrc(item.img))}" alt="">` : ""}</span>
            <div><b>${esc(item.title)}</b><span>${esc(catLabel(item.cat))} · ${esc(item.duration)}</span></div>
          </div></td>
          <td><div class="chips">${(item.trainers || []).map((id) => `<span class="chip">${esc(trainerName(id))}</span>`).join("") || '<span class="chip">без тренера</span>'}</div></td>
          <td><div class="row-actions">
            <button class="icon-btn" type="button" data-action="edit-class" data-index="${index}" aria-label="Редактировать">✎</button>
            <button class="icon-btn danger" type="button" data-action="delete-class" data-index="${index}" aria-label="Удалить">×</button>
          </div></td>
        </tr>`
      )
      .join("");
    return `<div class="toolbar">
      <div class="search"><input type="search" data-search-input placeholder="Поиск по названию или категории"></div>
      <button class="btn btn-dark" type="button" data-action="add-class">+ Добавить направление</button>
    </div>
    ${rows ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Направление</th><th>Тренеры</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>` : '<div class="empty">Направлений пока нет.</div>'}`;
  }

  /* ---------- schedule ---------- */

  function renderSchedule() {
    const club = scheduleClub();
    const day = scheduleDay();
    const rows = day.items
      .map(
        (item, index) => `<tr>
          <td>${esc(item.time)}</td>
          <td>${esc(item.title)}</td>
          <td>${esc(item.trainer)}</td>
          <td><span class="chip">${esc(item.room)}</span></td>
          <td><div class="row-actions">
            <button class="icon-btn" type="button" data-action="edit-schedule" data-index="${index}" aria-label="Редактировать">✎</button>
            <button class="icon-btn danger" type="button" data-action="delete-schedule" data-index="${index}" aria-label="Удалить">×</button>
          </div></td>
        </tr>`
      )
      .join("");
    const clubButtons = Object.entries(state.content.schedule)
      .map(([id, value]) => `<button type="button" data-action="schedule-club" data-club="${esc(id)}" class="${id === state.scheduleClub ? "is-active" : ""}">${esc(value.label)}</button>`)
      .join("");
    const dayButtons = club.days
      .map((item) => `<button type="button" data-action="schedule-day" data-day="${esc(item.id)}" class="${item.id === state.scheduleDay ? "is-active" : ""}"><b>${esc(item.label)}</b><span>${esc(item.date)}</span></button>`)
      .join("");
    return `
      <div class="schedule-toolbar">
        <div class="segmented">${clubButtons}</div>
        <button class="btn btn-dark" type="button" data-action="add-schedule">+ Добавить занятие</button>
      </div>
      <div class="day-row">${dayButtons}</div>
      ${rows ? `<div class="table-wrap"><table class="data-table schedule-table"><thead><tr><th>Время</th><th>Занятие</th><th>Тренер</th><th>Зал</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>` : `<div class="empty">В этот день занятий нет. Добавьте первое.</div>`}
      <div class="note">Название недели («${esc(state.content.site.scheduleWeek)}») и даты меняются в настройках и в записях дней.</div>`;
  }

  /* ---------- prices ---------- */

  function renderPrices() {
    const plans = state.content.plans
      .map(
        (plan, index) => `<article class="plan-admin-card${plan.featured ? " is-featured" : ""}">
          <div class="plan-admin-top"><span>${esc(plan.name)}</span>${plan.featured ? '<span class="badge">Основной</span>' : ""}</div>
          <strong>${esc(plan.price)}</strong>
          <small>${esc(plan.unit)}</small>
          <ul>${(plan.features || []).slice(0, 4).map((feature) => `<li>${esc(feature)}</li>`).join("")}</ul>
          <div class="row-actions">
            <button class="icon-btn" type="button" data-action="edit-plan" data-index="${index}" aria-label="Редактировать">✎</button>
            <button class="icon-btn danger" type="button" data-action="delete-plan" data-index="${index}" aria-label="Удалить">×</button>
          </div>
        </article>`
      )
      .join("");
    const extras = state.content.extras
      .map(
        (item, index) => `<tr>
          <td>${esc(item.name)}</td>
          <td>${esc(item.price)}</td>
          <td><div class="row-actions">
            <button class="icon-btn" type="button" data-action="edit-extra" data-index="${index}" aria-label="Редактировать">✎</button>
            <button class="icon-btn danger" type="button" data-action="delete-extra" data-index="${index}" aria-label="Удалить">×</button>
          </div></td>
        </tr>`
      )
      .join("");
    return `
      <div class="toolbar">
        <div class="search"><input type="search" data-search-input placeholder="Поиск по тарифам"></div>
        <button class="btn btn-dark" type="button" data-action="add-plan">+ Добавить тариф</button>
      </div>
      <div class="plan-admin-grid">${plans}</div>
      <div class="section-subhead"><h2>Дополнительные услуги</h2><button class="btn btn-ghost btn-sm" type="button" data-action="add-extra">+ Добавить</button></div>
      ${extras ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Услуга</th><th>Цена</th><th></th></tr></thead><tbody>${extras}</tbody></table></div>` : '<div class="empty">Дополнительных услуг пока нет.</div>'}`;
  }

  /* ---------- clubs ---------- */

  function renderClubs() {
    const cards = Object.entries(state.content.clubs)
      .map(
        ([id, club]) => `<article class="club-admin-card">
          <div class="club-admin-media">${club.image ? `<img src="${esc(photoSrc(club.image))}" alt="">` : ""}</div>
          <div class="club-admin-body">
            <h2>${esc(club.name)}</h2>
            <p>${esc(club.city)}, ${esc(club.address)}</p>
            <div class="chips">${(club.features || []).slice(0, 3).map((feature) => `<span class="chip">${esc(feature)}</span>`).join("")}</div>
            <div class="row-actions">
              <button class="btn btn-ghost btn-sm" type="button" data-action="edit-club" data-id="${esc(id)}">Редактировать</button>
            </div>
          </div>
        </article>`
      )
      .join("");
    return `<div class="club-admin-grid">${cards}</div>
      <div class="note">Фото клуба меняется в карточке. Телефон и WhatsApp используются в контактах и ссылках.</div>`;
  }

  /* ---------- leads ---------- */

  function renderLeads() {
    const items = leadRecipients();
    const rows = items
      .map(
        (item) => `<tr data-search-row data-text="${esc(`${item.label} ${item.note} ${item.wa}`)}">
          <td><div class="row-person"><span class="row-avatar">${esc(initials(item.label))}</span><div><b>${esc(item.label)}</b><span>${esc(item.note || "Без примечания")}</span></div></div></td>
          <td>${esc(formatPhone(item.wa))}</td>
          <td>${item.default ? '<span class="badge">По умолчанию</span>' : `<button class="btn btn-ghost btn-sm" type="button" data-action="default-lead" data-id="${esc(item.id)}">Сделать основным</button>`}</td>
          <td><div class="row-actions">
            <button class="icon-btn" type="button" data-action="edit-lead" data-id="${esc(item.id)}" aria-label="Редактировать">✎</button>
            <button class="icon-btn danger" type="button" data-action="delete-lead" data-id="${esc(item.id)}" aria-label="Удалить">×</button>
          </div></td>
        </tr>`
      )
      .join("");
    return `
      <div class="panel">
        <div class="panel-head"><h2>Куда отправлять заявки</h2><button class="btn btn-dark" type="button" data-action="add-lead">+ Добавить получателя</button></div>
        <div class="panel-body">
          <p style="font-size:12px;color:var(--muted);max-width:760px">Этот список выводится в форме на сайте в поле «Куда отправить». Сообщение откроется в WhatsApp выбранного получателя. Номер указывайте только цифрами, например <code>79809289668</code>.</p>
          <div class="table-wrap" style="margin-top:16px">${rows ? `<table class="data-table"><thead><tr><th>Получатель</th><th>WhatsApp</th><th>Основной</th><th></th></tr></thead><tbody>${rows}</tbody></table>` : '<div class="empty">Получателей нет. Добавьте первый — например, ваш номер +7 980 928-96-68.</div>'}</div>
        </div>
      </div>`;
  }

  /* ---------- FAQ ---------- */

  function renderFaq() {
    const items = state.content.faq
      .map(
        (item, index) => `<div class="faq-admin">
          <div><b>${esc(item.q)}</b><p>${esc(item.a)}</p></div>
          <div class="row-actions">
            <button class="icon-btn" type="button" data-action="edit-faq" data-index="${index}" aria-label="Редактировать">✎</button>
            <button class="icon-btn danger" type="button" data-action="delete-faq" data-index="${index}" aria-label="Удалить">×</button>
          </div>
        </div>`
      )
      .join("");
    return `<div class="toolbar">
      <div class="search"><input type="search" data-search-input placeholder="Поиск по вопросам"></div>
      <button class="btn btn-dark" type="button" data-action="add-faq">+ Добавить вопрос</button>
    </div>
    <div class="faq-admin-list">${items || '<div class="empty">Вопросов пока нет.</div>'}</div>`;
  }

  /* ---------- settings ---------- */

  function settingField(label, path, value, options = {}) {
    const full = options.full ? " form-field--full" : "";
    const type = options.type || "text";
    if (type === "textarea") {
      return `<label class="form-field${full}"><span>${esc(label)}</span><textarea data-path="${esc(path)}" rows="${options.rows || 3}">${esc(value)}</textarea></label>`;
    }
    return `<label class="form-field${full}"><span>${esc(label)}</span><input type="${esc(type)}" data-path="${esc(path)}" value="${esc(value)}"></label>`;
  }

  function renderSettings() {
    const site = state.content.site;
    return `
      <form data-settings-form>
        <div class="settings-grid">
          <div class="settings-card">
            <h2>Основное</h2>
            <div class="form-grid">
              ${settingField("Название", "name", site.name)}
              ${settingField("Юридическое название", "legalName", site.legalName)}
              ${settingField("Город", "city", site.city)}
              ${settingField("Ссылка ВКонтакте", "vk", site.vk)}
              ${settingField("WhatsApp по умолчанию (цифры)", "whatsapp", site.whatsapp)}
              ${settingField("Неделя расписания", "scheduleWeek", site.scheduleWeek)}
              ${settingField("Дисклеймер в подвале", "footerNote", site.footerNote, { full: true })}
            </div>
          </div>
          <div class="settings-card">
            <h2>Hero · One-page</h2>
            <div class="form-grid">
              ${settingField("Надзаголовок", "heroOne.kicker", site.heroOne.kicker, { full: true })}
              ${settingField("Строка 1", "heroOne.line1", site.heroOne.line1)}
              ${settingField("Строка 2", "heroOne.line2", site.heroOne.line2)}
              ${settingField("Строка 3", "heroOne.line3", site.heroOne.line3)}
              ${settingField("Лид", "heroOne.lead", site.heroOne.lead, { type: "textarea", full: true })}
            </div>
          </div>
          <div class="settings-card">
            <h2>Hero · Multi-page</h2>
            <div class="form-grid">
              ${settingField("Надзаголовок", "heroMulti.eyebrow", site.heroMulti.eyebrow, { full: true })}
              ${settingField("Строка 1", "heroMulti.line1", site.heroMulti.line1)}
              ${settingField("Строка 2", "heroMulti.line2", site.heroMulti.line2)}
              ${settingField("Акцент", "heroMulti.accent", site.heroMulti.accent)}
              ${settingField("Лид", "heroMulti.lead", site.heroMulti.lead, { type: "textarea", full: true })}
            </div>
          </div>
          <div class="settings-card">
            <h2>Публикация</h2>
            <div class="status-list">
              <div><span>Режим</span><b>${state.mode === "github" ? "GitHub" : "Демо"}</b></div>
              <div><span>Репозиторий</span><b>${esc(state.owner)}/${esc(state.repo)}</b></div>
              <div><span>Ветка</span><b>${esc(state.branch)}</b></div>
              <div><span>Черновик</span><b>${state.dirty ? "не опубликован" : "нет"}</b></div>
            </div>
            <div class="settings-actions">
              <button class="btn btn-ghost btn-sm" type="button" data-action="open-connect">Настроить GitHub</button>
              <button class="btn btn-ghost btn-sm" type="button" data-action="export-json">Скачать content.json</button>
              <label class="btn btn-ghost btn-sm" style="position:relative">Импорт JSON<input type="file" accept="application/json" data-import hidden></label>
              <button class="btn btn-danger btn-sm" type="button" data-action="reset-draft">Сбросить черновик</button>
            </div>
            <div class="note">После «Опубликовать» админка коммитит <code>content.json</code> и фото. GitHub Actions пересобирает сайт. Превью на главной странице — статичные изображения, они не пересобираются.</div>
          </div>
        </div>
        <div class="settings-actions" style="margin-top:14px">
          <button class="btn btn-dark" type="submit">Сохранить настройки</button>
          <span class="chip">${state.dirty ? "есть черновик" : "всё сохранено"}</span>
        </div>
      </form>`;
  }

  /* ---------- generic modal form ---------- */

  function fieldHtml(field, values) {
    const value = values[field.key];
    const full = field.full ? " form-field--full" : "";
    if (field.type === "photo") {
      const display = value ? `<img src="${esc(photoSrc(value))}" alt="">` : "Нет фото";
      const urlValue = value && !String(value).startsWith("data:") ? String(value) : "";
      return `<div class="form-field${full}">
        <span>${esc(field.label)}</span>
        <div class="photo-field" data-photo-field>
          <div class="photo-preview" data-photo-preview>${display}</div>
          <div class="photo-controls">
            <label class="photo-upload">Загрузить фото<input type="file" accept="image/*" data-photo-file></label>
            <input type="text" data-photo-url placeholder="URL или trainers/photo.jpg" value="${esc(urlValue)}">
            <input type="hidden" name="${esc(field.key)}" value="${esc(value || "")}">
            <span class="photo-hint">JPG/PNG/WebP, сожмём до 1400 px. Можно вставить ссылку.</span>
          </div>
        </div>
      </div>`;
    }
    if (field.type === "checks") {
      return `<div class="form-field${full}">
        <span>${esc(field.label)}</span>
        <div class="checks">${(field.options || [])
          .map(
            (option) => `<label class="check"><input type="checkbox" name="${esc(field.key)}" value="${esc(option.value)}"${(value || []).includes(option.value) ? " checked" : ""}>${esc(option.label)}</label>`
          )
          .join("")}</div>
      </div>`;
    }
    if (field.type === "select") {
      return `<label class="form-field${full}"><span>${esc(field.label)}</span><select name="${esc(field.key)}">${(field.options || [])
        .map((option) => `<option value="${esc(option.value)}"${String(option.value) === String(value) ? " selected" : ""}>${esc(option.label)}</option>`)
        .join("")}</select></label>`;
    }
    if (field.type === "textarea" || field.type === "lines") {
      const text = field.type === "lines" ? (value || []).join("\n") : value || "";
      return `<label class="form-field${full}"><span>${esc(field.label)}</span><textarea name="${esc(field.key)}" rows="${field.rows || 4}"${field.required ? " required" : ""}>${esc(text)}</textarea></label>`;
    }
    if (field.type === "checkbox") {
      return `<label class="form-field${full}"><span>${esc(field.label)}</span><label class="check" style="width:max-content"><input type="checkbox" name="${esc(field.key)}"${value ? " checked" : ""}>${esc(field.hint || "Да")}</label></label>`;
    }
    const step = field.type === "number" ? ' step="1"' : "";
    const inputType = field.type === "csv" ? "text" : field.type || "text";
    return `<label class="form-field${full}"><span>${esc(field.label)}</span><input type="${inputType}" name="${esc(field.key)}" value="${esc(value ?? "")}"${step}${field.required ? " required" : ""}${field.placeholder ? ` placeholder="${esc(field.placeholder)}"` : ""}></label>`;
  }

  function collectForm(fields) {
    const form = $("#entityForm");
    const out = {};
    for (const field of fields) {
      if (field.type === "checks") {
        out[field.key] = $$(`input[name="${field.key}"]:checked`, form).map((input) => input.value);
      } else if (field.type === "csv") {
        out[field.key] = String(form.elements[field.key]?.value || "")
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean);
      } else if (field.type === "lines") {
        out[field.key] = String(form.elements[field.key]?.value || "")
          .split("\n")
          .map((value) => value.trim())
          .filter(Boolean);
      } else if (field.type === "checkbox") {
        out[field.key] = Boolean(form.elements[field.key]?.checked);
      } else if (field.type === "number") {
        out[field.key] = Number(form.elements[field.key]?.value || 0);
      } else {
        out[field.key] = form.elements[field.key]?.value ?? "";
      }
    }
    return out;
  }

  function bindPhotoFields(root) {
    $$("[data-photo-file]", root).forEach((input) => {
      input.addEventListener("change", async () => {
        const file = input.files && input.files[0];
        if (!file) return;
        try {
          const dataUrl = await compressImage(file);
          const wrapper = input.closest("[data-photo-field]");
          $('input[type="hidden"]', wrapper).value = dataUrl;
          $("[data-photo-url]", wrapper).value = "";
          $("[data-photo-preview]", wrapper).innerHTML = `<img src="${dataUrl}" alt="">`;
          toast("Фото готово. Оно загрузится при публикации.");
        } catch (error) {
          toast(error.message, "error");
        }
      });
    });
    $$("[data-photo-url]", root).forEach((input) => {
      input.addEventListener("input", () => {
        const wrapper = input.closest("[data-photo-field]");
        const value = input.value.trim();
        $('input[type="hidden"]', wrapper).value = value;
        const preview = $("[data-photo-preview]", wrapper);
        preview.innerHTML = value ? `<img src="${esc(photoSrc(value))}" alt="">` : "Нет фото";
      });
    });
  }

  function openForm({ title, eyebrow = "Запись", fields, values, submitLabel = "Сохранить", onSubmit }) {
    state.formFields = fields;
    $("#formTitle").textContent = title;
    $("#formEyebrow").textContent = eyebrow;
    $("#formBody").innerHTML = `<div class="form-grid">${fields.map((field) => fieldHtml(field, values || {})).join("")}</div>`;
    $("#formSubmit").textContent = submitLabel;
    $("#formModal").hidden = false;
    document.body.classList.add("modal-open");
    bindPhotoFields($("#formBody"));
    $("#entityForm").onsubmit = (event) => {
      event.preventDefault();
      if (!$("#entityForm").checkValidity()) {
        $("#entityForm").reportValidity();
        return;
      }
      const data = collectForm(fields);
      const result = onSubmit(data);
      if (result === false) return;
      closeModal("formModal");
    };
    const first = $("#formBody input, #formBody textarea, #formBody select");
    if (first) first.focus();
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith("image/")) {
        reject(new Error("Выберите изображение"));
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        reject(new Error("Фото больше 15 МБ"));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Не удалось прочитать файл"));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error("Не удалось открыть изображение"));
        image.onload = () => {
          const max = 1400;
          let width = image.naturalWidth;
          let height = image.naturalHeight;
          if (width > max || height > max) {
            const scale = Math.min(max / width, max / height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const context = canvas.getContext("2d");
          context.fillStyle = "#151512";
          context.fillRect(0, 0, width, height);
          context.drawImage(image, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.86));
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ---------- entity schemas ---------- */

  const categoryOptions = () =>
    (state.content.categories || [])
      .filter((category) => category.id !== "all")
      .map((category) => ({ value: category.id, label: category.label }));

  function trainerFields() {
    return [
      { key: "photo", label: "Фото тренера", type: "photo", full: true },
      { key: "name", label: "Имя и фамилия", type: "text", required: true },
      { key: "role", label: "Специализация", type: "text", placeholder: "Силовые программы · растяжка" },
      { key: "badge", label: "Бейдж", type: "text", placeholder: "Автор проектов" },
      { key: "tags", label: "Теги (через запятую)", type: "csv" },
      { key: "cat", label: "Категории", type: "checks", options: categoryOptions(), full: true },
      { key: "bio", label: "Биография", type: "textarea", full: true, rows: 5 },
      { key: "quote", label: "Цитата", type: "textarea", full: true, rows: 2 },
      { key: "classes", label: "Какие занятия ведёт (по одному в строке)", type: "lines", full: true, rows: 5 }
    ];
  }

  function classFields() {
    return [
      { key: "img", label: "Фото направления", type: "photo", full: true },
      { key: "title", label: "Название", type: "text", required: true },
      { key: "cat", label: "Категория", type: "select", options: categoryOptions() },
      { key: "duration", label: "Длительность", type: "text", placeholder: "60 мин" },
      { key: "level", label: "Уровень", type: "text", placeholder: "Любой" },
      { key: "tags", label: "Теги (через запятую)", type: "csv" },
      { key: "trainers", label: "Тренеры", type: "checks", options: state.content.trainers.map((trainer) => ({ value: trainer.id, label: trainer.name })), full: true },
      { key: "desc", label: "Описание", type: "textarea", full: true, rows: 5 }
    ];
  }

  function planFields() {
    return [
      { key: "name", label: "Название тарифа", type: "text", required: true },
      { key: "price", label: "Цена", type: "text", placeholder: "3 900" },
      { key: "unit", label: "Единица", type: "text", placeholder: "₽ / 30 дней" },
      { key: "note", label: "Подпись", type: "text" },
      { key: "features", label: "Что входит (по одному в строке)", type: "lines", full: true, rows: 5 },
      { key: "featured", label: "Выделить как основной", type: "checkbox", hint: "Показать жёлтым" }
    ];
  }

  function clubFields() {
    return [
      { key: "image", label: "Фото клуба", type: "photo", full: true },
      { key: "name", label: "Название", type: "text", required: true },
      { key: "short", label: "Короткое название", type: "text" },
      { key: "address", label: "Адрес", type: "text" },
      { key: "city", label: "Город", type: "text" },
      { key: "phone", label: "Телефон", type: "text" },
      { key: "phoneHref", label: "Телефон для ссылки", type: "text", placeholder: "+79935284619" },
      { key: "whatsapp", label: "WhatsApp клуба (цифры)", type: "text", placeholder: "79935284619" },
      { key: "features", label: "Что есть (через запятую)", type: "csv", full: true },
      { key: "hours", label: "График (по одной строке)", type: "lines", full: true, rows: 3 },
      { key: "map", label: "Ссылка на карту", type: "text", full: true }
    ];
  }

  function leadFields() {
    return [
      { key: "label", label: "Название получателя", type: "text", required: true, placeholder: "Менеджер" },
      { key: "note", label: "Примечание", type: "text", placeholder: "+7 980 928-96-68" },
      { key: "wa", label: "WhatsApp (только цифры)", type: "text", required: true, placeholder: "79809289668" },
      { key: "default", label: "Основной получатель", type: "checkbox", hint: "Выбран в форме по умолчанию" }
    ];
  }

  function faqFields() {
    return [
      { key: "q", label: "Вопрос", type: "text", required: true, full: true },
      { key: "a", label: "Ответ", type: "textarea", required: true, full: true, rows: 4 }
    ];
  }

  /* ---------- entity actions ---------- */

  function editTrainer(id) {
    const isNew = !id;
    const index = isNew ? -1 : state.content.trainers.findIndex((trainer) => trainer.id === id);
    const trainer = isNew
      ? { id: `trainer-${Date.now()}`, name: "", role: "", tags: [], bio: "", quote: "", classes: [], cat: [], badge: "", photo: "" }
      : state.content.trainers[index];
    if (!trainer) return;
    openForm({
      title: isNew ? "Новый тренер" : trainer.name,
      eyebrow: "Тренер",
      fields: trainerFields(),
      values: trainer,
      submitLabel: isNew ? "Добавить" : "Сохранить",
      onSubmit: (data) => {
        Object.assign(trainer, data);
        if (isNew) state.content.trainers.push(trainer);
        markDirty();
        render();
        toast(isNew ? "Тренер добавлен" : "Тренер обновлён");
      }
    });
  }

  function deleteTrainer(id) {
    const trainer = state.content.trainers.find((item) => item.id === id);
    if (!trainer) return;
    if (!confirm(`Удалить тренера «${trainer.name}»? Он также исчезнет из направлений.`)) return;
    state.content.trainers = state.content.trainers.filter((item) => item.id !== id);
    state.content.classes.forEach((item) => {
      item.trainers = (item.trainers || []).filter((trainerId) => trainerId !== id);
    });
    markDirty();
    render();
    toast("Тренер удалён. Проверьте расписание: там осталось имя.");
  }

  function editClass(index) {
    const isNew = index === undefined;
    const item = isNew
      ? { id: `class-${Date.now()}`, title: "", cat: "strength", desc: "", duration: "60 мин", level: "Любой", img: "", trainers: [], tags: [] }
      : state.content.classes[index];
    if (!item) return;
    openForm({
      title: isNew ? "Новое направление" : item.title,
      eyebrow: "Направление",
      fields: classFields(),
      values: item,
      submitLabel: isNew ? "Добавить" : "Сохранить",
      onSubmit: (data) => {
        Object.assign(item, data);
        if (isNew) state.content.classes.push(item);
        markDirty();
        render();
        toast(isNew ? "Направление добавлено" : "Направление обновлено");
      }
    });
  }

  function deleteClass(index) {
    const item = state.content.classes[index];
    if (!item) return;
    if (!confirm(`Удалить направление «${item.title}»?`)) return;
    state.content.classes.splice(index, 1);
    markDirty();
    render();
    toast("Направление удалено");
  }

  function editPlan(index) {
    const isNew = index === undefined;
    const item = isNew
      ? { id: `plan-${Date.now()}`, name: "", price: "", unit: "", note: "", features: [], featured: false }
      : state.content.plans[index];
    if (!item) return;
    openForm({
      title: isNew ? "Новый тариф" : item.name,
      eyebrow: "Цены",
      fields: planFields(),
      values: item,
      submitLabel: isNew ? "Добавить" : "Сохранить",
      onSubmit: (data) => {
        if (data.featured) state.content.plans.forEach((plan) => { plan.featured = false; });
        Object.assign(item, data);
        if (isNew) state.content.plans.push(item);
        markDirty();
        render();
        toast(isNew ? "Тариф добавлен" : "Тариф обновлён");
      }
    });
  }

  function deletePlan(index) {
    if (state.content.plans.length <= 1) {
      toast("Должен остаться хотя бы один тариф", "error");
      return;
    }
    if (!confirm("Удалить тариф?")) return;
    state.content.plans.splice(index, 1);
    markDirty();
    render();
  }

  function editExtra(index) {
    const isNew = index === undefined;
    const item = isNew ? { name: "", price: "" } : state.content.extras[index];
    if (!item) return;
    openForm({
      title: isNew ? "Новая услуга" : item.name,
      eyebrow: "Дополнительно",
      fields: [
        { key: "name", label: "Название", type: "text", required: true, full: true },
        { key: "price", label: "Цена", type: "text", required: true, full: true }
      ],
      values: item,
      submitLabel: isNew ? "Добавить" : "Сохранить",
      onSubmit: (data) => {
        Object.assign(item, data);
        if (isNew) state.content.extras.push(item);
        markDirty();
        render();
      }
    });
  }

  function deleteExtra(index) {
    if (!confirm("Удалить услугу?")) return;
    state.content.extras.splice(index, 1);
    markDirty();
    render();
  }

  function editClub(id) {
    const club = state.content.clubs[id];
    if (!club) return;
    openForm({
      title: club.name,
      eyebrow: "Клуб",
      fields: clubFields(),
      values: club,
      onSubmit: (data) => {
        Object.assign(club, data);
        markDirty();
        render();
        toast("Клуб обновлён");
      }
    });
  }

  function editLead(id) {
    const isNew = !id;
    const leads = leadRecipients();
    const item = isNew
      ? { id: `lead-${Date.now()}`, label: "", note: "", wa: "", default: false }
      : leads.find((lead) => lead.id === id);
    if (!item) return;
    openForm({
      title: isNew ? "Новый получатель" : item.label,
      eyebrow: "Заявки",
      fields: leadFields(),
      values: item,
      submitLabel: isNew ? "Добавить" : "Сохранить",
      onSubmit: (data) => {
        data.wa = String(data.wa).replace(/\D/g, "");
        if (!data.wa) {
          toast("Укажите номер WhatsApp цифрами", "error");
          return false;
        }
        if (data.default) leads.forEach((lead) => { lead.default = false; });
        Object.assign(item, data);
        if (isNew) leads.push(item);
        markDirty();
        render();
        toast(isNew ? "Получатель добавлен" : "Получатель обновлён");
      }
    });
  }

  function deleteLead(id) {
    const leads = leadRecipients();
    if (leads.length <= 1) {
      toast("Должен остаться хотя бы один получатель", "error");
      return;
    }
    const item = leads.find((lead) => lead.id === id);
    if (!item) return;
    if (!confirm(`Удалить получателя «${item.label}»?`)) return;
    state.content.site.leadRecipients = leads.filter((lead) => lead.id !== id);
    if (item.default) state.content.site.leadRecipients[0].default = true;
    markDirty();
    render();
    toast("Получатель удалён");
  }

  function setDefaultLead(id) {
    leadRecipients().forEach((lead) => { lead.default = lead.id === id; });
    markDirty();
    render();
    toast("Основной получатель выбран");
  }

  function editFaq(index) {
    const isNew = index === undefined;
    const item = isNew ? { q: "", a: "" } : state.content.faq[index];
    if (!item) return;
    openForm({
      title: isNew ? "Новый вопрос" : item.q,
      eyebrow: "FAQ",
      fields: faqFields(),
      values: item,
      submitLabel: isNew ? "Добавить" : "Сохранить",
      onSubmit: (data) => {
        Object.assign(item, data);
        if (isNew) state.content.faq.push(item);
        markDirty();
        render();
      }
    });
  }

  function deleteFaq(index) {
    if (!confirm("Удалить вопрос?")) return;
    state.content.faq.splice(index, 1);
    markDirty();
    render();
  }

  function editSchedule(index) {
    const isNew = index === undefined;
    const day = scheduleDay();
    const item = isNew ? { time: "18:00", title: "", trainer: "", room: "Зал" } : day.items[index];
    if (!item) return;
    openForm({
      title: isNew ? "Новое занятие" : `${item.time} · ${item.title}`,
      eyebrow: `${scheduleClub().label} · ${day.label} ${day.date}`,
      fields: [
        { key: "time", label: "Время", type: "text", required: true, placeholder: "19:00" },
        { key: "title", label: "Занятие", type: "text", required: true },
        { key: "trainer", label: "Тренер", type: "text", required: true },
        { key: "room", label: "Зал / бассейн", type: "text", required: true }
      ],
      values: item,
      submitLabel: isNew ? "Добавить" : "Сохранить",
      onSubmit: (data) => {
        Object.assign(item, data);
        if (isNew) day.items.push(item);
        markDirty();
        render();
        toast(isNew ? "Занятие добавлено" : "Занятие обновлено");
      }
    });
  }

  function deleteSchedule(index) {
    const day = scheduleDay();
    if (!confirm("Удалить занятие из расписания?")) return;
    day.items.splice(index, 1);
    markDirty();
    render();
  }

  /* ---------- settings / publish ---------- */

  function setPath(object, path, value) {
    const parts = path.split(".");
    let current = object;
    for (let i = 0; i < parts.length - 1; i += 1) {
      if (!current[parts[i]] || typeof current[parts[i]] !== "object") current[parts[i]] = {};
      current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = value;
  }

  function saveSettings(form) {
    $$("[data-path]", form).forEach((input) => {
      setPath(state.content.site, input.dataset.path, input.value.trim());
    });
    markDirty();
    toast("Настройки сохранены в черновик");
    updateChrome();
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(state.content, null, 2)], { type: "application/json;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "content.json";
    link.click();
    URL.revokeObjectURL(link.href);
    toast("content.json скачан");
  }

  function importJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed.trainers || !parsed.classes || !parsed.site) throw new Error("Это не content.json Urban Gym");
        state.content = parsed;
        markDirty();
        render();
        toast("JSON загружен в черновик");
      } catch (error) {
        toast(error.message, "error");
      }
    };
    reader.readAsText(file);
  }

  async function uploadDataUrl(dataUrl, folder, base) {
    const match = /^data:(image\/[a-z0-9+.-]+);base64,(.+)$/i.exec(dataUrl);
    if (!match) throw new Error("Не удалось прочитать фото");
    const mime = match[1].toLowerCase();
    const extension = mime.includes("png") ? "png" : mime.includes("webp") ? "webp" : "jpg";
    const safeBase = String(base || "photo").replace(/[^a-z0-9_-]/gi, "-").slice(0, 48);
    const filename = `${safeBase}-${Date.now()}.${extension}`;
    const path = `assets/img/${folder}/${filename}`;
    await gh("PUT", `/contents/${path.split("/").map(encodeURIComponent).join("/")}`, {
      message: `Add ${folder} photo`,
      content: match[2],
      branch: state.branch
    });
    return `${folder}/${filename}`;
  }

  async function materializeImages(content) {
    for (const trainer of content.trainers) {
      if (String(trainer.photo || "").startsWith("data:")) {
        trainer.photo = await uploadDataUrl(trainer.photo, "trainers", trainer.id);
      }
    }
    for (const item of content.classes) {
      if (String(item.img || "").startsWith("data:")) {
        item.img = await uploadDataUrl(item.img, "classes", item.id);
      }
    }
    for (const club of Object.values(content.clubs)) {
      if (String(club.image || "").startsWith("data:")) {
        club.image = await uploadDataUrl(club.image, "clubs", club.id);
      }
    }
  }

  async function publish() {
    if (state.mode !== "github") {
      openConnect();
      toast("Подключите GitHub, чтобы опубликовать изменения");
      return;
    }
    const button = $("#publishBtn");
    const original = button.innerHTML;
    button.classList.add("is-loading");
    button.disabled = true;
    try {
      const latest = await fetchRemoteContent().catch(() => null);
      if (state.sha && latest?.sha && latest.sha !== state.sha) {
        if (!confirm("В GitHub уже есть более новая версия content.json. Опубликовать черновик поверх?")) {
          return;
        }
      }
      const content = JSON.parse(JSON.stringify(state.content));
      await materializeImages(content);
      const body = {
        message: "Обновление контента через админку",
        content: utf8ToBase64(JSON.stringify(content, null, 2) + "\n"),
        branch: state.branch
      };
      if (latest?.sha) body.sha = latest.sha;
      const response = await gh("PUT", "/contents/content.json", body);
      state.content = content;
      state.sha = response.content.sha;
      state.baseSha = response.content.sha;
      state.lastPublished = new Date().toISOString();
      localStorage.setItem(KEYS.published, state.lastPublished);
      dropDraft();
      render();
      toast("Опубликовано. GitHub Actions пересоберёт сайт за 1–2 минуты.");
    } catch (error) {
      toast(error.message, "error");
    } finally {
      button.classList.remove("is-loading");
      button.disabled = false;
      button.innerHTML = original;
    }
  }

  /* ---------- connect ---------- */

  function openConnect() {
    $("#ghOwner").value = state.owner;
    $("#ghRepo").value = state.repo;
    $("#ghBranch").value = state.branch;
    $("#ghToken").value = "";
    $("#ghToken").placeholder = state.token ? "Токен уже сохранён" : "ghp_…";
    $("#connectError").textContent = "";
    $("#disconnectBtn").hidden = state.mode !== "github";
    $("#connectModal").hidden = false;
    document.body.classList.add("modal-open");
    $("#ghToken").focus();
  }

  async function connect() {
    const owner = $("#ghOwner").value.trim();
    const repo = $("#ghRepo").value.trim();
    const branch = $("#ghBranch").value.trim() || "main";
    const token = $("#ghToken").value.trim() || state.token;
    const error = $("#connectError");
    error.textContent = "";
    if (!owner || !repo || !token) {
      error.textContent = "Заполните владельца, репозиторий и токен.";
      return;
    }
    const previous = { owner: state.owner, repo: state.repo, branch: state.branch, token: state.token, mode: state.mode };
    state.owner = owner;
    state.repo = repo;
    state.branch = branch;
    state.token = token;
    const button = $("#connectSubmit");
    const original = button.textContent;
    button.disabled = true;
    button.textContent = "Проверяю…";
    try {
      await gh("GET", "");
      const remote = await fetchRemoteContent();
      if (!state.dirty) {
        state.content = remote.content;
        state.remote = remote.content;
      }
      state.sha = remote.sha;
      state.baseSha = remote.sha;
      state.mode = "github";
      saveConnection();
      closeModal("connectModal");
      render();
      toast("GitHub подключён. Теперь можно публиковать.");
    } catch (err) {
      state.owner = previous.owner;
      state.repo = previous.repo;
      state.branch = previous.branch;
      state.token = previous.token;
      state.mode = previous.mode;
      error.textContent = err.message;
    } finally {
      button.disabled = false;
      button.textContent = original;
    }
  }

  function disconnect() {
    if (!confirm("Отключить GitHub? Токен будет удалён из этого браузера.")) return;
    state.token = "";
    state.mode = "demo";
    state.sha = null;
    state.baseSha = null;
    localStorage.removeItem(KEYS.token);
    closeModal("connectModal");
    render();
    toast("GitHub отключён. Включён демо-режим.");
  }

  /* ---------- search ---------- */

  function applySearch(input) {
    const query = input.value.trim().toLowerCase();
    $$("[data-search-row]", $("#view")).forEach((row) => {
      row.hidden = Boolean(query) && !String(row.dataset.text || "").toLowerCase().includes(query);
    });
  }

  /* ---------- events ---------- */

  function bindGlobal() {
    $("#sideNav").addEventListener("click", (event) => {
      const button = event.target.closest("[data-section]");
      if (!button) return;
      state.section = button.dataset.section;
      $("#sidebar").classList.remove("is-open");
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    $("#menuBtn").addEventListener("click", () => $("#sidebar").classList.toggle("is-open"));
    $("#sideClose").addEventListener("click", () => $("#sidebar").classList.remove("is-open"));
    $("#publishBtn").addEventListener("click", publish);
    $("#openConnect").addEventListener("click", openConnect);
    $("#connectSubmit").addEventListener("click", connect);
    $("#connectDemo").addEventListener("click", () => closeModal("connectModal"));
    $("#disconnectBtn").addEventListener("click", disconnect);
    $("#formModal").addEventListener("click", (event) => {
      if (event.target.closest("[data-close]")) closeModal("formModal");
    });
    $("#connectModal").addEventListener("click", (event) => {
      if (event.target.closest("[data-close]")) closeModal("connectModal");
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (!$("#formModal").hidden) closeModal("formModal");
      else if (!$("#connectModal").hidden) closeModal("connectModal");
    });

    $("#view").addEventListener("click", handleViewClick);
    $("#view").addEventListener("input", (event) => {
      if (event.target.matches("[data-search-input]")) applySearch(event.target);
    });
    $("#view").addEventListener("change", (event) => {
      if (event.target.matches("[data-import]")) importJson(event.target.files && event.target.files[0]);
    });
    $("#view").addEventListener("submit", (event) => {
      if (!event.target.matches("[data-settings-form]")) return;
      event.preventDefault();
      saveSettings(event.target);
    });
  }

  function handleViewClick(event) {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    const action = target.dataset.action;
    switch (action) {
      case "add-trainer":
        editTrainer();
        break;
      case "edit-trainer":
        editTrainer(target.dataset.id);
        break;
      case "delete-trainer":
        deleteTrainer(target.dataset.id);
        break;
      case "add-class":
        editClass();
        break;
      case "edit-class":
        editClass(Number(target.dataset.index));
        break;
      case "delete-class":
        deleteClass(Number(target.dataset.index));
        break;
      case "add-plan":
        editPlan();
        break;
      case "edit-plan":
        editPlan(Number(target.dataset.index));
        break;
      case "delete-plan":
        deletePlan(Number(target.dataset.index));
        break;
      case "add-extra":
        editExtra();
        break;
      case "edit-extra":
        editExtra(Number(target.dataset.index));
        break;
      case "delete-extra":
        deleteExtra(Number(target.dataset.index));
        break;
      case "edit-club":
        editClub(target.dataset.id);
        break;
      case "edit-lead":
        editLead(target.dataset.id);
        break;
      case "add-lead":
        editLead();
        break;
      case "delete-lead":
        deleteLead(target.dataset.id);
        break;
      case "default-lead":
        setDefaultLead(target.dataset.id);
        break;
      case "add-faq":
        editFaq();
        break;
      case "edit-faq":
        editFaq(Number(target.dataset.index));
        break;
      case "delete-faq":
        deleteFaq(Number(target.dataset.index));
        break;
      case "schedule-club":
        state.scheduleClub = target.dataset.club;
        render();
        break;
      case "schedule-day":
        state.scheduleDay = target.dataset.day;
        render();
        break;
      case "add-schedule":
        editSchedule();
        break;
      case "edit-schedule":
        editSchedule(Number(target.dataset.index));
        break;
      case "delete-schedule":
        deleteSchedule(Number(target.dataset.index));
        break;
      case "go-schedule":
        state.section = "schedule";
        render();
        break;
      case "open-connect":
        openConnect();
        break;
      case "export-json":
        exportJson();
        break;
      case "reset-draft":
        if (!confirm("Сбросить неопубликованный черновик и загрузить последнюю версию?")) return;
        dropDraft();
        location.reload();
        break;
      default:
        break;
    }
  }

  boot();
})();
