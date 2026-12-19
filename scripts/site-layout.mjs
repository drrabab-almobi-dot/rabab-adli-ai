export const site = 'https://rabab-adli.com';
export const author = 'د. رباب أحمد المعبي';
export const company = 'شركة رباب المعبي للمحاماة والاستشارات القانونية';
export const companySite = 'https://rabablawyer.sa';
export const copyright = `© 2026 ${company}`;
export const adScript = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2061617274312631" crossorigin="anonymous"></script>';
export const adMeta = '<meta name="google-adsense-account" content="ca-pub-2061617274312631">';
export const analyticsId = 'G-7HZRNSQQ13';
export const analyticsScript = `<script async src="https://www.googletagmanager.com/gtag/js?id=${analyticsId}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${analyticsId}');
</script>`;

const headerLinks = [
  ['', 'الرئيسية'], ['#q', 'الدليل'], ['articles/', 'المدونة'],
  ['regions/', 'المناطق'], ['about.html', 'من نحن'], ['contact.html', 'تواصل معنا'],
];
const footerLinks = [
  ['articles/', 'المدونة'],
  ['privacy.html', 'سياسة الخصوصية'], ['terms.html', 'الشروط'],
  ['about.html', 'من نحن'], ['contact.html', 'تواصل معنا'],
];

export const escapeHtml = (value) => String(value)
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

function navigation(links, label, depth, page) {
  const root = '../'.repeat(depth) || './';
  return `<nav class="site-nav" aria-label="${label}">
    ${links.map(([href, name]) => `<a href="${root}${href}"${href === page ? ' aria-current="page"' : ''}>${name}</a>`).join('\n    ')}
  </nav>`;
}

export function header(depth, page) {
  return `<header class="top">
  <div class="brand">
    <img src="${'../'.repeat(depth) || './'}brand.png" width="56" height="56" alt="شعار دليل التواصل العدلي" decoding="async">
    <div class="titles">
      <span class="main">دليل التواصل العدلي</span>
      <span class="sub">Rabab Adli AI</span>
    </div>
  </div>
  <div class="badge-ai">رباب · عدلي · AI</div>
  ${navigation(headerLinks, 'التنقل الرئيسي', depth, page)}
</header>`;
}

export function footerNavigation(depth, page) {
  return navigation(footerLinks, 'روابط التذييل', depth, page);
}

export function cookieBanner(root) {
  return `<div class="cookie-banner" id="cookieBanner" hidden role="region" aria-label="إشعار ملفات تعريف الارتباط">
  <p>يستخدم الموقع ملفات تعريف الارتباط لخدمتَي Google Analytics وGoogle AdSense، بما يتوافق مع نظام حماية البيانات الشخصية السعودي (PDPL). راجع <a href="${root}privacy.html">سياسة الخصوصية</a> لمزيد من التفاصيل.</p>
  <button type="button" id="cookieBannerAccept">موافق</button>
</div>
<script>
(function(){
  try {
    var KEY = 'adliCookieConsent';
    if (localStorage.getItem(KEY)) return;
  } catch (e) { return; }
  var el = document.getElementById('cookieBanner');
  var btn = document.getElementById('cookieBannerAccept');
  if (!el || !btn) return;
  el.hidden = false;
  btn.addEventListener('click', function () {
    try { localStorage.setItem('adliCookieConsent', String(Date.now())); } catch (e) {}
    el.hidden = true;
  });
})();
</script>`;
}


const MAX_DESCRIPTION = 155;
export function capDescription(text) {
  const value = String(text).trim();
  if (value.length <= MAX_DESCRIPTION) return value;
  const cut = value.slice(0, MAX_DESCRIPTION);
  const space = cut.lastIndexOf(' ');
  return `${(space > 80 ? cut.slice(0, space) : cut).replace(/[\s،,.؛:—-]+$/u, '')}…`;
}

// Caps only the <title>/og:title/twitter:title/schema-name text so it does not
// get truncated in search results. Never changes the page's own <h1> or an
// article's schema headline, which keep the full editorial title.
const MAX_TITLE = 65;
export function capTitle(text) {
  const value = String(text).trim();
  if (value.length <= MAX_TITLE) return value;
  const cut = value.slice(0, MAX_TITLE);
  const space = cut.lastIndexOf(' ');
  return `${(space > 40 ? cut.slice(0, space) : cut).replace(/[\s،,.؛:—-]+$/u, '')}…`;
}

export function breadcrumbList(items) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(({ name, url }, index) => (
    { '@type': 'ListItem', position: index + 1, name, item: url }
  )) };
}

function defaultSchema(pathname, title, description, url) {
  const base = { '@context': 'https://schema.org', name: title, description, url, inLanguage: 'ar' };
  const crumbs = breadcrumbList([
    { name: 'الرئيسية', url: `${site}/` },
    { name: title, url },
  ]);
  if (pathname === 'about.html') {
    return [{ ...base, '@type': 'AboutPage', about: { '@type': 'Organization', name: company, url: companySite, telephone: '+966504647649' } }, crumbs];
  }
  if (pathname === 'contact.html') {
    return [{ ...base, '@type': 'ContactPage', about: { '@type': 'Organization', name: company, url: companySite, telephone: '+966504647649' } }, crumbs];
  }
  if (pathname.startsWith('articles/') && pathname.endsWith('/')) return [{ ...base, '@type': ['CollectionPage', 'Blog'] }, crumbs];
  if (pathname.startsWith('regions/')) return [{ ...base, '@type': 'CollectionPage' }, crumbs];
  return [{ ...base, '@type': 'WebPage' }, crumbs];
}

export function staticPage({
  pathname, title, description: rawDescription, body, schema: rawSchema = [], article = false, noindex = false, noAds = false,
}, siteBase) {
  const description = capDescription(rawDescription);
  const depth = pathname.split('/').length - 1;
  const root = '../'.repeat(depth) || './';
  const pageDirectory = pathname.slice(0, pathname.lastIndexOf('/') + 1);
  // Clean URL hosts can serve the same .html file one directory deeper.
  const baseTag = pathname.endsWith('.html') && siteBase.startsWith('/')
    ? `<base href="${escapeHtml(siteBase + pageDirectory)}">\n`
    : '';
  const url = `${site}/${pathname.split('/').map(encodeURIComponent).join('/')}`;
  // Only cap the title of pages that can appear in search results. The
  // noindex court pages keep their full, distinguishing title so no two of
  // the 2,675 records collapse to the same truncated text.
  const cappedTitle = noindex ? title : capTitle(title);
  const schema = rawSchema.length ? rawSchema : defaultSchema(pathname, cappedTitle, description, url);
  const safeTitle = escapeHtml(cappedTitle);
  const safeDescription = escapeHtml(description);
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safeTitle}</title>
<meta name="description" content="${safeDescription}">
${noindex ? '<meta name="robots" content="noindex, follow">\n' : ''}${baseTag}<link rel="canonical" href="${url}">
<meta property="og:type" content="${article ? 'article' : 'website'}">
<meta property="og:title" content="${safeTitle}">
<meta property="og:description" content="${safeDescription}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="ar_SA">
<meta property="og:site_name" content="دليل التواصل العدلي | Rabab Adli AI">
<meta property="og:image" content="${site}/og-logo-v2.png">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${safeTitle}">
<meta name="twitter:description" content="${safeDescription}">
<link rel="icon" href="${root}brand.png">
<link rel="manifest" href="${root}manifest.json">
<link rel="stylesheet" href="${root}site.css">
${schema.map((item) => `<script type="application/ld+json">${JSON.stringify(item).replaceAll('<', '\\u003c')}</script>`).join('\n')}
${noindex ? '' : `${analyticsScript}\n`}${noindex || noAds ? '' : `${adMeta}\n${adScript}\n`}</head>
<body>
<div class="circuit-bg" aria-hidden="true"></div>
<div class="wrap">
${header(depth, pathname)}
<main class="site-content">
${body}
</main>
<footer>
  <div class="brandline">دليل التواصل العدلي — Rabab Adli AI</div>
  <div>دليل مجتمعي تديره <a href="${companySite}">${company}</a> بإشراف المحامية د. رباب أحمد المعبي، وبمساعدة الذكاء الاصطناعي.</div>
  ${footerNavigation(depth, pathname)}
  <div class="copyright">${copyright}</div>
</footer>
${cookieBanner(root)}
</div>
</body>
</html>
`;
}
