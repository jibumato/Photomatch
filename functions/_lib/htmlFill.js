// 静的な HTML の「空のコンテナ」に中身を差し込む小さな道具。scripts/prerender.mjs（書き出し）と、
// カメラマンのページを返す Functions（functions/profile.js・search.js）で使う。
const OPEN = '<!--prerender-->';
const CLOSE = '<!--/prerender-->';

// id="…" の要素の中身を inner に置き換える（前回の書き出しはマーカーごと置き換えるので、何度実行してもよい）。
// 見つからなければ例外（呼び出し側で、元のページをそのまま返す）。
export function fillContainer(html, id, inner) {
  const re = new RegExp(`(<(\\w+)\\b[^>]*\\bid="${id}"[^>]*>)(?:${OPEN}[\\s\\S]*?${CLOSE})?(</\\2>)`);
  if (!re.test(html)) throw new Error(`#${id} が見つからないか、空ではありません`);
  return html.replace(re, (_, open, tag, close) => `${open}${OPEN}${inner}${CLOSE}${close}`);
}

// id="…" の要素の開始タグに属性を足す（例：hidden）。すでにあれば何もしない。
export function addAttr(html, id, attr) {
  const re = new RegExp(`<(\\w+)\\b([^>]*\\bid="${id}"[^>]*)>`);
  return html.replace(re, (m, tag, rest) => (new RegExp(`\\b${attr.split('=')[0]}\\b`).test(rest) ? m : `<${tag}${rest} ${attr}>`));
}

// id="…" の要素の開始タグから属性を外す（例：hidden）。
export function removeAttr(html, id, name) {
  const re = new RegExp(`<(\\w+)\\b([^>]*\\bid="${id}"[^>]*)>`);
  return html.replace(re, (m, tag, rest) => `<${tag}${rest.replace(new RegExp(`\\s${name}(="[^"]*")?(?=\\s|$)`), '')}>`);
}

export const escapeAttr = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
