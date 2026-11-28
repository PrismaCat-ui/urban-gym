"use strict";

const fs = require("fs");
const path = require("path");
const { buildOne } = require("./one");
const { homePage, classesPage, trainersPage, schedulePage, pricesPage, contactsPage } = require("./multi");

const root = path.resolve(__dirname, "..");
const write = (relative, content) => {
  const file = path.join(root, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, "utf8");
  const size = (Buffer.byteLength(content, "utf8") / 1024).toFixed(1);
  console.log(`  ${relative} — ${size} KB`);
};

console.log("Сборка Urban Gym:");
write("one/index.html", buildOne());
write("multi/index.html", homePage());
write("multi/classes.html", classesPage());
write("multi/trainers.html", trainersPage());
write("multi/schedule.html", schedulePage());
write("multi/prices.html", pricesPage());
write("multi/contacts.html", contactsPage());
console.log("Готово.");
