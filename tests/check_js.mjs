// Run from project root: node tests/check_js.mjs
// 1. The default parameters (= the SAS calibration): every term and the leaching must reproduce the SAS run PredB4
//    (columns SAS_Nitrogen, SAS_crop, SAS_Drain, SAS_Soil, SAS_PUdvaskF in the toy CSV).
// 2. NLES5 and NUAR must match tests/expected.json,
//    the same reference values that tests/check_r.R uses.
import {readFileSync} from "node:fs";
import {nles5, nuar, sasParams} from "../js/nuar.js";
const [head, ...lines] = readFileSync(new URL("../data/toy_examples.csv", import.meta.url), "utf8").trim().split("\n");
const cols = head.split(",");
const rows = lines.map(l => { const v = l.split(","); return Object.fromEntries(cols.map((c, i) => [c, isNaN(+v[i]) ? v[i] : +v[i]])); });
const scen = {A: {catchCrop: true, day: 20, month: 8, precision: true},
              B: {earlySowing: true, precision: true},
              C: {catchCrop: true, day: 20, month: 9}};
const expected = JSON.parse(readFileSync(new URL("./expected.json", import.meta.url), "utf8"));
const close = (a, b, tol) => Math.abs(a - b) < tol;
let ok = true;
for (const r of rows) {
  const x = {...r, Y: r.Year};
  const s = nles5(x, sasParams), n = nles5(x), u = nuar(x, scen[r.example]);
  const e = expected[r.example] ?? {};
  const sasOk = close(s.N, r.SAS_Nitrogen, 1e-3) && close(s.C, r.SAS_crop, 1e-3) &&
                close(s.P, r.SAS_Drain, 1e-3) && close(s.S, r.SAS_Soil, 1e-5) && close(s.L, r.SAS_PUdvaskF, 0.01);
  const repOk = close(n.L, e.nles5, 0.01) && close(u.L, e.nuar, 0.01);
  ok &&= sasOk && repOk;
  console.log(r.example, `SAS mode L ${s.L.toFixed(3)} vs SAS ${r.SAS_PUdvaskF.toFixed(3)} ${sasOk ? "ok" : "MISMATCH"}`,
    `| NLES5 ${n.L.toFixed(2)} NUAR base ${u.base.L.toFixed(2)} x ${u.factor.toFixed(3)} = ${u.L.toFixed(2)} ${repOk ? "ok" : "MISMATCH"}`,
    `| measured ${r.Udvask.toFixed(1)}`);
}
console.log(ok ? "OK" : "MISMATCH");
process.exit(ok ? 0 : 1);
