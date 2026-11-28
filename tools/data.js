"use strict";

const fs = require("fs");
const path = require("path");

const file = path.resolve(__dirname, "..", "content.json");

if (!fs.existsSync(file)) {
  throw new Error("content.json not found. Run the site from the repository root or restore content.json.");
}

module.exports = JSON.parse(fs.readFileSync(file, "utf8"));
