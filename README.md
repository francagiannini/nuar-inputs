# NUAR: equation and inputs

An interactive Quarto website that documents the NUAR leaching calculation. NUAR is the classical NLES5 base leaching multiplied by NUAR's relative measure effects. The site focuses on **how each input is defined and built**, and follows three observations from the NLES5 dataset all the way through.

⚠️ Research and documentation version. This is not the official NUAR calculator.

## Structure

```
_quarto.yml            site config (navbar, theme)
index.qmd              equation, flow diagram, parameters
inputs/
  nitrogen.qmd         N term: inputs, weights, explorer
  crop.qmd             C term: M/W/MP/WP lookups, builder
  percolation.qmd      P term: percolation periods, JB split
  soil.qmd             S term: clay
  measures.qmd         NUAR relative effects, F_dato table
examples.qmd           three worked examples, step by step
calculator.qmd         full interactive calculator
glossary.qmd           Danish–English terms
references.qmd         NLES5 and NUAR notes and reports
js/nuar.js             single source of truth for the calculation (used by every page)
R/nuar.R               R mirror of js/nuar.js
data/toy_examples.csv  three anonymised observations from the NLES5 data
tests/check_js.mjs     JS vs dataset check (runs in CI)
tests/check_r.R        R vs dataset + JS check
```

The interactivity uses Observable JS, which runs in the browser, so GitHub Pages can host the site without a server.

## Run locally

```bash
quarto preview          # live preview
node tests/check_js.mjs # check the JS against the dataset
Rscript tests/check_r.R # check the R mirror
```

## Publish to GitHub Pages

1. Create the repo (e.g. `nuar-inputs`) and push.
2. Run `quarto publish gh-pages` once locally. This creates the `gh-pages` branch.
3. Under Settings → Pages, set the source to the `gh-pages` branch.
4. After that, `.github/workflows/publish.yml` re-renders and publishes on every push to `main`.

## AI disclaimer

This site was compiled by Franca Giannini-Kurina with the assistance of an AI assistant: predominantly **Claude Opus 5.5** (Anthropic), used through a paid Claude subscription. The assistant was used to write the Quarto pages and the interactive code, and to cross-check the implementation against the NLES5 report, the NUAR memo and the original NLES5 calculation. All equations, parameter values and decisions were reviewed by the author, and the calculation is tested automatically against the original NLES5 calculation (see `tests/`). Responsibility for the content lies with the author.

## References

- Børgesen et al. (2020). NLES5. DCA report 163, Aarhus University.
- Eriksen et al. (2024). NUAR slutnotat, 24 May 2024. Aarhus University.
- Giannini-Kurina, Ugilt Larsen & Eriksen (2025). Sensitivity Analysis of the NLES5 Model for the NUAR Calculator.
