// エリア別ページ（nagoya.html / gifu.html。scripts/area-pages.mjs が生成）の「そのエリアのカメラマン」の欄を、
// サーバーで埋めて返す（JavaScript を実行しない AI 検索・検索エンジン向け）。画面では js/pages/area.js が
// 同じカード（js/photographerHtml.js）で描き直す。カメラマンがいなければ欄は隠したまま。何かあれば元のページを返す。
import { listPublicPhotographers } from './publicData.js';
import { fillContainer, removeAttr } from './htmlFill.js';
import { photographerCardHtml } from '../../js/photographerHtml.js';
import { AREAS } from '../../js/data.js';

export function renderAreaPhotographers(html, areaKey, list) {
  const area = AREAS.find((a) => a.key === areaKey);
  const mine = area ? list.filter((p) => p.area === area.label) : [];
  if (!mine.length) return html;
  let out = removeAttr(html, 'pm-area-photographers-section', 'hidden');
  out = fillContainer(out, 'pm-area-photographers', mine.map((p) => photographerCardHtml(p)).join(''));
  return out;
}

export function areaPageHandler(areaKey) {
  return async function onRequestGet(context) {
    const res = await context.next();
    if (res.status !== 200 || !(res.headers.get('content-type') || '').includes('text/html')) return res;
    const original = await res.text();
    const headers = new Headers(res.headers);
    headers.delete('content-length');
    try {
      return new Response(renderAreaPhotographers(original, areaKey, await listPublicPhotographers()), { status: 200, headers });
    } catch (err) {
      console.error('area page prerender failed', areaKey, err);
      return new Response(original, { status: 200, headers });
    }
  };
}
