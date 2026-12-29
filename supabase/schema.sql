-- PhotoMatch — Supabase schema
-- Run this once in the Supabase SQL editor (or via `supabase db push`).
-- After running, update js/config.js with your project URL + anon key.

-- ============================================================
-- extensions
-- ============================================================
create extension if not exists pgcrypto;

-- ============================================================
-- profiles (1 row per auth.users row; created automatically by trigger)
-- ============================================================
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('client', 'photographer')) default 'client',
  name text,
  email text,
  created_at timestamptz not null default now()
);

-- お客様の性別（登録時に選ぶ。「異性スタッフ写真セレクト」の判定に使う）。
-- ブラウザからは書き込めない（サインアップ時のメタデータ経由と、決済作成 Function のみ）。
alter table profiles add column if not exists gender text;
alter table profiles drop constraint if exists profiles_gender_check;
alter table profiles add constraint profiles_gender_check check (gender is null or gender in ('male', 'female', 'other'));

alter table profiles enable row level security;

drop policy if exists "profiles: read own" on profiles;
create policy "profiles: read own" on profiles
  for select using (auth.uid() = id);

-- 運営は全員の名前・メールを見られる（モニター応募者・予約者への連絡のため）。
-- profiles 自身のポリシーから profiles を参照すると無限再帰になるので、
-- RLS を通らない security definer 関数で判定する。
create or replace function is_ops()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'ops');
$$;

drop policy if exists "profiles: ops read" on profiles;
create policy "profiles: ops read" on profiles
  for select using (is_ops());

-- 以前はここに「自分の行なら更新できる」ポリシーがあったが、列の制限が無く、
-- ログイン済みなら誰でもブラウザから自分の role を 'ops' に書き換えられた。
-- サイト側に profiles を更新する処理は無いため、ポリシーごと外す。権限(role)の
-- 変更は SQL Editor（または service_role）からのみ行う。
drop policy if exists "profiles: update own" on profiles;
revoke insert, update, delete on profiles from anon, authenticated;

-- Auto-create a profile row (and a stub photographers row for pros) on sign-up.
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  -- The role comes from sign-up metadata the *browser* sends, so it is
  -- untrusted: only 'client' and 'photographer' can be chosen that way. An
  -- 'ops' value (or anything else) becomes 'client' — ops accounts are made
  -- only from the SQL Editor (see "ops account" at the bottom of this file).
  insert into public.profiles (id, role, name, email, gender)
  values (
    new.id,
    case when new.raw_user_meta_data->>'role' = 'photographer' then 'photographer' else 'client' end,
    new.raw_user_meta_data->>'name',
    new.email,
    case when new.raw_user_meta_data->>'gender' in ('male', 'female', 'other') then new.raw_user_meta_data->>'gender' end
  );

  -- The stub starts hidden: area/photo/bio/plans are still empty, so it
  -- shouldn't show up in search until ops fills it in and flips is_visible.
  if new.raw_user_meta_data->>'role' = 'photographer' then
    insert into public.photographers (id, profile_id, name, area, availability_label, is_visible)
    values (new.id::text, new.id, coalesce(new.raw_user_meta_data->>'name', '新規カメラマン'), '未設定', '', false);
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================================
-- photographers (public directory)
-- ============================================================
create table if not exists photographers (
  id text primary key,
  profile_id uuid references profiles(id) on delete set null,
  name text not null,
  area text,
  price_from text,
  rating numeric(2,1),
  reviews_count int default 0,
  availability_label text,
  photo_url text,
  price_comment text,
  bio text,
  gender text check (gender in ('male', 'female')),
  instant_booking boolean not null default true,
  created_at timestamptz not null default now()
);

-- gender drives the "女性カメラマンのみ" search filter. Added after the
-- initial release, so bring existing installs up to date too (create table
-- if not exists above is a no-op for them).
alter table photographers add column if not exists gender text;
alter table photographers drop constraint if exists photographers_gender_check;
alter table photographers add constraint photographers_gender_check check (gender in ('male', 'female'));

-- カメラマンの参加状況が未定などで一時的に検索・新規予約から外したい場合に
-- false にする（データは消さず、公開範囲だけ絞る）。デフォルトは表示。
alter table photographers add column if not exists is_visible boolean not null default true;

-- 公開は2つのフラグの組み合わせ。is_visible は運営の承認（運営のみ変更可。
-- ops.html「カメラマンの掲載管理」、/api/photographers/visibility 経由）、
-- is_paused は本人による一時休止（admin.html から本人が切り替え）。
-- 検索・予約に出るのは is_visible = true かつ is_paused = false のときだけ。
alter table photographers add column if not exists is_paused boolean not null default false;

-- 本人確認・接客研修を終えて運営が承認した日時。サイトの「審査済」バッジはこれが入っている
-- カメラマンだけに表示する。運営だけが書き込む（/api/photographers/visibility）。
alter table photographers add column if not exists verified_at timestamptz;
-- 撮影実績（件数）。検索一覧・プロフィールに「実績250+」のように表示する。
-- 自己申告で書き換えられないよう、本人用の update 権限には含めない（運営画面「カメラマンの掲載管理」で設定）。
-- （/api/photographers/shoot-count。SQLなら例：update photographers set shoot_count = 300 where id = 'p1';）
alter table photographers add column if not exists shoot_count integer;
update photographers set shoot_count = 250 where id = 'p1' and shoot_count is null; -- TAKUMI
update photographers set shoot_count = 100 where id = 'p2' and shoot_count is null; -- 夏目むぎ

-- すでに公開されている実在のカメラマンは、確認済みとして印を付ける（デモ用の p3〜p6 は除く）。
update photographers set verified_at = now()
  where verified_at is null and is_visible is not false and id not in ('p3', 'p4', 'p5', 'p6');

-- Instagramのユーザー名（@なし）。設定されているカメラマンのみプロフィールにリンクを表示。
alter table photographers add column if not exists instagram text;

-- 英語対応可否（検索の「英語対応カメラマンのみ」絞り込みで使用）。デフォルトは
-- 非対応。bio_en/price_comment_en は英語サイト表示用の任意の翻訳文で、
-- 未設定の場合はクライアント側で日本語の bio/price_comment にフォールバックする。
alter table photographers add column if not exists speaks_english boolean not null default false;
alter table photographers add column if not exists bio_en text;
alter table photographers add column if not exists price_comment_en text;

-- Note: the gender/is_visible backfills for the seeded listings (p1〜p6) run
-- further down, after `insert into photographers` — on a genuinely fresh
-- database these rows don't exist yet at this point in the file, so an
-- update here would silently match zero rows.

alter table photographers enable row level security;

drop policy if exists "photographers: public read" on photographers;
create policy "photographers: public read" on photographers
  for select using (true);

-- The old blanket "owner update" policy let a photographer rewrite their own
-- rating, reviews_count, or flip is_visible back on after ops hid them. It's
-- replaced by a narrow one: a photographer can update only their own row
-- (profile_id = auth.uid()) and only the profile columns granted below
-- (admin.html「プロフィール設定」). rating / reviews_count / is_visible /
-- price_from / availability_label / instant_booking stay ops-only.
drop policy if exists "photographers: owner update" on photographers;

-- Supabase grants API roles full table privileges by default; a table-level
-- revoke also removes any column-level grants left by earlier runs, so the
-- column grant below must stay after it.
revoke insert, update, delete on photographers from anon, authenticated;

create policy "photographers: owner update" on photographers
  for update using (profile_id = auth.uid()) with check (profile_id = auth.uid());

grant update (name, area, gender, bio, price_comment, instagram, speaks_english, bio_en, price_comment_en, photo_url, is_paused)
  on photographers to authenticated;

-- These columns are now written by the photographers themselves and rendered
-- on public pages, so pin their shape in the DB too (the pages escape output
-- as well). `not valid` keeps the file re-runnable on data that predates the
-- constraint; rows are checked whenever they're inserted or updated.
alter table photographers drop constraint if exists photographers_area_check;
alter table photographers add constraint photographers_area_check
  check (area is null or area in ('名古屋エリア', '岐阜エリア', '一宮エリア', '未設定')) not valid;

alter table photographers drop constraint if exists photographers_instagram_check;
alter table photographers add constraint photographers_instagram_check
  check (instagram is null or instagram ~ '^[A-Za-z0-9._]{1,30}$') not valid;

-- photo_url is either a file shipped under assets/ or an object in the public
-- photographer-photos bucket below — nothing else, so it can't carry markup
-- or an arbitrary external URL into the pages.
alter table photographers drop constraint if exists photographers_photo_url_check;
alter table photographers add constraint photographers_photo_url_check
  check (photo_url is null or photo_url ~ '^(assets/[A-Za-z0-9._-]+|https://hnknxfejotertwdvkhvk\.supabase\.co/storage/v1/object/public/photographer-photos/[A-Za-z0-9._/-]+)$') not valid;

alter table photographers drop constraint if exists photographers_text_length_check;
alter table photographers add constraint photographers_text_length_check
  check (char_length(name) <= 40 and char_length(coalesce(bio, '')) <= 600 and char_length(coalesce(bio_en, '')) <= 1200
    and char_length(coalesce(price_comment, '')) <= 120 and char_length(coalesce(price_comment_en, '')) <= 240) not valid;

-- ============================================================
-- photographer-photos (プロフィール写真。公開バケット)
-- ============================================================
-- Public read (the profile/search pages show them). Only a photographer can
-- write, and only under their own <uid>/ folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photographer-photos', 'photographer-photos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "photographer photos: public read" on storage.objects;
create policy "photographer photos: public read" on storage.objects
  for select using (bucket_id = 'photographer-photos');

drop policy if exists "photographer photos: owner insert" on storage.objects;
create policy "photographer photos: owner insert" on storage.objects
  for insert with check (
    bucket_id = 'photographer-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'photographer')
  );

drop policy if exists "photographer photos: owner delete" on storage.objects;
create policy "photographer photos: owner delete" on storage.objects
  for delete using (
    bucket_id = 'photographer-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ============================================================
-- plans (per photographer pricing plans)
-- ============================================================
create table if not exists plans (
  id uuid primary key default gen_random_uuid(),
  photographer_id text not null references photographers(id) on delete cascade,
  name text not null,
  price int not null,
  original_price int,
  discount_label text,
  description text,
  duration_min int not null default 45,
  sort_order int not null default 0
);

alter table plans enable row level security;

drop policy if exists "plans: public read" on plans;
create policy "plans: public read" on plans
  for select using (true);

-- プランの価格・内容は運営だけが決める。以前は「カメラマンが自分のプランを編集できる」
-- ポリシーがあり、ブラウザから価格を書き換えられた（決済額はこのテーブルの price）。
-- プランの追加・変更は SQL Editor か service_role（掲載の承認時の標準プラン登録）から行う。
drop policy if exists "plans: owner write" on plans;
revoke insert, update, delete on plans from anon, authenticated;

-- ============================================================
-- reviews (per photographer)
-- ============================================================
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  photographer_id text not null references photographers(id) on delete cascade,
  reviewer_name text not null,
  stars int not null check (stars between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

-- 運営が不適切な口コミを非表示にするためのフラグ（運営のみ変更可。
-- /api/reviews/moderate 経由）。非表示の口コミは公開されず、評価の集計にも入らない。
alter table reviews add column if not exists is_hidden boolean not null default false;

-- 撮影後レビュー: 投稿したお客様（本人だけが編集・削除できる）。アカウントを
-- 削除したら口コミも消える。booking_id は bookings の作成後（このファイルの末尾）に追加。
alter table reviews add column if not exists client_id uuid references profiles(id) on delete cascade;

alter table reviews enable row level security;

-- 公開されるのは非表示でない口コミだけ。投稿者本人と運営には、非表示の口コミも見える。
drop policy if exists "reviews: public read" on reviews;
drop policy if exists "reviews: read" on reviews;
create policy "reviews: read" on reviews
  for select using (
    not is_hidden
    or client_id = auth.uid()
    or exists (select 1 from public.profiles where id = auth.uid() and role = 'ops')
  );

-- ============================================================
-- bookings
-- ============================================================
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  photographer_id text not null references photographers(id),
  plan_name text not null,
  plan_price int not null,
  duration_min int not null default 45,
  area text,
  booking_date date not null,
  start_time time not null,
  end_time time not null,
  customer_name text,
  customer_contact text,
  options jsonb not null default '[]'::jsonb,
  options_total int not null default 0,
  total_price int not null,
  status text not null default 'paid' check (status in ('paid', 'requested', 'confirmed', 'completed', 'canceled')),
  created_at timestamptz not null default now()
);

create index if not exists bookings_photographer_date_idx on bookings (photographer_id, booking_date);

alter table bookings enable row level security;

drop policy if exists "bookings: client read own" on bookings;
create policy "bookings: client read own" on bookings
  for select using (
    client_id = auth.uid()
    or photographer_id in (select id from photographers where profile_id = auth.uid())
  );

-- Every write to bookings happens server-side (Pages Functions with the
-- service_role key, which bypasses RLS): /api/checkout/create-session,
-- the Stripe webhook, /api/bookings/cancel and /api/payouts/release.
-- Browsers get no write access at all: otherwise a client could create a
-- 'paid' booking without paying, rewrite total_price / payout_status, or
-- cancel directly and skip the cancellation emails.
drop policy if exists "bookings: client insert own" on bookings;
drop policy if exists "bookings: update own (cancel / status)" on bookings;
drop policy if exists "bookings: client cancel own" on bookings;

-- Supabase grants API roles full table privileges by default; a table-level
-- revoke also removes any column-level grants left by earlier versions.
revoke insert, update, delete on bookings from anon, authenticated;

-- ops needs to browse all bookings to review Stripe payouts (js/pages/ops.js).
-- Added after the initial release; policies are additive (OR'd) so this only
-- widens visibility, it never narrows the policies above.
drop policy if exists "bookings: ops read" on bookings;
create policy "bookings: ops read" on bookings
  for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'ops')
  );

-- Public view of taken slots only (no customer PII) — used to render the
-- booking calendar for anonymous/other visitors without leaking bookings.
create or replace view booking_slots as
  select photographer_id, booking_date, start_time, end_time
  from bookings
  where status <> 'canceled';

grant select on booking_slots to anon, authenticated;

-- ============================================================
-- shifts（カメラマンが「受付中」にした30分枠。初期状態はすべて休み）
-- ============================================================
-- お客様が予約できるのは、ここに is_open = true の行がある枠だけ。行がない枠は休み。
-- （以前は「休みにした枠だけ行を作る」方式で、初期状態がすべて受付中だったため、
--  カメラマンが開けていない日時にも予約が入った。）
create table if not exists shifts (
  id uuid primary key default gen_random_uuid(),
  photographer_id text not null references photographers(id) on delete cascade,
  shift_date date not null,
  start_time time not null,
  is_open boolean not null default true,
  unique (photographer_id, shift_date, start_time)
);

-- 旧方式の「休み」の行（is_open = false）は、いまは行がない＝休みと同じ意味なので消す。
-- 方式を切り替えた時点では、どのカメラマンも受付中の枠がなくなる（管理画面で開け直す）。
alter table shifts alter column is_open set default true;
delete from shifts where is_open = false;

alter table shifts enable row level security;

drop policy if exists "shifts: public read" on shifts;
create policy "shifts: public read" on shifts
  for select using (true);

drop policy if exists "shifts: owner write" on shifts;
create policy "shifts: owner write" on shifts
  for all using (
    photographer_id in (select id from photographers where profile_id = auth.uid())
  );

-- ============================================================
-- messages (1:1 chat per booking)
-- ============================================================
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  sender_role text not null check (sender_role in ('client', 'pro')),
  sender_id uuid not null references profiles(id),
  text text not null,
  created_at timestamptz not null default now()
);

create index if not exists messages_booking_idx on messages (booking_id, created_at);

alter table messages enable row level security;

drop policy if exists "messages: participants read" on messages;
create policy "messages: participants read" on messages
  for select using (
    booking_id in (
      select id from bookings
      where client_id = auth.uid()
         or photographer_id in (select id from photographers where profile_id = auth.uid())
    )
  );

drop policy if exists "messages: participants insert" on messages;
-- sender_role は本人の立場と一致しなければならない（お客様が 'pro' として投稿できないように）。
create policy "messages: participants insert" on messages
  for insert with check (
    sender_id = auth.uid()
    and (
      (sender_role = 'client' and booking_id in (select id from bookings where client_id = auth.uid()))
      or (sender_role = 'pro' and booking_id in (
        select id from bookings
        where photographer_id in (select id from photographers where profile_id = auth.uid())
      ))
    )
  );

-- alter publication ... add table has no IF NOT EXISTS form, so guard it to
-- keep this file safe to re-run in full.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table messages;
  end if;
end $$;

-- ============================================================
-- message_reads (last-read timestamp per booking+role, drives unread badges)
-- ============================================================
create table if not exists message_reads (
  booking_id uuid not null references bookings(id) on delete cascade,
  role text not null check (role in ('client', 'pro')),
  last_read_at timestamptz not null default now(),
  primary key (booking_id, role)
);

alter table message_reads enable row level security;

drop policy if exists "message_reads: participants read" on message_reads;
create policy "message_reads: participants read" on message_reads
  for select using (
    booking_id in (
      select id from bookings
      where client_id = auth.uid()
         or photographer_id in (select id from photographers where profile_id = auth.uid())
    )
  );

drop policy if exists "message_reads: participants upsert" on message_reads;
-- 既読は自分の立場の行だけ書ける（相手側の未読バッジを消せないように）。
create policy "message_reads: participants upsert" on message_reads
  for insert with check (
    (role = 'client' and booking_id in (select id from bookings where client_id = auth.uid()))
    or (role = 'pro' and booking_id in (
      select id from bookings
      where photographer_id in (select id from photographers where profile_id = auth.uid())
    ))
  );

drop policy if exists "message_reads: participants update" on message_reads;
create policy "message_reads: participants update" on message_reads
  for update using (
    (role = 'client' and booking_id in (select id from bookings where client_id = auth.uid()))
    or (role = 'pro' and booking_id in (
      select id from bookings
      where photographer_id in (select id from photographers where profile_id = auth.uid())
    ))
  );

-- ============================================================
-- counseling_sheets (1 row per booking, all fields optional)
-- ============================================================
create table if not exists counseling_sheets (
  booking_id uuid primary key references bookings(id) on delete cascade,
  answers jsonb not null default '{}'::jsonb,
  submitted_at timestamptz
);

alter table counseling_sheets enable row level security;

drop policy if exists "counseling_sheets: participants read" on counseling_sheets;
create policy "counseling_sheets: participants read" on counseling_sheets
  for select using (
    booking_id in (
      select id from bookings
      where client_id = auth.uid()
         or photographer_id in (select id from photographers where profile_id = auth.uid())
    )
  );

drop policy if exists "counseling_sheets: client upsert" on counseling_sheets;
create policy "counseling_sheets: client upsert" on counseling_sheets
  for insert with check (
    booking_id in (select id from bookings where client_id = auth.uid())
  );

drop policy if exists "counseling_sheets: client update" on counseling_sheets;
create policy "counseling_sheets: client update" on counseling_sheets
  for update using (
    booking_id in (select id from bookings where client_id = auth.uid())
  );

-- ============================================================
-- seed data — photographers, plans, reviews
-- (ported from design_handoff_photomatch/PhotoMatch.dc.html)
-- ============================================================
-- price_from は「最も安いプランの税込価格」。全カメラマンが同じプラン構成
-- なので全員同額。現在どの画面にも表示していないが、実価格と食い違ったまま
-- 残すと将来表示したときに誤表示になるため実額に揃える（最安値はスマホプラン）。
-- サンプルのカメラマン p1・p2・p5・p6 は 2026-12 に削除した（本物のカメラマンは運営画面の「カメラマン登録」で作る）。
-- ここで作り直さないよう、シードからも外している。
insert into photographers (id, name, area, price_from, rating, reviews_count, availability_label, photo_url, price_comment, bio, gender, instant_booking) values
  ('p3', '伊藤 啓志', '名古屋エリア', '6,800', null, 0, '今週末 空きあり', null, '「量産型」にならない一枚、一緒に探しましょう。', '岐阜の自然や街並みを背景に、趣味やアクティブな雰囲気を伝える写真を撮影します。よくある構図を避けた「量産型にならない」一枚が得意です。', 'male', true),
  ('p4', '早川 ゆかり', '一宮エリア', '6,800', null, 0, '来週 空きあり', null, '短時間でもしっかり結果にこだわります！', '短時間・低価格のライトプランを中心に、自然光を活かしたメイン写真を撮影しています。かしこまらないカジュアルな撮影が得意です。', 'female', true)
on conflict (id) do nothing;

-- 上の insert は既存インストールでは何もしないため、同じ修正を既存行にも当てる。
-- エリア表記は AREAS 定数（名古屋／岐阜／一宮）に統一する。「尾張エリア」は
-- p4 だけで使われていた表記で、検索の絞り込みが分断されていた。
update photographers set area = '一宮エリア' where area = '尾張エリア';
update photographers set price_from = '6,800' where id in ('p1','p2','p3','p4','p5','p6');

-- gender/is_visible: the insert above already sets these for a fresh
-- install; these backfills only matter for installs that ran an earlier
-- version of this file before those columns existed. `gender is null`
-- keeps this safe to re-run and never overwrites a value set by hand.
update photographers set gender = 'male'   where id in ('p1', 'p3', 'p5') and gender is null;
update photographers set gender = 'female' where id in ('p2', 'p4', 'p6') and gender is null;

-- 伊藤 啓志（p3）・早川 ゆかり（p4）は参加未定のため一時的に非表示。
-- 参加が決まったら update photographers set is_visible = true where id in ('p3','p4'); で戻す。
update photographers set is_visible = false where id in ('p3', 'p4');

-- セルフ登録で作られたまま未整備のカメラマン（エリア「未設定」）を非表示に。
-- トリガーが非表示で作るようになる前に登録された分の後始末。
update photographers set is_visible = false where area = '未設定' and profile_id is not null;

-- `instagram is null` so a value later changed in the dashboard isn't overwritten on re-run.
update photographers set instagram = 'ooo.neige' where id = 'p2' and instagram is null;

-- 同様に、photo_url が追加される前に作成された既存行を埋める
-- （`photo_url is null` なので、後からダッシュボードで変更した値は上書きしない）。
update photographers set photo_url = 'assets/cameraman-asano.jpg' where id = 'p2' and photo_url is null;

-- TAKUMI（p1）のみ英語対応。bio_en/price_comment_en は `is null` の場合だけ
-- 埋めるので、後からダッシュボードで手を入れた文面は上書きしない。
update photographers set speaks_english = true where id = 'p1';
update photographers set bio_en = 'Specializing in photos for dating apps. I keep the conversation relaxed and natural throughout the shoot, so your expression never looks stiff. Most sessions take place in central Nagoya.'
  where id = 'p1' and bio_en is null;
update photographers set price_comment_en = 'If you tend to get nervous in front of the camera, that''s exactly why I''d love to hear from you — feel free to reach out!'
  where id = 'p1' and price_comment_en is null;

-- 上の insert は既存インストールでは何もしないため、ひとこと（price_comment）
-- の変更を既存行にも当てる。
update photographers set price_comment = 'アプリやSNSアイコン、結婚相談所のお写真まで。魅力が伝わる、自然な瞬間をお写真に残します。' where id = 'p2';

-- 前回、この文言を誤って紹介文（bio）に設定してしまったため元に戻す
-- （ひとこと・紹介文の両方に同じ文が表示されてしまっていた）。
update photographers set bio = '岐阜の路地やレトロな街並みを活かしたカジュアルな一枚が得意です。私服の相談やポーズが苦手な方にも丁寧にディレクションします。' where id = 'p2';

insert into plans (photographer_id, name, price, original_price, discount_label, description, duration_min, sort_order)
select p.id, v.name, v.price, v.original_price, v.discount_label, v.description, v.duration_min, v.sort_order
from photographers p
cross join (values
  ('スマホプラン', 7800, null::int, null::text, '45分・スマホ20枚納品', 45, 0),
  ('スタンダード', 9800, null, null, '45分・一眼20枚納品', 45, 1),
  ('スタンダードプラス', 11800, null, null, '45分・一眼20枚納品＋スマホ用5枚', 45, 2),
  ('結婚相談所', 9800, null, null, '45分・一眼10枚納品', 45, 3)
) as v(name, price, original_price, discount_label, description, duration_min, sort_order)
where p.id in ('p1','p2','p3','p4','p5','p6')
  -- plans has no unique key besides id, so on conflict can't dedupe; check
  -- by (photographer, plan name) instead to keep re-runs from duplicating.
  and not exists (
    select 1 from plans x where x.photographer_id = p.id and x.name = v.name
  );

-- 上の insert は既存の行には触れないため、価格改定を既存インストールにも当てる。
update plans set duration_min = 45
  where name = 'スマホプラン' and photographer_id in ('p1','p2','p3','p4','p5','p6');
-- 納品枚数を10枚→20枚に変更したため、既存インストールの description も揃える。
update plans set description = '45分・20枚納品・スマホ撮影'
  where name = 'スマホプラン' and photographer_id in ('p1','p2','p3','p4','p5','p6');

-- オープン記念の割引（全プラン1,000円OFF）を終了（2026-12）。割引中の行は、割引前の価格（original_price）に戻す。
-- 全カメラマンの行が対象（運営の承認時に標準プランを登録したカメラマンも含む）。何度実行しても同じ結果になる。
update plans set price = original_price, original_price = null, discount_label = null
  where discount_label = '1,000円OFF' and original_price is not null;

-- 以前はここに、ダミーの口コミ8件と、ダミーの評価・レビュー数を種まきしていた。
-- 実在のお客様のものではないため廃止した（口コミ・評価は実際のレビューが集まるまで
-- 出さない）。既存のDBに残っている分は、種まきと同じ内容の行だけを消すので、
-- 実際の口コミには触れず、何度実行しても安全。
delete from reviews
where (photographer_id, reviewer_name, comment) in (
  ('p1', 'K.T様', '緊張していましたが自然な表情を引き出してもらえました。マッチング数も明らかに増えました。'),
  ('p1', 'M.S様', '料金が事前に明確だったので安心して依頼できました。'),
  ('p2', 'A.N様', '普段の自分らしい写真が撮れて、プロフィールの反応が良くなりました。'),
  ('p2', 'Y.H様', '納品も期日通りで安心でした。'),
  ('p3', 'R.I様', '事前チャットでイメージをすり合わせられたので、他の人と被らない写真になりました。'),
  ('p4', 'K.M様', '短時間でも希望のカットをたくさん撮ってもらえました。'),
  ('p5', 'T.O様', '安心して任せられる進行でした。'),
  ('p6', 'H.S様', '事前の料金説明が丁寧でわかりやすかったです。')
);

-- 評価・レビュー数は reviews の実データから求める（レビューが無ければ評価も無し・0件）。
-- 以降の更新は、ファイル末尾のトリガー（reviews_refresh_rating）が行う。
update photographers p set
  rating = (select round(avg(r.stars), 1) from reviews r where r.photographer_id = p.id and not r.is_hidden),
  reviews_count = (select count(*) from reviews r where r.photographer_id = p.id and not r.is_hidden)
where p.rating is distinct from (select round(avg(r.stars), 1) from reviews r where r.photographer_id = p.id and not r.is_hidden)
   or p.reviews_count is distinct from (select count(*) from reviews r where r.photographer_id = p.id and not r.is_hidden);

-- ============================================================
-- ============================================================
-- guarantee_claims (マッチング数保証・再撮影補償)
-- ============================================================
-- Add the 'ops' role for internal staff who review guarantee claims.
-- Postgres names an unnamed inline check constraint "<table>_<column>_check".
alter table profiles drop constraint if exists profiles_role_check;
alter table profiles add constraint profiles_role_check check (role in ('client', 'photographer', 'ops'));

-- 運営アカウントの作り方: 先に通常どおりログイン用アカウントを作り（login.html などで
-- 新規登録してメール確認を済ませる）、SQL Editor で次を実行する。
--   update profiles set role = 'ops' where email = '運営メンバーのメールアドレス';

create table if not exists guarantee_claims (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references bookings(id) on delete cascade,
  client_id uuid not null references profiles(id) on delete cascade,
  -- applied: opted in after the shoot. claimed: client reported no improvement
  -- once eligible_at has passed. approved/rejected: ops has reviewed the claim.
  status text not null default 'applied' check (status in ('applied', 'claimed', 'approved', 'rejected')),
  eligible_at date not null, -- booking_date + 30 days; claim can be submitted from this date
  applied_at timestamptz not null default now(),
  claim_note text,
  claim_submitted_at timestamptz,
  review_note text,
  reviewed_at timestamptz,
  reviewed_by uuid references profiles(id)
);

alter table guarantee_claims enable row level security;

drop policy if exists "guarantee_claims: read own or ops" on guarantee_claims;
create policy "guarantee_claims: read own or ops" on guarantee_claims
  for select using (
    client_id = auth.uid()
    or exists (select 1 from profiles where id = auth.uid() and role = 'ops')
  );

drop policy if exists "guarantee_claims: client apply" on guarantee_claims;
create policy "guarantee_claims: client apply" on guarantee_claims
  for insert with check (
    client_id = auth.uid()
    and booking_id in (select id from bookings where client_id = auth.uid() and status <> 'canceled')
  );

-- Clients may only move applied -> claimed (with check blocks setting
-- status to approved/rejected directly); ops can update any field.
drop policy if exists "guarantee_claims: client submit claim" on guarantee_claims;
create policy "guarantee_claims: client submit claim" on guarantee_claims
  for update using (client_id = auth.uid())
  with check (client_id = auth.uid() and status in ('applied', 'claimed'));

drop policy if exists "guarantee_claims: ops review" on guarantee_claims;
create policy "guarantee_claims: ops review" on guarantee_claims
  for update using (
    exists (select 1 from profiles where id = auth.uid() and role = 'ops')
  );

-- RLS は「どの列を書くか」を制限できないため、お客様（ops・service_role 以外）の書き込みを
-- トリガーで絞る。以前は eligible_at を画面から送れ、日付を早めたり、承認・却下済みの
-- 申請を「申請中」に戻したり、審査コメントを書き換えたりできた。
--   insert: 状態は 'applied' 固定、eligible_at は予約日 + 30日をDB側で計算
--   update: 'applied' → 'claimed' だけ（eligible_at 以降の日付、日本時間）。それ以外の列は変えられない
create or replace function guarantee_claims_guard()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  is_ops boolean;
begin
  if auth.uid() is null then
    return new; -- SQL Editor / service_role
  end if;
  select exists (select 1 from profiles where id = auth.uid() and role = 'ops') into is_ops;
  if is_ops then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.status := 'applied';
    new.eligible_at := (select booking_date from bookings where id = new.booking_id) + 30;
    new.claim_note := null;
    new.claim_submitted_at := null;
    new.review_note := null;
    new.reviewed_at := null;
    new.reviewed_by := null;
    return new;
  end if;

  -- UPDATE by the customer
  if old.status <> 'applied' or new.status <> 'claimed' then
    raise exception 'この申請は変更できません。';
  end if;
  if old.eligible_at > (now() at time zone 'Asia/Tokyo')::date then
    raise exception 'まだ申請できる日になっていません。';
  end if;
  -- 申請できるのは、申請可能日から14日間（js/data.js の GUARANTEE_CLAIM_DAYS）。
  if old.eligible_at + 14 < (now() at time zone 'Asia/Tokyo')::date then
    raise exception '申請期限を過ぎています。';
  end if;
  new.id := old.id;
  new.booking_id := old.booking_id;
  new.client_id := old.client_id;
  new.eligible_at := old.eligible_at;
  new.applied_at := old.applied_at;
  new.review_note := old.review_note;
  new.reviewed_at := old.reviewed_at;
  new.reviewed_by := old.reviewed_by;
  return new;
end;
$$;

-- 承認後の無料再撮影（/api/guarantee/reshoot）。お客様が日時を選ぶと、¥0 の予約を作る。
-- ops_notified_at: 申請を運営にメールで知らせた日時（/api/notify/ops。1回だけ送る）。
alter table guarantee_claims add column if not exists reshoot_booking_id uuid references bookings(id) on delete set null;
alter table guarantee_claims add column if not exists ops_notified_at timestamptz;
alter table bookings add column if not exists reshoot_of uuid references bookings(id) on delete set null;

drop trigger if exists guarantee_claims_guard_trg on guarantee_claims;
create trigger guarantee_claims_guard_trg
  before insert or update on guarantee_claims
  for each row execute function guarantee_claims_guard();

-- ============================================================
-- monitor_applications (モニター価格プログラムへの応募)
-- ============================================================
-- 先着10名・スタンダード半額(¥4,400)でのモニター撮影に応募するテーブル。
-- 効果測定（施策前後のマッチング数比較）のため、既存アカウントに紐づけて
-- 申し込む必要がある。当選後は本人が通常の予約ページから予約し、対象プランの
-- 決済時にモニター価格が自動で適用される（bookings.monitor_application_id）。
-- 審査結果は /api/monitor/review で記録し、応募者へメールで通知する。
create table if not exists monitor_applications (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  -- applied: 応募直後。accepted/rejected: 定員審査の結果。completed: 撮影・追跡調査まで完了。
  status text not null default 'applied' check (status in ('applied', 'accepted', 'rejected', 'completed')),
  has_existing_photos boolean not null default false, -- 施策前後比較のため既存写真が必須の要件
  current_apps text, -- 使用中のマッチングアプリ（任意記入）
  motivation text, -- 応募理由・自由記述
  follow_up_opt_in boolean not null default false, -- 1ヶ月後の任意アンケートに協力するか
  applied_at timestamptz not null default now(),
  review_note text,
  reviewed_at timestamptz,
  reviewed_by uuid references profiles(id)
);

alter table monitor_applications enable row level security;

drop policy if exists "monitor_applications: read own or ops" on monitor_applications;
create policy "monitor_applications: read own or ops" on monitor_applications
  for select using (
    client_id = auth.uid()
    or exists (select 1 from profiles where id = auth.uid() and role = 'ops')
  );

-- with check only constrained client_id, not status — an applicant could
-- insert their own application already status='accepted' (or 'completed'),
-- skipping ops review entirely.
drop policy if exists "monitor_applications: client apply" on monitor_applications;
create policy "monitor_applications: client apply" on monitor_applications
  for insert with check (client_id = auth.uid() and status = 'applied');

drop policy if exists "monitor_applications: ops review" on monitor_applications;
create policy "monitor_applications: ops review" on monitor_applications
  for update using (
    exists (select 1 from profiles where id = auth.uid() and role = 'ops')
  );

alter table monitor_applications add column if not exists ops_notified_at timestamptz;

-- 先着10名（js/data.js の MONITOR_CAPACITY）。当選（と撮影完了）の数から残り枠を返す。
-- 応募者は他人の応募を読めないため、security definer で数だけを公開する。
create or replace function monitor_slots_left()
returns int
language sql
stable
security definer set search_path = public
as $$
  select greatest(0, 10 - count(*))::int from monitor_applications where status in ('accepted', 'completed');
$$;
grant execute on function monitor_slots_left() to anon, authenticated;

-- RLS can't restrict *which columns* an insert sets, so also narrow the
-- table grant: an applicant can only ever supply these columns (status is
-- covered by its default + the with check above, not by the client).
revoke insert, update, delete on monitor_applications from anon, authenticated;
grant insert (client_id, has_existing_photos, current_apps, motivation, follow_up_opt_in) on monitor_applications to authenticated;
grant update on monitor_applications to authenticated; -- rows filtered by "ops review" above

-- ============================================================
-- Stripe連携（Payments / Connect / Tax）
-- ============================================================
-- カメラマンへのStripe Express Connectアカウント情報。
-- ※カメラマン報酬はStripe Connect送金ではなく運営による銀行振込方式に変更
-- したため（下記 photographer_bank_accounts 参照）、このカラム群はアプリ
-- コードからは参照しなくなった。データ削除は行わずカラムのみ残している。
alter table photographers add column if not exists stripe_account_id text;
alter table photographers add column if not exists stripe_charges_enabled boolean not null default false;
alter table photographers add column if not exists stripe_payouts_enabled boolean not null default false;

-- 予約ごとの決済・送金情報。予約は決済前は status='pending_payment' で作成され、
-- Stripe Webhookが checkout.session.completed を受け取った時点で 'paid' に更新する。
-- payout_status は「プラットフォームが一旦全額を預かり、納品月末締め・翌月25日に
-- opsが銀行振込でカメラマンへ報酬（プラン料金の50%＋オプション1件につき¥1,500、
-- js/data.js の photographerPayoutFor）を送金する」運用のための状態（released 前は pending）。
alter table bookings add column if not exists stripe_checkout_session_id text;
alter table bookings add column if not exists stripe_payment_intent_id text;
alter table bookings add column if not exists stripe_charge_id text;
alter table bookings add column if not exists payout_status text not null default 'pending';
alter table bookings drop constraint if exists bookings_payout_status_check;
alter table bookings add constraint bookings_payout_status_check check (payout_status in ('pending', 'released'));
alter table bookings add column if not exists stripe_transfer_id text; -- 未使用（銀行振込方式に変更したため）。データ保持のため残置。
alter table bookings add column if not exists payout_released_at timestamptz;
alter table bookings add column if not exists payout_note text; -- opsが銀行振込を記録する際の任意メモ

-- お客様都合のキャンセル（/api/bookings/cancel）。キャンセル料・返金額の計算は
-- js/data.js の cancellationQuote()：3日前まで無料／2日前 プラン料金の50%／
-- 前日・当日 プラン料金の100%（オプション料金は全額返金）。返金は Stripe で自動。
-- photographer_cancel_comp はお客様都合のキャンセルでカメラマンへ払う補償（前日¥1,000・当日¥2,000）で、
-- 通常の報酬と同じく payout_status で送金を管理する。
-- 納品（/api/bookings/deliver）。カメラマンが撮影後にGoogleドライブのフォルダの共有リンク（https）を登録すると、
-- お客様にメールで届き、マイページにも表示される。送金は納品済みの予約だけ確定できる。
alter table bookings add column if not exists delivered_at timestamptz;
alter table bookings add column if not exists delivery_url text;
alter table bookings drop constraint if exists bookings_delivery_url_check;
alter table bookings add constraint bookings_delivery_url_check
  check (delivery_url is null or (delivery_url ~ '^https://' and length(delivery_url) <= 500)) not valid;

-- 異性スタッフ写真セレクト（オプション）。納品後、お客様と異なる性別のスタッフが一枚を選び、
-- 運営画面から送る（/api/bookings/staff-pick）。お客様にメールが届き、マイページに表示される。
alter table bookings add column if not exists staff_pick_note text;
alter table bookings add column if not exists staff_pick_at timestamptz;

-- チャットの新着メール通知の送信記録（同じ相手に10分に1通まで）。サーバー（service_role）専用。
create table if not exists message_notifications (
  booking_id uuid not null references bookings(id) on delete cascade,
  recipient_role text not null check (recipient_role in ('client', 'pro')),
  last_sent_at timestamptz not null default now(),
  primary key (booking_id, recipient_role)
);
alter table message_notifications enable row level security;
revoke all on message_notifications from anon, authenticated;

-- 運営による対応（/api/bookings/ops-cancel・/api/bookings/payout-hold・Stripe Webhook）。
--   ops: カメラマン都合・悪天候などで運営がキャンセルした（cancel_reason）
--   payout_hold: チャージバック（不審請求の申し立て）や、Stripe 管理画面での返金があったため、
--                カメラマンへの送金を止めている。理由は payout_hold_reason。運営が確認して解除する
--   stripe_refunded_total: Stripe 上で返金済みの合計（charge.refunded で更新）
alter table bookings add column if not exists payout_hold boolean not null default false;
alter table bookings add column if not exists payout_hold_reason text;
alter table bookings add column if not exists stripe_refunded_total int not null default 0;
alter table bookings add column if not exists cancel_note text;

-- 日程変更（/api/bookings/reschedule。ルールは js/data.js の rescheduleQuote）。
-- 動かす前の日時は previous_* に残す（直前の1回分）。reschedule_plan_used は
-- 「あんしん振替プラン」の無料の1回を使ったかどうか。
alter table bookings add column if not exists rescheduled_count int not null default 0;
alter table bookings add column if not exists reschedule_plan_used boolean not null default false;
alter table bookings add column if not exists previous_booking_date date;
alter table bookings add column if not exists previous_start_time time;
alter table bookings add column if not exists rescheduled_at timestamptz;

-- 予約時のお客様の性別（「異性スタッフ写真セレクト」を担当するスタッフ用）。
alter table bookings add column if not exists customer_gender text;
alter table bookings drop constraint if exists bookings_customer_gender_check;
alter table bookings add constraint bookings_customer_gender_check check (customer_gender is null or customer_gender in ('male', 'female', 'other'));

alter table bookings add column if not exists canceled_at timestamptz;
alter table bookings add column if not exists cancel_fee int;
alter table bookings add column if not exists refund_amount int;
alter table bookings add column if not exists refund_status text;
alter table bookings drop constraint if exists bookings_refund_status_check;
alter table bookings add constraint bookings_refund_status_check
  check (refund_status is null or refund_status in ('none', 'pending', 'succeeded', 'failed'));
alter table bookings add column if not exists stripe_refund_id text;
alter table bookings add column if not exists photographer_cancel_comp int not null default 0;
-- customer: お客様がマイページからキャンセル／no_show: 15分以上の遅刻で運営が当日キャンセル扱いにした
-- （/api/bookings/no-show。規約第5条）／system: 決済が遅れて同じ枠が先に埋まっていた等で、
-- Webhook が自動で取り消して全額返金した（/api/stripe/webhook）。
alter table bookings add column if not exists cancel_reason text;
alter table bookings drop constraint if exists bookings_cancel_reason_check;
alter table bookings add constraint bookings_cancel_reason_check
  check (cancel_reason is null or cancel_reason in ('customer', 'no_show', 'system', 'ops'));

-- モニター価格（当選者1回限りの半額）を使った予約。どの応募の権利を使ったかを残し、
-- 2回目以降は定価になるようにする（/api/checkout/create-session が判定）。
alter table bookings add column if not exists monitor_application_id uuid references monitor_applications(id) on delete set null;

-- Postgres names an unnamed inline check constraint "<table>_<column>_check".
alter table bookings drop constraint if exists bookings_status_check;
alter table bookings add constraint bookings_status_check
  check (status in ('pending_payment', 'paid', 'requested', 'confirmed', 'completed', 'canceled'));

-- 決済待ち（pending_payment）の予約もカレンダー上は「予約済み」として枠を塞ぐが、
-- 35分を過ぎても決済が完了しない（Stripe Checkoutを離脱した等）場合は自動的に
-- 空き枠へ戻す。クリーンアップ用のバッチ処理は不要。
-- Stripe Checkout の有効期限は31分（create-session.js の expires_at）。期限が切れた
-- ページでは支払えないので、その後の4分の余裕を見て枠を戻す（js/data.js の
-- PENDING_PAYMENT_HOLD_MIN と同じ値にすること）。以前は20分で枠を戻していたが、
-- 決済ページは24時間有効だったため、同じ枠に2人が支払えた。
create or replace view booking_slots as
  select photographer_id, booking_date, start_time, end_time
  from bookings
  where status <> 'canceled'
    and (status <> 'pending_payment' or created_at > now() - interval '35 minutes');

-- ============================================================
-- photographer_bank_accounts（カメラマンへの報酬振込先）
-- ============================================================
-- 報酬はStripe Connectではなく運営による銀行振込（納品月末締め・翌月25日払い）
-- で行うため、カメラマン本人が振込先口座を登録できるようにする。
-- photographersテーブルは誰でも閲覧できる公開テーブル（"photographers: public
-- read"）なので、口座番号のような機微情報は混ぜず別テーブルに分離する。
create table if not exists photographer_bank_accounts (
  id uuid primary key default gen_random_uuid(),
  photographer_id text not null unique references photographers(id) on delete cascade,
  bank_name text not null,
  branch_name text not null,
  account_type text not null check (account_type in ('ordinary', 'checking')), -- 普通/当座
  account_number text not null,
  account_holder_name text not null, -- 口座名義（カタカナ）
  updated_at timestamptz not null default now()
);

alter table photographer_bank_accounts enable row level security;

drop policy if exists "bank accounts: owner manage" on photographer_bank_accounts;
create policy "bank accounts: owner manage" on photographer_bank_accounts
  for all using (
    photographer_id in (select id from photographers where profile_id = auth.uid())
  );

drop policy if exists "bank accounts: ops read" on photographer_bank_accounts;
create policy "bank accounts: ops read" on photographer_bank_accounts
  for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'ops')
  );

-- ============================================================
-- demo accounts (manual step)
-- ============================================================
-- Supabase Auth users can't be created from plain SQL with a known password.
-- To reproduce the design's demo logins:
--   1. In the Supabase dashboard, Authentication > Users > Add user, create:
--        guest@example.com / guest1       (user metadata: {"role":"client","name":"ゲスト ユーザー"})
--        camera@photomatch.jp / camera    (user metadata: {"role":"photographer","name":"Takumi"})
--      (the trigger above will create matching profiles/photographers rows)
--   2. Link the photographer demo account to the seeded "Takumi" listing:
--        update photographers set profile_id = '<camera@photomatch.jp auth uid>' where id = 'p1';
--        delete from photographers where id = '<camera@photomatch.jp auth uid>'::text; -- remove the auto-stub row created by the trigger

-- ============================================================
-- ops account (manual step — マッチング数保証・再撮影補償の審査担当)
-- ============================================================
-- There is no public sign-up for the 'ops' role (see ops-login.html — sign-in
-- only). Create the staff account normally as a 'client' via the site or the
-- dashboard, then promote it:
--   update profiles set role = 'ops' where email = 'ops@photomatch.example.jp';

-- ============================================================
-- reviews: 撮影後レビュー（お客様が予約ごとに1件、撮影終了後に投稿）
-- ============================================================
alter table reviews add column if not exists booking_id uuid references bookings(id) on delete cascade;

-- 1予約につき1件。booking_id が無い行（以前のデータ）は対象外。
create unique index if not exists reviews_booking_id_key on reviews (booking_id) where booking_id is not null;

-- 公開ページに出る文章なので、長さをDBでも縛る（既存の行は検証せず、追加・更新時に確認）。
alter table reviews drop constraint if exists reviews_length_check;
alter table reviews add constraint reviews_length_check
  check (char_length(reviewer_name) between 1 and 20 and char_length(coalesce(comment, '')) <= 1000) not valid;

-- 書き込めるのは、投稿者本人が、自分の予約について、撮影終了後に行う場合だけ。
-- 編集できるのは表示名・星・本文のみ（予約・カメラマン・投稿者・非表示フラグは変更不可）。
-- Supabase は API ロールに全権限を付けるため、先に外してから必要な列だけ付ける。
revoke insert, update, delete on reviews from anon, authenticated;
grant insert (photographer_id, booking_id, client_id, reviewer_name, stars, comment) on reviews to authenticated;
grant update (reviewer_name, stars, comment) on reviews to authenticated;
grant delete on reviews to authenticated;

drop policy if exists "reviews: client insert after shoot" on reviews;
create policy "reviews: client insert after shoot" on reviews
  for insert to authenticated
  with check (
    client_id = auth.uid()
    and booking_id is not null
    and exists (
      select 1 from public.bookings b
      where b.id = reviews.booking_id
        and b.client_id = auth.uid()
        and b.photographer_id = reviews.photographer_id
        and b.status in ('paid', 'confirmed', 'completed')
        and ((b.booking_date + b.end_time) at time zone 'Asia/Tokyo') <= now()
    )
  );

drop policy if exists "reviews: client update own" on reviews;
create policy "reviews: client update own" on reviews
  for update to authenticated using (client_id = auth.uid()) with check (client_id = auth.uid());

drop policy if exists "reviews: client delete own" on reviews;
create policy "reviews: client delete own" on reviews
  for delete to authenticated using (client_id = auth.uid());

-- 評価・レビュー数は reviews から自動で求める（投稿・編集・削除・運営の非表示のたびに更新）。
-- photographers の rating / reviews_count は運営のみ書き込み可なので、定義者権限で更新する。
create or replace function refresh_photographer_rating()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  pid text := coalesce(new.photographer_id, old.photographer_id);
begin
  update public.photographers set
    rating = (select round(avg(stars), 1) from public.reviews where photographer_id = pid and not is_hidden),
    reviews_count = (select count(*) from public.reviews where photographer_id = pid and not is_hidden)
  where id = pid;
  return null;
end;
$$;

drop trigger if exists reviews_refresh_rating on reviews;
create trigger reviews_refresh_rating
  after insert or update or delete on reviews
  for each row execute function refresh_photographer_rating();

-- カメラマンの「予約を確認しました」（/api/bookings/ack、ルールは js/data.js の
-- PHOTOGRAPHER_ACK_HOURS）。確定・日程変更のメールを送るたびに ack_requested_at を
-- 入れ直し、確認されたら photographer_ack_at が入る。期限を過ぎても未確認なら
-- 運営に1回だけ通知し、ack_alerted_at に記録する。書き込みはサーバー（service_role）のみ。
alter table bookings add column if not exists ack_requested_at timestamptz;
alter table bookings add column if not exists photographer_ack_at timestamptz;
alter table bookings add column if not exists ack_alerted_at timestamptz;
create index if not exists bookings_ack_pending_idx on bookings (ack_requested_at)
  where photographer_ack_at is null and ack_alerted_at is null;

-- カメラマンのLINE通知（functions/_lib/line.js）。LINE公式アカウントへの連携コードの送信で
-- 連携する（/api/line/link → /api/line/webhook）。どちらもサーバー（service_role）専用で、
-- ブラウザからは読み書きできない（RLS有効・ポリシーなし）。
create table if not exists line_links (
  photographer_id text primary key references photographers(id) on delete cascade,
  line_user_id text not null,
  active boolean not null default true,
  linked_at timestamptz not null default now(),
  last_sent_at timestamptz,
  last_error text,
  last_error_at timestamptz
);
create index if not exists line_links_user_idx on line_links (line_user_id);
alter table line_links enable row level security;
revoke all on line_links from anon, authenticated;

create table if not exists line_link_codes (
  photographer_id text primary key references photographers(id) on delete cascade,
  code text not null unique,
  expires_at timestamptz not null
);
alter table line_link_codes enable row level security;
revoke all on line_link_codes from anon, authenticated;

-- 依頼者（お客様）のLINE通知（mypage.html の「LINE通知」、/api/line/link の who: 'customer'）。
-- 予約の確定・日程変更・キャンセル、カメラマンからのメッセージ、納品などをLINEでも知らせる。
create table if not exists customer_line_links (
  profile_id uuid primary key references profiles(id) on delete cascade,
  line_user_id text not null,
  active boolean not null default true,
  linked_at timestamptz not null default now(),
  last_sent_at timestamptz,
  last_error text,
  last_error_at timestamptz
);
create index if not exists customer_line_links_user_idx on customer_line_links (line_user_id);
alter table customer_line_links enable row level security;
revoke all on customer_line_links from anon, authenticated;

create table if not exists customer_line_link_codes (
  profile_id uuid primary key references profiles(id) on delete cascade,
  code text not null unique,
  expires_at timestamptz not null
);
alter table customer_line_link_codes enable row level security;
revoke all on customer_line_link_codes from anon, authenticated;

-- カメラマンのカレンダー連携（admin.html の「カレンダー連携」、/api/calendar/link）。
-- token を含むURL（/api/calendar/feed/<token>.ics）を Googleカレンダーの「URLで追加」や
-- iPhone のカレンダー照会に登録すると、予約・日程変更・キャンセルが自動で反映される。
-- token は推測できない乱数で、作り直すと古いURLは使えなくなる。サーバー（service_role）だけが読む。
create table if not exists calendar_feeds (
  photographer_id text primary key references photographers(id) on delete cascade,
  token text not null unique,
  created_at timestamptz not null default now(),
  last_fetched_at timestamptz
);
alter table calendar_feeds enable row level security;
revoke all on calendar_feeds from anon, authenticated;

-- 未確認の予約のチェックを10分ごとに実行する（Supabase の pg_cron + pg_net から
-- /api/bookings/ack-check を呼ぶ）。拡張が使えない環境（ローカルのテスト用DBなど）では
-- 何もしない。Cloudflare に CRON_SECRET を設定した場合は、下の headers に
-- 'X-Cron-Secret' を追加すること。
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron')
     and exists (select 1 from pg_available_extensions where name = 'pg_net') then
    create extension if not exists pg_cron with schema pg_catalog;
    create extension if not exists pg_net with schema extensions;
    perform cron.schedule(
      'photomatch-ack-check',
      '*/10 * * * *',
      $job$select net.http_post(
        url := 'https://photo-match.jp/api/bookings/ack-check',
        headers := '{"Content-Type": "application/json"}'::jsonb,
        body := '{}'::jsonb
      )$job$
    );
  end if;
end
$$;

-- 注文番号（例 PM261007-0012 ＝ 受付日〈日本時間〉＋通し番号）。予約の作成時に自動で付く。
-- お客様・カメラマン・運営のメール、マイページ、管理画面、Stripe の決済に表示し、
-- 問い合わせのときにこの番号で予約を探せるようにする。
create sequence if not exists booking_order_seq;
alter table bookings add column if not exists order_number text;
create unique index if not exists bookings_order_number_key on bookings (order_number);

create or replace function assign_booking_order_number()
returns trigger
language plpgsql
as $$
begin
  if new.order_number is null then
    new.order_number := 'PM' || to_char(coalesce(new.created_at, now()) at time zone 'Asia/Tokyo', 'YYMMDD')
      || '-' || lpad(nextval('booking_order_seq')::text, 4, '0');
  end if;
  return new;
end;
$$;

drop trigger if exists bookings_assign_order_number on bookings;
create trigger bookings_assign_order_number
  before insert on bookings
  for each row execute function assign_booking_order_number();

-- これまでの予約にも、受け付けた順に番号を付ける。
do $$
declare
  r record;
begin
  for r in select id, created_at from bookings where order_number is null order by created_at, id loop
    update bookings set order_number = 'PM' || to_char(r.created_at at time zone 'Asia/Tokyo', 'YYMMDD')
      || '-' || lpad(nextval('booking_order_seq')::text, 4, '0')
    where id = r.id;
  end loop;
end
$$;

-- 予約時のプランの説明（例「45分・20枚納品＋スマホ用5枚」）。確定メールのプラン内容に使う
-- （あとでプランの説明を変えても、予約済みの内容は変わらない）。
alter table bookings add column if not exists plan_description text;

-- 経費（売上管理 ops-sales.html で運営が入力）。金額は税込。運営だけが読み書きできる。
create table if not exists expenses (
  id uuid primary key default gen_random_uuid(),
  expense_date date not null,
  category text not null,
  amount int not null check (amount > 0 and amount <= 100000000),
  memo text check (memo is null or char_length(memo) <= 200),
  created_by uuid references profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists expenses_date_idx on expenses (expense_date);
alter table expenses enable row level security;
revoke all on expenses from anon;
grant select, insert, delete on expenses to authenticated;
drop policy if exists "expenses: ops all" on expenses;
create policy "expenses: ops all" on expenses for all to authenticated using (is_ops()) with check (is_ops());

-- 源泉徴収（js/data.js の withholdingTaxFor）。カメラマンごとに対象かどうか（法人などは false）。
-- 運営だけが変更する（本人用の update 権限には含めない）。
alter table photographers add column if not exists withholding_tax boolean not null default true;
-- 送金を記録したときに差し引いた源泉徴収額（1回の振込の税額を予約ごとに割り振ったもの）。
-- 振込額＝報酬 − この額。税務署への納付・支払調書の作成に使う。
alter table bookings add column if not exists payout_withholding int not null default 0;


-- インボイス未登録のカメラマンの報酬から、消費税相当額を差し引く（js/data.js の taxDeductionFor）。
-- invoice_number：適格請求書発行事業者の登録番号（T＋13桁）。入っている人には差し引かない。
-- tax_deduction_from：差し引きを始める撮影日（本人と合意し、契約書に定めた日）。空なら差し引かない。
--   2026-12-01 からの送金（カメラマン契約 第4条の定額ルール。js/data.js の PAYOUT_FIXED_FROM）は撮影日を問わず、
--   tax_deduction_from に関係なく、未登録なら「未登録者の報酬額」との差額を差し引く（tax_deduction_from は使わなくなった）。
-- どちらも運営だけが変更する（本人用の update 権限には含めない）。
alter table photographers add column if not exists invoice_number text;
alter table photographers add column if not exists tax_deduction_from date;
alter table photographers drop constraint if exists photographers_invoice_number_format;
alter table photographers add constraint photographers_invoice_number_format
  check (invoice_number is null or invoice_number ~ '^T[0-9]{13}$') not valid;
-- 送金を記録したときに差し引いた額（旧ルールは消費税相当額、定額ルールは未登録者の額との差）。振込額＝報酬 − この額 − 源泉徴収額。
alter table bookings add column if not exists payout_tax_deduction int not null default 0;

-- 予約時に、利用規約・プライバシーポリシー・キャンセルポリシーへの同意にチェックした日時
-- （/api/checkout/create-session が記録する。同意がないと決済に進めない）。
alter table bookings add column if not exists terms_agreed_at timestamptz;

-- プランの説明に「一眼」を明記（2026年11月）。標準の説明のままの行だけを書き換えるので、
-- カメラマンが独自に変えた説明には触れず、何度実行しても安全。
-- 過去の予約（bookings.plan_description）は、予約時の内容のまま残す。
update plans set description = '45分・一眼20枚納品'
  where name = 'スタンダード' and description = '45分・20枚納品';
update plans set description = '45分・一眼20枚納品＋スマホ用5枚'
  where name = 'スタンダードプラス' and description = '45分・20枚納品＋スマホ用5枚';
update plans set description = '45分・一眼10枚納品'
  where name = '結婚相談所' and description = '45分・10枚納品';

-- スマホプランの説明を「スマホ20枚納品」と分かりやすく（2026年11月）。標準の説明のままの行だけを
-- 書き換えるので、カメラマンが独自に変えた説明には触れず、何度実行しても安全。
update plans set description = '45分・スマホ20枚納品'
  where name = 'スマホプラン' and description = '45分・20枚納品・スマホ撮影';

-- ============================================================
-- チャットの送信取り消し（2026年11月）
-- 取り消せるのは、カメラマン本人（自分が送ったメッセージ）と運営（すべて）だけ。
-- お客様は取り消せない。メッセージの行は残し、本文を空にして deleted_at を入れる
-- （お客様・カメラマンの画面には「送信を取り消しました」と出る）。
-- 何度実行しても安全。
-- ============================================================
alter table messages add column if not exists deleted_at timestamptz;

-- 運営がチャットを閲覧できるようにする（運営画面から取り消すため）。
drop policy if exists "messages: ops read" on messages;
create policy "messages: ops read" on messages
  for select using (is_ops());

-- 本文だけを消す専用の関数。messages に update ポリシーは作らない
-- （作ると、本文の書き換えもできてしまうため）。
create or replace function retract_message(p_message_id uuid)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  m messages%rowtype;
begin
  select * into m from messages where id = p_message_id;
  if not found then
    raise exception 'message not found';
  end if;
  if not (is_ops() or (m.sender_role = 'pro' and m.sender_id = auth.uid())) then
    raise exception 'not allowed';
  end if;
  update messages set text = '', deleted_at = now()
    where id = p_message_id and deleted_at is null;
end;
$$;

revoke all on function retract_message(uuid) from public, anon;
grant execute on function retract_message(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 当日・撮影後のオプション追加（納品前まで）。1回の追加＝1回のカード決済。
-- 支払いが済むと、Stripe の webhook が予約（bookings.options / options_total / total_price、
-- 撮影延長なら duration_min / end_time）に反映する。領収書・返金はこの行の決済ごと。
-- 書き込みはすべてサーバー（service_role）。ブラウザは読むだけ（お客様は自分の分、
-- カメラマンは自分の予約の分、運営はすべて）。
create table if not exists booking_addons (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  client_id uuid not null references auth.users(id) on delete cascade,
  options jsonb not null default '[]'::jsonb,   -- [{ key, label, price, qty? }]
  extend_count int not null default 0,
  amount int not null,
  status text not null default 'pending_payment' check (status in ('pending_payment', 'paid', 'canceled')),
  stripe_checkout_session_id text,
  stripe_payment_intent_id text,
  stripe_charge_id text,
  refunded_amount int not null default 0,
  stripe_refund_id text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists booking_addons_booking_idx on booking_addons (booking_id);
create index if not exists booking_addons_pi_idx on booking_addons (stripe_payment_intent_id);

alter table booking_addons enable row level security;
revoke insert, update, delete on booking_addons from anon, authenticated;
drop policy if exists "booking_addons: read" on booking_addons;
create policy "booking_addons: read" on booking_addons
  for select using (
    client_id = auth.uid()
    or booking_id in (select b.id from bookings b join photographers p on p.id = b.photographer_id where p.profile_id = auth.uid())
    or is_ops()
  );

-- ---------------------------------------------------------------------------
-- メールの送信記録（予約に関するお客様・カメラマンへのメール）。運営画面の予約カードに
-- 「予約確定 ✓ 12/1 10:02」「納品 ✕ 送信失敗」のように出す。お客様へのメールが送れなかったときは、
-- 運営にもメールで知らせる（functions/_lib/email.js）。書き込みはサーバー（service_role）だけ、
-- 読めるのは運営だけ。宛先のメールアドレスは残さない（予約から分かるため）。
create table if not exists email_log (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references bookings(id) on delete cascade,
  kind text not null,                 -- confirmed / canceled / delivered / addon / message など
  recipient_role text not null check (recipient_role in ('customer', 'photographer')),
  status text not null check (status in ('sent', 'failed', 'skipped')),
  subject text,
  error text,
  provider_id text,                   -- Resend のメールID（Resend の管理画面で探すとき用）
  created_at timestamptz not null default now()
);
create index if not exists email_log_booking_idx on email_log (booking_id, created_at);

alter table email_log enable row level security;
revoke insert, update, delete on email_log from anon, authenticated;
drop policy if exists "email_log: ops read" on email_log;
create policy "email_log: ops read" on email_log for select using (is_ops());

-- ---------------------------------------------------------------------------
-- 異性スタッフ写真セレクトの担当スタッフ（セレクト専用のアカウント）と、その報酬。
-- 運営画面「異性セレクトのスタッフ」でアカウントを作る（/api/staff/create）。スタッフは
-- pro-login.html からログインして staff.html で、自分と異性のお客様の納品済み写真から
-- おすすめ3枚を選んで送る。初めて送ったとき、報酬（js/data.js の STAFF_PICK_REWARD）が
-- 報酬の受取先のカメラマン（payee_photographer_id）に付き、そのカメラマンの月次の報酬と一緒に
-- 振り込む（送った日の月末締め・翌月25日払い。運営画面「カメラマンへの送金」・報酬明細に出る）。
-- 書き込みはサーバー（service_role）だけ。
alter table profiles drop constraint if exists profiles_role_check;
alter table profiles add constraint profiles_role_check check (role in ('client', 'photographer', 'ops', 'staff'));

create table if not exists staff_pickers (
  profile_id uuid primary key references profiles(id) on delete cascade,
  name text not null,
  gender text not null check (gender in ('male', 'female')),
  payee_photographer_id text references photographers(id) on delete set null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table staff_pickers enable row level security;
revoke insert, update, delete on staff_pickers from anon, authenticated;
drop policy if exists "staff_pickers: read" on staff_pickers;
create policy "staff_pickers: read" on staff_pickers
  for select using (profile_id = auth.uid() or is_ops());

-- おすすめを送った人（スタッフのアカウント。運営が送った分は空）。
alter table bookings add column if not exists staff_pick_by uuid references profiles(id) on delete set null;

create table if not exists staff_pick_rewards (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references bookings(id) on delete cascade,
  order_number text,                    -- 明細に出す注文番号（受取先のカメラマンは他人の予約を読めないため写しておく）
  staff_profile_id uuid references profiles(id) on delete set null,
  payee_photographer_id text not null references photographers(id),
  amount int not null,
  picked_at timestamptz not null default now(),
  payout_status text not null default 'pending' check (payout_status in ('pending', 'released')),
  payout_released_at timestamptz,
  payout_withholding int not null default 0,
  payout_note text,
  created_at timestamptz not null default now()
);
create index if not exists staff_pick_rewards_payee_idx on staff_pick_rewards (payee_photographer_id, picked_at);

alter table staff_pick_rewards enable row level security;
revoke insert, update, delete on staff_pick_rewards from anon, authenticated;
drop policy if exists "staff_pick_rewards: read" on staff_pick_rewards;
create policy "staff_pick_rewards: read" on staff_pick_rewards
  for select using (
    staff_profile_id = auth.uid()
    or payee_photographer_id in (select p.id from photographers p where p.profile_id = auth.uid())
    or is_ops()
  );

-- ============================================================
-- 服装コーディネート（オプション。js/data.js の COORDINATE_OPTION_KEY）
-- ============================================================
-- 外部のコーディネーター（profiles.role = 'coordinator'）が、依頼者と専用のチャットで撮影用のコーデを提案する。
-- 担当は運営が予約ごとに割り当てる。コーディネーターの画面は coordinator.html（pro-login.html からログイン）。
-- 以下のテーブルは、すべてサーバー（functions/api/coordinate/*、service role）からだけ読み書きする
-- （ブラウザから直接は読めない。口座番号やお客様とのやり取りを守るため）。
alter table profiles drop constraint if exists profiles_role_check;
alter table profiles add constraint profiles_role_check check (role in ('client', 'photographer', 'ops', 'staff', 'coordinator'));

create table if not exists coordinators (
  profile_id uuid primary key references profiles(id) on delete cascade,
  name text not null,
  active boolean not null default true,
  -- 報酬の振込先（本人がコーディネーターの画面で登録する）
  bank_name text,
  branch_name text,
  account_type text check (account_type in ('ordinary', 'checking')),
  account_number text,
  account_holder_name text,
  bank_updated_at timestamptz,
  created_at timestamptz not null default now()
);
alter table coordinators enable row level security;
revoke all on coordinators from anon, authenticated;

-- 予約ごとの担当（運営が割り当てる）と、提案が完了した日時（完了後は返金しない。js/data.js の cancellationQuote）。
alter table bookings add column if not exists coordinator_id uuid references profiles(id) on delete set null;
alter table bookings add column if not exists coordinator_assigned_at timestamptz;
alter table bookings add column if not exists coordinate_done_at timestamptz;

-- コーデのチャット（依頼者・担当コーディネーター。画像は Storage の coordinate バケットに置き、image_path にパスを入れる）。
create table if not exists coord_messages (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  sender_role text not null check (sender_role in ('client', 'coordinator')),
  sender_id uuid references profiles(id) on delete set null,
  text text not null default '',
  image_path text,
  created_at timestamptz not null default now()
);
create index if not exists coord_messages_booking_idx on coord_messages (booking_id, created_at);
alter table coord_messages enable row level security;
revoke all on coord_messages from anon, authenticated;

-- チャットのお知らせ（メール・LINE）を、同じ予約・相手には10分に1通までにするための記録。
create table if not exists coord_message_notifications (
  booking_id uuid not null references bookings(id) on delete cascade,
  recipient text not null check (recipient in ('client', 'coordinator')),
  last_sent_at timestamptz not null,
  primary key (booking_id, recipient)
);
alter table coord_message_notifications enable row level security;
revoke all on coord_message_notifications from anon, authenticated;

-- コーディネーターの報酬（提案を「完了」にしたとき1件 COORDINATE_REWARD。完了月末締め・翌月25日払い）。
create table if not exists coordinate_rewards (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references bookings(id) on delete cascade,
  order_number text,
  coordinator_profile_id uuid not null references profiles(id),
  amount int not null,
  completed_at timestamptz not null default now(),
  payout_status text not null default 'pending' check (payout_status in ('pending', 'released')),
  payout_released_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists coordinate_rewards_coordinator_idx on coordinate_rewards (coordinator_profile_id, completed_at);
alter table coordinate_rewards enable row level security;
revoke all on coordinate_rewards from anon, authenticated;

-- チャットの画像の置き場所（非公開。サーバーが期限つきのリンクを発行して見せる）。1枚5MBまで。
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('coordinate', 'coordinate', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- 予約画面の「PhotoMatchを何で知りましたか？」（任意）。値は js/data.js の REFERRAL_SOURCES の key。
-- 売上管理（ops-sales）で月ごとに集計する。
alter table bookings add column if not exists referral_source text;

-- ---------------------------------------------------------------------------
-- 撮影後のアンケート（js/data.js の SURVEYS）。1予約につき delivery（納品後）と day30（撮影から30日後）を1件ずつ。
-- 回答できるのは予約したお客様（納品済み・キャンセルでない予約）。読めるのはお客様・担当カメラマン・運営。
create table if not exists surveys (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  kind text not null check (kind in ('delivery', 'day30')),
  answers jsonb not null default '{}'::jsonb,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (booking_id, kind)
);
alter table surveys enable row level security;
drop policy if exists "surveys: read" on surveys;
create policy "surveys: read" on surveys for select to authenticated using (
  is_ops() or booking_id in (
    select id from bookings
    where client_id = auth.uid()
       or photographer_id in (select id from photographers where profile_id = auth.uid())
  )
);
drop policy if exists "surveys: client insert" on surveys;
create policy "surveys: client insert" on surveys for insert to authenticated with check (
  booking_id in (select id from bookings where client_id = auth.uid() and status not in ('canceled', 'pending_payment') and delivered_at is not null)
);
drop policy if exists "surveys: client update" on surveys;
create policy "surveys: client update" on surveys for update to authenticated
  using (booking_id in (select id from bookings where client_id = auth.uid()))
  with check (booking_id in (select id from bookings where client_id = auth.uid()));
grant select, insert, update on surveys to authenticated;

-- 撮影から30日後のアンケートの案内メールを送った日時（1予約1回）。
alter table bookings add column if not exists survey30_mailed_at timestamptz;

-- 30日後のアンケートの案内を、毎日10:00（日本時間）に送る（/api/surveys/remind）。
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron')
     and exists (select 1 from pg_available_extensions where name = 'pg_net') then
    create extension if not exists pg_cron with schema pg_catalog;
    create extension if not exists pg_net with schema extensions;
    perform cron.schedule(
      'photomatch-survey-remind',
      '0 1 * * *',
      $job$select net.http_post(
        url := 'https://photo-match.jp/api/surveys/remind',
        headers := '{"Content-Type": "application/json"}'::jsonb,
        body := '{}'::jsonb
      )$job$
    );
  end if;
end
$$;

-- ============================================================
-- お客様メモ（カメラマン用）と、新規・リピートの判別
-- ============================================================
-- 予約の連絡先（customer_contact = 「メール / 電話番号」）の電話番号から、表記ゆれをそろえた判別用の番号を自動で作る。
-- 全角の数字を半角に、数字と + 以外を消し、+81 は 0 に（例：「０９０-1234-5678」「+81 90 1234 5678」→ 09012345678）。
-- 同じ番号の予約（キャンセルを除く）を数えて「新規」「リピート（◯回目）」を出す（functions/api/customer-notes.js）。
alter table bookings add column if not exists phone_key text generated always as (
  nullif(regexp_replace(regexp_replace(
    translate(split_part(coalesce(customer_contact, ''), ' / ', 2), '０１２３４５６７８９＋', '0123456789+'),
    '[^0-9+]', '', 'g'), '^\+81', '0'), '')
) stored;
create index if not exists bookings_phone_key_idx on bookings (phone_key);

-- 予約ごとのメモ。担当カメラマンが書き、同じお客様（同じ電話番号）を次に担当するカメラマンが参考に見る。
-- お客様には見せない。ブラウザからは直接読めず、サーバー（functions/api/customer-notes.js、service role）だけが読み書きする。
create table if not exists customer_notes (
  booking_id uuid primary key references bookings(id) on delete cascade,
  photographer_id text references photographers(id) on delete set null,
  note text not null default '',
  updated_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table customer_notes enable row level security;
revoke all on customer_notes from anon, authenticated;

-- ============================================================
-- 受け付けるプランの表示・非表示（カメラマンごと）
-- ============================================================
-- 運営画面の「カメラマンの掲載管理」で、プランごとに受け付ける／受け付けないを切り替える
-- （/api/plans/active。例：スマホプランだけを撮るカメラマン）。false のプランは、
-- プロフィール・予約画面・空き枠一覧（プランを選んで来たとき）に出ず、決済でも断る。
-- 既存のプランはすべて true（受付中）で始まる。書き換えは service_role（運営の API）だけ。
alter table plans add column if not exists is_active boolean not null default true;

-- ============================================================
-- コーデのチャットの状態（はじめの質問の回答・運営による終了）
-- ============================================================
-- intake：依頼者が「はじめの質問」に答えた内容（js/data.js の COORD_INTAKE_FIELDS の key）。
-- stopped_at：運営がチャットを終了した日時（入っているあいだは、どちらも送れない。再開すると null）。
-- サーバー（functions/api/coordinate/*、service role）からだけ読み書きする。
-- この表がまだ無いあいだは、チャットは今までどおり使える（質問と終了のボタンだけ出ない）。
create table if not exists coord_chats (
  booking_id uuid primary key references bookings(id) on delete cascade,
  intake jsonb,
  intake_at timestamptz,
  stopped_at timestamptz,
  stopped_by uuid references profiles(id) on delete set null,
  stop_message text,
  created_at timestamptz not null default now()
);
alter table coord_chats enable row level security;
revoke all on coord_chats from anon, authenticated;
