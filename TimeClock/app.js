const firebaseConfig = {
  apiKey: "AIzaSyBWpY0HKWmHhZLpgbfX4aja9jMu7kQ24Oo",
  authDomain: "chiwen1989-1.firebaseapp.com",
  databaseURL: "https://chiwen1989-1-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "chiwen1989-1",
  storageBucket: "chiwen1989-1.firebasestorage.app",
  messagingSenderId: "418637060347",
  appId: "1:418637060347:web:c4369195ba68a11f65385e"
};
const fbReady = typeof firebase !== 'undefined';
if (fbReady) firebase.initializeApp(firebaseConfig);
const auth = fbReady ? firebase.auth() : null;
const ALLOWED_EMAILS = new Set(['chiwen1989@gmail.com']);
const CACHE_KEY = 'daKaLocalTimes';
const PENDING_KEY = 'daKaPending'; // 尚未上傳的變更 { id: 'set' | 刪除時間 }

const TYPE_KEYS = ['commute', 'work', 'shopping', 'event'];

// ============================================================
// 語言與深淺色（預設：繁體中文、深色）
// ============================================================

const TEXT = {
  'zh-Hant': {
    appTitle: 'Da Ka - 打卡', exportCsv: '匯出 CSV', thisWeekRange: '本週', thisMonth: '本月', lastMonth: '上月', allTime: '全部', date: '日期', weekdayName: '星期', workTotal: '工作時數合計', outTotal: '外出時間合計', nothingExport: '這段期間沒有記錄', workHours: '今日工作', outHours: '今日外出', thisWeek: '本週', changeType: '更換類型', changed: '已修改', memo: '備忘', memoHint: '記點什麼…', add: '新增', memoEmpty: '還沒有備忘', close: '關閉', markDone: '標為完成', markUndone: '標為未完成', reorder: '拖曳排序', weekday: i => '週' + '日一二三四五六'[i],
    commute: '通勤', work: '工作', shopping: '購物', event: '事件', unknown: '未知', all: '全部',
    leave: '出門', home: '返家',
    more: '更多', login: '登入同步', logout: '登出', clear: '清除全部',
    toLight: '淺色模式', toDark: '深色模式', otherLang: 'English',
    editTitle: '修改記錄', durHours: '計時（小時）', durMinutes: '計時（分鐘）', durStops: '計時中：修改時長會停止計時', time: '時間', type: '類型', cancel: '取消', save: '儲存',
    loginHint: '登入後可在多個裝置間同步記錄', password: '密碼', signIn: '登入', loginFailed: '登入失敗：',
    running: '進行中的計時', filter: '依類型篩選', note: '備註', editEntry: '修改時間或類型',
    start: '計時', stop: '停止', remove: '刪除', counting: '計時中', timed: '計時',
    today: '今天', yesterday: '昨天', count: n => `${n} 筆`, todayCount: n => `今天 ${n} 筆`,
    emptyType: '這個類型還沒有記錄', empty: '還沒有記錄，點下方按鈕開始打卡',
    local: '本機・未登入', syncFailed: '同步失敗', offline: n => `離線・${n} 筆待上傳`, syncing: '同步中…', synced: '已同步',
    recorded: '已記錄', addNote: '寫備註', undo: '復原', undone: '已復原', deleted: '已刪除',
    confirmClear: (n, cloud) => `確定清除全部 ${n} 筆記錄？${cloud ? '（雲端也會一併刪除）' : '（只清除這台裝置）'}`,
    cleared: n => `已清除 ${n} 筆`, nothing: '目前沒有記錄',
    noFirebase: 'Firebase 無法載入，目前只能離線使用', denied: '未授權的帳號拒絕存取：'
  },
  en: {
    appTitle: 'Da Ka', exportCsv: 'Export CSV', thisWeekRange: 'This week', thisMonth: 'This month', lastMonth: 'Last month', allTime: 'All', date: 'Date', weekdayName: 'Day', workTotal: 'Total work', outTotal: 'Total time out', nothingExport: 'No entries in this period', workHours: 'Work today', outHours: 'Out today', thisWeek: 'This week', changeType: 'Change type', changed: 'Changed', memo: 'Memo', memoHint: 'Jot something down…', add: 'Add', memoEmpty: 'No memos yet', close: 'Close', markDone: 'Mark done', markUndone: 'Mark not done', reorder: 'Drag to reorder', weekday: i => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i],
    commute: 'Commute', work: 'Work', shopping: 'Shop', event: 'Event', unknown: 'Other', all: 'All',
    leave: 'Leave', home: 'Home',
    more: 'More', login: 'Sign in to sync', logout: 'Sign out', clear: 'Clear all',
    toLight: 'Light mode', toDark: 'Dark mode', otherLang: '繁體中文',
    editTitle: 'Edit entry', durHours: 'Timed (hours)', durMinutes: 'Timed (minutes)', durStops: 'Timer running: changing the duration stops it', time: 'Time', type: 'Type', cancel: 'Cancel', save: 'Save',
    loginHint: 'Sign in to sync entries across devices', password: 'Password', signIn: 'Sign in', loginFailed: 'Sign-in failed: ',
    running: 'Running timers', filter: 'Filter by type', note: 'Note', editEntry: 'Edit time or type',
    start: 'Timer', stop: 'Stop', remove: 'Delete', counting: 'Timing', timed: 'Timed',
    today: 'Today', yesterday: 'Yesterday', count: n => `${n} ${n === 1 ? 'entry' : 'entries'}`, todayCount: n => `${n} today`,
    emptyType: 'No entries of this type yet', empty: 'No entries yet. Tap a button below.',
    local: 'Local only', syncFailed: 'Sync failed', offline: n => `Offline · ${n} pending`, syncing: 'Syncing…', synced: 'Synced',
    recorded: 'Recorded', addNote: 'Add note', undo: 'Undo', undone: 'Undone', deleted: 'Deleted',
    confirmClear: (n, cloud) => `Clear all ${n} entries? ${cloud ? '(Cloud data is deleted too)' : '(This device only)'}`,
    cleared: n => `Cleared ${n}`, nothing: 'No entries',
    noFirebase: 'Firebase failed to load. Offline only.', denied: 'Account not authorized: '
  }
};

let lang = localStorage.getItem('daKaLang') === 'en' ? 'en' : 'zh-Hant';
let theme = localStorage.getItem('daKaTheme') === 'light' ? 'light' : 'dark';

function t(key, ...args) {
  const value = TEXT[lang][key];
  return typeof value === 'function' ? value(...args) : value;
}

const typeName = type => t(type === 'memo' || TYPE_KEYS.includes(type) ? type : 'unknown');

// 線條圖示（24x24）
const ICONS = {
  leave: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',
  home: '<path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/>',
  commute: '<path d="M4 8h13M14 4l4 4-4 4M20 16H7M10 12l-4 4 4 4"/>',
  work: '<path d="M4 8h16v11H4zM9 8V5h6v3M4 13h16"/>',
  shopping: '<path d="M5 8h14l-1 12H6zM9 10V7a3 3 0 0 1 6 0v3"/>',
  event: '<path d="M6 21V4M6 5h12l-3 4 3 4H6"/>',
  all: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  unknown: '<circle cx="12" cy="12" r="8"/>',
  play: '<path class="solid" d="M8 5l11 7-11 7z"/>',
  stop: '<path class="solid" d="M7 7h10v10H7z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  moon: '<path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"/>',
  memo: '<path d="M5 4h14v16H5zM8 9h8M8 13h8M8 17h5"/>',
  more: '<path stroke-width="3" d="M5 12h.01M12 12h.01M19 12h.01"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  grip: '<path stroke-width="3" d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>'
};

function icon(name) {
  const span = document.createElement('span');
  span.className = 'icon';
  span.setAttribute('aria-hidden', 'true');
  span.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[name] || ICONS.unknown}</svg>`; // 固定字串，無使用者輸入
  return span;
}

function applyTheme() {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = theme === 'light' ? '#fbfaf7' : '#171716';
  const label = t(theme === 'light' ? 'toDark' : 'toLight');
  $('themeBtn').replaceChildren(icon(theme === 'light' ? 'moon' : 'sun'));
  $('themeBtn').setAttribute('aria-label', label);
  $('themeBtn').title = label;
}

function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('appTitle');
  document.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = t(node.dataset.i18n); });
  document.querySelectorAll('[data-i18n-label]').forEach(node => { node.setAttribute('aria-label', t(node.dataset.i18nLabel)); });
  document.querySelectorAll('[data-i18n-ph]').forEach(node => { node.placeholder = t(node.dataset.i18nPh); });
  $('langBtn').replaceChildren(icon('globe'), el('span', '', lang === 'en' ? '中' : 'EN'));
  $('langBtn').setAttribute('aria-label', t('otherLang'));
  $('langBtn').title = t('otherLang');
  applyTheme();
}

const $ = id => document.getElementById(id);

// ============================================================
// 狀態
// ============================================================

let times = load(CACHE_KEY, []).map(normalize);
// 舊版沒有 pending 紀錄：把本機資料全部視為待上傳（沿用「本機優先」的合併方式）
let pending = load(PENDING_KEY, null) || Object.fromEntries(times.map(e => [e.id, 'set']));
let remoteRef = null;
let connectedRef = null;
let synced = false;       // 連線中且收到雲端最新資料後才可以寫入
let syncError = false;
let filter = 'all';
const openDays = new Map(); // 日期 -> 是否展開
const noteTimers = {};
let composing = false;    // 中文輸入法組字中，不可重繪
let renderQueued = false;
let dragging = false;     // 拖曳排序中，不可重繪

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function normalize(item) {
  const type = item.type || 'work';
  const note = item.note || '';
  return {
    id: item.id || newId(),
    t: Number(item.t) || Date.now(),
    type,
    note,
    // 舊記錄沒有 trip、dur，只在這裡從備註讀一次
    trip: type === 'commute' ? item.trip || tripFromNote(note) : null,
    startTime: item.startTime ? Number(item.startTime) : null,
    dur: item.dur != null ? Number(item.dur) : durFromNote(note),
    m: Number(item.m) || 0, // 最後修改時間
    done: !!item.done,      // 備忘：已完成
    order: Number(item.order) || Number(item.t) || Date.now() // 備忘排序，大的在上
  };
}

function tripFromNote(note) {
  return ['leave', 'home'].find(k => [TEXT['zh-Hant'][k], TEXT.en[k]].some(w => note.startsWith(w))) || null;
}

// 舊版把計時時長寫在備註裡
function durFromNote(note) {
  let total = 0;
  for (const [, h, m, s] of note.matchAll(/(?:計時|Timed) (\d+):(\d\d):(\d\d)/g)) {
    total += (h * 3600 + m * 60 + Number(s)) * 1000;
  }
  return total;
}

// 寫到雲端的欄位
const payload = item => item
  ? { t: item.t, type: item.type, note: item.note, trip: item.trip, startTime: item.startTime, dur: item.dur, m: item.m,
      done: item.done || null, order: item.type === 'memo' ? item.order : null }
  : null;

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function persist() {
  localStorage.setItem(CACHE_KEY, JSON.stringify(times));
  localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
}

const find = id => times.find(e => e.id === id);

// 備忘錄和打卡記錄存在同一份資料（type: 'memo'），沿用同一套同步與離線處理
const records = () => times.filter(e => e.type !== 'memo');
const memos = () => times.filter(e => e.type === 'memo').sort((a, b) => a.done - b.done || b.order - a.order);

// ============================================================
// 同步（逐筆寫入，不會整包覆蓋其他裝置的資料）
// ============================================================

function save(id, { delay = 0 } = {}) {
  const item = find(id);
  if (item) item.m = Date.now();
  pending[id] = item ? 'set' : Date.now();
  persist();
  clearTimeout(noteTimers[id]);
  if (delay) noteTimers[id] = setTimeout(() => upload(id), delay);
  else upload(id);
}

function upload(id) {
  if (!synced || !navigator.onLine || !pending[id]) return;
  const item = find(id);
  const data = payload(item);
  const sent = JSON.stringify(data);
  const ref = remoteRef.child(id);
  (data ? ref.set(data) : ref.remove())
    .then(() => {
      // 上傳期間如果又改過，保留 pending
      if (JSON.stringify(payload(find(id))) === sent) delete pending[id];
      syncError = false;
      persist();
      renderSync();
    })
    .catch(err => {
      console.error('同步失敗:', err);
      syncError = true;
      renderSync();
    });
  renderSync();
}

function applyRemote(data) {
  const merged = new Map(Object.entries(data || {}).map(([id, item]) => [id, normalize({ ...item, id })]));
  // 尚未上傳的本機變更與雲端比較，較晚修改的勝出
  for (const [id, op] of Object.entries(pending)) {
    const local = find(id);
    const remoteTime = merged.get(id)?.m || 0;
    if (op !== 'set') {
      // 舊版存的是 'del'，沒有時間，視為刪除勝出
      if (remoteTime > (op === 'del' ? Infinity : op)) delete pending[id];
      else merged.delete(id);
    } else if (local && local.m >= remoteTime) merged.set(id, local);
    else delete pending[id];
  }
  times = [...merged.values()];
  persist();
}

// 斷線時停止監聽與寫入；重新連上後先取得雲端最新資料，再補傳
function connect(uid) {
  disconnect();
  remoteRef = firebase.database().ref(`users/${uid}/times`);
  connectedRef = firebase.database().ref('.info/connected');
  connectedRef.on('value', snapshot => {
    if (snapshot.val()) listen();
    else pause();
  });
}

function listen() {
  if (!remoteRef) return;
  remoteRef.off('value');
  remoteRef.on('value', snapshot => {
    applyRemote(snapshot.val());
    syncError = false;
    if (!synced) {
      synced = true;
      Object.keys(pending).forEach(upload);
    }
    render();
  }, err => {
    console.error('Firebase 讀取失敗:', err);
    syncError = true;
    renderSync();
  });
}

function pause() {
  if (remoteRef) remoteRef.off('value');
  synced = false;
  renderSync();
}

function disconnect() {
  if (connectedRef) connectedRef.off('value');
  if (remoteRef) remoteRef.off('value');
  connectedRef = null;
  remoteRef = null;
  synced = false;
  syncError = false;
}

// ============================================================
// 記錄操作
// ============================================================

function addEntry(type, trip = null) {
  const note = trip ? t(trip) : '';
  const item = normalize({ type, note, trip });
  times.push(item);
  openDays.set(dayKey(item.t), true);
  if (filter !== 'all' && filter !== type) filter = 'all';
  save(item.id);
  render();

  const label = `${t('recorded')} ${typeName(type)}${note ? '・' + note : ''} ${hhmm(item.t)}`;
  const actions = [[t('undo'), () => removeEntry(item.id, false)]];
  if (type !== 'commute') {
    actions.unshift(
      [t('addNote'), () => focusNote(item.id)],
      [t('start'), () => toggleTimer(item.id)]
    );
  }
  toast(label, actions);
}

function removeEntry(id, undoable = true) {
  const item = find(id);
  if (!item) return;
  times = times.filter(e => e.id !== id);
  save(id);
  render();
  if (!undoable) return toast(t('undone'));
  toast(`${t('deleted')} ${typeName(item.type)} ${hhmm(item.t)}`, [[t('undo'), () => {
    times.push(item);
    save(id);
    render();
  }]]);
}

function clearAll() {
  if (!confirm(t('confirmClear', records().length, !!remoteRef))) return;
  const removed = records();
  times = memos();
  if (remoteRef) removed.forEach(e => save(e.id));
  else removed.forEach(e => delete pending[e.id]);
  persist();
  render();
  toast(t('cleared', removed.length), [[t('undo'), () => {
    times = times.concat(removed);
    removed.forEach(e => save(e.id));
    render();
  }]]);
}

function toggleTimer(id) {
  const item = find(id);
  if (!item) return;
  if (item.startTime) {
    item.dur += Date.now() - item.startTime;
    item.startTime = null;
  } else {
    item.startTime = Date.now();
  }
  save(id);
  render();
}

function focusNote(id) {
  const item = find(id);
  if (!item) return;
  openDays.set(dayKey(item.t), true);
  render();
  const input = document.querySelector(`.note[data-id="${id}"]`);
  if (input) {
    input.scrollIntoView({ block: 'center' });
    input.focus();
  }
}

// ============================================================
// 格式
// ============================================================

const pad = n => String(n).padStart(2, '0');

function dayKey(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function hhmm(ms) {
  const d = new Date(ms);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function duration(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
}

function dayTitle(key) {
  const [y, m, d] = key.split('-').map(Number);
  const weekday = t('weekday', new Date(y, m - 1, d).getDay());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (key === dayKey(Date.now())) return `${t('today')} ${m}/${d} ${weekday}`;
  if (key === dayKey(yesterday)) return `${t('yesterday')} ${m}/${d} ${weekday}`;
  return `${key} ${weekday}`;
}

// ============================================================
// 時數統計
// ============================================================

// 工作時數＝工作記錄的計時（含進行中），依打卡日期歸屬
function workByDay(now) {
  const days = {};
  records().filter(e => e.type === 'work').forEach(e => {
    const key = dayKey(e.t);
    days[key] = (days[key] || 0) + e.dur + (e.startTime ? now - e.startTime : 0);
  });
  return days;
}

// 外出時間＝出門到下一次返家（超過 24 小時視為漏打卡）；今天還沒返家就算到現在
function outByDay(now) {
  const days = {};
  const add = (from, to) => { days[dayKey(from)] = (days[dayKey(from)] || 0) + (to - from); };
  let left = null;
  records().filter(e => e.type === 'commute').sort((a, b) => a.t - b.t).forEach(e => {
    const kind = kindOf(e);
    if (kind === 'leave') left = e.t;
    if (kind === 'home' && left !== null) {
      if (e.t - left < 864e5) add(left, e.t);
      left = null;
    }
  });
  if (left !== null && left < now && dayKey(left) === dayKey(now)) add(left, now);
  return days;
}

function hm(ms) {
  const minutes = Math.floor(ms / 60000);
  return `${Math.floor(minutes / 60)}:${pad(minutes % 60)}`;
}

function renderStats() {
  const now = Date.now();
  const today = dayKey(now);
  const monday = new Date();
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
  const weekStart = dayKey(monday);
  const week = days => Object.entries(days)
    .filter(([key]) => key >= weekStart && key <= today)
    .reduce((sum, [, ms]) => sum + ms, 0);

  $('stats').replaceChildren(...[['work', 'workHours', workByDay(now)], ['commute', 'outHours', outByDay(now)]].map(([type, label, days]) => {
    const card = el('div', `stat ${type}`);
    const title = el('span', 'stat-title');
    title.append(icon(type === 'work' ? 'clock' : 'leave'), el('span', '', t(label)));
    const value = el('b', '', hm(days[today] || 0));
    card.append(title, value, el('small', '', `${t('thisWeek')} ${hm(week(days))}`));
    return card;
  }));
}

// ============================================================
// CSV 匯出
// ============================================================

// 回傳 [檔名用字串, 日期是否在範圍內]
function exportRange(range) {
  const now = new Date();
  if (range === 'week') {
    const from = new Date(now);
    from.setDate(now.getDate() - (now.getDay() + 6) % 7);
    const to = new Date(from);
    to.setDate(from.getDate() + 6);
    const [a, b] = [dayKey(from), dayKey(to)];
    return [`week-${a}`, key => key >= a && key <= b];
  }
  if (range === 'month' || range === 'lastMonth') {
    const month = dayKey(new Date(now.getFullYear(), now.getMonth() - (range === 'lastMonth' ? 1 : 0), 1)).slice(0, 7);
    return [month, key => key.startsWith(month)];
  }
  return [`all-${dayKey(now)}`, () => true];
}

function csvCell(value) {
  let text = String(value);
  if (/^(?:[=+@]|-(?=\S))/.test(text)) text = `'${text}`; // 避免 Excel 把備註當公式執行
  return `"${text.replace(/"/g, '""')}"`;
}

function buildCsv(inRange) {
  const now = Date.now();
  const entries = records().filter(e => inRange(dayKey(e.t))).sort((a, b) => a.t - b.t);
  if (!entries.length) return null;

  const rows = [['date', 'weekdayName', 'time', 'type', 'note', 'timed'].map(k => t(k))];
  for (const e of entries) {
    const kind = kindOf(e);
    const spent = e.dur + (e.startTime ? now - e.startTime : 0);
    rows.push([
      dayKey(e.t),
      t('weekday', new Date(e.t).getDay()),
      hhmm(e.t),
      kind === 'leave' || kind === 'home' ? t(kind) : typeName(e.type),
      e.type === 'commute' ? stripTrip(e.note) : e.note,
      spent ? hm(spent) : ''
    ]);
  }
  const total = days => Object.entries(days).filter(([key]) => inRange(key)).reduce((sum, [, ms]) => sum + ms, 0);
  rows.push([], [t('workTotal'), '', '', '', '', hm(total(workByDay(now)))], [t('outTotal'), '', '', '', '', hm(total(outByDay(now)))]);

  // 開頭的 BOM 讓 Excel 用 UTF-8 讀中文
  return '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

function download(name, content) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportCsv(range) {
  const [name, inRange] = exportRange(range);
  const csv = buildCsv(inRange);
  $('exportDialog').close();
  if (!csv) return toast(t('nothingExport'));
  download(`timeclock-${name}.csv`, csv);
}

// ============================================================
// 畫面
// ============================================================

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(className, text, onClick) {
  const node = el('button', className, text);
  node.type = 'button';
  node.onclick = onClick;
  return node;
}

function groupByDay(items) {
  const groups = new Map();
  [...items].sort((a, b) => b.t - a.t).forEach(item => {
    const key = dayKey(item.t);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  });
  return [...groups];
}

function render() {
  if (composing || dragging) { renderQueued = true; return; }

  // 重繪後保留正在輸入的游標位置
  const active = document.activeElement;
  const focus = active?.classList.contains('note')
    ? { id: active.dataset.id, start: active.selectionStart, end: active.selectionEnd }
    : null;

  renderRunning();
  renderStats();
  renderMemos();
  renderFilters();
  renderLog();
  renderSync();

  if (focus) {
    const input = document.querySelector(`.note[data-id="${focus.id}"]`);
    if (input) {
      input.focus({ preventScroll: true });
      input.setSelectionRange(focus.start, focus.end);
    }
  }
}

function renderRunning() {
  $('running').replaceChildren(...times.filter(e => e.startTime).map(item => {
    const card = el('div', `running-card ${item.type} ${kindOf(item)}`);
    const info = el('div', 'running-info');
    info.append(
      el('span', 'running-label', `${t('counting')}・${typeName(item.type)}${item.note ? '・' + item.note : ''}`),
      timerSpan(item)
    );
    const stop = button('btn stop', '', () => toggleTimer(item.id));
    stop.append(icon('stop'), el('span', '', t('stop')));
    const mark = icon('clock');
    mark.classList.add('running-icon');
    card.append(mark, info, stop);
    return card;
  }));
}

function timerSpan(item) {
  const span = el('span', 'timer', duration(Date.now() - item.startTime));
  span.dataset.start = item.startTime;
  return span;
}

// ============================================================
// 備忘錄
// ============================================================

function renderMemos() {
  const list = memos();
  const open = list.filter(e => !e.done).length; // 角標只算未完成
  $('memoCount').textContent = open;
  $('memoCount').hidden = !open;
  if (!list.length) {
    $('memoList').replaceChildren(el('p', 'memo-empty', t('memoEmpty')));
    return;
  }
  $('memoList').replaceChildren(...list.map(memoRow));
  growMemos();
}

function memoRow(item) {
  const row = el('div', `memo${item.done ? ' done' : ''}`);
  row.dataset.id = item.id;

  const check = button('memo-check', '', () => toggleDone(item.id));
  check.append(icon('check'));
  check.setAttribute('aria-pressed', item.done);
  check.setAttribute('aria-label', t(item.done ? 'markUndone' : 'markDone'));

  const text = el('textarea', 'note');
  text.rows = 1;
  text.value = item.note;
  text.dataset.id = item.id;
  text.setAttribute('aria-label', t('memo'));
  text.oninput = () => {
    grow(text);
    const current = find(item.id);
    if (!current) return;
    current.note = text.value;
    save(item.id, { delay: 700 });
  };
  const body = el('div', 'memo-body');
  // 多行輸入框顯示不出刪除線，完成的改用純文字（取消勾選即可再編輯）
  body.append(item.done ? el('div', 'memo-text', item.note) : text, el('small', '', memoTime(item.t)));

  const grip = button('memo-grip', '', null);
  grip.append(icon('grip'));
  grip.setAttribute('aria-label', t('reorder'));
  grip.title = t('reorder');
  grip.onpointerdown = e => { e.stopPropagation(); startDrag(e, row); };
  row.onpointerdown = e => pressMemo(e, row);
  row.oncontextmenu = e => { if (e.target !== document.activeElement) e.preventDefault(); }; // 長按不跳選單
  grip.onkeydown = e => { // 鍵盤也能排序
    const up = e.key === 'ArrowUp';
    if (!up && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const other = up ? row.previousElementSibling : row.nextElementSibling;
    if (!sameGroup(row, other)) return;
    other[up ? 'before' : 'after'](row);
    dropMemo(row);
    document.querySelector(`.memo[data-id="${item.id}"] .memo-grip`)?.focus();
  };

  const del = button('btn round delete', '', () => removeEntry(item.id));
  del.append(icon('trash'));
  del.setAttribute('aria-label', t('remove'));

  row.append(check, body, del, grip);
  return row;
}

function memoTime(ms) {
  const d = new Date(ms);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (dayKey(ms) === dayKey(Date.now())) return `${t('today')} ${hhmm(ms)}`;
  if (dayKey(ms) === dayKey(yesterday)) return `${t('yesterday')} ${hhmm(ms)}`;
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

// 輸入框隨內容長高
function grow(box) {
  box.style.height = 'auto';
  box.style.height = `${box.scrollHeight + 2}px`;
}

function growMemos() {
  if (!$('memoPanel').hidden) document.querySelectorAll('#memoList textarea').forEach(grow);
}

function toggleDone(id) {
  const item = find(id);
  if (!item) return;
  item.done = !item.done;
  save(id);
  render();
}

// 未完成和已完成各自排序
const sameGroup = (a, b) => !!b && a.classList.contains('done') === b.classList.contains('done');

let longPressed = false; // 這次觸控是否已變成長按拖曳

// 長按卡片任一處開始拖曳；先移動代表要捲動或選字，取消長按
function pressMemo(e, row) {
  // 按鈕照常點擊；正在編輯的文字保留系統的長按選字
  if (e.button > 0 || !e.isPrimary || e.target.closest('button') || e.target === document.activeElement) return;
  const cancel = () => {
    clearTimeout(timer);
    window.removeEventListener('pointermove', moved);
    window.removeEventListener('pointerup', cancel);
    window.removeEventListener('pointercancel', cancel);
  };
  const moved = ev => { if (Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) > 8) cancel(); };
  const timer = setTimeout(() => {
    cancel();
    if (!row.isConnected) return;
    longPressed = true;
    document.activeElement?.blur();
    window.getSelection().removeAllRanges();
    startDrag(e, row);
  }, 400);
  window.addEventListener('pointermove', moved);
  window.addEventListener('pointerup', cancel);
  window.addEventListener('pointercancel', cancel);
}

// 拖曳時移動其他列，被拖的那列留在原節點上
function startDrag(e, row) {
  if (dragging || e.button > 0) return; // 第二根手指不另開拖曳
  e.preventDefault();
  dragging = true;
  row.classList.add('dragging');
  const list = $('memoList');

  const move = ev => {
    if (ev.pointerId !== e.pointerId) return;
    const box = list.getBoundingClientRect();
    if (ev.clientY < box.top + 30) list.scrollTop -= 12;
    if (ev.clientY > box.bottom - 30) list.scrollTop += 12;
    const middle = node => { const r = node.getBoundingClientRect(); return r.top + r.height / 2; };
    while (sameGroup(row, row.previousElementSibling) && ev.clientY < middle(row.previousElementSibling)) row.after(row.previousElementSibling);
    while (sameGroup(row, row.nextElementSibling) && ev.clientY > middle(row.nextElementSibling)) row.before(row.nextElementSibling);
  };
  const end = ev => {
    if (ev.type !== 'blur' && ev.pointerId !== e.pointerId) return;
    window.removeEventListener('blur', end);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', end);
    window.removeEventListener('pointercancel', end);
    dragging = false;
    renderQueued = false;
    row.classList.remove('dragging');
    dropMemo(row);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
  window.addEventListener('blur', end); // 切走視窗時收不到放開事件
}

// 依放下位置的上下鄰居算新順序，只需寫入這一筆
function dropMemo(row) {
  const item = find(row.dataset.id);
  const near = node => sameGroup(row, node) ? find(node.dataset.id)?.order : undefined;
  const above = near(row.previousElementSibling);
  const below = near(row.nextElementSibling);
  const fits = (above === undefined || item?.order < above) && (below === undefined || item?.order > below);
  if (item && !fits) {
    item.order = above === undefined ? below + 1 : below === undefined ? above - 1 : (above + below) / 2;
    save(item.id);
    // 反覆插在同一處會用完小數精度，這時整組重新編號
    if ((above !== undefined && item.order >= above) || (below !== undefined && item.order <= below)) {
      const now = Date.now();
      [...row.parentNode.children].forEach((node, i) => {
        const memo = find(node.dataset.id);
        if (!memo) return;
        memo.order = now - i * 1000;
        save(memo.id);
      });
    }
  }
  render();
}

function addMemo(e) {
  e.preventDefault();
  const note = $('memoInput').value.trim();
  if (!note) return;
  const item = normalize({ type: 'memo', note });
  times.push(item);
  $('memoInput').value = '';
  save(item.id);
  render();
}

function setMemoOpen(open) {
  $('memoPanel').hidden = !open;
  $('memoBtn').setAttribute('aria-expanded', open);
  if (!open) return;
  growMemos();
  $('memoInput').focus();
}

// 篩選鈕兼今日統計
function renderFilters() {
  const today = dayKey(Date.now());
  const todays = records().filter(e => dayKey(e.t) === today);
  const chips = ['all', ...TYPE_KEYS].map(type => {
    const count = type === 'all' ? todays.length : todays.filter(e => e.type === type).length;
    const chip = button(`chip ${type}`, '', () => { filter = type; render(); });
    chip.append(icon(type), el('span', '', t(type)));
    chip.setAttribute('aria-pressed', filter === type);
    chip.title = t('todayCount', count);
    chip.append(el('b', '', count));
    return chip;
  });
  $('filters').replaceChildren(...chips);
}

function renderLog() {
  const visible = filter === 'all' ? records() : records().filter(e => e.type === filter);
  const groups = groupByDay(visible);

  if (!groups.length) {
    $('log').replaceChildren(el('p', 'empty',
      t(records().length ? 'emptyType' : 'empty')));
    return;
  }

  $('log').replaceChildren(...groups.map(([key, items]) => {
    const section = el('section', 'day');
    const open = openDays.get(key) ?? (key === dayKey(Date.now()) || filter !== 'all');

    const head = el('div', 'day-head');
    const toggle = button('day-toggle', `${open ? '▾' : '▸'} ${dayTitle(key)}`, () => {
      openDays.set(key, !open);
      render();
    });
    toggle.setAttribute('aria-expanded', open);
    toggle.append(el('small', '', t('count', items.length)));
    head.append(
      toggle
    );
    section.append(head);

    if (open) section.append(...items.map(entryRow));
    return section;
  }));
}

function entryRow(item) {
  const row = el('article', `entry ${item.type}${item.startTime ? ' active' : ''}`);

  const badge = button(`badge ${kindOf(item)}`, '', () => openEdit(item.id));
  badge.append(icon(kindOf(item)));
  badge.setAttribute('aria-label', t('changeType'));
  badge.title = t('changeType');

  const time = button('time', hhmm(item.t), () => openEdit(item.id));
  time.title = t('editEntry');
  const tag = button('tag', `${typeName(item.type)} ▾`, () => openEdit(item.id));
  const meta = el('div', 'meta');
  meta.append(time, tag);

  const note = el('input', 'note');
  note.type = 'text';
  note.placeholder = t('note');
  note.setAttribute('aria-label', t('note'));
  note.value = item.note;
  note.dataset.id = item.id;
  note.oninput = () => {
    const current = find(item.id);
    if (!current) return;
    current.note = note.value;
    save(item.id, { delay: 700 });
  };
  note.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) note.blur(); };

  const timer = button(`btn round ${item.startTime ? 'stop' : 'start'}`, '', () => toggleTimer(item.id));
  timer.append(icon(item.startTime ? 'stop' : 'play'));
  timer.setAttribute('aria-label', t(item.startTime ? 'stop' : 'start'));
  timer.title = timer.getAttribute('aria-label');

  const del = button('btn round delete', '', () => removeEntry(item.id));
  del.append(icon('trash'));
  del.setAttribute('aria-label', t('remove'));
  del.title = t('remove');

  row.append(badge, meta, note, timer, del);
  if (item.startTime) row.append(timerSpan(item));
  else if (item.dur) row.append(el('span', 'timer total', `${t('timed')} ${duration(item.dur)}`));
  return row;
}

function renderSync() {
  const waiting = Object.keys(pending).length;
  let text = t('local');
  let state = 'local';
  if (remoteRef) {
    if (syncError) [text, state] = [t('syncFailed'), 'error'];
    else if (!navigator.onLine) [text, state] = [t('offline', waiting), 'busy'];
    else if (!synced || waiting) [text, state] = [t('syncing'), 'busy'];
    else [text, state] = [t('synced'), 'ok'];
  }
  $('syncBtn').textContent = text;
  $('syncBtn').dataset.state = state;
}

// ============================================================
// 提示列（取代彈窗）
// ============================================================

let toastTimer = null;

function toast(message, actions = []) {
  const box = $('toast');
  box.replaceChildren(
    el('span', '', message),
    ...actions.map(([label, run]) => button('toast-action', label, () => { box.hidden = true; run(); }))
  );
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { box.hidden = true; }, 6000);
}

// ============================================================
// 編輯時間／類型（忘記打卡時可補正）
// ============================================================

let editingId = null;
let editingMinutes = 0; // 開啟視窗時的計時分鐘數，用來判斷有沒有改

// 可選的類型：通勤分成出門／返家
const CHOICES = ['leave', 'home', 'work', 'shopping', 'event'];

function kindOf(item) {
  return item.type === 'commute' ? item.trip || 'commute' : item.type;
}

// 去掉通勤自動填的「出門／返家」，使用者自己打的字保留
function stripTrip(note) {
  const words = [TEXT['zh-Hant'].leave, TEXT['zh-Hant'].home, TEXT.en.leave, TEXT.en.home];
  return note.replace(new RegExp(`^(${words.join('|')})( \\| |$)`), '');
}

// 換類型時，一併換掉「出門／返家」
function retype(item, choice) {
  const rest = item.type === 'commute' ? stripTrip(item.note) : item.note;
  const isTrip = choice === 'leave' || choice === 'home';
  item.type = isTrip ? 'commute' : choice;
  item.trip = isTrip ? choice : null;
  item.note = isTrip ? [t(choice), rest].filter(Boolean).join(' | ') : rest;
}

function openEdit(id) {
  const item = find(id);
  if (!item) return;
  editingId = id;
  $('editTime').value = `${dayKey(item.t)}T${hhmm(item.t)}`;
  editingMinutes = Math.floor((item.dur + (item.startTime ? Date.now() - item.startTime : 0)) / 60000);
  $('editHours').value = Math.floor(editingMinutes / 60);
  $('editMinutes').value = editingMinutes % 60;
  $('editRunningHint').hidden = !item.startTime;
  $('editTypes').replaceChildren(...CHOICES.map(choice => {
    const trip = choice === 'leave' || choice === 'home';
    const btn = button(`type-choice ${trip ? 'commute ' : ''}${choice}`, '', () => {
      if (!$('editForm').reportValidity()) return;
      saveEdit(choice);
      $('editDialog').close();
    });
    btn.append(icon(choice), el('span', '', t(choice)));
    btn.setAttribute('aria-pressed', choice === kindOf(item));
    return btn;
  }));
  $('editDialog').showModal();
}

function saveEdit(choice) {
  const item = find(editingId);
  if (!item) return;
  const before = { t: item.t, type: item.type, note: item.note, trip: item.trip, dur: item.dur, startTime: item.startTime };
  const value = $('editTime').value;
  // 時間沒改就保留原本的秒數
  if (value !== `${dayKey(item.t)}T${hhmm(item.t)}`) item.t = new Date(value).getTime();
  if (choice && choice !== kindOf(item)) retype(item, choice);
  // 時長沒改就保留秒數，計時中的也繼續跑
  const minutes = Number($('editHours').value) * 60 + Number($('editMinutes').value);
  if (minutes !== editingMinutes) {
    item.dur = minutes * 60000;
    item.startTime = null;
  }
  if (Object.keys(before).every(key => item[key] === before[key])) return;
  openDays.set(dayKey(item.t), true);
  if (filter !== 'all') filter = item.type;
  save(item.id);
  render();
  toast(`${t('changed')} ${typeName(item.type)} ${hhmm(item.t)}`, [[t('undo'), () => {
    const current = find(item.id);
    if (!current) return;
    Object.assign(current, before);
    save(item.id);
    render();
  }]]);
}

// ============================================================
// 登入
// ============================================================

function openLogin() {
  if (!fbReady) return toast(t('noFirebase'));
  $('loginError').textContent = '';
  $('loginDialog').showModal();
}

async function doLogin(e) {
  e.preventDefault();
  const submit = e.target.querySelector('[type="submit"]');
  submit.disabled = true;
  $('loginError').textContent = '';
  try {
    await auth.signInWithEmailAndPassword($('loginEmail').value.trim(), $('loginPass').value);
    e.target.reset();
    $('loginDialog').close();
  } catch (err) {
    $('loginError').textContent = t('loginFailed') + err.message;
  } finally {
    submit.disabled = false;
  }
}

function onAuth(user) {
  const allowed = !!user && ALLOWED_EMAILS.has((user.email || '').trim().toLowerCase());
  if (user && !allowed) {
    toast(t('denied') + (user.email || t('unknown')));
    auth.signOut();
  }
  if (allowed) connect(user.uid);
  else disconnect();
  $('loginBtn').hidden = allowed;
  $('logoutBtn').hidden = !allowed;
  renderSync();
}

// ============================================================
// 初始化
// ============================================================

function tick() {
  const now = new Date();
  $('clock').textContent = `${now.getMonth() + 1}/${now.getDate()} ${t('weekday', now.getDay())} ${hhmm(now)}`;
  renderStats();
  document.querySelectorAll('.timer[data-start]').forEach(node => {
    node.textContent = duration(Date.now() - Number(node.dataset.start));
  });
}

function setMenu(open) {
  $('menu').hidden = !open;
  $('menuBtn').setAttribute('aria-expanded', open);
}

function init() {
  document.querySelectorAll('[data-icon]').forEach(node => node.replaceWith(icon(node.dataset.icon)));
  applyLang();
  $('themeBtn').onclick = () => {
    theme = theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('daKaTheme', theme);
    applyTheme();
  };
  $('langBtn').onclick = () => {
    lang = lang === 'en' ? 'zh-Hant' : 'en';
    localStorage.setItem('daKaLang', lang);
    $('toast').hidden = true;
    applyLang();
    render();
    tick();
  };

  $('punchbar').addEventListener('click', e => {
    const btn = e.target.closest('.punch');
    if (btn) addEntry(btn.dataset.type, btn.dataset.note);
  });

  $('memoBtn').onclick = () => setMemoOpen($('memoPanel').hidden);
  $('memoForm').addEventListener('submit', addMemo);
  // 拖曳中不捲動清單；長按放開後不要再觸發點擊或叫出鍵盤
  $('memoList').addEventListener('touchstart', () => { longPressed = false; }, { passive: true });
  $('memoList').addEventListener('touchmove', e => { if (dragging) e.preventDefault(); }, { passive: false });
  $('memoList').addEventListener('touchend', e => { if (longPressed) e.preventDefault(); }, { passive: false });
  // 用 ?. 是因為網路慢時可能暫時配到舊版 index.html
  $('memoClose')?.addEventListener('click', () => { setMemoOpen(false); $('memoBtn').focus(); });
  window.addEventListener('resize', growMemos);
  $('memoPanel').addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.isComposing) return;
    setMemoOpen(false);
    $('memoBtn').focus();
  });
  $('menuBtn').onclick = () => setMenu($('menu').hidden);
  document.addEventListener('click', e => {
    if (!e.target.closest('#menuBtn')) setMenu(false);
  });
  $('exportBtn').onclick = () => $('exportDialog').showModal();
  document.querySelectorAll('[data-range]').forEach(btn => {
    btn.onclick = () => exportCsv(btn.dataset.range);
  });
  $('clearBtn').onclick = () => records().length ? clearAll() : toast(t('nothing'));
  $('loginBtn').onclick = openLogin;
  $('logoutBtn').onclick = () => auth.signOut();
  $('syncBtn').onclick = () => { if (!remoteRef) openLogin(); };
  $('loginForm').addEventListener('submit', doLogin);
  $('editForm').addEventListener('submit', () => saveEdit());
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.onclick = () => btn.closest('dialog').close();
  });

  document.addEventListener('compositionstart', () => { composing = true; });
  document.addEventListener('compositionend', () => {
    composing = false;
    if (renderQueued) {
      renderQueued = false;
      setTimeout(render); // 等輸入框的 input 事件先寫入
    }
  });

  // 桌機快捷鍵 1–5
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.target.closest('input, select, textarea, dialog')) return;
    document.querySelectorAll('.punch')[Number(e.key) - 1]?.click();
  });

  // 瀏覽器比 Firebase 更早知道斷網；恢復時強制重新連線
  window.addEventListener('offline', pause);
  window.addEventListener('online', () => {
    if (remoteRef) {
      firebase.database().goOffline();
      firebase.database().goOnline();
    }
    renderSync();
  });
  // 另一個分頁改了資料
  window.addEventListener('storage', e => {
    if (e.key !== CACHE_KEY && e.key !== PENDING_KEY) return;
    times = load(CACHE_KEY, []).map(normalize);
    pending = load(PENDING_KEY, {});
    render();
  });

  render();
  tick();
  setInterval(tick, 1000);
  if (auth) auth.onAuthStateChanged(onAuth);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(err => console.error('離線支援啟用失敗:', err));
  }
}

init();
