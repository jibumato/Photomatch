// GET /search（search.html）
// カメラマンの一覧も、中身をブラウザの JavaScript で描いている。AI 検索・検索エンジンのクローラーが
// 一覧と各カメラマンのページへのリンクを読めるよう、ここで同じカード（js/photographerHtml.js）を入れて返す。
// 画面では読み込み後に JavaScript が（絞り込みに合わせて）描き直す。何かあれば元のページをそのまま返す。
import { listPublicPhotographers } from './_lib/publicData.js';
import { fillContainer, addAttr } from './_lib/htmlFill.js';
import { photographerCardHtml } from '../js/photographerHtml.js';

export function renderSearchPage(html, list) {
  if (!list.length) return html;
  let out = addAttr(html, 'pm-loading', 'hidden');
  out = fillContainer(out, 'pm-results', list.map((p) => photographerCardHtml(p)).join(''));
  return out;
}

export async function onRequestGet(context) {
  const res = await context.next();
  if (res.status !== 200 || !(res.headers.get('content-type') || '').includes('text/html')) return res;
  const original = await res.text();
  const headers = new Headers(res.headers);
  headers.delete('content-length');
  try {
    return new Response(renderSearchPage(original, await listPublicPhotographers()), { status: 200, headers });
  } catch (err) {
    console.error('search prerender failed', err);
    return new Response(original, { status: 200, headers });
  }
}
