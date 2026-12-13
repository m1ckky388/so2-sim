// =========================================================
// SUPABASE CONFIG
// =========================================================
const SUPABASE_URL = 'https://qlleywehdqxhlseqwpvn.supabase.co';
const SUPABASE_KEY = 'sb_publishable_yITIYxy9RnhXIUR8b9nZwg_7HctWuA5';

let sb = null;
try {
  if (window.supabase && typeof window.supabase.createClient === 'function') {
    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  }
} catch (e) {}

// =========================================================
// SHOP CATALOG (Exact items & prices from screenshots)
// =========================================================
const ASSETS = {
  case:     "assets/case_tactical.jpg",
  box:      "assets/box_wooden.jpg",
  graffiti: "assets/graffiti_pack.jpg",
  sticker:  "assets/sticker_pack.jpg"
};

const SHOP_TOP = [
  { id: 'fable_case',     name: '"Fable" Case',          price: 100, curr: 'G', kind: 'case',     filter: 'hue-rotate(0deg)' },
  { id: 'empire_case',    name: '"Empire" Case',         price: 100, curr: 'G', kind: 'case',     filter: 'hue-rotate(65deg) saturate(1.1)' },
  { id: 'revenge_case',   name: '"Revenge" Case',        price: 100, curr: 'G', kind: 'case',     filter: 'hue-rotate(-32deg) saturate(1.25)' },
  { id: 'chameleon_case', name: '"Chameleon" Case',      price: 100, curr: 'G', kind: 'case',     filter: 'hue-rotate(115deg) saturate(1.2)' },
  { id: 'vibe_graf',      name: '"Vibe" Graffiti Pack',  price: 20,  curr: 'G', kind: 'graffiti', filter: 'hue-rotate(0deg)' },
  { id: 'splash_graf',    name: '"Splash" Graffiti Pack',price: 20,  curr: 'G', kind: 'graffiti', filter: 'hue-rotate(95deg)' },
  { id: 'flow_graf',      name: '"Flow" Graffiti Pack',  price: 20,  curr: 'G', kind: 'graffiti', filter: 'hue-rotate(185deg)' }
];

const SHOP_BOTTOM = [
  { id: 'fable_box',     name: '"Fable" Box',           price: 100, curr: 'C', kind: 'box',     filter: 'brightness(1.0)' },
  { id: 'empire_box',    name: '"Empire" Box',          price: 100, curr: 'C', kind: 'box',     filter: 'brightness(1.05) contrast(1.04)' },
  { id: 'revenge_box',   name: '"Revenge" Box',         price: 100, curr: 'C', kind: 'box',     filter: 'brightness(0.95) saturate(1.1)' },
  { id: 'chameleon_box', name: '"Chameleon" Box',       price: 100, curr: 'C', kind: 'box',     filter: 'brightness(1.02) sepia(0.1)' },
  { id: 'joy_stick',     name: '"Joy" Sticker Pack',    price: 60,  curr: 'G', kind: 'sticker', filter: 'hue-rotate(-40deg)' },
  { id: 'rainbow_stick', name: '"Rainbow" Sticker Pack',price: 60,  curr: 'G', kind: 'sticker', filter: 'hue-rotate(0deg)' },
  { id: 'shine_stick',   name: '"Shine" Sticker Pack',  price: 60,  curr: 'G', kind: 'sticker', filter: 'hue-rotate(110deg)' }
];

const state = {
  loggedIn: false,
  authMode: 'login',
  user: null,
  profile: { id: 'local', username: 'Имя профиля', gold: 1030.97, silver: 40, is_admin: true },
  profiles: [],
  hasSilverColumn: true,
  skins: [
    { id: 1, weapon: 'AKR', name: 'Treasure Hunter', rarity: 'legendary', current_price: 240.00 },
    { id: 2, weapon: 'M9 Bayonet', name: 'Dragon Glass', rarity: 'arcane', current_price: 2800.00 },
    { id: 3, weapon: 'AWM', name: 'Sport V2', rarity: 'legendary', current_price: 320.00 }
  ],
  inventory: [],
  listings: [],
  section: 'home',
  armoryTab: 'inventory',
  shopSub: 'store',
  sellTarget: null
};

function fmtGold(n) { return Number(n || 0).toFixed(2); }
function fmtSilver(n) { return Math.floor(Number(n || 0)).toString(); }

function getLocalVal(k, fallback) {
  try {
    const v = localStorage.getItem(k);
    return v === null ? fallback : Number(v);
  } catch (e) { return fallback; }
}
function setLocalVal(k, v) {
  try { localStorage.setItem(k, String(v)); } catch (e) {}
}

function showToast(msg) {
  const wrap = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast-item';
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

// =========================================================
// NAVIGATION
// =========================================================
function switchSection(sec) {
  state.section = sec;
  ['home', 'profile', 'armory', 'games', 'settings'].forEach(s => {
    document.getElementById('sec-' + s).classList.toggle('hidden', s !== sec);
  });
  document.querySelectorAll('.side-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.section === sec);
  });
}

function switchArmory(tab) {
  state.armoryTab = tab;
  ['inventory', 'shop', 'market'].forEach(t => {
    document.getElementById('armory-' + t).classList.toggle('hidden', t !== tab);
  });
  document.querySelectorAll('.so2-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.armory === tab);
  });
}

function switchShopSub(sub) {
  state.shopSub = sub;
  ['store', 'promos', 'code'].forEach(s => {
    document.getElementById('shop-' + s).classList.toggle('hidden', s !== sub);
  });
  document.querySelectorAll('.so2-subtab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.shopsub === sub);
  });
}

// =========================================================
// RENDERING
// =========================================================
function renderAll() {
  const p = state.profile;
  document.getElementById('home-username').textContent = p.username || 'Имя профиля';
  document.getElementById('set-account-status').textContent = state.loggedIn
    ? `${p.username} (Supabase)`
    : 'Локальный режим (войди в аккаунт для сохранения в базе)';

  document.getElementById('auth-forms-box').classList.toggle('hidden', state.loggedIn);
  document.getElementById('logout-btn').classList.toggle('hidden', !state.loggedIn);
  document.getElementById('admin-box').classList.toggle('hidden', !p.is_admin);

  const gParts = fmtGold(p.gold).split('.');
  document.getElementById('top-gold').innerHTML = `${gParts[0]}<span class="curr-dec">.${gParts[1]}</span>`;
  document.getElementById('top-silver').textContent = fmtSilver(p.silver);
  document.getElementById('adm-gold-cur').textContent = fmtGold(p.gold);
  document.getElementById('adm-silver-cur').textContent = fmtSilver(p.silver);

  renderAdminUsers();
  renderInventory();
  renderMarket();
}

function renderShopGrid() {
  const makeCard = (item) => {
    const isGold = item.curr === 'G';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `shop-card ${isGold ? 'gold' : 'silver'}`;
    btn.innerHTML = `
      <div class="shop-title">${item.name}</div>
      <div class="shop-img-wrap">
        <img src="${ASSETS[item.kind]}" alt="${item.name}" style="filter:${item.filter};" />
      </div>
      <div class="shop-price">${item.curr} ${item.price}</div>
    `;
    btn.addEventListener('click', () => {
      document.getElementById('cstub-title').textContent = item.name;
      const img = document.getElementById('cstub-img');
      img.src = ASSETS[item.kind];
      img.style.filter = item.filter;
      document.getElementById('cstub-price').textContent = `${item.curr} ${item.price}`;
      document.getElementById('case-stub-modal').classList.remove('hidden');
    });
    return btn;
  };

  const top = document.getElementById('shop-row-top');
  const bot = document.getElementById('shop-row-bottom');
  top.innerHTML = '';
  bot.innerHTML = '';
  SHOP_TOP.forEach(i => top.appendChild(makeCard(i)));
  SHOP_BOTTOM.forEach(i => bot.appendChild(makeCard(i)));
}

function renderInventory() {
  const emptyEl = document.getElementById('inv-empty');
  const gridEl = document.getElementById('inv-grid');
  const items = state.inventory
    .map(inv => ({ inv, skin: state.skins.find(s => Number(s.id) === Number(inv.skin_id)) }))
    .filter(x => x.skin);

  if (items.length === 0) {
    emptyEl.classList.remove('hidden');
    gridEl.classList.add('hidden');
    return;
  }
  emptyEl.classList.add('hidden');
  gridEl.classList.remove('hidden');
  gridEl.innerHTML = '';

  items.forEach(({ inv, skin }) => {
    const price = Number(skin.current_price) * (inv.is_stattrack ? 1.5 : 1);
    const tile = document.createElement('div');
    tile.className = `skin-tile r-${skin.rarity}`;
    tile.innerHTML = `
      <div>
        <div style="font-size:10px;text-transform:uppercase;color:var(--r);font-weight:700;">${skin.rarity}${inv.is_stattrack ? ' · ST' : ''}</div>
        <div class="font-so2" style="font-size:15px;font-weight:600;margin-top:4px;">${skin.weapon}</div>
        <div style="font-size:12px;color:#cbd5e1;">${skin.name}</div>
        <div class="font-so2" style="font-size:14px;color:#e6ba6b;margin-top:6px;">G ${fmtGold(price)}</div>
      </div>
      <button type="button" class="so2-btn gold" style="height:28px;font-size:12px;">На рынок</button>
    `;
    tile.querySelector('button').addEventListener('click', () => {
      state.sellTarget = { inv, skin, price };
      document.getElementById('sell-title').textContent = `${skin.weapon} | ${skin.name}`;
      document.getElementById('sell-price-input').value = fmtGold(price);
      document.getElementById('sell-modal').classList.remove('hidden');
    });
    gridEl.appendChild(tile);
  });
}

function renderMarket() {
  const listEl = document.getElementById('market-list');
  const rows = state.listings
    .filter(l => l.status === 'active')
    .map(l => ({ l, skin: state.skins.find(s => Number(s.id) === Number(l.skin_id)) }))
    .filter(x => x.skin);

  listEl.innerHTML = '';
  if (rows.length === 0) {
    listEl.innerHTML = `<div class="center-msg" style="min-height:220px;">Список лотов пуст</div>`;
    return;
  }

  rows.forEach(({ l, skin }) => {
    const isMine = state.user && l.seller_id === state.user.id;
    const row = document.createElement('div');
    row.className = `market-row r-${skin.rarity}`;
    row.innerHTML = `
      <div>
        <div class="font-so2" style="font-size:15px;font-weight:600;">${l.is_stattrack ? '[ST] ' : ''}${skin.weapon} | ${skin.name}</div>
        <div style="font-size:11px;color:#94a3b8;">${l.is_bot ? '[BOT] ' : ''}${l.seller_name}</div>
      </div>
      <div class="row-flex">
        <div class="font-so2" style="font-size:16px;color:#e6ba6b;font-weight:600;">G ${fmtGold(l.price)}</div>
        <button type="button" class="so2-btn ${isMine ? 'subtle' : 'gold'}" style="height:30px;font-size:12px;">${isMine ? 'Снять' : 'Купить'}</button>
      </div>
    `;
    row.querySelector('button').addEventListener('click', () => isMine ? cancelListing(l) : buyListing(l, skin));
    listEl.appendChild(row);
  });
}

function renderAdminUsers() {
  const sel = document.getElementById('adm-user-select');
  const prev = sel.value;
  sel.innerHTML = '';
  const list = state.profiles.length ? state.profiles : [state.profile];
  list.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = `${p.username} — G ${fmtGold(p.gold)} | C ${fmtSilver(p.silver)}`;
    sel.appendChild(opt);
  });
  if (prev) sel.value = prev;
}

// =========================================================
// SUPABASE DATA & ACTIONS
// =========================================================
async function loadSupabaseData() {
  if (!sb || !state.user) return;
  try {
    const [profRes, skinsRes, invRes, listRes] = await Promise.all([
      sb.from('profiles').select('*').eq('id', state.user.id).single(),
      sb.from('skins').select('*').order('base_price'),
      sb.from('inventory').select('*').eq('user_id', state.user.id).order('obtained_at', { ascending: false }),
      sb.from('market_listings').select('*').eq('status', 'active').order('created_at', { ascending: false })
    ]);

    if (profRes.data) {
      state.profile = profRes.data;
      if (typeof state.profile.silver === 'undefined') {
        state.hasSilverColumn = false;
        state.profile.silver = getLocalVal('so2_silver_' + state.user.id, 40);
      } else {
        state.hasSilverColumn = true;
      }
    }
    if (skinsRes.data) state.skins = skinsRes.data;
    if (invRes.data) state.inventory = invRes.data;
    if (listRes.data) state.listings = listRes.data;

    if (state.profile.is_admin) {
      const allP = await sb.from('profiles').select('*').order('created_at');
      if (allP.data) {
        state.profiles = allP.data.map(p => ({
          ...p,
          silver: typeof p.silver === 'undefined' ? getLocalVal('so2_silver_' + p.id, 40) : p.silver
        }));
      }
    }
    renderAll();
  } catch (e) {
    showToast('Ошибка загрузки данных');
  }
}

async function handleAuth(e) {
  e.preventDefault();
  if (!sb) { showToast('Supabase недоступен'); return; }
  const email = document.getElementById('auth-email').value.trim();
  const password = document.getElementById('auth-password').value;
  const username = document.getElementById('auth-username').value.trim() || email.split('@')[0];

  try {
    if (state.authMode === 'register') {
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { username } } });
      if (error) throw error;
      if (!data.session) { showToast('Отключи Confirm email в Supabase'); return; }
      state.user = data.user;
      state.loggedIn = true;
      await loadSupabaseData();
      showToast('Аккаунт создан');
    } else {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      state.user = data.user;
      state.loggedIn = true;
      await loadSupabaseData();
      showToast('Вход выполнен');
    }
  } catch (err) {
    showToast(err.message || 'Ошибка авторизации');
  }
}

async function handleLogout() {
  if (sb) { try { await sb.auth.signOut(); } catch (e) {} }
  state.loggedIn = false;
  state.user = null;
  state.profile = {
    id: 'local',
    username: 'Имя профиля',
    gold: getLocalVal('so2_gold_local', 1030.97),
    silver: getLocalVal('so2_silver_local', 40),
    is_admin: true
  };
  state.profiles = [state.profile];
  renderAll();
  showToast('Выход выполнен');
}

async function adminGive(type, amount) {
  const amt = Number(amount);
  if (!amt) return;
  const targetId = document.getElementById('adm-user-select').value || state.profile.id;
  const list = state.profiles.length ? state.profiles : [state.profile];
  const target = list.find(p => p.id === targetId) || state.profile;

  if (type === 'gold') {
    const next = +(Number(target.gold || 0) + amt).toFixed(2);
    if (state.loggedIn && sb) {
      const { error } = await sb.from('profiles').update({ gold: next }).eq('id', target.id);
      if (error) { showToast('Ошибка выдачи голды'); return; }
      await loadSupabaseData();
    } else {
      target.gold = next;
      state.profile.gold = next;
      setLocalVal('so2_gold_local', next);
    }
    showToast(`Выдано +${fmtGold(amt)} G`);
  } else {
    const next = Math.max(0, Math.floor(Number(target.silver || 0) + amt));
    if (state.loggedIn && sb && state.hasSilverColumn) {
      const { error } = await sb.from('profiles').update({ silver: next }).eq('id', target.id);
      if (error) {
        state.hasSilverColumn = false;
        target.silver = next;
        state.profile.silver = next;
        setLocalVal('so2_silver_' + target.id, next);
      } else {
        await loadSupabaseData();
      }
    } else {
      target.silver = next;
      state.profile.silver = next;
      setLocalVal('so2_silver_' + target.id, next);
    }
    showToast(`Выдано +${fmtSilver(amt)} C`);
  }
  renderAll();
}

async function buyListing(l, skin) {
  if (!state.loggedIn || !sb) { showToast('Войди в аккаунт в Настройках для торговли'); return; }
  if (Number(state.profile.gold) < Number(l.price)) { showToast('Недостаточно голды'); return; }
  const next = +(Number(state.profile.gold) - Number(l.price)).toFixed(2);
  await Promise.all([
    sb.from('market_listings').update({ status: 'sold' }).eq('id', l.id),
    sb.from('profiles').update({ gold: next }).eq('id', state.user.id),
    sb.from('inventory').insert({ user_id: state.user.id, skin_id: skin.id, is_stattrack: l.is_stattrack })
  ]);
  await loadSupabaseData();
  showToast(`Куплен ${skin.weapon} | ${skin.name}`);
}

async function cancelListing(l) {
  if (!state.loggedIn || !sb) return;
  await Promise.all([
    sb.from('market_listings').update({ status: 'cancelled' }).eq('id', l.id),
    sb.from('inventory').insert({ user_id: state.user.id, skin_id: l.skin_id, is_stattrack: l.is_stattrack })
  ]);
  await loadSupabaseData();
  showToast('Лот снят');
}

async function confirmSell() {
  if (!state.sellTarget || !state.loggedIn || !sb) return;
  const { inv, skin } = state.sellTarget;
  const price = Number(document.getElementById('sell-price-input').value);
  if (!price || price < 0.05) return;
  await Promise.all([
    sb.from('market_listings').insert({
      skin_id: skin.id, seller_id: state.user.id, seller_name: state.profile.username,
      is_bot: false, is_stattrack: inv.is_stattrack, price: +price.toFixed(2), status: 'active'
    }),
    sb.from('inventory').delete().eq('id', inv.id)
  ]);
  document.getElementById('sell-modal').classList.add('hidden');
  state.sellTarget = null;
  await loadSupabaseData();
  showToast('Выставлено на рынок');
}

async function refreshMarket() {
  if (!state.loggedIn || !sb) { showToast('Войди в аккаунт в Настройках для обновления рынка'); return; }
  const { error } = await sb.rpc('market_tick');
  if (error) { showToast('Ошибка обновления рынка'); return; }
  await loadSupabaseData();
  showToast('Рынок обновлён');
}

// =========================================================
// INIT
// =========================================================
document.addEventListener('DOMContentLoaded', async () => {
  state.profile.gold = getLocalVal('so2_gold_local', 1030.97);
  state.profile.silver = getLocalVal('so2_silver_local', 40);
  state.profiles = [state.profile];

  renderShopGrid();
  renderAll();
  switchSection('home');
  switchArmory('inventory');
  switchShopSub('store');

  document.querySelectorAll('.side-btn').forEach(b => b.addEventListener('click', () => switchSection(b.dataset.section)));
  document.querySelectorAll('.so2-tab').forEach(b => b.addEventListener('click', () => switchArmory(b.dataset.armory)));
  document.querySelectorAll('.so2-subtab').forEach(b => b.addEventListener('click', () => switchShopSub(b.dataset.shopsub)));
  document.querySelectorAll('[data-stub]').forEach(b => b.addEventListener('click', () => showToast(b.dataset.stub)));
  document.querySelectorAll('[data-open-settings]').forEach(b => b.addEventListener('click', () => switchSection('settings')));

  document.getElementById('promo-apply-btn').addEventListener('click', () => {
    const v = document.getElementById('promo-input').value.trim();
    showToast(v ? 'Промокоды на доработке' : 'Введите промокод');
  });

  document.getElementById('cstub-close').addEventListener('click', () => document.getElementById('case-stub-modal').classList.add('hidden'));
  document.getElementById('sell-cancel').addEventListener('click', () => document.getElementById('sell-modal').classList.add('hidden'));
  document.getElementById('sell-confirm').addEventListener('click', confirmSell);
  document.getElementById('market-refresh-btn').addEventListener('click', refreshMarket);

  document.getElementById('auth-mode-login').addEventListener('click', () => {
    state.authMode = 'login';
    document.getElementById('auth-user-row').classList.add('hidden');
    document.getElementById('auth-submit').textContent = 'Войти';
  });
  document.getElementById('auth-mode-reg').addEventListener('click', () => {
    state.authMode = 'register';
    document.getElementById('auth-user-row').classList.remove('hidden');
    document.getElementById('auth-submit').textContent = 'Зарегистрироваться';
  });
  document.getElementById('auth-form').addEventListener('submit', handleAuth);
  document.getElementById('logout-btn').addEventListener('click', handleLogout);

  document.getElementById('adm-gold-btn').addEventListener('click', () => adminGive('gold', document.getElementById('adm-gold-input').value));
  document.getElementById('adm-silver-btn').addEventListener('click', () => adminGive('silver', document.getElementById('adm-silver-input').value));
  document.querySelectorAll('[data-qgold]').forEach(b => b.addEventListener('click', () => adminGive('gold', b.dataset.qgold)));
  document.querySelectorAll('[data-qsilver]').forEach(b => b.addEventListener('click', () => adminGive('silver', b.dataset.qsilver)));

  if (sb) {
    try {
      const { data } = await sb.auth.getSession();
      if (data && data.session && data.session.user) {
        state.user = data.session.user;
        state.loggedIn = true;
        await loadSupabaseData();
      }
    } catch (e) {}
  }
});
