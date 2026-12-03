import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function renderCatalog(out, { offline = false, destination = resolve(out, 'catalog.html') } = {}) {
  const load = file => import(pathToFileURL(resolve(out, 'src', file)));
  const { artworks } = await load('artworks.js');
  const { periods, periodIntroductions, artworkZh } = await load('periods.js');
  const sources = new Map(JSON.parse(await readFile(resolve(out, 'asset-sources.json'), 'utf8')).map(x => [x.slug, x.sourcePage]));
  const escape = value => String(value).replace(/[&<>"']/g, character =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

  const sections = await Promise.all(periods.map(async (period, index) => {
    const works = artworks.filter(a => period.movements.includes(a.movement));
    const cards = await Promise.all(works.map(async art => {
      const [title, artist] = art.zh ?? artworkZh[art.slug];
      const thumb = art.image.replace('/artworks/', 'artworks/thumbs/');
      const image = offline ? 'data:image/jpeg;base64,' + (await readFile(resolve(out, thumb))).toString('base64') : './' + thumb;
      const source = art.sourcePage ?? sources.get(art.slug);
      const picture = `<img src="${escape(image)}" loading="lazy" decoding="async" alt="${escape(title)}" style="--ratio:${art.aspect}">`;
      return `<article id="${escape(art.slug)}">
        ${offline ? picture : `<a href=".${escape(art.image)}" aria-label="${escape(title)} · 大图 / Larger image">${picture}</a>`}
        <h3>${escape(title)}</h3><p lang="en">${escape(art.title)}</p>
        <p class="meta">${escape(artist)} · ${escape(art.year)}<br><span lang="en">${escape(art.artist)}</span></p>
        ${source ? `<a class="meta" href="${escape(source)}" target="_blank" rel="noopener noreferrer">来源 / Source</a>` : ''}
      </article>`;
    }));
    return `<section id="era-${index + 1}" style="--accent:${period.color}">
      <header><h2>${escape(period.zh)}</h2><p lang="en">${escape(period.en)} · ${works.length}</p></header>
      <details><summary>时期介绍 · About this period</summary>
      <p>${escape(periodIntroductions[index][0])}</p><p lang="en">${escape(periodIntroductions[index][1])}</p></details>
      <div class="artworks">${cards.join('')}</div>
      </section>`;
  }));

  const home = offline ? 'https://ivie404vv.github.io/the-infinite-gallery/' : './';
  const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#12100e">
<title>无限美术馆 · ${offline ? '离线画册 / Offline catalog' : '轻量画册 / Lightweight catalog'}</title>
<style>
:root{color-scheme:dark;background:#12100e;color:#f3e8d7;font-family:system-ui,sans-serif}
*{box-sizing:border-box}body{margin:0}main{max-width:1050px;padding:clamp(20px,5vw,64px);margin:auto}
a{color:#e5be80;text-underline-offset:3px}h1,h2,h3,p{margin:0}h1{font:500 clamp(32px,7vw,58px)/1.1 Georgia,serif}
.subtitle{margin:9px 0 18px;color:#d4bd9f}nav{display:flex;flex-wrap:wrap;gap:8px;margin:30px 0}
nav a{padding:8px 11px;border:1px solid #6d573d;color:#f3e8d7;font-size:.92rem}
section{padding:26px 0 36px;border-top:1px solid #5c4937;scroll-margin-top:12px}
section header p{margin-top:5px;color:var(--accent)}details{padding:14px 0 20px;color:#d9cbb9}
summary{cursor:pointer}details p{margin:8px 0;max-width:75ch;line-height:1.6}
.artworks{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,155px),1fr));gap:12px}
article{min-width:0;padding:12px;border:1px solid #514030;background:#1d1813}
article img{display:block;width:100%;aspect-ratio:var(--ratio);max-height:200px;object-fit:contain;background:#16120e;margin-bottom:10px}
article h3{font-size:1rem}article p{line-height:1.35;margin-top:5px;overflow-wrap:anywhere}
.meta{font-size:.8rem;color:#d1baa2}
</style></head>
<body><main><header><h1>无限美术馆</h1><p class="subtitle">100 幅馆藏 · The Infinite Gallery</p>
<a href="${home}">进入 3D 星云 · Explore in 3D</a></header>
<nav aria-label="按时期浏览 / Browse by period">${periods.map((period, index) => `<a href="#era-${index+1}">${escape(period.zh)}</a>`).join('')}</nav>
${sections.join('')}
</main></body></html>`;
  await writeFile(destination, html);
}
