/* RailGram — Core utilities, API client, router, theme, auth & autocomplete */
const $ = id => document.getElementById(id);

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const AppState = {
  user: null,
  stations: [],
  lastSearch: null,
  journeyFilter: '',
  currentView: 'home',
};

const VIEW_TITLES = {
  home: 'RailGram',
  search: 'Smart Train Search',
  planner: 'Deadline-First Journey Planner',
  delay: 'Delay Intelligence',
  status: 'Live Train Status',
  pnr: 'PNR Assistant',
  stations: 'Station Intelligence',
  assistant: 'AI Travel Assistant',
  journeys: 'My Journeys',
  budget: 'Travel Budget',
  groups: 'Group Travel',
  community: 'Travel Community',
  profile: 'Profile & Settings',
};

function todayISO() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function showToast(msg, duration = 2800) {
  const t = $('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.remove('show'), duration);
}

async function api(url, opts = {}) {
  try {
    const res = await fetch(url, {
      credentials: 'same-origin',
      ...opts,
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    });
    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await res.json() : {};
    if (!res.ok) {
      return { error: data.error || `Request failed (${res.status})`, status: res.status };
    }
    return data;
  } catch (err) {
    return { error: 'Network error. Please verify the RailGram server is running.', status: 0 };
  }
}

const jsonBody = (method, body) => ({ method, body: JSON.stringify(body) });

function toggleSidebar(open) {
  $('sidebar').classList.toggle('open', !!open);
  $('sidebarBackdrop').classList.toggle('open', !!open);
}

const LANG_COPY = {
  en: {brandTagline:'Every Railway Journey',navPlan:'PLAN',navHome:'Home',navSearch:'Smart Train Search',navPlanner:'Deadline Planner',navDelay:'Delay Intelligence',navTrack:'TRACK & EXPLORE',navStatus:'Live Train Status',navPnr:'PNR Assistant',navStations:'Station Intelligence',navAssistant:'AI Travel Assistant',navManage:'MANAGE & CONNECT',navJourneys:'My Journeys',navBudget:'Travel Budget',navGroups:'Group Travel',navCommunity:'Travel Community',navProfile:'Profile & Settings',scheduledMode:'Scheduled Timetable Mode',topPlanner:'Deadline Planner',heroKicker:'YOUR ALL-IN-ONE RAILWAY COMPANION',heroTitle:'Travel Smart<br/><span>with RailGram</span>',heroDescription:'Book · Track · Explore',findTrain:'Find a train',planArrival:'Plan around a deadline',trustSchedule:'Scheduled timetable clearly labelled',artTagline:'Book · Track · Explore',searchKicker:'START YOUR JOURNEY',searchHeading:'Where would you like to go?',from:'From',to:'To',fromPlaceholder:'Choose departure station',toPlaceholder:'Choose destination station',journeyDate:'Journey date',searchTrains:'Search trains',sampleRouteHint:'New to RailGram? Try a scheduled sample route.',sampleRouteLabel:'Pune → Mumbai sample',mobileSearch:'Search',mobilePlanner:'Planner',mobileProfile:'Profile'},
  hi: {brandTagline:'हर रेल यात्रा',navPlan:'योजना',navHome:'होम',navSearch:'ट्रेन खोजें',navPlanner:'समय योजना',navDelay:'देरी की जानकारी',navTrack:'ट्रैक करें और जानें',navStatus:'ट्रेन की स्थिति',navPnr:'PNR सहायक',navStations:'स्टेशन जानकारी',navAssistant:'AI यात्रा सहायक',navManage:'यात्रा प्रबंधन',navJourneys:'मेरी यात्राएँ',navBudget:'यात्रा बजट',navGroups:'समूह यात्रा',navCommunity:'यात्रा समुदाय',navProfile:'प्रोफ़ाइल और सेटिंग',scheduledMode:'समय-सारणी मोड',topPlanner:'समय योजना',heroKicker:'आपका संपूर्ण रेल यात्रा साथी',heroTitle:'स्मार्ट यात्रा करें<br/><span>RailGram के साथ</span>',heroDescription:'बुक करें · ट्रैक करें · जानें',findTrain:'ट्रेन खोजें',planArrival:'समय पर पहुँचने की योजना',trustSchedule:'समय-सारणी की जानकारी स्पष्ट रूप से दी गई है',artTagline:'बुक करें · ट्रैक करें · जानें',searchKicker:'अपनी यात्रा शुरू करें',searchHeading:'कहाँ जाना है?',from:'यहाँ से',to:'यहाँ तक',fromPlaceholder:'रवाना होने का स्टेशन चुनें',toPlaceholder:'मंज़िल का स्टेशन चुनें',journeyDate:'यात्रा की तारीख',searchTrains:'ट्रेन खोजें',sampleRouteHint:'RailGram के नए हैं? समय-सारणी वाला नमूना मार्ग देखें।',sampleRouteLabel:'पुणे → मुंबई नमूना',mobileSearch:'खोजें',mobilePlanner:'योजना',mobileProfile:'प्रोफ़ाइल'}
};
const VIEW_TITLES_HI = {home:'RailGram',search:'ट्रेन खोज',planner:'समय योजना',delay:'देरी जानकारी',status:'ट्रेन स्थिति',pnr:'PNR सहायक',stations:'स्टेशन जानकारी',assistant:'यात्रा सहायक',journeys:'मेरी यात्राएँ',budget:'यात्रा बजट',groups:'समूह यात्रा',community:'यात्रा समुदाय',profile:'प्रोफ़ाइल'};
function setLanguage(language) {
  const lang = language === 'hi' ? 'hi' : 'en';
  document.documentElement.lang = lang;
  try { localStorage.setItem('railgram-language', lang); } catch (_) {}
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const value = LANG_COPY[lang][el.dataset.i18n];
    if (value !== undefined) el.innerHTML = value;
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const value = LANG_COPY[lang][el.dataset.i18nPlaceholder];
    if (value !== undefined) el.placeholder = value;
  });
  const select = $('languageSelect');
  if (select && select.value !== lang) select.value = lang;
  const currentTitle = $('topbarTitle');
  if (currentTitle) currentTitle.textContent = lang === 'hi' ? (VIEW_TITLES_HI[AppState.currentView] || 'RailGram') : VIEW_TITLES[AppState.currentView];
}

function navigate(view) {
  if (!VIEW_TITLES[view]) view = 'home';
  AppState.currentView = view;
  document.querySelectorAll('.view-section').forEach(s => s.classList.toggle('active', s.id === 'view-' + view));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  $('topbarTitle').textContent = (document.documentElement.lang === 'hi' ? VIEW_TITLES_HI[view] : VIEW_TITLES[view]) || VIEW_TITLES[view];
  toggleSidebar(false);
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Lazy-refresh view data on open
  if (view === 'stations') loadStationsList($('stationSearchInput')?.value || '');
  if (view === 'journeys') refreshJourneysDashboard();
  if (view === 'budget') loadExpenses();
  if (view === 'groups') loadGroups();
  if (view === 'community') loadCommunityPosts();
  if (view === 'profile') {
    refreshProfile();
    loadProviderStatus();
  }
  if (view === 'assistant') loadProviderStatus();
}

function swapInputs(idA, idB) {
  const a = $(idA), b = $(idB);
  if (!a || !b) return;
  [a.value, b.value] = [b.value, a.value];
}

function formatDuration(mins) {
  const m = Math.max(0, Number(mins) || 0);
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return h ? `${h}h ${rem}m` : `${rem}m`;
}

function setTheme(dark) {
  document.body.classList.toggle('dark-theme', dark);
  $('themeToggle').textContent = dark ? '☀' : '☾';
  try { localStorage.setItem('timetrack-theme', dark ? 'dark' : 'light'); } catch (_) {}
}

function initTheme() {
  let dark = false;
  try { dark = localStorage.getItem('timetrack-theme') === 'dark'; } catch (_) {}
  setTheme(dark);
  $('themeToggle').addEventListener('click', () => setTheme(!document.body.classList.contains('dark-theme')));
}

/* Synchronized Station Autocomplete (loaded from /api/stations) */
async function loadStationsCache() {
  const data = await api('/api/stations');
  if (data.stations) AppState.stations = data.stations;
}

function bindStationAutocomplete(inputId, listId) {
  const input = $(inputId);
  const list = $(listId);
  if (!input || !list) return;
  let selected = -1;
  let matches = [];

  const hide = () => { list.hidden = true; selected = -1; };
  const choose = st => { input.value = st.display; hide(); };

  const render = () => {
    const q = input.value.trim().toLowerCase();
    list.replaceChildren();
    selected = -1;
    if (!q || !AppState.stations.length) { hide(); return; }
    const starts = AppState.stations.filter(s => s.code.toLowerCase().startsWith(q) || s.name.toLowerCase().startsWith(q));
    const contains = AppState.stations.filter(s => !starts.includes(s) && (s.display.toLowerCase().includes(q) || (s.city || '').toLowerCase().includes(q) || s.state.toLowerCase().includes(q)));
    matches = [...starts, ...contains].slice(0, 8);
    if (!matches.length) { hide(); return; }

    matches.forEach(st => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'station-choice';
      btn.innerHTML = `<span>${esc(st.display)}</span><small>${esc(st.state)}</small>`;
      btn.addEventListener('mousedown', e => e.preventDefault());
      btn.addEventListener('click', () => choose(st));
      list.appendChild(btn);
    });
    list.hidden = false;
  };

  input.addEventListener('input', render);
  input.addEventListener('focus', render);
  input.addEventListener('keydown', e => {
    if (list.hidden) return;
    const btns = [...list.querySelectorAll('button')];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      selected = (selected + (e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length;
      btns.forEach((b, i) => b.classList.toggle('active', i === selected));
    } else if (e.key === 'Enter' && selected >= 0) {
      e.preventDefault();
      choose(matches[selected]);
    } else if (e.key === 'Escape') {
      hide();
    }
  });
  document.addEventListener('click', e => {
    if (!input.parentElement.contains(e.target)) hide();
  });
}

function updateUserUI() {
  const u = AppState.user;
  $('sidebarAvatar').textContent = u ? (u.name || 'U')[0].toUpperCase() : 'G';
  $('sidebarUserName').textContent = u ? u.name : 'Guest Passenger';
  $('sidebarUserSub').textContent = u ? u.email : 'Sign in to sync journeys';

  const loggedOut = $('loggedOutView');
  const loggedIn = $('loggedInView');
  if (loggedOut && loggedIn) {
    loggedOut.hidden = !!u;
    loggedIn.hidden = !u;
    if (u) {
      $('profWelcome').textContent = `Welcome, ${u.name}`;
      $('profEmail').textContent = u.email;
      $('profNameInput').value = u.name;
      $('prefPersona').value = u.default_persona || 'standard';
      $('prefBuffer').value = u.default_buffer_mins ?? 30;
      $('prefHomeStation').value = u.home_station || '';
      $('prefNotifs').checked = u.notifications_enabled !== false;
    }
  }
}

async function refreshProfile() {
  const data = await api('/api/auth/me');
  AppState.user = data.user || null;
  updateUserUI();
}

async function loadProviderStatus() {
  const data = await api('/api/providers/status');
  if (!data.providers) return;
  const p = data.providers;
  const aiBadge = $('aiModeBadge');
  if (aiBadge) {
    aiBadge.textContent = p.ai_provider.configured ? 'Gemini AI Active' : 'Offline Fallback AI';
    aiBadge.className = 'trust-pill ' + (p.ai_provider.configured ? 'trust-live' : 'trust-demo');
  }
  const wrap = $('providerStatusList');
  if (!wrap) return;
  const rows = [
    ['Train Schedules', p.schedule_provider.name, p.schedule_provider.data_status],
    ['Live Train GPS', p.live_status_provider.name, p.live_status_provider.data_status],
    ['PNR Enquiry', p.pnr_provider.name, p.pnr_provider.data_status],
    ['AI Assistant', p.ai_provider.name, p.ai_provider.configured ? 'live' : 'demo'],
  ];
  wrap.innerHTML = rows.map(([label, name, status]) => `
    <div class="list-item">
      <div><strong>${esc(label)}</strong><div class="card-sub">${esc(name)}</div></div>
      <span class="trust-pill trust-${esc(status === 'provider_reported' ? 'live' : status)}">${esc(status.replace('_', ' '))}</span>
    </div>
  `).join('');
}

document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  const languageSelect = $('languageSelect');
  if (languageSelect) {
    let language = 'en';
    try { language = localStorage.getItem('railgram-language') || 'en'; } catch (_) {}
    setLanguage(language);
    languageSelect.addEventListener('change', () => setLanguage(languageSelect.value));
  }
  const d = todayISO();
  ['homeDate', 'smartDate', 'journey_date', 'delayDate', 'jDate', 'bookDate', 'grpDate'].forEach(id => {
    if ($(id)) { $(id).min = d; if (!$(id).value || $(id).value < d) $(id).value = d; }
  });
  if ($('expDate') && !$('expDate').value) $('expDate').value = d;
  await loadStationsCache();
  bindStationAutocomplete('homeSource', 'homeSource-list');
  bindStationAutocomplete('homeDest', 'homeDest-list');
  bindStationAutocomplete('smartSource', 'smartSource-list');
  bindStationAutocomplete('smartDest', 'smartDest-list');
  bindStationAutocomplete('source', 'source-list');
  bindStationAutocomplete('destination', 'destination-list');
  bindStationAutocomplete('delaySource', 'delaySource-list');
  bindStationAutocomplete('delayDest', 'delayDest-list');

  refreshProfile();
  loadProviderStatus();
});
