import { readFileSync } from 'node:fs';
import articles from '../content/articles.mjs';
import { entityArticles, locationFinder } from '../content/entity-pages.mjs';
import mojServices, { serviceAccessDate } from '../content/moj-services.mjs';
import information from '../content/information.mjs';
import regions from '../content/regions.mjs';
import { courtPage } from './generate-court-pages.mjs';
import { author, breadcrumbList, company, companySite, escapeHtml, site, staticPage } from './site-layout.mjs';

const entities = JSON.parse(readFileSync(new URL('../src/data/entities.json', import.meta.url), 'utf8'));
// The published sitemap's baseline. Set lastModified on a page when editing it on a later date.
const publishedBaseline = '2026-11-18';
const schemaContext = 'https://schema.org';

const editorialUpdate = '2026-12-07';

const relatedTopics = [
  ['court-email', 'formal-email', 'notary-contact', 'najiz-service-complaints'],
  ['najiz-guide', 'file-electronic-lawsuit', 'submit-enforcement-request', 'riyadh-general-court', 'court-types'],
  ['remote-hearings', 'written-litigation-najiz', 'court-clerks'],
  ['notary-offices-by-region', 'dammam-notary', 'jeddah-notaries', 'update-real-estate-deed'],
  ['electronic-power-of-attorney', 'verify-power-of-attorney', 'general-administration-law-practice'],
  ['document-existing-marriage', 'document-will-najiz', 'digitize-heirship-deed'],
  ['board-of-grievances', 'public-prosecution', 'court-types'],
];

const articlesBySlug = new Map(articles.map((article) => [article.slug, article]));
const orderedArticles = articles.slice().sort((a, b) =>
  (b.published ?? publishedBaseline).localeCompare(a.published ?? publishedBaseline) ||
  (b.previousUpdate ?? b.published ?? publishedBaseline).localeCompare(a.previousUpdate ?? a.published ?? publishedBaseline),
);

function articleList(items) {
  return items.map(({ slug, title, description }) =>
    `<li><a href="./articles/${slug}.html">${escapeHtml(title)}</a><small>${escapeHtml(description)}</small></li>`,
  ).join('\n');
}

export function homepageDirectory() {
  return `<section class="site-content" aria-labelledby="directory-regions">
    <h2 id="directory-regions">دليل المناطق الثلاث عشرة</h2>
    <ul class="directory-list">
      ${regions.map(([slug, name, summary]) => `<li><a href="./regions/${slug}.html">${escapeHtml(name)}</a><small>${escapeHtml(summary)}</small></li>`).join('\n')}
    </ul>
  </section>
  <section class="site-content" aria-labelledby="latest-articles">
    <h2 id="latest-articles">أحدث المقالات</h2>
    <ul class="directory-list">${articleList(orderedArticles.slice(0, 6))}</ul>
    <p><a href="./articles/">جميع المقالات</a></p>
  </section>`;
}

export const directoryTotals = { entities: entities.length, regions: regions.length };

function articlePage({ slug, title, description, faq = [], source, published = publishedBaseline }) {
  const pathname = `articles/${slug}.html`;
  const articleBody = readFileSync(new URL(`../content/${pathname}`, import.meta.url), 'utf8');
  const related = relatedTopics.filter((topic) => topic.includes(slug)).flat()
    .filter((candidate) => candidate !== slug);
  const relatedLinks = [...new Set(related)].slice(0, 3).map((candidate) => {
    const { title } = articlesBySlug.get(candidate);
    return `<li><a href="./${candidate}.html">${escapeHtml(title)}</a></li>`;
  }).join('\n');
  const officialSource = source ? `
<section aria-labelledby="official-source">
<h2 id="official-source">المصدر الرسمي</h2>
<p><a href="${escapeHtml(source)}">وصف الخدمة المنشور رسمياً</a> · تاريخ الاطلاع <time datetime="${serviceAccessDate}">${serviceAccessDate}</time>.</p>
<p>قد تتغير الخدمات أو طريقة عرضها. ارجع إلى الصفحة الرسمية للتحقق من المتطلبات الحالية.</p>
</section>` : '';
  const faqBody = faq.map(([question, answer]) => `<h3>${escapeHtml(question)}</h3>\n<p>${escapeHtml(answer)}</p>`).join('\n');
  return {
    pathname,
    title: `${title} | دليل التواصل العدلي`,
    description,
    lastModified: editorialUpdate,
    article: true,
    body: `<article>
<h1>${escapeHtml(title)}</h1>
<aside class="article-author" aria-label="معلومات المقال">
  <p><strong><a rel="author" href="../about.html">${author}</a> – محامية، ${company}</strong></p>
  <p>نُشر في <time datetime="${published}">${published}</time> · آخر تحديث <time datetime="${editorialUpdate}">${editorialUpdate}</time></p>
</aside>
${articleBody}
<p class="article-disclaimer"><small>هذا المقال معلومات عامة ولا يُعد استشارة قانونية. تحقق دائماً من المصدر الرسمي.</small></p>
${faqBody ? `<section aria-labelledby="article-faq">
<h2 id="article-faq">الأسئلة الشائعة</h2>
${faqBody}
</section>` : ''}${officialSource}
<section aria-labelledby="related-articles">
<h2 id="related-articles">مقالات ذات صلة</h2>
<ul>${relatedLinks}</ul>
</section>
</article>
<p><a href="./">المدونة</a></p>`,
    schema: [
      {
        '@context': schemaContext,
        '@type': 'Article',
        headline: title,
        description,
        mainEntityOfPage: `${site}/${pathname}`,
        inLanguage: 'ar',
        datePublished: published,
        dateModified: editorialUpdate,
        author: { '@type': 'Person', name: author, jobTitle: 'محامية', url: `${site}/about.html` },
        publisher: { '@type': 'Organization', name: company, url: companySite },
      },
      ...(faq.length ? [{
        '@context': schemaContext,
        '@type': 'FAQPage',
        mainEntity: faq.map(([question, answer]) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      }] : []),
      breadcrumbList([
        { name: 'الرئيسية', url: `${site}/` },
        { name: 'المدونة', url: `${site}/articles/` },
        { name: title, url: `${site}/${pathname}` },
      ]),
    ],
  };
}

const articleIndex = {
  pathname: 'articles/',
  lastModified: editorialUpdate,
  title: 'المدونة | دليل التواصل العدلي',
  description: 'المدونة تضم أدلة عربية عن التواصل مع المحاكم وكتابات العدل والنيابة وديوان المظالم واستخدام ناجز والمراسلات والجلسات عن بعد.',
  body: `<h1>المدونة</h1>
<p class="lead">أدلة عربية تساعدك على تحديد الجهة، والتحقق من قناة التواصل، وفهم ما تحتاجه قبل الاستفسار عن خدمة أو موعد.</p>
<ul class="directory-list">
${orderedArticles.map(({ slug, title, description }) => `<li><a href="${slug}.html">${escapeHtml(title)}</a><small>${escapeHtml(description)}</small></li>`).join('\n')}
</ul>
<p>إذا كنت تعرف اسم الجهة، يمكنك الانتقال مباشرة إلى <a href="../#q">البحث في الدليل</a>.</p>`,
};

const regionIndex = {
  pathname: 'regions/',
  noAds: true,
  lastModified: '2026-12-19',
  title: 'جهات التواصل العدلي حسب مناطق السعودية | دليل التواصل العدلي',
  description: 'أدلة محلية عن المحاكم وكتابات العدل وكيفية التحقق من قنواتها الرسمية في المناطق الإدارية الثلاث عشرة.',
  body: `<h1>أدلة التواصل حسب المنطقة</h1>
<p class="lead">اختر منطقة الجهة المذكورة في مستندك أو استخدم <a href="../#q">البحث في الدليل</a> للتصفية بالاسم والتصنيف.</p>
<ul class="directory-list">
${regions.map(([slug, name]) => `<li><a href="${slug}.html">${escapeHtml(name)}</a></li>`).join('\n')}
</ul>`,
};

function regionPage([slug, name, summary, intro]) {
  return {
    pathname: `regions/${slug}.html`,
    title: `الجهات العدلية في ${name} | دليل التواصل العدلي`,
    description: summary,
    lastModified: '2026-12-19',
    body: `<h1>الجهات العدلية في ${name}</h1>
${intro.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('\n')}
<p><a href="https://najiz.sa/">ناجز</a> · <a href="https://www.moj.gov.sa/">وزارة العدل</a></p>
<p><a href="../#q">ابحث في الدليل</a></p>`,
  };
}

export function generateSitePages(siteBase) {
  const regionNames = new Set(regions.map(([, name]) => name));
  const entityRegions = new Set(entities.map(({ region }) => region));
  if (regionNames.size !== regions.length || regionNames.size !== entityRegions.size ||
      [...entityRegions].some((region) => !regionNames.has(region))) {
    throw new Error('Region pages do not match the regions in entities.json');
  }

  const locate = locationFinder(entities);
  const locations = new Map(entities.map((entity) => [entity.id, locate(entity)]));
  const names = new Map();
  const namesByRegion = new Map();
  for (const entity of entities) {
    names.set(entity.name, (names.get(entity.name) ?? 0) + 1);
    const nameKey = `${entity.region}/${entity.name}`;
    namesByRegion.set(nameKey, (namesByRegion.get(nameKey) ?? 0) + 1);
  }

  const regionSlugs = new Map(regions.map(([slug, name]) => [name, slug]));
  const serviceTitles = new Map(mojServices.map(({ slug, title }) => [slug, title]));
  const pages = [
    ...information, articleIndex, ...orderedArticles.map(articlePage),
    regionIndex, ...regions.map(regionPage),
    ...entities.map((entity) => {
      const locality = locations.get(entity.id);
      const sameRegionName = namesByRegion.get(`${entity.region}/${entity.name}`) > 1;
      const nameQualifier = names.get(entity.name) > 1
        ? ` — ${entity.region}${sameRegionName ? ` (${entity.id})` : ''}`
        : '';
      return courtPage(entity, {
        regionSlug: regionSlugs.get(entity.region),
        locality,
        nameQualifier,
        featuredGuides: entityArticles.filter(({ entityIds }) => entityIds.includes(entity.id)),
        serviceTitles,
      });
    }),
  ];

  const files = new Map(pages.map((page) => [
    page.pathname.endsWith('/') ? `${page.pathname}index.html` : page.pathname,
    staticPage(page, siteBase),
  ]));
  if (files.size !== pages.length) throw new Error('Duplicate static page paths');

  const sitemapPages = [{ pathname: '', lastModified: editorialUpdate }, ...pages];
  const sitemapEntries = sitemapPages
    .filter(({ pathname, noindex }) => noindex !== true)
    .map(({ pathname, lastModified = publishedBaseline }) => {
      const encodedPath = pathname.split('/').map(encodeURIComponent).join('/');
      return `<url><loc>${site}/${encodedPath}</loc><lastmod>${lastModified}</lastmod></url>`;
    });
  files.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries.join('\n')}\n</urlset>\n`);
  return files;
}
