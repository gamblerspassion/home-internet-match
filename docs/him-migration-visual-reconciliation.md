# Migration and original visual evidence reconciliation

- Original source release: gamblerspassion/zipper1@fb97b2ca96a98fea1f17fa5f32f2939099d3b0a2.
- New repository main: 263e9c272015b81fbd128fddb9d616b80bcf5c19. Recursive blob comparison found only three changed GitHub workflow configuration files and zero changed website source files.
- Netlify deploy 6b185c818ce00ca76c3dcb84, main, same commit, published 2026-12-08 19:48:02 UTC.
- Previously shared screenshots: original performance run 48081746163, artifact 16178610828 (not the final full visual review).
- Original comprehensive visual refinement: zipper1 run 48100340822 at aecd23495d18862be0f8b89e6a8218db1e576102, artifact 16185824671. Actual screenshots home-1440.png and screenshots/1440-internet-providers-cincinnati-oh-top.png show compact provider cards. screenshots/1440-zip-results-zip-45202-top.png shows full-width provider rows with the first provider automatically expanded. This discrepancy predates migration.
- Comparing original comprehensive visual revision to final release: no original approved-identity CSS lines were removed. Dynamic renderer, ProviderSearch and city page are byte-identical. Later additions address report contrast and checkout/receiver/publication requirements.
- Latest pre-migration integrated acceptance: run 48103216661, artifact 16190905688.
- First homepage-card candidate at 346ff96ee25c164853296ec0ef02feb12264c82b passed workflow 48162807409; artifact 16216778702. Actual screenshot inspection found desktop unused fourth track, wrapped numeric monthly prices, and poor contrast in the additional-provider heading. Do not deploy that revision.
- Corrective scope: preserve original homepage and static geographic pages; only style the dynamic ZIP/geographic shopping renderer to match homepage provider-card style. All plan details remain on demand. Preserve research, links, offer/coverage data, ranking, checkout, contact and receiver. No production change pending fresh visual evidence.

## Owner's exact deployed reproduction
`/internet-providers/cincinnati-oh/?zip=45238` uses GeographicZipOffers → ProviderSearch → static-market, hiding static area cards and auto-expanding the first dynamic provider in main. Added explicit four-viewport tests for the exact URL and homepage navigation to it, five provider cards, Spectrum $30/100 Mbps, three plans available on demand, preserved selected ZIP and provider at checkout, no auto-expanded plans. Existing main remains unchanged pending rendered proof.

## Site-wide owner directive
The original homepage provider-card design is the comparison standard, not merely a ZIP-specific theme. The shared static ProviderCard uses homepage-derived rules for every comparison instance (dedicated provider pages with explicit showPlans keep their plan content), and every dynamic search mode uses compact provider cards with collapsed plan details. Added source inventory and rendered checks for provider directory, state/city/neighborhood/ZIP, address availability and exact owner-reported route. Existing editorial and geographic research content is retained. No live deployment until rendered acceptance.
