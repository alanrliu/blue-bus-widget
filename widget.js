// icon-color: blue; icon-glyph: bus;

// MAKE SURE YOU COPY ALL CONTENTS OF THIS SCRIPT FOR IT TO WORK
// Bi-Co Widget — Scriptable widget: Blue Bus times, plus dining menus on large sizes
// Left: next departures from BMC. Right: next departures from HC.
// Tap opens the official schedule page.
// Schedule auto-updates: the widget fetches schedule.json from the Vercel site daily. 

const SCHEDULE_URL = 'https://www.brynmawr.edu/inside/offices-services/transportation/blue-bus';
const SCHEDULE_JSON_URL = 'https://blue-bus-widget.vercel.app/schedule.json';
const SCHEDULE_CACHE_FILE = 'blue-bus-schedule.json';
const SCHEDULE_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const SCHEDULE_FETCH_TIMEOUT_S = 3;
const ROWS_PER_SIDE = 3;
const SCRIPT_NAME = 'Bi-Co Widget';

// Large / extra-large only: next lunch or dinner at each dining hall.
const HC_MENU_API = 'https://haverfordcollege.api.nutrislice.com/menu/api/weeks/school/dining-location/menu-type/';
const BMC_MENU_URL = 'https://www.brynmawr.edu/inside/offices-services/dining-services/menus';
const MEALS_CACHE_FILE = 'blue-bus-meals.json';
const MEALS_CACHE_TTL_MS = 3 * 60 * 60 * 1000;
const MEALS_FETCH_TIMEOUT_S = 8;
const MEAL_ITEMS = 4;     // per BMC hall
const HC_MEAL_ITEMS = 5;  // Haverford DC minimum; grows to match the BMC column's height

// Schedule is noted in minutes since midnight.
// ---- BEGIN SCHEDULE (OFFLINE FALLBACK, USES REPO INSTEAD MOST TIMES) ----
let SCHEDULE = {
  "mon": {
    "leavesBMC": [455, 495, 525, 550, 570, 605, 615, 635, 655, 670, 695, 730, 750, 790, 810, 840, 845, 885, 910, 960, 965, 980, 1030, 1070, 1100, 1155, 1200, 1235, 1265, 1295, 1335, 1375, 1425, 1470],
    "leavesHC":  [470, 530, 555, 580, 585, 620, 630, 650, 675, 690, 710, 760, 775, 825, 830, 860, 885, 920, 950, 970, 980, 995, 1045, 1085, 1130, 1170, 1215, 1250, 1280, 1325, 1350, 1390, 1440, 1485]
  },
  "tue": {
    "leavesBMC": [440, 475, 495, 530, 550, 570, 590, 635, 655, 680, 695, 740, 760, 770, 790, 835, 850, 875, 910, 940, 965, 980, 1030, 1065, 1100, 1150, 1200, 1235, 1265, 1295, 1335, 1375, 1425, 1470],
    "leavesHC":  [460, 490, 515, 555, 570, 610, 620, 665, 670, 700, 730, 755, 780, 800, 825, 850, 870, 910, 950, 965, 980, 1005, 1050, 1085, 1130, 1170, 1215, 1250, 1280, 1325, 1350, 1390, 1440, 1485]
  },
  "wed": {
    "leavesBMC": [455, 495, 525, 550, 565, 605, 615, 635, 655, 670, 695, 730, 755, 790, 810, 840, 845, 885, 910, 960, 965, 980, 1030, 1070, 1110, 1155, 1200, 1235, 1270, 1300, 1335, 1375, 1425, 1470],
    "leavesHC":  [470, 530, 555, 580, 585, 620, 635, 650, 675, 690, 705, 760, 775, 825, 830, 860, 885, 920, 950, 970, 980, 995, 1050, 1085, 1130, 1170, 1215, 1255, 1285, 1315, 1350, 1390, 1440, 1485]
  },
  "thu": {
    "leavesBMC": [440, 475, 495, 530, 550, 570, 590, 635, 655, 680, 695, 740, 760, 770, 790, 835, 850, 860, 910, 940, 965, 980, 1030, 1060, 1090, 1120, 1160, 1200, 1240, 1270, 1335, 1375, 1425, 1470],
    "leavesHC":  [460, 490, 515, 555, 570, 610, 620, 665, 670, 700, 730, 755, 780, 800, 825, 850, 870, 910, 950, 965, 980, 1005, 1045, 1075, 1105, 1140, 1180, 1220, 1255, 1300, 1350, 1390, 1440, 1485]
  },
  "fri": {
    "leavesBMC": [455, 495, 525, 550, 570, 605, 615, 635, 655, 665, 695, 730, 790, 845, 875, 910, 945, 980, 1030, 1070, 1100, 1140, 1200, 1235, 1265, 1295, 1325, 1375, 1405, 1465, 1515, 1560],
    "leavesHC":  [470, 530, 555, 580, 585, 620, 635, 650, 675, 690, 710, 760, 825, 860, 890, 930, 965, 995, 1050, 1085, 1130, 1170, 1215, 1250, 1280, 1310, 1340, 1390, 1440, 1485, 1545, 1600]
  },
  "sat": {
    "leavesBMC": [600, 675, 735, 795, 855, 915, 990, 1020, 1050, 1080, 1110, 1140, 1200, 1260, 1290, 1320, 1350, 1380, 1440, 1470, 1500, 1530, 1575],
    "leavesHC":  [660, 700, 760, 820, 880, 940, 1005, 1035, 1065, 1095, 1125, 1170, 1230, 1275, 1305, 1335, 1365, 1395, 1455, 1485, 1515, 1545, 1605]
  },
  "sun": {
    "leavesBMC": [570, 615, 690, 750, 810, 870, 930, 975, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1260, 1320, 1380, 1440],
    "leavesHC":  [585, 645, 705, 765, 825, 885, 945, 990, 1035, 1065, 1095, 1125, 1155, 1185, 1215, 1275, 1335, 1395, 1455]
  }
};
// ---- END SCHEDULE ------------------------------------------------------

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

// Build a full week of (absoluteWeeklyMinute, mins-of-day, dayKey) for one side.
// Absolute minute space is 0..10080 (7 * 24 * 60). Entries in a day's list
// that exceed 1440 already carry the wrap forward.
function weeklyEntries(schedule, side) {
  const out = [];
  for (let d = 0; d < 7; d++) {
    const key = DAY_KEYS[d];
    for (const m of schedule[key][side]) {
      out.push({ abs: d * 1440 + m, minOfDay: m % 1440, day: key });
    }
  }
  return out;
}

function nextDepartures(schedule, side, now, count) {
  const nowAbs = now.getDay() * 1440 + now.getHours() * 60 + now.getMinutes();
  // Truncate to the start of the current minute so that the countdown doesn't jump around as seconds tick.
  const nowMin = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes());
  const entries = weeklyEntries(schedule, side);
  return entries
    .map(e => ({ ...e, deltaMin: ((e.abs - nowAbs) % 10080 + 10080) % 10080 }))
    .sort((a, b) => a.deltaMin - b.deltaMin)
    .slice(0, count)
    // `at` feeds addDate(), which iOS counts down on its own.
    .map(e => ({ ...e, at: new Date(nowMin.getTime() + e.deltaMin * 60000) }));
}

function fmtTime(minOfDay, locale) {
  const h24 = Math.floor(minOfDay / 60) % 24;
  const m   = minOfDay % 60;
  const d = new Date(2020, 0, 1, h24, m);
  return d.toLocaleTimeString(locale || [], { hour: 'numeric', minute: '2-digit' })
    .replace(/\s*AM$/i, 'a')
    .replace(/\s*PM$/i, 'p');
}

const LIVE_COUNTDOWN = true;

function addDelta(row, dep) {
  if (!LIVE_COUNTDOWN) return row.addText(fmtDelta(dep.deltaMin));
  const live = row.addDate(dep.at);
  live.applyOffsetStyle();
  return live;
}

function fmtDelta(deltaMin) {
  if (deltaMin < 60) return `${deltaMin}m`;
  const h = Math.floor(deltaMin / 60);
  const m = deltaMin % 60;
  return m ? `${h}h${m}m` : `${h}h`;
}

const BG_TOP    = new Color('#0b1e4f');
const BG_BOTTOM = new Color('#1a3a8a');
const FG        = new Color('#ffffff');
const FG_DIM    = new Color('#c9d4f2');
const ACCENT    = new Color('#ffd166');

function addColumn(stack, title, deps, sizes) {
  const col = stack.addStack();
  col.layoutVertically();
  col.size = new Size(0, 0);

  const header = col.addText(title);
  header.font = Font.semiboldSystemFont(sizes.header);
  header.textColor = FG_DIM;
  col.addSpacer(sizes.headerGap);

  if (deps.length === 0) {
    const t = col.addText('no service');
    t.font = Font.mediumSystemFont(sizes.small);
    t.textColor = FG_DIM;
    return;
  }

  for (let i = 0; i < deps.length; i++) {
    const d = deps[i];
    const row = col.addStack();
    row.layoutHorizontally();
    row.centerAlignContent();

    const time = row.addText(fmtTime(d.minOfDay));
    time.font = i === 0 ? Font.boldSystemFont(sizes.big) : Font.systemFont(sizes.small);
    time.textColor = i === 0 ? FG : FG_DIM;
    time.lineLimit = 1;
    time.minimumScaleFactor = 0.8;

    row.addSpacer(6);

    const delta = addDelta(row, d);
    delta.font = i === 0 ? Font.mediumSystemFont(sizes.bigDelta) : Font.systemFont(sizes.smallDelta);
    delta.textColor = i === 0 ? ACCENT : FG_DIM;
    delta.lineLimit = 1;
    delta.minimumScaleFactor = 0.7;

    if (i < deps.length - 1) col.addSpacer(sizes.rowGap);
  }
}

function makeGradient() {
  const g = new LinearGradient();
  g.colors = [BG_TOP, BG_BOTTOM];
  g.locations = [0, 1];
  return g;
}

function addHeader(container, size) {
  const bar = container.addStack();
  bar.centerAlignContent();
  const emoji = bar.addText('🚎');
  emoji.font = Font.systemFont(size.emoji);
  bar.addSpacer(5);
  const label = bar.addText('Blue Bus');
  label.font = Font.semiboldSystemFont(size.title);
  label.textColor = FG;
  bar.addSpacer();
  return bar;
}

//shows updated at time
function addUpdated(stack, now) {
  const t = stack.addText('updated ' + fmtTime(now.getHours() * 60 + now.getMinutes()));
  t.font = Font.systemFont(9);
  t.textColor = FG_DIM;
  return t;
}

// ---- MEALS (large / extra-large) ----
// Large: before 3pm today's lunch (brunch on weekends), 3pm–8pm dinner.
// Extra-large / extra-large portrait (both = true): today's lunch + dinner. After 8pm either size rolls to tomorrow.
function nextMeals(now, both) {
  const h = now.getHours();
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (h >= 20 ? 1 : 0));
  const meals = both ? ['lunch', 'dinner'] : [h >= 15 && h < 20 ? 'dinner' : 'lunch'];
  return { meals, date };
}

// Tap target for the HC column: Nutrislice's own page for that menu type and day.
function hcMenuUrl(type, date) {
  return `https://haverfordcollege.nutrislice.com/menu/dining-location/${type}/${ymd(date)}`;
}

function ymd(d) {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// Nutrislice week JSON  food names in the day's first station ("The Main Line").
function hcItems(week, date) {
  const day = ((week && week.days) || []).find(d => d.date === ymd(date));
  const out = [];
  for (const it of day ? day.menu_items : []) {
    if (it.is_section_title) { if (out.length) break; continue; }
    if (it.food && it.food.name) out.push(it.food.name);
  }
  return out;
}

function decodeEntities(s) {
  return s.replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#0*39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&amp;/g, '&');
}

// BMC menus page HTML [{ hall, items, brunch }]. The page is hand-typed accordions:
// one per hall, one toggle per day ("Monday  12.14" or "12/14"), meals as
// "LUNCH<br>item<br>item..." paragraphs.
// ponytail: regex scrape; breaks if BMC restructures the page, and items split across
// lines by the editor are only rejoined when the first line ends in '&' or ','.
function bmcHalls(html, date, meal) {
  const dateRe = new RegExp(`(^|\\D)0?${date.getMonth() + 1}[./]0?${date.getDate()}(?!\\d)`);
  const want = meal === 'dinner' ? /^DINNER$/ : /^(LUNCH|BRUNCH)$/;
  const anyLabel = /^(BREAKFAST|BRUNCH|LUNCH|DINNER)$/;
  const out = [];
  for (const chunk of html.split('accordion__header').slice(1)) {
    const hall = ((chunk.match(/^">\s*([^<]*?)\s*</) || [])[1] || '').replace(/\s*Dining Hall$/i, '');
    const day = chunk.split('accordion__toggle').slice(1).find(d => dateRe.test(d.split('<span')[0]));
    if (!hall || !day) continue;
    const lines = decodeEntities(day.replace(/<br\s*\/?>|<\/p>/gi, '\n').replace(/<[^>]*(>|$)/g, ''))
      .split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean)
      .reduce((acc, l) => {
        const prev = acc[acc.length - 1];
        if (prev && /[&,]$/.test(prev) && !anyLabel.test(l)) acc[acc.length - 1] = prev + ' ' + l;
        else acc.push(l);
        return acc;
      }, []);
    const start = lines.findIndex(l => want.test(l));
    if (start < 0) continue;
    const items = [];
    for (const l of lines.slice(start + 1)) {
      if (anyLabel.test(l)) break;
      items.push(l);
    }
    if (items.length) out.push({ hall, items, brunch: lines[start] === 'BRUNCH' });
  }
  return out;
}

//  { type, items }; type is 'brunch' when lunch was empty and brunch was used instead.
async function fetchHC(meal, date) {
  const get = async type => {
    const req = new Request(`${HC_MENU_API}${type}/${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}/`);
    req.timeoutInterval = MEALS_FETCH_TIMEOUT_S;
    return hcItems(await req.loadJSON(), date);
  };
  const items = await get(meal);
  if (items.length || meal !== 'lunch') return { type: meal, items };
  const brunch = await get('brunch');
  return brunch.length ? { type: 'brunch', items: brunch } : { type: meal, items };
}

async function fetchBMCPage() {
  const req = new Request(BMC_MENU_URL);
  req.timeoutInterval = MEALS_FETCH_TIMEOUT_S;
  return req.loadString();
}

// Cached per (date, meals) for MEALS_CACHE_TTL_MS; each side fails independently to [].
// Returns [{ meal, date, hc, bmc }], one entry per meal.
async function loadMeals(now, both) {
  const { meals, date } = nextMeals(now, both);
  const key = `${ymd(date)}-${meals.join('+')}`;
  const fm = FileManager.local();
  // Separate files so a large and an extra-large widget don't evict each other.
  const path = fm.joinPath(fm.cacheDirectory(), (both ? 'day-' : '') + MEALS_CACHE_FILE);
  let cached = null;
  try { cached = JSON.parse(fm.readString(path)); } catch (e) {}
  if (cached && cached.key === key && Date.now() - cached.at < MEALS_CACHE_TTL_MS) return cached.data;
  const [bmcHtml, ...hcLists] = await Promise.all([
    fetchBMCPage().catch(() => ''),
    ...meals.map(m => fetchHC(m, date).catch(() => ({ type: m, items: [] }))),
  ]);
  const data = meals.map((meal, i) => ({
    meal, date: date.getTime(), hc: hcLists[i].items, hcType: hcLists[i].type, bmc: bmcHalls(bmcHtml, date, meal),
  }));
  if (data.some(d => d.hc.length || d.bmc.length)) fm.writeString(path, JSON.stringify({ key, at: Date.now(), data }));
  else if (cached && cached.key === key) return cached.data;
  return data;
}

function addMealList(col, label, items, max = MEAL_ITEMS) {
  const l = col.addText(label);
  l.font = Font.boldSystemFont(12);
  l.textColor = ACCENT;
  for (const item of items.slice(0, max)) {
    const t = col.addText(item);
    t.font = Font.systemFont(11);
    t.textColor = FG;
    t.lineLimit = 1;
    t.minimumScaleFactor = 0.8;
  }
}

// One meal: title, then BMC halls | Haverford DC. Each column opens its own menu page.
function addMeal(parent, m) {
  const block = parent.addStack();
  block.layoutVertically();

  const dayName = new Date(m.date).toLocaleDateString([], { weekday: 'short' });
  const brunch = m.hcType === 'brunch' || m.bmc.some(h => h.brunch);
  const title = block.addText(`🍽 ${m.meal === 'dinner' ? 'Dinner' : brunch ? 'Brunch' : 'Lunch'} · ${dayName}`);
  title.font = Font.semiboldSystemFont(12);
  title.textColor = FG_DIM;
  block.addSpacer(6);

  const body = block.addStack();
  body.layoutHorizontally();
  body.topAlignContent();
  body.spacing = 12;

  const bmc = body.addStack();
  bmc.layoutVertically();
  bmc.url = BMC_MENU_URL;
  if (!m.bmc.length) addMealList(bmc, 'BMC', ['no menu posted']);
  m.bmc.forEach((h, i) => {
    if (i) bmc.addSpacer(4);
    addMealList(bmc, h.hall, h.items);
  });

  const hc = body.addStack();
  hc.layoutVertically();
  hc.url = hcMenuUrl(m.hcType || m.meal, new Date(m.date));
  // One list vs BMC's (usually) two halls: fill the same number of lines the BMC column uses.
  const bmcLines = m.bmc.reduce((n, h) => n + 1 + Math.min(h.items.length, MEAL_ITEMS), 0);
  addMealList(hc, 'Haverford DC', m.hc.length ? m.hc : ['no menu posted'], Math.max(HC_MEAL_ITEMS, bmcLines - 1));
}

function addMeals(w, meals, stacked) {
  w.addSpacer(10);
  const rule = w.addStack();
  rule.size = new Size(0, 1);
  rule.backgroundColor = new Color('#ffffff', 0.15);
  w.addSpacer(8);

  // iPad extra-large is wide: lunch and dinner side by side. iPhone extra-large portrait is tall: stacked.
  const row = w.addStack();
  if (stacked) row.layoutVertically();
  else { row.layoutHorizontally(); row.topAlignContent(); }
  row.spacing = stacked ? 12 : 20;
  meals.forEach(m => addMeal(row, m));
}

function buildMedium(w, now, meals, stacked) {
  w.setPadding(14, 16, 12, 16);
  addUpdated(addHeader(w, { emoji: 15, title: 14 }), now).rightAlignText();
  w.addSpacer(8);

  const body = w.addStack();
  body.layoutHorizontally();
  body.spacing = 12;
  if (meals) body.url = SCHEDULE_URL;

  const sizes = { header: 12, headerGap: 6, big: 24, small: 15, bigDelta: 14, smallDelta: 12, rowGap: 3 };
  const bmc = nextDepartures(SCHEDULE, 'leavesBMC', now, ROWS_PER_SIDE);
  const hc  = nextDepartures(SCHEDULE, 'leavesHC',  now, ROWS_PER_SIDE);
  addColumn(body, 'From BMC ', bmc, sizes);

  const divider = body.addStack();
  divider.size = new Size(1, 0);
  divider.backgroundColor = new Color('#ffffff', 0.15);

  addColumn(body, '← From Haverford', hc, sizes);

  if (meals) addMeals(w, meals, stacked);

  w.addSpacer();
  const hint = w.addText(meals ? 'tap bus times for the schedule · tap a menu for the full menu' : 'tap to see full schedule');
  hint.font = Font.systemFont(9);
  hint.textColor = FG_DIM;
  hint.centerAlignText();
}

function buildSmall(w, now) {
  w.setPadding(12, 12, 10, 12);
  addHeader(w, { emoji: 14, title: 13 });
  w.addSpacer(6);

  const [bmc] = nextDepartures(SCHEDULE, 'leavesBMC', now, 1);
  const [hc]  = nextDepartures(SCHEDULE, 'leavesHC',  now, 1);

  addSmallRow(w, 'From BMC', bmc);
  w.addSpacer(6);
  addSmallRow(w, 'From HC',  hc);
  w.addSpacer();
  addUpdated(w, now);
}

function addSmallRow(container, label, dep) {
  const labelText = container.addText(label);
  labelText.font = Font.semiboldSystemFont(11);
  labelText.textColor = FG_DIM;

  const row = container.addStack();
  row.centerAlignContent();
  if (!dep) {
    const none = row.addText('—');
    none.font = Font.systemFont(18);
    none.textColor = FG_DIM;
    return;
  }
  const time = row.addText(fmtTime(dep.minOfDay));
  time.font = Font.boldSystemFont(20);
  time.textColor = FG;
  time.lineLimit = 1;
  time.minimumScaleFactor = 0.8;
  row.addSpacer(6);
  const delta = addDelta(row, dep);
  delta.font = Font.mediumSystemFont(13);
  delta.textColor = ACCENT;
  delta.lineLimit = 1;
  delta.minimumScaleFactor = 0.7;
}

// refresh the script after a bus departs, since that's all that matters with limited refreshes
const REFRESH_MIN_MIN = 3;
const REFRESH_MAX_MIN = 60;

function nextRefreshMinutes(now) {
  const [nbmc] = nextDepartures(SCHEDULE, 'leavesBMC', now, 1);
  const [nhc]  = nextDepartures(SCHEDULE, 'leavesHC',  now, 1);
  const nextDelta = Math.min(nbmc ? nbmc.deltaMin : Infinity, nhc ? nhc.deltaMin : Infinity);
  const target = nextDelta + 1; // one minute after it pulls away
  return Math.max(REFRESH_MIN_MIN, Math.min(REFRESH_MAX_MIN, target));
}

function readScheduleCache(fm, path) {
  try {
    if (!fm.fileExists(path)) return null;
    const parsed = JSON.parse(fm.readString(path));
    if (!parsed || !parsed.data) return null;
    return parsed;
  } catch (e) {
    return null;
  }
}

// Fetches schedule.json from origin at most once per SCHEDULE_CACHE_TTL_MS.
// Falls back to (a) any older cache on disk, (b) the embedded SCHEDULE.
async function loadSchedule() {
  const fm = FileManager.local();
  const path = fm.joinPath(fm.cacheDirectory(), SCHEDULE_CACHE_FILE);
  const cached = readScheduleCache(fm, path);
  if (cached && Date.now() - cached.at < SCHEDULE_CACHE_TTL_MS) return cached.data;
  try {
    const req = new Request(SCHEDULE_JSON_URL);
    req.timeoutInterval = SCHEDULE_FETCH_TIMEOUT_S;
    const data = await req.loadJSON();
    fm.writeString(path, JSON.stringify({ at: Date.now(), data }));
    return data;
  } catch (e) {
    if (cached) return cached.data;
    return SCHEDULE;
  }
}

async function buildWidget() {
  SCHEDULE = await loadSchedule();
  const now = new Date();
  const w = new ListWidget();
  w.url = SCHEDULE_URL;
  w.refreshAfterDate = new Date(now.getTime() + nextRefreshMinutes(now) * 60 * 1000);
  w.backgroundGradient = makeGradient();

  const family = (typeof config !== 'undefined' && config.widgetFamily) || 'medium';
  const big = family === 'large' || family === 'extraLarge' || family === 'extraLargePortrait';
  if (family === 'small') buildSmall(w, now);
  else                    buildMedium(w, now, big ? await loadMeals(now, family !== 'large') : null, family === 'extraLargePortrait');

  return w;
}

// rename the script to find it easier to find
function renameSelf() {
  if (Script.name() === SCRIPT_NAME) return false;
  for (const open of [() => FileManager.iCloud(), () => FileManager.local()]) {
    let fm;
    try { fm = open(); } catch (e) { continue; }  // iCloud Drive turned off
    const dir = fm.documentsDirectory();
    const src = fm.joinPath(dir, Script.name() + '.js');
    if (!fm.fileExists(src)) continue;
    // writeString rather than copy to overwrite old versions
    fm.writeString(fm.joinPath(dir, SCRIPT_NAME + '.js'), fm.readString(src));
    fm.remove(src);
    return true;
  }
  return false;
}
if (config.runsInApp && renameSelf()) {
  const a = new Alert();
  a.title = `Renamed to \u201c${SCRIPT_NAME}\u201d`;
  a.message = `Close this editor without editing. The script is now "${SCRIPT_NAME}" in your Scriptable list, ready to pick in the widget settings.`;
  a.addAction('OK');
  await a.present();
}

const widget = await buildWidget();
if (config.runsInWidget) {
  Script.setWidget(widget);
} else if (config.widgetFamily === 'small') {
  await widget.presentSmall();
} else if (config.widgetFamily === 'extraLargePortrait') {
  await widget.presentExtraLargePortrait();
} else if (config.widgetFamily === 'extraLarge') {
  await widget.presentExtraLarge();
} else if (config.widgetFamily === 'large') {
  await widget.presentLarge();
} else {
  await widget.presentMedium();
}
Script.complete();
