# Run from project root: Rscript tests/check_r.R
# Same checks as tests/check_js.mjs: the default (SAS) parameters reproduce the SAS run PredB4,
# and NLES5/NUAR match the reference values in tests/expected.json.
source("R/nuar.R")
toy <- read.csv("data/toy_examples.csv")
scen <- list(A = list(catchCrop = TRUE, day = 20, month = 8, precision = TRUE),
             B = list(earlySowing = TRUE, precision = TRUE),
             C = list(catchCrop = TRUE, day = 20, month = 9))
expected <- list(A = c(nles5 = 46.4716, nuar = 40.2560),
                 B = c(nles5 = 47.2279, nuar = 36.2711),
                 C = c(nles5 = 78.6926, nuar = 93.5378))
for (i in seq_len(nrow(toy))) {
  x <- as.list(toy[i, ]); x$Y <- x$Year
  s <- nles5(x, sas_params); n <- nles5(x); u <- nuar(x, scen[[x$example]])
  e <- expected[[x$example]]
  cat(x$example, "SAS mode", round(s$L, 3), "vs SAS", round(x$SAS_PUdvaskF, 3),
      "| report NLES5", round(n$L, 2), "NUAR", round(u$L, 2), "\n")
  stopifnot(abs(s$N - x$SAS_Nitrogen) < 1e-3, abs(s$C - x$SAS_crop) < 1e-3,
            abs(s$P - x$SAS_Drain) < 1e-3, abs(s$S - x$SAS_Soil) < 1e-5,
            abs(s$L - x$SAS_PUdvaskF) < 0.01,
            abs(n$L - e[["nles5"]]) < 0.01, abs(u$L - e[["nuar"]]) < 0.01)
}
cat("OK\n")
