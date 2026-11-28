"use strict";

const { trainers, classes, categories } = require("./data");

const esc = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const byId = (list) => Object.fromEntries(list.map((item) => [item.id, item]));
const trainersById = byId(trainers);
const classesById = byId(classes);
const categoryLabel = byId(categories);

const initials = (name) =>
  name
    .replace(/\./g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const trainerNames = (ids, limit = 99) => {
  const names = ids.map((id) => trainersById[id]).filter(Boolean).map((t) => t.name);
  if (limit < names.length) {
    return `${names.slice(0, limit).join(" · ")} +${names.length - limit}`;
  }
  return names.join(" · ");
};

const trainerLinks = (ids) =>
  ids
    .map((id) => trainersById[id])
    .filter(Boolean)
    .map((t) => `<a href="trainers.html#${t.id}">${esc(t.name)}</a>`)
    .join("");

const catName = (id) => (categoryLabel[id] ? categoryLabel[id].label : id);

const trainerModalData = () => {
  const data = {};
  trainers.forEach((t) => {
    data[t.id] = {
      name: t.name,
      role: t.role,
      initials: initials(t.name),
      bio: t.bio,
      quote: t.quote,
      tags: t.tags,
      badge: t.badge,
      classes: t.classes,
      photo: t.photo || ""
    };
  });
  return data;
};

const classCount = classes.length;
const trainerCount = trainers.length;

module.exports = {
  esc,
  initials,
  trainerNames,
  trainerLinks,
  catName,
  trainerModalData,
  trainersById,
  classesById,
  classCount,
  trainerCount
};
