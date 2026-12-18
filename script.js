// 밤눈금: 질문 → 시작 눈금 → 밤 기록(일곱 밤) → 내 눈금
// 답과 기록은 이 브라우저(localStorage)에만 저장합니다.

const LEVEL_NAME = { 1: "아주 은은", 2: "은은", 3: "중간", 4: "뚜렷", 5: "진함" };
const LEVEL_FEEL = {
  1: "베개에 얼굴을 가까이 대야 느껴지는 세기예요.",
  2: "누우면 살짝 스치는 세기예요.",
  3: "누우면 바로 알아차리는 세기예요.",
  4: "돌아누워도 계속 느껴지는 세기예요.",
  5: "방에 들어서면 느껴지는 세기예요.",
};
const SCENT_NAME = { pine: "파인 라벤더", wood: "샌달우드 우디", flower: "카모마일 플로럴" };
const FEEL_NAME = { weak: "약함", fit: "알맞음", strong: "강함" };
const MOMENTS = { now: "뿌린 직후", lie: "누웠을 때", later: "두 시간 뒤" };
const MOMENT_NAME = ["못 느낌", "은은", "뚜렷", "강함"];
const FIRST_LEVEL = { weak: 4, strong: 2, unknown: 3 };
const FIRST_WHY = {
  weak: "지난번이 약했으니, 가운데보다 한 칸 진하게 시작해요.",
  strong: "지난번이 셌으니, 가운데보다 한 칸 연하게 시작해요.",
  unknown: "처음이라면 가운데에서 시작해요.",
};
// 여섯 밤 동안 쓰는 병 순서: 연한 병, 가운데, 진한 병, 진한 병, 가운데, 연한 병
const ORDER = ["B", "A", "C", "C", "A", "B"];
const STORE = "bamnun-v2";

// --- 규칙 -------------------------------------------------------------

// 시작 눈금과 위아래 눈금. 끝(1, 5)이면 가까운 세 눈금.
function bottlesFor(level) {
  const mid = Math.min(4, Math.max(2, level));
  return { A: mid, B: mid - 1, C: mid + 1 };
}

// 여섯 밤의 기록으로 후보 눈금 고르기
function pickCandidate(level, records) {
  const bottles = bottlesFor(level);
  const levels = Object.values(bottles).sort((a, b) => a - b);
  const count = (lv, feel) => ORDER.filter((name, i) => bottles[name] === lv && records[i] === feel).length;

  const mostFit = Math.max(...levels.map((lv) => count(lv, "fit")));
  if (mostFit > 0) return { level: levels.find((lv) => count(lv, "fit") === mostFit), fits: mostFit };

  // 알맞은 밤이 없으면 약함과 강함 사이
  const score = (lv) => count(lv, "weak") - count(lv, "strong");
  const between = levels.find((lv) => score(lv) === 0)
    ?? [...levels].reverse().find((lv) => score(lv) > 0)
    ?? levels[0];
  return { level: between, fits: 0 };
}

// 일곱째 밤의 느낌으로 확정
function confirmLevel(candidate, feel) {
  if (feel === "fit") return { level: candidate, kind: "fit" };
  if (feel === "weak") return candidate < 5 ? { level: candidate + 1, kind: "up" } : { level: 5, kind: "twice" };
  return candidate > 1 ? { level: candidate - 1, kind: "down" } : { level: null, kind: "none" };
}

const bottleName = (level, lv) => Object.entries(bottlesFor(level)).find(([, v]) => v === lv)[0];

// 지금까지의 기록에서 후보와 확정 결과
function outcome() {
  const { level, records } = state;
  const candidate = level && records.length >= 6 ? pickCandidate(level, records) : null;
  const final = candidate && records.length === 7 ? confirmLevel(candidate.level, records[6]) : null;
  return { candidate, final };
}

const finalTitle = (final) => (final.level === null ? "맞는 눈금이 없어요" : `${final.level} · ${LEVEL_NAME[final.level]}`);

// --- 상태 -------------------------------------------------------------

const freshState = () => ({ last: null, level: null, scent: null, records: [], notes: [] });

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved && Array.isArray(saved.records)) return { ...freshState(), ...saved };
  } catch { /* 저장소를 못 쓰면 처음부터 */ }
  return freshState();
}

// 저장한 뒤 다시 읽어 같은지 확인한다. 저장이 안 되는 브라우저면 false
function save() {
  try {
    const text = JSON.stringify(state);
    localStorage.setItem(STORE, text);
    return localStorage.getItem(STORE) === text;
  } catch { return false; }
}

let state = load();
let editing = null; // 지난 밤을 고치는 중이면 그 밤 번호

function setLevel(level) {
  const kitChanged = state.level && bottlesFor(state.level).A !== bottlesFor(level).A;
  if (kitChanged) { state.records = []; state.notes = []; editing = null; }
  state.level = level;
}

// 기록이 있는데 키트가 달라지는 눈금으로 바꾸면 기록이 지워지므로, 먼저 물어본다
let pendingLevel = null;

function chooseLevel(level, last) {
  const kitChanged = state.level && bottlesFor(state.level).A !== bottlesFor(level).A;
  if (kitChanged && state.records.length > 0) {
    pendingLevel = { level, last };
    $("level-confirm-msg").textContent = `기록 ${state.records.length}밤이 지워져요. 바꿀까요?`;
    $("level-confirm").hidden = false;
    render(); // 고른 칸을 원래 눈금으로 되돌려 둠
    $("level-confirm-no").focus();
    return;
  }
  applyLevel(level, last);
}

function applyLevel(level, last) {
  if (last) state.last = last;
  setLevel(level);
  closeConfirm();
  save(); render();
}

function closeConfirm() {
  pendingLevel = null;
  $("level-confirm").hidden = true;
}

// --- 소개 화면 ----------------------------------------------------------

const $ = (id) => document.getElementById(id);
const nightButtons = [...document.querySelectorAll("#nights button")];
const form = $("tonight");

function renderStart() {
  document.querySelectorAll('input[name="last"]').forEach((r) => { r.checked = r.value === state.last; });
  document.querySelectorAll('input[name="level"]').forEach((r) => { r.checked = Number(r.value) === state.level; });
  document.querySelectorAll(".levels li").forEach((li) => li.classList.toggle("mine", Number(li.dataset.level) === state.level));

  $("start-empty").hidden = Boolean(state.level);
  $("start-filled").hidden = !state.level;
  if (!state.level) return;

  const kit = Object.values(bottlesFor(state.level)).sort((a, b) => a - b);
  const followsAnswer = state.last && FIRST_LEVEL[state.last] === state.level;
  $("start-level").textContent = `${state.level} · ${LEVEL_NAME[state.level]}`;
  $("start-why").textContent = followsAnswer ? FIRST_WHY[state.last] : "직접 고른 눈금에서 시작해요.";
  $("start-feel").textContent = LEVEL_FEEL[state.level];
  $("start-kit").textContent = kit.join("·");
}

function renderScent() {
  document.querySelectorAll(".card").forEach((card) => {
    const picked = card.dataset.scent === state.scent;
    card.classList.toggle("picked", picked);
    card.querySelector(".more").textContent = picked ? "고른 향 ✓" : "자세히 보기";
  });
}

function renderStatus() {
  const done = state.records.length;
  const { final } = outcome();
  let text = "시작 눈금을 정하면 첫 밤부터 남길 수 있어요.";
  if (final) text = `내 눈금: ${finalTitle(final)}`;
  else if (done) text = `${done}밤 남겼어요. 다음은 ${done + 1}밤째예요.`;
  else if (state.level) text = "첫 밤을 기다리고 있어요.";
  $("record-status").textContent = text;
}

// --- 밤 기록 화면 --------------------------------------------------------

function renderRecord() {
  const { level, records, scent } = state;
  const done = records.length;
  const { candidate, final } = outcome();
  const current = !level ? null : editing ?? (done < 7 ? done : null);
  const bottleAt = (i) => (i < 6 ? ORDER[i] : candidate ? bottleName(level, candidate.level) : null);

  $("record-sub").textContent = level ? [`시작 눈금 ${level}`, scent && SCENT_NAME[scent]].filter(Boolean).join(" · ") : "";
  $("need-start").hidden = Boolean(level);
  $("reset").hidden = !level;

  nightButtons.forEach((button, i) => {
    const feel = records[i];
    button.disabled = !level || i > done;
    button.classList.toggle("done", Boolean(feel));
    button.classList.toggle("now", i === current);
    button.querySelector("b").textContent = i < 6 ? `${ORDER[i]}병` : "확인";
    button.querySelector("small").textContent = feel ? FEEL_NAME[feel] : "";
  });

  form.hidden = current === null;
  if (current !== null) {
    $("tonight-title").textContent = current < 6
      ? `${current + 1}밤 · 오늘은 ${bottleAt(current)}병`
      : `7밤 · ${bottleAt(6)}병을 한 번 더`;
    $("tonight-sub").textContent = current < 6
      ? "베개 옆에 한 번 뿌리고 남겨 주세요."
      : "여섯 밤에서 가장 잘 맞았던 병이에요. 마지막으로 확인해요.";
    fillForm(current);
  }

  renderLog(bottleAt);
  renderResult(editing === null ? candidate : null, final);
}

function fillForm(i) {
  form.reset();
  $("form-msg").textContent = "";
  const note = state.notes[i] ?? {};
  Object.keys(MOMENTS).forEach((key) => { if (note[key] != null) form.elements[key].value = note[key]; });
  if (state.records[i]) form.elements.feel.value = state.records[i];
  form.elements.memo.value = note.memo ?? "";
}

const make = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};

function renderLog(bottleAt) {
  $("log-empty").hidden = state.records.length > 0;
  $("log-empty-msg").textContent = state.level
    ? "아직 남긴 밤이 없어요. 첫 밤을 남기면 여기에 모여요."
    : "아직 남긴 밤이 없어요. 시작 눈금부터 정하면 오늘 쓸 병을 알려 드려요.";
  $("log-empty-start").hidden = Boolean(state.level);
  $("log-empty-first").hidden = !state.level;
  const items = state.records.map((feel, i) => {
    const note = state.notes[i] ?? {};
    const li = make("li");
    const title = make("p", "log-title", `${i + 1}밤 · ${bottleAt(i)}병`);
    title.append(make("b", "", FEEL_NAME[feel]));
    const edit = make("button", "", "고치기");
    edit.type = "button";
    edit.addEventListener("click", () => openNight(i));
    li.append(title, edit);

    const filled = Object.entries(MOMENTS).filter(([key]) => note[key] != null);
    if (filled.length) {
      const row = make("p", "log-moments");
      filled.forEach(([key, label]) => {
        const value = Number(note[key]);
        const item = make("span", "", label);
        const meter = make("i", "meter");
        meter.style.setProperty("--fill", `${(value / 3) * 100}%`);
        meter.setAttribute("aria-hidden", "true");
        item.append(meter, document.createTextNode(MOMENT_NAME[value]));
        row.append(item);
      });
      li.append(row);
    }
    if (note.memo) li.append(make("p", "log-memo", note.memo));
    return li;
  });
  $("log").replaceChildren(...items.reverse()); // 최근 밤이 위
}

function renderResult(candidate, final) {
  $("result").hidden = !(candidate && final);
  if (!candidate || !final) return;

  const { level, records, scent } = state;
  const name = bottleName(level, candidate.level);
  const bottles = bottlesFor(level);
  const tried = final.level !== null && Object.values(bottles).includes(final.level);

  $("result-level").textContent = finalTitle(final);
  $("result-scent").textContent = scent ? SCENT_NAME[scent] : "";
  $("result-why").textContent = {
    fit: candidate.fits
      ? `${name}병은 여섯 밤 중 ${candidate.fits}번 알맞았고, 일곱째 밤에도 알맞았어요.`
      : `여섯 밤에는 딱 맞는 병이 없었지만, 일곱째 밤에 다시 써 본 ${name}병이 알맞았어요.`,
    up: `${name}병(${candidate.level}눈금)이 일곱째 밤에 약했어요. 그래서 한 칸 진하게 정했어요.`,
    down: `${name}병(${candidate.level}눈금)이 일곱째 밤에 셌어요. 그래서 한 칸 연하게 정했어요.`,
    twice: "가장 진한 5눈금도 약했어요. 두 번 뿌려 한 번 더 확인해 보세요.",
    none: "가장 연한 1눈금도 셌어요. 이럴 때는 본품을 권하지 않아요.",
  }[final.kind];
  // 일곱 밤 모두 알맞으면 pickCandidate가 그중 가장 연한 눈금을 고른다
  if (final.kind === "fit" && records.every((feel) => feel === "fit")) {
    $("result-why").textContent += " 세 병이 다 잘 맞아서 가장 연한 병으로 정했어요.";
  }
  $("result-photo").hidden = final.level === null;

  $("reveal").replaceChildren(...["A", "B", "C"].map((bottle) => {
    const feels = ORDER.map((n, i) => (n === bottle ? FEEL_NAME[records[i]] : null)).filter(Boolean);
    const li = make("li", bottles[bottle] === final.level ? "mine" : "");
    li.append(make("span", "", `${bottle}병`), make("b", "", `${bottles[bottle]}눈금`), make("small", "", feels.join(", ")));
    return li;
  }));

  $("result-next").textContent = final.level === null
    ? ""
    : `${tried ? "" : "아직 써 보지 않은 눈금이라 며칠 써 보고 확인해 주세요. "}계절이나 침구가 바뀌면 다시 확인해요.`;
}

function openNight(i) {
  editing = i < state.records.length ? i : null;
  $("saved").textContent = "";
  renderRecord();
  form.scrollIntoView({ block: "start" });
}

// 첫 화면의 세 단계: 시작 눈금 전 → 질문, 일곱 밤 전 → 일곱 밤, 7밤 뒤 → 내 눈금
function renderTimeline() {
  const done = !state.level ? 0 : state.records.length < 7 ? 1 : 2;
  // 눈금만 정하고 아직 남긴 밤이 없으면 강조 없음. 일곱 밤은 첫 밤을 저장한 뒤부터
  const current = state.level && state.records.length === 0 ? -1 : done;
  document.querySelectorAll(".timeline li").forEach((li, i) => {
    li.classList.toggle("done", i < done);
    if (i === current) li.setAttribute("aria-current", "step");
    else li.removeAttribute("aria-current");
    li.querySelector(".sr").textContent = i < done ? " 완료" : i === current ? " 지금 단계" : i === done ? " 다음 단계" : "";
  });
}

// 첫 화면 큰 버튼: 일곱 밤을 다 남기면 결과로 보낸다
function renderHeroAction() {
  const complete = state.records.length === 7;
  $("hero-link").textContent = complete ? "내 눈금 보기" : "내 시작 눈금 보기";
  $("hero-link").setAttribute("href", complete ? "#record" : "#start");
  $("hero-caption").textContent = complete ? "일곱 밤을 다 남겼어요" : "질문 하나로 시작해요";
}

// 휴대폰 하단 버튼: 지금 할 수 있는 다음 행동
function renderBottombar() {
  const [text, href] = !state.level ? ["내 시작 눈금 보기", "#start"]
    : [state.records.length < 7 ? "오늘 밤 기록하기" : "내 눈금 보기", "#record"];
  $("bottombar-link").textContent = text;
  $("bottombar-link").setAttribute("href", href);
}

function render() {
  renderStart();
  renderTimeline();
  renderHeroAction();
  renderBottombar();
  renderScent();
  renderStatus();
  renderRecord();
}

// --- 화면 바꾸기: 주소 끝이 #record 면 밤 기록 -------------------------------

// 버튼으로 화면을 옮겨 갈 때, 도착한 곳으로 초점도 옮기기 위한 표시
let focusAfterRoute = null;

function focusArrival(onRecord, changed) {
  const arrived = focusAfterRoute;
  focusAfterRoute = null;
  if (arrived === "#record" && onRecord) {
    const target = form.hidden ? $("result") : form;
    target.scrollIntoView({ block: "start", behavior: "instant" });
    (form.hidden ? $("result") : form.querySelector("input")).focus({ preventScroll: true });
  }
  else if (changed) {
    // 메뉴 링크로 화면이 바뀌면 도착한 화면의 제목으로 초점을 옮긴다
    const heading = $(onRecord ? "record-title" : "hero-title");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function route() {
  const onRecord = location.hash === "#record";
  const wasRecord = document.body.classList.contains("on-record");
  document.body.classList.toggle("on-record", onRecord);
  $("home").hidden = onRecord;
  $("record").hidden = !onRecord;
  closeConfirm();

  if (onRecord) {
    editing = null;
    $("saved").textContent = "";
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  } else if (wasRecord) {
    const target = document.getElementById(location.hash.slice(1));
    if (target === $("start")) scrollToStart();
    else if (target) target.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }
  focusArrival(onRecord, onRecord !== wasRecord);
}

// --- 질문 구역으로 가는 이동 -----------------------------------------------
// 긴 스크롤 대신: 눌림 0.1초 → 남색 속으로 흐려짐 → 자리를 옮긴 뒤 나타남 (모두 0.35초 안팎)

const calmMotion = matchMedia("(prefers-reduced-motion: reduce)");
const phoneWidth = matchMedia("(max-width: 600px)");
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
let moving = false;

// PC는 구역 맨 위, 휴대폰은 사진을 지나 ‘01 · 시작 눈금’ 글자부터
function scrollToStart() {
  const top = phoneWidth.matches
    ? document.querySelector("#start .eyebrow").getBoundingClientRect().top - 32
    : $("start").getBoundingClientRect().top;
  window.scrollTo({ top: top + scrollY, behavior: "instant" });
}

function arriveAtStart() {
  if (location.hash !== "#start") history.pushState(null, "", "#start");
  route();
  updateCarousel();
  scrollToStart();
  $("start").tabIndex = -1;
  $("start").focus({ preventScroll: true });
  updateBottombar();
}

async function goStart(pressed) {
  if (moving) return;
  if (calmMotion.matches) { arriveAtStart(); return; }
  moving = true;
  const root = document.documentElement;
  pressed.classList.add("pressing");
  await wait(100);
  root.classList.add("dissolve");
  await wait(150); // 막이 다 덮인 뒤에 자리를 옮긴다
  arriveAtStart();
  pressed.classList.remove("pressing");
  root.classList.remove("dissolve");
  await wait(130);
  moving = false;
}

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href="#start"]');
  if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  goStart(link);
});

window.addEventListener("load", () => { if (location.hash === "#start") scrollToStart(); });

// --- 누르기 ------------------------------------------------------------

document.querySelectorAll('input[name="last"]').forEach((radio) => radio.addEventListener("change", () => {
  chooseLevel(FIRST_LEVEL[radio.value], radio.value);
}));

document.querySelectorAll('input[name="level"]').forEach((radio) => radio.addEventListener("change", () => {
  chooseLevel(Number(radio.value));
}));

$("level-confirm-yes").addEventListener("click", () => {
  if (pendingLevel) applyLevel(pendingLevel.level, pendingLevel.last);
  document.querySelector('input[name="level"]:checked')?.focus();
});

$("level-confirm-no").addEventListener("click", () => {
  closeConfirm();
  document.querySelector('input[name="level"]:checked')?.focus();
});

document.querySelectorAll("[data-pick]").forEach((link) => link.addEventListener("click", () => {
  state.scent = link.dataset.pick;
  save(); render();
}));

nightButtons.forEach((button) => button.addEventListener("click", () => openNight(Number(button.dataset.night))));

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const feel = data.get("feel");
  if (!feel) {
    $("form-msg").textContent = "‘오늘의 세기’를 하나 골라 주세요.";
    return;
  }
  const i = editing ?? state.records.length;
  const changed = state.records[i] !== feel;
  state.records[i] = feel;
  state.notes[i] = { now: data.get("now"), lie: data.get("lie"), later: data.get("later"), memo: data.get("memo").trim() };
  // 앞의 여섯 밤의 세기를 고치면 일곱째 밤은 다시 확인
  const droppedSeventh = changed && i < 6 && state.records.length === 7;
  if (changed && i < 6) {
    state.records.length = Math.min(state.records.length, 6);
    state.notes.length = state.records.length;
  }
  editing = null;
  const stored = save();
  render();

  const complete = state.records.length === 7;
  $("saved").textContent = !stored
    ? "이 브라우저에서는 저장이 안 돼요. 창을 닫으면 기록이 사라져요."
    : droppedSeventh
      ? `${i + 1}밤을 고쳤어요. 일곱째 밤은 다시 확인해야 해서 비웠어요.`
      : complete ? "" : `${i + 1}밤을 저장했어요.`;
  const next = complete ? $("result") : $("nights");
  next.scrollIntoView({ block: "start" });
  if (complete) next.focus({ preventScroll: true });
});

let resetArmed = null;
$("reset").addEventListener("click", () => {
  const button = $("reset");
  if (!resetArmed) { // 실수로 지우지 않게 두 번 눌러야 지움
    button.textContent = "한 번 더 누르면 기록이 모두 지워져요";
    resetArmed = setTimeout(() => { button.textContent = "처음부터 다시"; resetArmed = null; }, 4000);
    return;
  }
  clearTimeout(resetArmed);
  resetArmed = null;
  button.textContent = "처음부터 다시";
  state = freshState();
  editing = null;
  save(); render();
  goStart(button);
});

$("log-empty-first").addEventListener("click", () => {
  form.scrollIntoView({ block: "start" });
  form.querySelector("input").focus({ preventScroll: true });
});

["hero-link", "bottombar-link"].forEach((id) => $(id).addEventListener("click", () => {
  if ($(id).getAttribute("href") === "#record") focusAfterRoute = "#record";
}));

// 주소 끝(#)으로 화면이 바뀌므로, 주소는 두고 보이는 본문으로 초점만 옮긴다
$("skip").addEventListener("click", (event) => {
  event.preventDefault();
  const main = $("record").hidden ? $("home") : $("record");
  main.tabIndex = -1;
  main.focus();
});

window.addEventListener("hashchange", route);
render();
route();

// --- 맞추는 방법 캐러셀 ----------------------------------------------------
// 보이는 장수는 style.css 의 --slide 가 정하고, 여기서는 점과 화살표만 맞춘다

const track = $("how-track");
const slideWidth = () => track.children[1].offsetLeft - track.children[0].offsetLeft;
const maxScroll = () => track.scrollWidth - track.clientWidth;
const slideCount = () => Math.max(0, Math.ceil((maxScroll() - 8) / slideWidth())) + 1;
const slideNow = () => (maxScroll() > 8 && track.scrollLeft >= maxScroll() - 8 ? slideCount() - 1 : Math.round(track.scrollLeft / slideWidth()));

function goSlide(i) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  track.scrollTo({ left: i * slideWidth(), behavior: calm ? "auto" : "smooth" });
}

function updateCarousel() {
  if (!track.clientWidth) return; // 밤 기록 화면에서는 숨겨져 있음
  const count = slideCount();
  const dots = $("how-dots");
  $("how-nav").hidden = count < 2;
  if (dots.children.length !== count) {
    dots.replaceChildren(...Array.from({ length: count }, (_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "dot";
      dot.setAttribute("aria-label", `${i + 1}번째로 넘기기`);
      dot.addEventListener("click", () => goSlide(i));
      return dot;
    }));
  }
  const now = slideNow();
  [...dots.children].forEach((dot, i) => dot.setAttribute("aria-current", String(i === now)));
  $("how-prev").disabled = now === 0;
  $("how-next").disabled = now === count - 1;
}

$("how-prev").addEventListener("click", () => goSlide(slideNow() - 1));
$("how-next").addEventListener("click", () => goSlide(slideNow() + 1));
track.addEventListener("scroll", updateCarousel, { passive: true });
window.addEventListener("resize", updateCarousel);
window.addEventListener("hashchange", updateCarousel);
updateCarousel();

// --- 휴대폰 하단 버튼: 첫 화면을 지나고, 시작 눈금 구역이 아닐 때만 ---------

function updateBottombar() {
  const hero = document.querySelector(".hero").getBoundingClientRect();
  const start = $("start").getBoundingClientRect();
  const atStart = start.top < innerHeight * 0.8 && start.bottom > innerHeight * 0.2;
  $("bottombar").classList.toggle("show", hero.bottom < 0 && !atStart);
}

window.addEventListener("scroll", updateBottombar, { passive: true });
updateBottombar();
