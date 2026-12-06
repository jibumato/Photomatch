// GET /sitemap-photographers.xml
// 公開中のカメラマンのページ（/profile?id=…）のサイトマップ。カメラマンはデータベースにいるので、
// sitemap.xml（scripts/build-articles.mjs が書き出す）とは別に、ここで毎回作る。robots.txt から案内している。
import { listPublicPhotographers } from './_lib/publicData.js';

const SITE = 'https://photo-match.jp';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function photographersSitemap(list) {
  const urls = list.map((p) => `  <url>\n    <loc>${esc(`${SITE}/profile?id=${encodeURIComponent(p.id)}`)}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export async function onRequestGet() {
  let list = [];
  try {
    list = await listPublicPhotographers();
  } catch (err) {
    console.error('sitemap-photographers failed', err);
  }
  return new Response(photographersSitemap(list), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
