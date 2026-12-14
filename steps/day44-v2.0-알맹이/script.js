// 밤눈금: 질문 → 시작 눈금 → 일곱 밤 → 내 눈금
// 답은 이 브라우저(localStorage)에만 저장합니다.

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
const FIRST_LEVEL = { weak: 4, strong: 2, unknown: 3 };
const FIRST_WHY = {
  weak: "지난번이 약했으니, 가운데보다 한 칸 진하게 시작해요.",
  strong: "지난번이 셌으니, 가운데보다 한 칸 연하게 시작해요.",
  unknown: "잘 모르겠다면 가운데에서 시작해요.",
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

// --- 상태 -------------------------------------------------------------

const freshState = () => ({ last: null, level: null, scent: null, records: [] });

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved && Array.isArray(saved.records)) return { ...freshState(), ...saved };
  } catch { /* 저장소를 못 쓰면 처음부터 */ }
  return freshState();
}

function save() {
  try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* 저장 없이 계속 */ }
}

let state = load();
let editing = null; // 지난 밤을 고치는 중이면 그 밤 번호

function setLevel(level) {
  const kitChanged = state.level && bottlesFor(state.level).A !== bottlesFor(level).A;
  if (kitChanged) { state.records = []; editing = null; }
  state.level = level;
}

// --- 화면 -------------------------------------------------------------

const $ = (id) => document.getElementById(id);
const nightButtons = [...document.querySelectorAll("#nights button")];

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

function renderNights() {
  const { level, records } = state;
  const done = records.length;
  const candidate = level && done >= 6 ? pickCandidate(level, records) : null;
  const current = editing ?? (done < 7 ? done : null);
  const bottleAt = (i) => (i < 6 ? ORDER[i] : candidate ? bottleName(level, candidate.level) : "?");

  nightButtons.forEach((button, i) => {
    const feel = records[i];
    button.disabled = !level || i > done;
    button.classList.toggle("done", Boolean(feel));
    button.classList.toggle("now", Boolean(level) && i === current);
    button.querySelector("b").textContent = i < 6 ? `${ORDER[i]}병` : "확인";
    button.querySelector("small").textContent = feel ? FEEL_NAME[feel] : "";
  });

  $("need-start").hidden = Boolean(level);
  $("tonight").hidden = !level || current === null;
  if (level && current !== null) {
    $("tonight-title").textContent = current < 6
      ? `${current + 1}밤 · 오늘은 ${bottleAt(current)}병`
      : `7밤 · ${bottleAt(6)}병을 한 번 더`;
    $("tonight-sub").textContent = current < 6
      ? "한 번 뿌리고 누웠을 때 어땠나요?"
      : "여섯 밤에서 가장 잘 맞았던 병이에요. 마지막으로 확인해요.";
    document.querySelectorAll(".feel button").forEach((b) => b.setAttribute("aria-pressed", String(records[current] === b.dataset.feel)));
  }

  renderResult(done === 7 && editing === null ? candidate : null);
}

function renderResult(candidate) {
  $("result").hidden = !candidate;
  if (!candidate) return;

  const { level, records, scent } = state;
  const final = confirmLevel(candidate.level, records[6]);
  const name = bottleName(level, candidate.level);
  const bottles = bottlesFor(level);
  const tried = final.level !== null && Object.values(bottles).includes(final.level);

  $("result-level").textContent = final.level === null ? "맞는 눈금이 없어요" : `${final.level} · ${LEVEL_NAME[final.level]}`;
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

  $("reveal").replaceChildren(...["A", "B", "C"].map((bottle) => {
    const feels = ORDER.map((n, i) => (n === bottle ? FEEL_NAME[records[i]] : null)).filter(Boolean);
    const li = document.createElement("li");
    li.classList.toggle("mine", bottles[bottle] === final.level);
    li.innerHTML = `<span>${bottle}병</span><b>${bottles[bottle]}눈금</b><small>${feels.join(", ")}</small>`;
    return li;
  }));

  $("result-next").textContent = final.level === null
    ? ""
    : `${tried ? "" : "아직 써 보지 않은 눈금이라 며칠 써 보고 확인해 주세요. "}계절이나 침구가 바뀌면 다시 확인해요.`;
}

function render() {
  renderStart();
  renderScent();
  renderNights();
}

// --- 누르기 ------------------------------------------------------------

document.querySelectorAll('input[name="last"]').forEach((radio) => radio.addEventListener("change", () => {
  state.last = radio.value;
  setLevel(FIRST_LEVEL[radio.value]);
  save(); render();
}));

document.querySelectorAll('input[name="level"]').forEach((radio) => radio.addEventListener("change", () => {
  setLevel(Number(radio.value));
  save(); render();
}));

document.querySelectorAll("[data-pick]").forEach((link) => link.addEventListener("click", () => {
  state.scent = link.dataset.pick;
  save(); render();
}));

nightButtons.forEach((button) => button.addEventListener("click", () => {
  const i = Number(button.dataset.night);
  editing = i < state.records.length ? i : null;
  renderNights();
}));

document.querySelectorAll(".feel button").forEach((button) => button.addEventListener("click", () => {
  const i = editing ?? state.records.length;
  const changed = state.records[i] !== button.dataset.feel;
  state.records[i] = button.dataset.feel;
  // 앞의 여섯 밤을 고치면 일곱째 밤은 다시 확인
  if (changed && i < 6) state.records.length = Math.min(state.records.length, 6);
  editing = null;
  save(); renderNights();
  if (state.records.length === 7) $("result").focus();
}));

$("reset").addEventListener("click", () => {
  state = freshState();
  editing = null;
  save(); render();
  $("start").scrollIntoView();
});

render();
