# The Infinite Gallery

《无限美术馆：艺术史星云》将 100 幅馆藏组织为七个三维星云。进入星云后可展开中英双语的时期介绍和作品目录。年份表示本馆展品的年代范围。

The Infinite Gallery organizes 100 artworks into seven real-time 3D nebulae. Each nebula has a bilingual period introduction and a browsable catalog. Dates reflect the works on exhibit.

Original hosted edition: [The Infinite Gallery](https://the-infinite-gallery.iviejin.chatgpt.site/).

[GitHub Pages](https://ivie404vv.github.io/the-infinite-gallery/) · [轻量画册 / Lightweight catalog](https://ivie404vv.github.io/the-infinite-gallery/catalog.html), with 100 works and no JavaScript or WebGL requirement.

## Run locally

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Vite. A WebGL2-capable browser is recommended.

To serve the included static build without installing dependencies, run `python3 -m http.server 4173 --directory dist --bind 127.0.0.1` and visit `http://127.0.0.1:4173/`.

## Production build

```bash
pnpm build
pnpm preview
```

Deploy the generated `dist/` folder to any static host (Cloudflare Pages, Vercel, Netlify, GitHub Pages or an object-storage CDN).

For a static build that also works under a GitHub Pages project subpath, run `node work/build-static.mjs` after installing dependencies.

## Controls

- Drag / touch: look around
- Wheel / pinch: zoom
- Click / tap an artwork: summon it into inspection mode
- WASD: move inside the central gallery volume
- Space: pause or resume the artwork stream
- F: fullscreen
- R: reset view
- Esc: exit artwork or cinematic mode

## Performance

Each of the 100 artworks appears once. Every nebula has a featured work and a particle field. Mobile and low-core devices use fewer particles. The scene uses local thumbnails and loads the larger image on demand for the currently inspected work.

## Artwork rights

The original 30 images are from Wikimedia Commons. The 70 added images are from the Art Institute of Chicago's public-domain collection and marked CC0 1.0. All images are bundled locally. Source pages and rights labels are recorded in `public/asset-sources.json`. The art cards for the added works link to the museum record.

The gallery's original code is MIT-licensed. Artwork and the included third-party libraries retain their respective rights and terms. See `LICENSE`, `public/asset-sources.json`, and `public/vendor/NOTICE.txt`.
