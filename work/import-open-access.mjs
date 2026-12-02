import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { curation } from './curation.mjs';

const entries = curation.flat();
assert.equal(entries.length, 70);
assert.equal(new Set(entries.map(([id]) => id)).size, 70);
const fields = 'id,title,artist_title,date_display,date_start,date_end,image_id,is_public_domain,artwork_type_title,medium_display,credit_line';
async function request(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, {signal:AbortSignal.timeout(18000)});
      if (response.ok) return response;
      if (attempt === 2) throw new Error(`HTTP ${response.status}: ${url}`);
    } catch (error) {
      if (attempt === 2) throw error;
    }
    await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
  }
}
const batches = await Promise.all(curation.map(async group => {
  const ids = group.map(([id]) => id).join(',');
  const url = 'https://api.artic.edu/api/v1/artworks?' + new URLSearchParams({ids,fields});
  return (await (await request(url)).json()).data;
}));
const records = new Map(batches.flat().map(record => [record.id,record]));
const invalid = entries.flatMap(([id]) => {
  const record = records.get(id);
  return record?.is_public_domain && record.image_id && record.artist_title ? [] : [{id, title:record?.title}];
});
assert.equal(invalid.length, 0, JSON.stringify(invalid));
assert.equal(new Set(entries.map(([id])=>records.get(id).image_id)).size, 70);

function dimensions(jpeg) {
  assert.equal(jpeg.readUInt16BE(), 0xffd8);
  for (let p = 2; p + 8 < jpeg.length;) {
    assert.equal(jpeg[p], 0xff);
    const marker = jpeg[p+1];
    if ([0xc0,0xc1,0xc2,0xc3].includes(marker)) {
      return [jpeg.readUInt16BE(p+7), jpeg.readUInt16BE(p+5)];
    }
    p += 2 + jpeg.readUInt16BE(p+2);
  }
  throw new Error('JPEG dimensions unavailable');
}

const works = [];
const newSources = [];
let next = 0;
async function download() {
  while (next < entries.length) {
    const index = next++;
    const [id, titleZh, artistZh, movement] = entries[index];
    const record = records.get(id);
    const slug = `aic-${id}`;
    const image = `/artworks/${slug}.jpg`;
    const baseImageUrl = `https://www.artic.edu/iiif/2/${record.image_id}/full/`;
    let imageUrl = `${baseImageUrl}843,/0/default.jpg`;
    const sourcePage = `https://www.artic.edu/artworks/${id}`;
    let jpeg;
    try {
      const cached = await readFile(`public${image}`);
      const [width] = dimensions(cached);
      if (width !== 843) throw new Error('Recheck alternate image URL');
      jpeg = cached;
    }
    catch {
      for (const size of ['843,','400,','!843,843','1686,','1200,','full']) {
        const candidate = `${baseImageUrl}${size}/0/default.jpg`;
        try {
          const response = await fetch(candidate,{signal:AbortSignal.timeout(12000)});
          if (!response.ok) continue;
          const bytes = Buffer.from(await response.arrayBuffer());
          dimensions(bytes);
          jpeg = bytes;
          imageUrl = candidate;
          break;
        } catch {}
      }
    }
    if (!jpeg) { console.error('IMAGE UNAVAILABLE',id); continue; }
    const [width, height] = dimensions(jpeg);
    await writeFile(`public${image}`,jpeg);
    const print = record.artwork_type_title === 'Print';
    works[index] = {
      slug, title:record.title, artist:record.artist_title, year:record.date_display, movement, image,
      description:[`Medium: ${record.medium_display.replace(/\.$/,'')}.`, record.credit_line].filter(Boolean).join(' '),
      zh:[titleZh,artistZh,print ? '馆藏类型：版画。具体媒材与馆藏编号见芝加哥艺术博物馆原馆记录。' : '馆藏类型：绘画。具体媒材与馆藏编号见芝加哥艺术博物馆原馆记录。'],
      aspect:width/height, source:'Art Institute of Chicago', license:'CC0 1.0', sourcePage,
      dateStart:record.date_start, dateEnd:record.date_end,
    };
    newSources[index] = {
      slug, title:record.title, artist:record.artist_title, sourcePage, imageUrl,
      license:'CC0 1.0', licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',
      publicDomain:record.is_public_domain, museumId:id, creditLine:record.credit_line,
      width,height,
    };
    console.log(index+1, id, width, height, record.title.slice(0,65));
  }
}
await Promise.all(Array.from({length:6}, download));
assert.equal(works.filter(Boolean).length,70);
const currentSources = JSON.parse(await readFile('public/asset-sources.json','utf8'));
const originalSources = currentSources.filter(entry => !entry.slug.startsWith('aic-'));
assert.equal(originalSources.length,30);
await writeFile('public/asset-sources.json',JSON.stringify([...originalSources,...newSources],null,2)+'\n');
await writeFile('src/collection-added.ts','// Generated from the verified open-access museum catalog.\nexport const addedArtworks = '+JSON.stringify(works,null,2)+';\n');
