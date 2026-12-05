// 異性セレクトのスタッフ（profiles.role = 'staff'）。有効な staff_pickers の行があれば返す（なければ null）。
import { getProfile, restSelect } from './supabaseAdmin.js';

export async function getActiveStaff(env, userId) {
  const profile = await getProfile(env, userId);
  if (!profile || profile.role !== 'staff') return null;
  const [staff] = await restSelect(env, 'staff_pickers', { profile_id: `eq.${userId}`, select: '*' });
  return staff && staff.active ? staff : null;
}
