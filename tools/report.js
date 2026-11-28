"use strict";

const fs = require("fs");
const path = require("path");
const { classes, trainers, categories, schedule, plans } = require("./data");

const root = path.resolve(__dirname, "..");
const catName = (id) => categories.find((c) => c.id === id)?.label || id;
const trainer = (id) => trainers.find((t) => t.id === id);
const names = (ids) => ids.map((id) => trainer(id)?.name).filter(Boolean).join(", ");

const classRows = classes
  .map((c) => `| ${c.title} | ${catName(c.cat)} | ${names(c.trainers)} | ${c.duration} |`)
  .join("\n");

const trainerRows = trainers
  .map((t) => `| ${t.name} | ${t.role} | ${t.classes.join(", ")} |`)
  .join("\n");

const planRows = plans
  .map((p) => `| ${p.name} | ${p.price} ${p.unit} | ${p.features.join(", ")} |`)
  .join("\n");

const scheduleCount = (club) =>
  schedule[club].days.reduce((sum, day) => sum + day.items.length, 0);

const content = `# Urban Gym — контент сайта

Два концепта сайта спортивного клуба «Урбан Джим» (Глазов):
- **One-page** — один экран, всё сразу: \`one/index.html\`
- **Multi-page** — 6 страниц: \`multi/index.html\`

Источник фактов: [сообщество Urban Gym во ВКонтакте](https://vk.com/urban_gym), закреплённое расписание групповых занятий на 23–29 ноября. Телефоны, адреса, график работы и состав тренеров взяты оттуда.

## Все занятия (${classes.length})

| Занятие | Категория | Тренер(ы) | Длительность |
|---|---|---|---|
${classRows}

## Все тренеры (${trainers.length})

| Тренер | Специализация | Ведёт |
|---|---|---|
${trainerRows}

## Расписание

- Урбан-1, Первомайская, 1 — ${scheduleCount("one")} групповых занятий в неделю по расписанию.
- Урбан-2, Сулимова, 88 — ${scheduleCount("two")} групповых занятий в неделю, включая бассейн и детские группы.
- Неделя в концепте: 23–29 ноября. Актуальное расписание — в ВК и по телефону клуба.

## Цены в концепте

| Тариф | Стоимость | Что входит |
|---|---|---|
${planRows}

Цены и дополнительные услуги — **демонстрационные**. Перед публикацией их нужно согласовать с клубом. Формулировка «Не является публичной офертой» уже стоит в подвале.

## Что заменить перед запуском

1. **Фотографии.** Сейчас используются изображения Unsplash как временные. Заменить на съёмку клуба: зал, бассейн, групповые, тренеры, дети.
2. **Цены.** Согласовать тарифы, детские занятия, персональные тренировки, солярий, ИК-кабину.
3. **Расписание.** Обновить даты и сетку на актуальную неделю.
4. **Тренеры.** Проверить полные имена и фамилии там, где в расписании стоят сокращения: Сергей В., Танзиля К., Мамедов Т., Мартьянова М., Дементьева А., Андрей Ш., Дарья Д.
5. **Ссылки.** Добавить Telegram/Instagram, если они есть у клуба; сейчас только ВК и WhatsApp.

## Как менять контент

Весь контент и расписание лежат в \`tools/data.js\`. После правки:

\`\`\`bash
node tools/build.js
\`\`\`

Сборка перезапишет \`one/index.html\` и страницы в \`multi/\`. Стили и скрипты лежат отдельно и не пересобираются.

Локальный просмотр:

\`\`\`bash
node tools/serve.js
# http://localhost:8123/
\`\`\`

## Структура

\`\`\`
index.html              — страница выбора концепта
root.css                — стили страницы выбора
one/                    — одностраничный концепт
multi/                  — многостраничный концепт
assets/img/             — фотографии
assets/preview-*.jpg    — превью для страницы выбора
assets/favicon.svg      — иконка
tools/                  — генератор, данные, локальный сервер
\`\`\`
`;

fs.writeFileSync(path.join(root, "CONTENT.md"), content, "utf8");
console.log(`CONTENT.md — ${(Buffer.byteLength(content, "utf8") / 1024).toFixed(1)} KB`);
