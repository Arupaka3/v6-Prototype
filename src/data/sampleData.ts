import type { Receipt } from '../types';

function dateStr(daysAgo: number, hour: number, minute: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export const initialReceipts: Receipt[] = [
  { id: 'w1-1', amount: 1250, date: dateStr(2, 23, 15), storeName: 'セブンイレブン 習志野店', isImpulse: true, impulseReasons: ['深夜利用', '高額支出'], items: ['とんこつラーメン大盛', 'ポテトチップス', 'モンスターエナジー'] },
  { id: 'w1-2', amount: 320, date: dateStr(4, 12, 30), storeName: 'ファミリーマート 千葉大前店', isImpulse: false, impulseReasons: [], items: ['鮭おにぎり', '緑茶 500ml'] },
  { id: 'w1-3', amount: 580, date: dateStr(6, 8, 15), storeName: 'ローソン 津田沼駅前店', isImpulse: false, impulseReasons: [], items: ['サンドイッチミックス', 'ブレンドコーヒーL'] },
  { id: 'w2-1', amount: 480, date: dateStr(7, 23, 45), storeName: 'ローソン 津田沼駅前店', isImpulse: true, impulseReasons: ['深夜利用', 'ついで買い'], items: ['からあげクン レッド', 'チョコモナカジャンボ'] },
  { id: 'w2-2', amount: 890, date: dateStr(8, 22, 30), storeName: 'セブンイレブン 習志野店', isImpulse: true, impulseReasons: ['深夜利用', '高額支出'], items: ['カップそば', 'ストロングゼロ 500ml', 'チキン南蛮弁当'] },
  { id: 'w2-3', amount: 350, date: dateStr(9, 16, 15), storeName: 'ファミリーマート 千葉大前店', isImpulse: true, impulseReasons: ['ついで買い'], items: ['生カヌレケーキ', 'カフェラテM'] },
  { id: 'w2-4', amount: 620, date: dateStr(10, 19, 0), storeName: 'セブンイレブン 習志野店', isImpulse: false, impulseReasons: [], items: ['肉じゃが弁当', 'お茶'] },
  { id: 'w2-5', amount: 450, date: dateStr(11, 12, 30), storeName: 'ファミリーマート 千葉大前店', isImpulse: false, impulseReasons: [], items: ['ツナマヨおにぎり', 'サラダチキン'] },
  { id: 'w2-6', amount: 380, date: dateStr(11, 17, 45), storeName: 'ファミリーマート 千葉大前店', isImpulse: true, impulseReasons: ['1日複数回', 'ついで買い'], items: ['ファミチキ', 'レッドブル'] },
  { id: 'w2-7', amount: 210, date: dateStr(13, 8, 10), storeName: 'セブンイレブン 習志野店', isImpulse: false, impulseReasons: [], items: ['セブンカフェ ホットL'] },
  { id: 'w3-1', amount: 1100, date: dateStr(14, 1, 15), storeName: 'セブンイレブン 習志野店', isImpulse: true, impulseReasons: ['深夜利用', '高額支出'], items: ['蒙古タンメン中本カップ麺', 'ポテトチップス', 'モンスターエナジー', 'フライドチキン'] },
  { id: 'w3-2', amount: 520, date: dateStr(15, 23, 30), storeName: 'ローソン 津田沼駅前店', isImpulse: true, impulseReasons: ['深夜利用', 'ついで買い'], items: ['どらもっち', 'ゼロコーラ 500ml'] },
  { id: 'w3-3', amount: 720, date: dateStr(16, 12, 0), storeName: 'ファミリーマート 千葉大前店', isImpulse: false, impulseReasons: [], items: ['カルボナーラパスタ', '烏龍茶'] },
  { id: 'w3-4', amount: 300, date: dateStr(17, 15, 30), storeName: 'セブンイレブン 習志野店', isImpulse: true, impulseReasons: ['ついで買い'], items: ['シュークリーム', 'コーヒー'] },
  { id: 'w3-5', amount: 980, date: dateStr(18, 22, 15), storeName: 'ローソン 津田沼駅前店', isImpulse: true, impulseReasons: ['深夜利用', '高額支出'], items: ['ハンバーグ弁当', 'プレミアムロールケーキ', 'お茶'] },
  { id: 'w3-6', amount: 420, date: dateStr(19, 12, 15), storeName: 'ファミリーマート 千葉大前店', isImpulse: false, impulseReasons: [], items: ['海老マヨおにぎり', 'カップ味噌汁'] },
  { id: 'w3-7', amount: 350, date: dateStr(19, 18, 0), storeName: 'ファミリーマート 千葉大前店', isImpulse: true, impulseReasons: ['1日複数回', 'ついで買い'], items: ['ファミチキ', 'カフェラテ'] },
  { id: 'w3-8', amount: 550, date: dateStr(20, 8, 0), storeName: 'セブンイレブン 習志野店', isImpulse: false, impulseReasons: [], items: ['たまごサンド', '野菜生活'] },
];

const USER_ID = 'prototype-user-001';
const STORAGE_KEY = 'prototype_db';

export function seedIfNeeded() {
  if (localStorage.getItem(STORAGE_KEY)) return;

  const usageHistory = initialReceipts.map(r => ({
    id: r.id,
    user_id: USER_ID,
    store_name: r.storeName,
    amount: r.amount,
    items: { list: r.items || [], isImpulse: r.isImpulse, impulseReasons: r.impulseReasons || [] },
    used_at: r.date,
    created_at: r.date,
  }));

  const wishList = [
    { id: 'goal-1', user_id: USER_ID, name: 'Nintendo Switch', price: 32978, current_savings: 15000, created_at: dateStr(30, 10, 0) },
    { id: 'goal-2', user_id: USER_ID, name: 'AirPods Pro', price: 39800, current_savings: 5000, created_at: dateStr(20, 10, 0) },
    { id: 'goal-3', user_id: USER_ID, name: '新しいリュック', price: 8500, current_savings: 3200, created_at: dateStr(10, 10, 0) },
  ];

  const userSettings = [
    { user_id: USER_ID, monthly_base_savings: 5000, monthly_income: 150000, created_at: dateStr(30, 10, 0), updated_at: new Date().toISOString() },
  ];

  const badges = [
    { id: 'badge-1', user_id: USER_ID, badge_key: 'first_scan', unlocked_at: dateStr(20, 12, 0) },
    { id: 'badge-2', user_id: USER_ID, badge_key: 'cashless_expert', unlocked_at: dateStr(15, 12, 0) },
    { id: 'badge-3', user_id: USER_ID, badge_key: 'impulse_control', unlocked_at: dateStr(5, 12, 0) },
  ];

  const myItems = [
    { id: 'mi-1', user_id: USER_ID, name: '鮭おにぎり', category: 'おにぎり・パン', use_count: 8, created_at: dateStr(20, 12, 0) },
    { id: 'mi-2', user_id: USER_ID, name: 'ツナマヨおにぎり', category: 'おにぎり・パン', use_count: 5, created_at: dateStr(20, 12, 0) },
    { id: 'mi-3', user_id: USER_ID, name: 'サンドイッチミックス', category: 'おにぎり・パン', use_count: 4, created_at: dateStr(20, 12, 0) },
    { id: 'mi-4', user_id: USER_ID, name: 'ファミチキ', category: 'ホットスナック', use_count: 6, created_at: dateStr(20, 12, 0) },
    { id: 'mi-5', user_id: USER_ID, name: 'からあげクン レッド', category: 'ホットスナック', use_count: 3, created_at: dateStr(20, 12, 0) },
    { id: 'mi-6', user_id: USER_ID, name: 'サラダチキン', category: '惣菜・サラダ', use_count: 4, created_at: dateStr(20, 12, 0) },
    { id: 'mi-7', user_id: USER_ID, name: 'カフェラテM', category: '飲み物', use_count: 7, created_at: dateStr(20, 12, 0) },
    { id: 'mi-8', user_id: USER_ID, name: '緑茶 500ml', category: '飲み物', use_count: 5, created_at: dateStr(20, 12, 0) },
    { id: 'mi-9', user_id: USER_ID, name: 'モンスターエナジー', category: '飲み物', use_count: 3, created_at: dateStr(20, 12, 0) },
    { id: 'mi-10', user_id: USER_ID, name: 'ポテトチップス', category: 'その他', use_count: 4, created_at: dateStr(20, 12, 0) },
    { id: 'mi-11', user_id: USER_ID, name: '生カヌレケーキ', category: 'スイーツ', use_count: 2, created_at: dateStr(20, 12, 0) },
    { id: 'mi-12', user_id: USER_ID, name: 'カップそば', category: 'カップ麺', use_count: 2, created_at: dateStr(20, 12, 0) },
  ];

  const favoriteStores = [
    { id: 'fs-1', user_id: USER_ID, name: 'セブンイレブン 習志野店', created_at: dateStr(20, 12, 0) },
    { id: 'fs-2', user_id: USER_ID, name: 'ファミリーマート 千葉大前店', created_at: dateStr(20, 12, 0) },
    { id: 'fs-3', user_id: USER_ID, name: 'ローソン 津田沼駅前店', created_at: dateStr(20, 12, 0) },
  ];

  const profiles = [
    { id: USER_ID, display_name: 'デモユーザー', avatar_url: null },
  ];

  const streaks = [
    { user_id: USER_ID, current_streak: 2, best_streak: 5, last_convini_date: dateStr(2, 23, 15).slice(0, 10), updated_at: new Date().toISOString() },
  ];

  const db: Record<string, any[]> = {
    usage_history: usageHistory,
    wish_list: wishList,
    user_settings: userSettings,
    badges,
    my_items: myItems,
    favorite_stores: favoriteStores,
    profiles,
    streaks,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}
