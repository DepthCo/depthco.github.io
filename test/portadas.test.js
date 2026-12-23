/*
 * Chequeos de las portadas que rotan.
 * Uso: node test/portadas.test.js
 */
const fs = require("fs");
const path = require("path");
const P = require("../portadas.js");
const cfg = require("../config.js");

let fallas = 0;
function check(ok, msg) {
  console.log((ok ? "  ok   " : "  FALLA") + "  " + msg);
  if (!ok) fallas++;
}
const RAIZ = path.join(__dirname, "..");
// Mediodía de Argentina de un día dado
const dia = (f) => Date.parse(f + "T15:00:00Z");

console.log("Películas:");
for (const [id, d] of Object.entries(P.LISTA)) {
  check(["-g.mp4", "-c.mp4", ".webp"].every((e) => fs.existsSync(path.join(RAIZ, d.peli + e))), `${d.nombre}: están los tres archivos`);
  const t = d.tramos.split(",").map(Number);
  check(t.length === 6 && t.every((x, i) => !i || x > t[i - 1]), `${d.nombre}: cinco tramos en orden`);
  check(d.piso.split(",").every((x) => /^[\d.]+ [0-9A-F]{6}$/i.test(x.trim())) && d.alt && d.final, `${d.nombre}: colores del piso y textos completos`);
}
const html = fs.readFileSync(path.join(RAIZ, "index.html"), "utf8"), T = P.LISTA.torno;
check([`data-peli="${T.peli}"`, `data-tramos="${T.tramos}"`, `data-piso="${T.piso}"`, `alt="${T.alt}"`].every((x) => html.includes(x)), "El torno de index.html es igual al de portadas.js");

console.log("Rotación:");
const tres = [{ id: "a", desde: "2026-01-05" }, { id: "b", desde: "2026-01-12" }, { id: "c", desde: "2026-02-02" }, { id: "x", desde: "" }];
const Q = { ...P, LISTA: { a: {}, b: {}, c: {}, x: {} } };
const que = (f, l = tres) => Q.elegir(l, 7, dia(f));
check(que("2026-01-01") === null, "Antes de la primera fecha no elige ninguna (queda la de index.html)");
check(que("2026-01-11") === "a" && que("2026-01-12") === "b", "Cada portada se estrena en su fecha");
check(["2026-02-02", "2026-02-08", "2026-02-09", "2026-02-16", "2026-02-23"].map((f) => que(f)).join("") === "ccabc", "Dura una semana y rotan en orden");
check(Q.elegir(tres, 7, Date.parse("2026-01-12T02:59:00Z")) === "a" && Q.elegir(tres, 7, Date.parse("2026-01-12T03:00:00Z")) === "b", "Cambia a la medianoche de Argentina");
check(que("2026-02-02", [{ id: "nada", desde: "2026-01-01" }]) === null, "Una portada que no existe se ignora");
check(cfg.PORTADAS.every((p) => P.LISTA[p.id]) && P.elegir(cfg.PORTADAS, cfg.PORTADA_ROTA_DIAS, dia("2027-01-15")), "Las portadas de config.js existen");

console.log("\n" + (fallas ? fallas + " chequeo(s) con problemas." : "Todo OK."));
process.exit(fallas ? 1 : 0);
