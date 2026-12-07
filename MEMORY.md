# Project memory

- Google AdSense publisher `pub-2061617274312631` received a second low-value-content rejection on 2026-12-07. The previous response applied noindex to court pages. This PR shifts the homepage to static editorial content and retains search as the way to open court detail cards.
- `dist/` is generated. The sitemap covers the homepage, four trust pages, the article index, and 24 articles. The 14 regional routes and 2,675 court routes retain noindex. The homepage renders 13 region summaries and six article summaries without JavaScript.
- The article template publishes the byline, publication and modification dates, Article JSON-LD, and related links. The trust pages explain sourcing, review and correction, current AdSense use, acceptable use, and privacy choices.
- Pending editorial items are the approved contact address (`TODO_EMAIL`), a live Najiz screen check, an authorized anonymized case example, and lawyer review of the revised copy.
