# SITE-01 — Baseline and handoff (2026-12-07)

Status: consolidation in progress; no production authorization.

## Baseline
main and dedicated branch verified identical at c6ddfb9e14d3047d2e8ba89b17890f70f7b33fee before this documentation commit. Netlify production deploy 6ae85485e1df36ec48e252bd previously verified READY at same SHA. Historical CI Site checks SUCCESS; no fresh test run claimed.
14 historical branches compared: 10 diverged, 4 behind only. Five open PRs remain (#10, #13, #14, #15, #20). Do not merge old branches wholesale.

| PR | Ahead/behind at baseline | Decision proposed |
|---|---|---|
| #10 | 20/89 | Superseded price direction; review then propose closure |
| #13 | 5/86 | Compare brand tokens against current main |
| #14 | 2/86 | Compare editorial changes, preserve truthful claims |
| #15 | 9/86 | Compare icon/build assets already integrated; avoid duplication |
| #20 | 8/14 | Inspect remaining responsive fixes and tests |

Four behind-only branches: integration/site-v2-brand-realizations-20261029, feat/site-offres-portfolio-v2-preview, release/site-tjm-500-main, release/site-v2-s10-preview-20261029. Other divergent branches: feat/method09-conseil-diagnostic-20261101, feat/method10-qualification-20261101, feat/method12-qualification-b2b, fix/method12-contact-role-mapping, ux/premium-site-preview. Divergence does not prove missing functionality (squash merges possible). No closure/deletion authorized.

## Product direction
One brand, one website, two commercial universes (working names): Conseil (primary, SI/AMOA, Modern Workplace, project framing, diagnostic, shared IT leadership) and Studio (secondary, websites and digital solutions for professionals, municipalities and individuals, e.g. wedding sites). Products are reusable capabilities within Studio, not a third equal commercial pillar. No forced audience selector, no new stack/domain. Keep existing HTML/CSS/JS, Netlify, qualification contracts and brand assets unless evidence justifies change. No price or availability promise added. B2C prices, terms, support, privacy and product readiness require separate validation. Diagnostic real-data gate remains closed pending contractual/insurance conditions. Professional references must distinguish employment from INDXONE client work. Notion is decision source.

## Handoff — Claude Code Cloud
Work only on this dedicated branch; check open PRs, branch HEAD and competing sessions first. Read README, package/lock, build, shared includes, CSS, forms contracts, tests, SEO files and PR diffs. Inventory equivalent changes already in main using content comparison. Produce exact per-PR residual recommendations without merging or closing. Check GitLab/GitHub deployment source discrepancy. Run npm ci, lint, unit, build, browser tests in isolated environment; report actual results and failures. Measure baseline on public site and Preview at 320/375/390/1440, keyboard and accessibility, Lighthouse mobile, SEO, headers and links. Do not send live prospect forms; use simulation on Preview. Audit dependencies without auto-fix. Keep report in docs; no runtime code changes in SITE-01. No secrets, production deployment, expenditure, migration, merge, or branch deletion. Codex independent review; human QA required. 
Next SITE-02: home hierarchy and navigation only after baseline accepted; offers, portfolio, visual refinement, conversion and SEO in separate lots.
