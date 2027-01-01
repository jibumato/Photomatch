// コラムのデータ（js/data.js の COLUMN_ARTICLES と js/i18n/columns-en.js の COLUMN_EN）を点検する。
// コラムを追加・編集したら、node scripts/build-articles.mjs の前に実行する。問題があれば終了コード 1。
//
//   node scripts/check-columns.mjs
//
// 点検すること：
// - id の重複、必須項目（title / lead / tag / readMin / keyword / sections）
// - tag が既知のもの（js/i18n/columns.js の TAG_KEYS と同じ）
// - related・本文リンク・TOP_COLUMN_IDS・AREA_PAGES.columnIds が実在する記事を指しているか
// - image の画像ファイル（記事用・シェア用）が assets/ にあるか
// - 英語版：記事ごとの COLUMN_EN があるか、見出し数が同じか、本文リンクの英訳（sections[i].link か links[i]）がそろっているか、挿し絵の imageAlt
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COLUMN_ARTICLES, TOP_COLUMN_IDS, AREA_PAGES } from '../js/data.js';
import { COLUMN_EN } from '../js/i18n/columns-en.js';
import { SURVEY_SOURCES } from '../js/columnSurveys.js';
import { thumbOf } from '../js/columnCards.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TAGS = ['名古屋ローカル', '岐阜ローカル', 'ノウハウ', 'お悩み解決', 'アプリ別', '料金'];
const STATIC_LINKS = ['search.html', 'nagoya.html', 'gifu.html', 'meeting-points.html', 'column.html', 'index.html'];
// 名古屋の料金比較で参照する各社の公式プランページ。
const PLAN_SOURCES = ['https://reservation.matching-photo.com/products/plan4', 'https://reservation.photojoy.jp/products/plan-495', 'https://sakuphoto.jp/products/standard', 'https://otophee.jp/'];

const errors = [];
const warns = [];
const ids = new Set();
for (const a of COLUMN_ARTICLES) {
  if (ids.has(a.id)) errors.push(`${a.id}: id が重複しています`);
  ids.add(a.id);
}
const columnIdOf = (href) => (href.startsWith('column-') && href.endsWith('.html') ? href.slice(7, -5) : null);

for (const a of COLUMN_ARTICLES) {
  const at = (msg) => errors.push(`${a.id}: ${msg}`);
  for (const f of ['title', 'lead', 'tag', 'readMin', 'keyword', 'priority']) if (a[f] == null || a[f] === '') at(`${f} がありません`);
  if (!TAGS.includes(a.tag)) at(`tag「${a.tag}」は未登録です（${TAGS.join('・')}）`);
  if (!a.sections?.length) at('sections がありません');
  for (const r of a.related || []) if (!ids.has(r) || r === a.id) at(`related の「${r}」が不正です`);
  if (!a.related?.length) warns.push(`${a.id}: related（あわせて読みたい）が未設定です`);

  (a.sections || []).forEach((s, i) => {
    if (!s.h || !s.b) at(`sections[${i}] に h か b がありません`);
    if (!s.link) return;
    const cid = columnIdOf(s.link.href);
    if (cid ? !ids.has(cid) : !STATIC_LINKS.includes(s.link.href) && !PLAN_SOURCES.includes(s.link.href)) at(`sections[${i}] のリンク先「${s.link.href}」が見つかりません`);
    if (cid === a.id) at(`sections[${i}] が自分自身にリンクしています`);
  });

  if (a.image) {
    for (const f of [a.image.src, a.image.og, thumbOf(a.image.src)].filter(Boolean)) if (!existsSync(join(ROOT, f))) at(`画像 ${f} がありません（bash scripts/make-webp.sh で作れます）`);
    if (!a.image.alt) at('image.alt がありません');
  } else {
    warns.push(`${a.id}: 挿し絵（image）がまだありません`);
  }

  const en = COLUMN_EN[a.id];
  if (!en) { at('英語版（COLUMN_EN）がありません'); continue; }
  if (a.survey) {
    const { source, percent, after, finding, tip } = a.survey;
    const ref = SURVEY_SOURCES[source];
    if (!ref?.name || !ref.nameEn || !ref.sample || !ref.sampleEn || !/^https:\/\/.+/.test(ref.url)) at('調査の出典・対象・英訳を確認してください');
    if (!/^\d+(\.\d+)?$/.test(percent) || Number(percent) > 100) at('アンケートの割合が不正です');
    if (!Number.isInteger(after) || !a.sections?.[after]) at('アンケートの掲載位置が不正です');
    if (!finding || !tip || !en.survey?.finding || !en.survey?.tip) at('アンケート本文または英訳がありません');
  }
  if (en.sections?.length !== a.sections?.length) at(`英語版の見出し数（${en.sections?.length}）が日本語（${a.sections?.length}）と違います`);
  (a.sections || []).forEach((s, i) => {
    const table = en.sections?.[i]?.table;
    if (s.table || table) {
      if (!s.table?.[0]?.length || s.table.length < 2 || s.table.length !== table?.length ||
          [...s.table, ...table].some(row => row.length !== s.table[0].length || row.some(cell => !cell))) {
        at(`sections[${i}] の表の行数・列数・英訳を確認してください`);
      }
    }
    if (s.link && !(en.sections?.[i]?.link || en.links?.[i])) at(`sections[${i}] のリンクの英訳がありません（COLUMN_EN の sections[${i}].link か links[${i}]）`);
  });
  if (a.image && !en.imageAlt) at('英語の imageAlt がありません');
}

for (const id of TOP_COLUMN_IDS || []) if (!ids.has(id)) errors.push(`TOP_COLUMN_IDS の「${id}」が見つかりません`);
for (const p of AREA_PAGES) for (const id of p.columnIds || []) if (!ids.has(id)) errors.push(`AREA_PAGES(${p.key}).columnIds の「${id}」が見つかりません`);

for (const w of warns) console.log(`注意: ${w}`);
for (const e of errors) console.log(`エラー: ${e}`);
console.log(`${COLUMN_ARTICLES.length} 記事を点検しました（エラー ${errors.length}・注意 ${warns.length}）。`);
process.exit(errors.length ? 1 : 0);
