# Project memory

- Google AdSense publisher `pub-2061617274312631` received a second low-value-content rejection on 2026-12-07. The previous response applied noindex to court pages. This PR shifts the homepage to static editorial content and retains search as the way to open court detail cards.
- `dist/` is generated. The sitemap covers the homepage, four trust pages, the article index, and 24 articles. The 14 regional routes and 2,675 court routes retain noindex. The homepage renders 13 region summaries and six article summaries without JavaScript.
- The article template publishes the byline, publication and modification dates, Article JSON-LD, and related links. The trust pages explain sourcing, review and correction, current AdSense use, acceptable use, and privacy choices.
- Pending editorial items are the approved contact address (`TODO_EMAIL`), a live Najiz screen check, an authorized anonymized case example, and lawyer review of the revised copy.
- 2026-12-11 (branch adsense-fix-3, on top of adsense-fix-2): removed the `TODO_EMAIL` line from contact (contact is phone, WhatsApp and company site only until an email is approved) and the TODO comment in the Najiz guide. AdSense script and verification meta now load only on the 30 sitemap pages; the 2,675 court pages and region pages (noindex) carry no ad code, and verify-build enforces both directions.
