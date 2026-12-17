# NUAR = classical NLES5 base leaching x relative measure effects.
# R mirror of js/nuar.js (same parameter values; keep the two in sync).
# NLES5 parameters: final values of the NLES5 report (Table 3.2) are the default (nles5_params).
# sas_params: the original SAS run PredB4, recovered from its output; used only by the tests.
# Crop codes: NLES5 report numbering (Table 3.3), definitions revised in Sørensen (2026).
# NUAR: Eriksen et al. (2024) NUAR-slutnotat, eq. 4-8.

sas_params <- list(
  # Original SAS calibration run PredB4; reproduces the leaching values in the example data
  tau = -0.1203842, mu = 25.958150847, kappa = 1.5, rho = 1.0865,
  theta1 = 1, theta2 = 1.205143909,                          # by Vafgr_Kappa (1 = WC1, 2 = WC2)
  beta = c(NT = 0.456792604, MNCS = 0.029126653, MNCA = 0.157043718, MNudb = 0.038245009,
           M12 = 0.026498471, F0 = 0.016313998, F12 = 0.013746287, G0 = 0.014098889, G12 = 0.026498471),
  M = c(`1` = 0, `2` = -6.743777, `3` = -7.279353, `4` = -13.493467, `5` = -17.478335, `6` = -11.192361, `7` = -0.640013, `8` = 3.534393, `9` = -7.319, `10` = -1.248418, `11` = 19.523585, `12` = -6.229303, `13` = -2.866408),
  W = c(`1` = 0, `2` = -2.055338, `3` = -0.455749, `4` = -15.959175, `5` = -3.791829, `6` = -14.596205, `7` = -1.049, `8` = -21.05974),
  MP = c(`1` = 0, `2` = 2.846605, `3` = 0.664262, `4` = 1.160019),
  WP = c(`1` = 0, `2` = 9.704245, `3` = 10.600907, `4` = 9.354423, `5` = 13.241062, `6` = 5.482658, `7` = -1.57209, `8` = 7.412882, `9` = 7.395795, `10` = 10.975118),
  # full precision recovered from SAS `Drain`
  P_sandy = c(d1 = 0.001193876, d2 = 0.001107434, n2 = 0.000855805),   # JB1, JB3
  P_loamy = c(d1 = 0.000798268, d2 = 0.000745043, n2 = 0.000638113),   # all other JB, incl. JB2
  sandy_jb = c(1, 3),
  clay = -0.001849,
  EEA = 0.45, EMA = 0.20, ETS = 0.20, EPJ = 0.04
)

# Final parameters as printed in the NLES5 report (Table 3.2): the default
report_params <- modifyList(sas_params, list(tau = -0.1108, mu = 23.51, rho = 1.085, theta2 = 1.205144))
report_params$beta <- c(NT = 0.456793, MNCS = 0.049570, MNCA = 0.157044, MNudb = 0.038245,
                        M12 = 0.026499, F0 = 0.016314, F12 = 0.026499, G0 = 0.014099, G12 = 0.026499)
nles5_params <- report_params

fdato_table <- c(1.16,1.15,1.13,1.12,1.10,1.09,1.07,1.06,1.04,1.03,1.01,1.00,0.99,0.97,0.96,0.94,0.93,0.91,0.90,0.88,
  0.87,0.85,0.84,0.83,0.81,0.80,0.78,0.77,0.75,0.74,0.72,0.71,0.69,0.68,0.67,0.65,0.64,0.62,0.61,0.59,
  0.58,0.56,0.55,0.53,0.52,0.51,0.49,0.48,0.46,0.45,0.43,0.42,0.40,0.39,0.37,0.36,0.35,0.33,0.32,0.30,
  0.29,0.27,0.26,0.24,0.23,0.21,0.20,0.19,0.17,0.16,0.14,0.13,0.11,0.10,0.08,0.07,0.05,0.04,0.02,0.01)

fdato <- function(day, month) {
  i <- as.integer(as.Date(sprintf("2001-%02d-%02d", month, day)) - as.Date("2001-08-09"))
  if (i < 0) return(fdato_table[1])
  if (i >= length(fdato_table)) return(0)
  fdato_table[i + 1]
}

N_term <- function(x, p = nles5_params) {
  b <- p$beta
  b[["NT"]] * x$NT + b[["MNCS"]] * x$MNCS + b[["MNCA"]] * x$MNCA + b[["MNudb"]] * x$MNudb +
    b[["M12"]] * (x$M1 + x$M2) / 2 + b[["F0"]] * x$F0 + b[["F12"]] * (x$F1 + x$F2) / 2 +
    b[["G0"]] * x$G0 + b[["G12"]] * (x$G1 + x$G2) / 2
}

C_term <- function(x, p = nles5_params) {
  p$M[[as.character(x$M)]] + p$W[[as.character(x$W)]] +
    p$MP[[as.character(x$MP)]] + p$WP[[as.character(x$WP)]]
}

# Negative percolation is used as-is, as in the SAS code
P_term <- function(x, p = nles5_params) {
  q <- if (x$jbnr %in% p$sandy_jb) p$P_sandy else p$P_loamy
  (1 - exp(-q[["d1"]] * x$AAa - q[["d2"]] * x$AAb)) * exp(-q[["n2"]] * x$APb)
}

S_term <- function(x, p = nles5_params) exp(p$clay * x$CU)

theta_of <- function(x, p = nles5_params) if (x$Vafgr_Kappa == 1) p$theta1 else p$theta2

nles5 <- function(x, p = nles5_params) {
  N <- N_term(x, p); C <- C_term(x, p); P <- P_term(x, p); S <- S_term(x, p)
  th <- theta_of(x, p)
  trend <- p$tau * (x$Y - 1991)
  core <- (p$mu + th * N + C)^p$kappa
  list(N = N, theta = th, thetaN = th * N, C = C, P = P, S = S, trend = trend, core = core,
       L = trend + core * P * S * p$rho)
}

# Eligibility (memo p. 17-21): intermediate crop and early sowing need winter cereal next
# (W = 1 or 7) and exclude a catch crop; precision farming only for cereals and rapeseed.
eligibility <- function(x, m = list()) {
  wc_next <- x$W %in% c(1, 7)
  list(catchCrop = !(isTRUE(m$intermediate) || isTRUE(m$earlySowing)),
       intermediate = wc_next && !isTRUE(m$catchCrop),
       earlySowing = wc_next && !isTRUE(m$catchCrop),
       precision = x$M %in% c(1, 2, 9, 10, 12))
}

# m: list(catchCrop, day, month, intermediate, earlySowing, precision)
nuar <- function(x, m, p = nles5_params) {
  flag <- function(k) isTRUE(m[[k]])
  xb <- x
  if (flag("catchCrop")) xb$W <- if (x$M %in% c(8, 11)) 3 else 5
  base <- nles5(xb, p)
  F <- if (flag("catchCrop")) fdato(m$day, m$month) else 0
  additive <- 1 - p$EEA * F - p$EMA * flag("intermediate") - p$ETS * flag("earlySowing")
  factor <- additive * (1 - p$EPJ * flag("precision"))
  warnings <- character(0)
  if (additive < 0) warnings <- c(warnings, "Sum of relative effects exceeds 1 (memo sets no cap).")
  if (flag("catchCrop") && (flag("intermediate") || flag("earlySowing")))
    warnings <- c(warnings, "Catch crop and intermediate crop / early sowing exclude each other.")
  if (flag("catchCrop") && (m$month > 9 || (m$month == 9 && m$day > 7)) && !(x$M %in% c(8, 11)))
    warnings <- c(warnings, "After 7 Sept the date table is only meant for maize silage (memo p. 18-19).")
  if (length(warnings)) warning(paste(warnings, collapse = " "))
  list(base = base, Wref = xb$W, F = F, additive = additive, factor = factor,
       L = base$L * factor, warnings = warnings)
}
