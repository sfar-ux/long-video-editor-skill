// Finds icons by a part of their name, or writes one as an SVG file:
//   node tools/icon.mjs shield           node tools/icon.mjs ShieldExclamationPoint work/shield.svg
import { icons } from "lucide-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
const [name = "", out] = process.argv.slice(2);
if (icons[name] && out) fs.writeFileSync(out, renderToStaticMarkup(createElement(icons[name], { size: 24 })));
else { console.log(Object.keys(icons).filter((k) => k.toLowerCase().includes(name.toLowerCase())).join(" ") || `no icon has "${name}" in its name`); process.exitCode = out ? 1 : 0; }
