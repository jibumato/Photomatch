// 誰でも読める公開データ（カメラマン・料金プラン・公開中の口コミ）を、ブラウザと同じ anon キーで読む。
// RLS もブラウザと同じにかかるので、公開していないものは読めない。サーバーで HTML に中身を入れて返す
// Functions（functions/profile.js・search.js・sitemap-photographers.xml.js）で使う。
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../../js/config.js';
import { HIDDEN_AREAS, isActivePlan } from '../../js/data.js';

async function publicSelect(table, query) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${new URLSearchParams(query)}`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
    // 同じ内容を短い間に何度も取りに行かないよう、Cloudflare に少しだけキャッシュさせる。
    cf: { cacheTtl: 120, cacheEverything: true },
  });
  if (!res.ok) throw new Error(`public select ${table}: ${res.status}`);
  return res.json();
}

export async function getPublicPhotographer(id) {
  const [p] = await publicSelect('photographers', { id: `eq.${id}`, select: '*' });
  return p || null;
}

// 受付中のプランだけ（運営が非表示にしたプランは出さない）。
export const getPublicPlans = async (id) => (await publicSelect('plans', { photographer_id: `eq.${id}`, select: '*', order: 'sort_order' })).filter(isActivePlan);

export const getPublicReviews = (id) => publicSelect('reviews', { photographer_id: `eq.${id}`, is_hidden: 'eq.false', select: '*', order: 'created_at.desc' });

// 一覧に出すカメラマン（js/repo.js の listPhotographers と同じ条件＋対応休止中のエリアを除く）。
export async function listPublicPhotographers() {
  const rows = await publicSelect('photographers', { is_visible: 'eq.true', select: '*', order: 'id' });
  return rows.filter((p) => p.is_paused !== true && !HIDDEN_AREAS.includes(p.area));
}
