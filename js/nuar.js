// NUAR = classical NLES5 base leaching x relative measure effects.
// Single JS source of truth for the website (OJS cells import this file).
// R/nuar.R mirrors it; tests/check_js.mjs compares both against the toy rows.
//
// NLES5 calibration: the ORIGINAL SAS run PredB4 (Scenarier20190909B4.xls). Its parameters were
// recovered exactly from the SAS output columns and reproduce SAS `PUdvaskF` to machine precision.
// They are the Cal1 calibration: mu, tau and beta_MNCS differ from the final values in the NLES5
// report (Børgesen et al. 2020, DCA report 163, Table 3.2), which are kept in `reportParams`.
// Crop codes and coefficients follow the same SAS coding, mistakes included (see open-issues.qmd).
// NUAR relative effects: Eriksen et al. (2024) NUAR-slutnotat, 24 May 2024, eq. 4-8.

export const params = {
  // --- L equation ----------------------------------------------------------
  tau: -0.1203842,     // time trend, kg N/ha per year after 1991   (report: -0.1108)
  mu: 25.958150847,    // intercept                                  (report: 23.51)
  kappa: 1.5,          // exponent (fixed)
  rho: 1.0865,         // bias-correction scaling factor, multiplier (report: 1.085)
  theta1: 1.0,         // winter vegetation class WC1 (Vafgr_Kappa = 1)
  theta2: 1.205143909, // WC2 (Vafgr_Kappa = 2)                      (report: 1.205144)

  // --- N term: weights on the N inputs -----------------------------------
  beta: {
    NT: 0.456792604,    // total N in topsoil 0-25 cm (t N/ha)
    MNCS: 0.029126653,  // mineral N, spring, harvest year: fertiliser + mineral part of manure             (report: 0.049570, Cal2)
    MNCA: 0.157043718,  // mineral N, autumn, harvest year: fertiliser + mineral part of manure
    MNudb: 0.038245009, // mineral part (60 %) of the N deposited by grazing, harvest year
    M12: 0.026498471,   // mineral part of all N sources (fertiliser, manure, grazing), mean of previous two years (M1+M2)/2
    F0: 0.016313998,    // N fixation, harvest year
    F12: 0.013746287,   // N fixation, mean of previous two years       (report table: 0.026499)
    G0: 0.014098889,    // organic part of manure N (total minus mineral part), harvest year
    G12: 0.026498471    // organic part of manure N, mean of previous two years (G1+G2)/2
  },

  // --- C term: SAS crop codes ---------------------------------------------
  // M = Mau (main crop), W = Vau (winter cover after it), MP = Mfu (previous main crop),
  // WP = Vfu (winter cover after the previous crop). Recovered exactly from SAS column `crop`.
  M:   {1: 0, 2: -6.743777, 3: -7.279353, 4: -13.493467, 5: -17.478335, 6: -11.192361,
       8: -0.640013, 9: 3.534393, 10: -7.319, 11: -1.248418, 12: 19.523585, 13: -6.229303, 14: -2.866408},
  W:   {1: 0, 2: -2.055338, 3: -0.455749, 4: -15.959175, 5: -3.791829, 6: -14.596205, 8: -21.05974, 9: 0},
  MP:  {1: 0, 2: 2.846605, 3: 0.664262, 4: 1.160019, 12: 4.049684},
  WP:  {1: 0, 2: 9.704245, 3: 10.600907, 4: 9.354423, 5: 13.241062, 6: 5.482658, 7: -1.57209,
       8: 7.412882, 9: 7.395795, 10: 10.975118},
  // M10 and WP8 always occur together in the SAS data, so only their sum (0.093882) is identified;
  // M10 takes the report's value (-7.319) and WP8 the rest (report: 7.413).

  // --- P term: percolation (mm) -----------------------------------------
  P: {
    // Full precision recovered from SAS `Drain` (report Table 3.2 rounds to 6 decimals)
    sandy: {d1: 0.001193876, d2: 0.001107434, n2: 0.000855805}, // JB1 and JB3 (SoilG "S")
    loamy: {d1: 0.000798268, d2: 0.000745043, n2: 0.000638113}  // all other JB, incl. JB2 (SoilG "C")
  },
  sandyJB: [1, 3],

  // --- S term: clay ---------------------------------------------------------
  clay: -0.001849,  // per % clay in topsoil (CU)

  // --- NUAR relative effects (preliminary values in the memo) ---------------
  EEA: 0.45,  // catch crop, at establishment/harvest 20 Aug
  EMA: 0.20,  // intermediate crop (mellemafgrøde)
  ETS: 0.20,  // early sowing of winter cereal
  EPJ: 0.04   // precision farming (cereals and rapeseed only)
};

export const labels = {
  // Names as in the coauthor dataset (V3), which uses the SAS code numbers; WP 8-10 and MP 4 from the report.
  M: {1: "Winter cereal", 2: "Spring cereal", 3: "Grain legume–cereal mix", 4: "Grass and grass-clover",
      5: "Grass for seed", 6: "Set-aside", 8: "Beet and hemp", 9: "Maize and potato",
      10: "Winter oilseed rape", 11: "Winter cereal after grass", 12: "Maize after grass",
      13: "Spring cereal after grass", 14: "Grain legume and spring oilseed rape"},
  W: {1: "Winter cereal", 2: "Bare soil", 3: "Autumn cultivation", 4: "Cover crop",
      5: "Weeds, volunteers", 6: "Winter oilseed rape, grass-clover", 8: "Winter cereal after grass (SAS coefficient = grass ploughed late)",
      9: "Grass ploughed late autumn or winter (SAS coefficient 0)"},
  MP: {1: "Winter cereal", 2: "Other crops than winter cereal and grass/grass-clover", 3: "Grass or grass-clover",
       4: "Spring/winter crops after grass", 12: "Spring or winter crops after grass or grass-clover"},
  WP: {1: "Winter cereal and winter oilseed rape", 2: "Bare soil", 3: "Grass-clover and winter oilseed rape",
       4: "Cover crop", 5: "Grass for seed and set-aside", 6: "Beets and hemp", 7: "Bare soil after maize and potato",
       8: "Winter oilseed rape", 9: "After grass-clover ploughed in spring", 10: "After grass-clover ploughed in autumn"}
};

// Table 1.7 of the NUAR memo (p. 19): F_dato from 9 Aug to 27 Oct, one value per day
// (checked against the memo; its "26/6" is a typo for 26/8). Experimentally
// verified only up to 7 Sept; after that the memo uses it for maize silage only.
const FDATO = [1.16,1.15,1.13,1.12,1.10,1.09,1.07,1.06,1.04,1.03,1.01,1.00,0.99,0.97,0.96,0.94,0.93,0.91,0.90,0.88,
  0.87,0.85,0.84,0.83,0.81,0.80,0.78,0.77,0.75,0.74,0.72,0.71,0.69,0.68,0.67,0.65,0.64,0.62,0.61,0.59,
  0.58,0.56,0.55,0.53,0.52,0.51,0.49,0.48,0.46,0.45,0.43,0.42,0.40,0.39,0.37,0.36,0.35,0.33,0.32,0.30,
  0.29,0.27,0.26,0.24,0.23,0.21,0.20,0.19,0.17,0.16,0.14,0.13,0.11,0.10,0.08,0.07,0.05,0.04,0.02,0.01];

/** F_dato for a date given as {day, month}. Before 9 Aug -> 1.16, after 27 Oct -> 0. */
export function fdato(day, month) {
  const doy = (m, d) => [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334][m - 1] + d;
  const i = doy(month, day) - doy(8, 9);
  if (i < 0) return FDATO[0];
  if (i >= FDATO.length) return 0;
  return FDATO[i];
}

export function N_term(x, p = params) {
  const b = p.beta;
  return b.NT * x.NT + b.MNCS * x.MNCS + b.MNCA * x.MNCA + b.MNudb * x.MNudb +
    b.M12 * (x.M1 + x.M2) / 2 + b.F0 * x.F0 + b.F12 * (x.F1 + x.F2) / 2 +
    b.G0 * x.G0 + b.G12 * (x.G1 + x.G2) / 2;
}

export function C_term(x, p = params) {
  const get = (tab, k, name) => {
    if (!(k in tab)) throw new Error(`Unknown ${name} code: ${k}`);
    return tab[k];
  };
  return get(p.M, x.M, "M") + get(p.W, x.W, "W") + get(p.MP, x.MP, "MP") + get(p.WP, x.WP, "WP");
}

export function P_term(x, p = params) {
  const sandy = p.sandyJB.includes(+x.jbnr);
  const q = sandy ? p.P.sandy : p.P.loamy;
  // Negative percolation is used as-is, as in the SAS code
  return (1 - Math.exp(-q.d1 * x.AAa - q.d2 * x.AAb)) * Math.exp(-q.n2 * x.APb);
}

export function S_term(x, p = params) {
  return Math.exp(p.clay * x.CU);
}

/** θ from the winter vegetation class, Vafgr_Kappa (report p. 36). It is an input of its own:
 *  WC1 (1) = grass-clover, grass, beets, winter oilseed rape; WC2 (2) = all other covers. */
export function theta(x, p = params) {
  return +x.Vafgr_Kappa === 1 ? p.theta1 : p.theta2;
}

/** Classical NLES5 leaching (kg N/ha/yr) with all intermediate terms. */
export function nles5(x, p = params) {
  const N = N_term(x, p), C = C_term(x, p), P = P_term(x, p), S = S_term(x, p);
  const th = theta(x, p);
  const trend = p.tau * (x.Y - 1991);
  const core = Math.pow(p.mu + th * N + C, p.kappa);
  return {N, theta: th, thetaN: th * N, C, P, S, trend, core, L: trend + core * P * S * p.rho};
}

/** The SAS run's parameters are the default; alias kept for the tests. */
export const sasParams = params;

/** Final parameters as printed in the NLES5 report (Table 3.2), for comparison only. */
export const reportParams = {
  ...params, tau: -0.1108, mu: 23.51, rho: 1.085, theta2: 1.205144,
  beta: {NT: 0.456793, MNCS: 0.049570, MNCA: 0.157044, MNudb: 0.038245, M12: 0.026499,
         F0: 0.016314, F12: 0.026499, G0: 0.014099, G12: 0.026499}
};

/**
 * Which measures a crop sequence is eligible for (memo p. 17-21).
 * Catch crops have a spring crop as reference; intermediate crops and early
 * sowing have winter cereal (sown at normal time) as reference, so the two
 * groups cannot occur on the same field in the same autumn.
 */
export function eligibility(x, m = {}) {
  const winterCerealNext = [1, 8].includes(+x.W);
  return {
    catchCrop: !(m.intermediate || m.earlySowing),
    intermediate: winterCerealNext && !m.catchCrop,  // oil radish / white mustard, then winter cereal
    earlySowing: winterCerealNext && !m.catchCrop,   // early-sown winter cereal
    precision: [1, 2, 10, 11, 13].includes(+x.M)     // cereals and rapeseed (codes 3 and 14 unclear)
  };
}

const after7Sept = (day, month) => month > 9 || (month === 9 && day > 7);

/**
 * NUAR leaching.
 * m = {catchCrop: bool, day, month, intermediate: bool, earlySowing: bool, precision: bool}
 * With a catch crop, the NLES5 base is computed WITHOUT it: W is set to the
 * reference cover (W5 weeds/volunteers; W3 for maize/potato) and the relative effect EEA*F_dato is applied.
 */
export function nuar(x, m, p = params) {
  let xb = {...x};
  let Wref = null;
  if (m.catchCrop) {
    Wref = (+x.M === 9 || +x.M === 12) ? 3 : 5;
    xb.W = Wref;
  }
  const base = nles5(xb, p);
  const F = m.catchCrop ? fdato(m.day, m.month) : 0;
  const rEEA = m.catchCrop ? p.EEA * F : 0;
  const rEMA = m.intermediate ? p.EMA : 0;
  const rETS = m.earlySowing ? p.ETS : 0;
  const rEPJ = m.precision ? p.EPJ : 0;
  const additive = 1 - rEEA - rEMA - rETS;          // eq. 8, first bracket
  const factor = additive * (1 - rEPJ);              // eq. 8
  const warnings = [];
  if (additive < 0) warnings.push("Sum of relative effects exceeds 1 (memo sets no cap).");
  if (m.catchCrop && (m.intermediate || m.earlySowing))
    warnings.push("Catch crop (spring crop next) and intermediate crop / early sowing (winter cereal next) exclude each other.");
  if (m.catchCrop && after7Sept(m.day, m.month) && ![9, 12].includes(+x.M))
    warnings.push("After 7 Sept the date table is only meant for maize silage (memo p. 18-19).");
  return {base, Wref, F, rEEA, rEMA, rETS, rEPJ, additive, factor,
          L: base.L * factor, warnings, warning: warnings.length ? warnings.join(" ") : null};
}

// --- Worked examples: the assumed (toy) mitigation scenarios, shared by all pages ---
export const toyScenarios = {
  A: {catchCrop: true, day: 20, month: 8, precision: true},   // catch crop by 20 Aug + precision agriculture
  B: {earlySowing: true, precision: true},                    // early-sown winter cereal + precision agriculture
  C: {catchCrop: true, day: 20, month: 9}                     // catch crop after maize harvested 20 Sept
};
export const exampleColors = {A: "#1b9e77", B: "#d95f02", C: "#7570b3"};

/** Leaching for a field under a scenario: mode "base" = L_base (no relative effects), "nuar" = L_NUAR. */
export function leaching(x, m, mode = "nuar", p = params) {
  const u = nuar(x, m, p);
  return mode === "base" ? u.base.L : u.L;
}
