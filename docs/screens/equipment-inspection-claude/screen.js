// 설비 점검 등록 (블라인드 비교, Claude 작성). 등록 폼 템플릿의 검사·요약·저장·취소 흐름에
// 조건부 필수(이상 → 조치 내용), 측정값 경고(저장은 막지 않음), 종합 판정을 더했다.
// ?state=invalid|saving|saved 로 상태를 바로 연다.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const form = $("#form");
const summary = $("#error-summary");
const summaryList = $("#error-list");
const saveBtn = $("#save");
const saveStatus = $("#save-status");
const dialog = $("#leave-dialog");
const toastRegion = $("#toast-region");
const ITEMS = $$("[data-item]").map((g) => ({ i: g.dataset.item, name: $(`#item${g.dataset.item}-label`).textContent }));
let dirty = false;
let saving = false;
let edits = 0; // 입력·변경 횟수. 저장 요청 뒤에 바뀐 내용이 있는지 가린다

// ───────── 값 도우미 ─────────
const pad = (n) => String(n).padStart(2, "0");
// 브라우저 현지 시각을 분 단위로 자른 datetime-local 문자열
const nowMinute = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const itemValue = (i) => form.elements[`item${i}`].value;
// 숫자 입력: 공란 "", 숫자가 아님 NaN, 소수 둘째 자리 이상 "decimals", 나머지는 수
function readNumber(el) {
  if (el.validity.badInput) return NaN;
  const v = el.value.trim();
  if (!v) return "";
  // 정수부 생략(.5)도 0.5와 같은 값으로 받는다
  if (!/^-?(\d+(\.\d)?|\d*\.\d)$/.test(v)) return /^-?\d*\.\d{2,}$/.test(v) ? "decimals" : NaN;
  return Number(v);
}
const measures = {
  temp: { label: "챔버 온도", min: 0, max: 200, unit: "℃", warn: (n) => n < 20 || n > 80 },
  vib: { label: "진동", min: 0, max: 50, unit: "mm/s", warn: (n) => n > 4.5 },
};
function measureError(name) {
  const m = measures[name];
  const n = readNumber(form.elements[name]);
  if (n === "") return name === "temp" ? `${m.label}를 입력해 주세요.` : "";
  if (n === "decimals") return `${m.label}는 소수 첫째 자리까지 입력해 주세요.`;
  if (Number.isNaN(n)) return `${m.label}에 숫자를 입력해 주세요.`;
  if (n < m.min || n > m.max) return `${m.label}는 ${m.min}~${m.max} ${m.unit} 사이로 입력해 주세요.`;
  return "";
}
// 경고: 오류가 없는 값이 기준을 벗어났을 때만
const measureWarn = (name) => !measureError(name) && form.elements[name].value.trim() !== "" && measures[name].warn(Number(form.elements[name].value));

// ───────── 검사 규칙: name → 오류 문구 또는 "" ─────────
const rules = {
  equipment: () => (form.elements.equipment.value ? "" : "설비를 선택해 주세요."),
  kind: () => (form.elements.kind.value ? "" : "점검 유형을 선택해 주세요."),
  at: () => {
    const v = form.elements.at.value;
    if (!v) return "점검 일시를 입력해 주세요.";
    return v.slice(0, 16) > nowMinute() ? "점검 일시는 지금보다 늦을 수 없습니다." : "";
  },
  inspector: () => (form.elements.inspector.value.trim() ? "" : "점검자를 입력해 주세요."),
};
for (const { i, name } of ITEMS) {
  rules[`item${i}`] = () => (itemValue(i) ? "" : `${name} 결과를 선택해 주세요.`);
  rules[`action${i}`] = () => (itemValue(i) === "이상" && !form.elements[`action${i}`].value.trim() ? `${name} 조치 내용을 입력해 주세요.` : "");
}
rules.temp = () => measureError("temp");
rules.vib = () => measureError("vib");

// 필드의 기준 요소: 라디오 묶음은 radiogroup, 나머지는 입력 요소
const fieldEl = (name) => (form.elements[name] instanceof RadioNodeList ? $(`#${name}`) : form.elements[name]);
const focusTarget = (name) => (form.elements[name] instanceof RadioNodeList ? $(`#${name} input:checked`) || $(`#${name} input`) : form.elements[name]);

function setError(name, msg) {
  const el = fieldEl(name);
  const content = el.closest(".fm-content");
  const id = `${name}-error`;
  let li = document.getElementById(id);
  const ids = (el.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== id);
  if (!msg) {
    if (li) { const ul = li.parentElement; li.remove(); if (!ul.children.length) ul.remove(); }
    el.classList.remove("is-invalid");
    el.removeAttribute("aria-invalid");
    if (ids.length) el.setAttribute("aria-describedby", ids.join(" ")); else el.removeAttribute("aria-describedby");
    return;
  }
  let ul = [...content.children].find((c) => c.matches(".fm-messages"));
  if (!ul) { ul = document.createElement("ul"); ul.className = "fm-messages"; content.append(ul); }
  if (!li) { li = document.createElement("li"); li.id = id; li.className = "field-message is-invalid"; ul.prepend(li); }
  li.textContent = msg;
  if (el.matches("input, select, textarea")) el.classList.add("is-invalid");
  el.setAttribute("aria-invalid", "true");
  el.setAttribute("aria-describedby", [id, ...ids].join(" "));
}

const validateField = (name) => { const msg = rules[name](); setError(name, msg); return msg; };

// 오류 요약: 화면의 필드 오류와 항상 같게, 링크는 제자리에서 고친다(누르는 중인 링크를 바꾸지 않게)
function renderSummary() {
  const errors = Object.keys(rules)
    .filter((name) => fieldEl(name).getAttribute("aria-invalid") === "true")
    .map((name) => [name, document.getElementById(`${name}-error`).textContent]);
  const keep = new Set(errors.map(([name]) => name));
  for (const li of [...summaryList.children]) if (!keep.has(li.dataset.field)) li.remove();
  errors.forEach(([name, msg], n) => {
    let li = summaryList.querySelector(`li[data-field="${name}"]`);
    if (!li) {
      li = document.createElement("li");
      li.dataset.field = name;
      const a = document.createElement("a");
      a.href = `#${name}`;
      a.className = "text-current underline";
      a.addEventListener("click", (e) => { e.preventDefault(); focusTarget(name).focus(); });
      li.append(a);
    }
    if (li.firstChild.textContent !== msg) li.firstChild.textContent = msg;
    if (summaryList.children[n] !== li) summaryList.insertBefore(li, summaryList.children[n] || null);
  });
  $("#error-title").textContent = `입력 내용 ${errors.length}건을 확인해 주세요.`;
  summary.hidden = errors.length === 0;
  if (errors.length) summary.setAttribute("role", "alert"); else summary.removeAttribute("role");
  return errors;
}
function validateAll() { Object.keys(rules).forEach(validateField); return renderSummary(); }
const isInvalid = (name) => fieldEl(name)?.getAttribute("aria-invalid") === "true";
function revalidate(name) { validateField(name); if (!summary.hidden) renderSummary(); }

// ───────── 조건부 필수: 이상이면 조치 내용 칸을 보이고 필수로 ─────────
function syncAction(i) {
  const on = itemValue(i) === "이상";
  const box = $(`#action${i}-box`);
  const ta = form.elements[`action${i}`];
  box.hidden = !on;
  ta.required = on;
  if (!on && isInvalid(`action${i}`)) revalidate(`action${i}`); // 정상·해당 없음으로 바꾸면 오류도 푼다
}

// ───────── 측정 경고와 종합 판정 ─────────
let lastVerdict = "";
function syncJudgement() {
  const warns = Object.keys(measures).filter((name) => {
    const w = measureWarn(name);
    $(`#${name}-warn`).hidden = !w;
    const el = form.elements[name];
    const ids = (el.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== `${name}-warn`);
    el.setAttribute("aria-describedby", (w ? [`${name}-warn`, ...ids] : ids).join(" "));
    return w;
  });
  const bad = ITEMS.filter(({ i }) => itemValue(i) === "이상");
  const need = bad.length > 0 || warns.length > 0;
  const reason = need
    ? [bad.length && `이상 항목 ${bad.length}건(${bad.map((x) => x.name).join(", ")})`, warns.length && `측정 경고 ${warns.length}건(${warns.map((w) => measures[w].label).join(", ")})`].filter(Boolean).join(", ")
    : "이상 항목과 측정 경고가 없습니다.";
  const verdict = need ? "조치 필요" : "정상";
  // 바뀔 때만 고쳐 쓴다: 같은 내용을 다시 쓰면 화면 읽기 프로그램이 매번 읽는다
  if (`${verdict}|${reason}` === lastVerdict) return;
  lastVerdict = `${verdict}|${reason}`;
  const badge = $("#verdict-badge");
  badge.textContent = verdict;
  badge.className = `badge ${need ? "badge-warning" : "badge-success"}`;
  $("#verdict-reason").textContent = reason;
}

// ───────── 입력 이벤트 ─────────
function onEdit(e) {
  dirty = true;
  edits += 1;
  if (!saving) saveStatus.textContent = "";
  const name = e.target.name;
  const item = name?.match(/^item(\d)$/);
  if (item) syncAction(item[1]);
  if (rules[name] && isInvalid(name)) revalidate(name);
  if (name === "temp" || name === "vib" || item) syncJudgement();
}
form.addEventListener("input", onEdit);
form.addEventListener("change", onEdit);
// 형식이 정해진 칸은 떠날 때 검사한다(값이 있을 때만)
for (const name of ["at", "temp", "vib"]) {
  form.elements[name].addEventListener("focusout", (e) => { if (e.target.value.trim() || e.target.validity.badInput) revalidate(name); });
}
// 글자 수
for (const ta of $$("textarea", form)) {
  const counter = $(`#${ta.id}-count`);
  const count = () => { counter.textContent = `${ta.value.length} / ${ta.maxLength}자`; };
  ta.addEventListener("input", count);
  count();
}

// ───────── 저장 ─────────
function setSaving(on) {
  saving = on;
  saveBtn.disabled = on;
  saveBtn.setAttribute("aria-busy", String(on));
  $("#save-spinner").hidden = !on;
  $("#save-label").textContent = on ? "저장 중" : "저장";
  $("#cancel").disabled = on;
  if (on) saveStatus.textContent = "저장하고 있습니다.";
}
function toast(kind, title, desc, { persist = false } = {}) {
  const t = document.createElement("div");
  t.className = `toast toast-${kind} w-80`;
  const body = document.createElement("div");
  body.className = "toast-body";
  body.append(title);
  if (desc) { const d = document.createElement("div"); d.className = "toast-description"; d.textContent = desc; body.append(d); }
  const close = document.createElement("button");
  close.type = "button";
  close.className = "btn btn-ghost btn-sm btn-icon";
  close.setAttribute("aria-label", "알림 닫기");
  close.innerHTML = '<svg class="icon"><use href="#i-x"/></svg>';
  close.addEventListener("click", () => t.remove());
  t.append(body, close);
  toastRegion.append(t);
  if (!persist) setTimeout(() => t.remove(), 5000);
}
// 저장 요청 자리. 실제 화면에서는 API 호출로 바꾼다
const save = (data) => new Promise((resolve) => setTimeout(() => resolve({ id: "IN-0001", ...data }), 900));
// verdict: 저장 요청 당시의 종합 판정. 저장 중에 바꾼 값이 알림에 섞이지 않게 한다
function saved(data, verdict, { persist = false, changedSince = false } = {}) {
  dirty = changedSince;
  saveStatus.textContent = changedSince ? "저장했습니다. 저장 요청 뒤에 바꾼 내용은 아직 저장되지 않았습니다." : "저장했습니다.";
  toast("success", "점검 결과를 등록했습니다.", `${data.equipment} · 종합 ${verdict}`, { persist });
}
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (saving) return;
  const errors = validateAll();
  if (errors.length) { focusTarget(errors[0][0]).focus(); return; }
  setSaving(true);
  const sent = edits;
  const data = Object.fromEntries(new FormData(form));
  const verdict = $("#verdict-badge").textContent;
  await save(data);
  setSaving(false);
  saved(data, verdict, { changedSince: edits !== sent });
});

// ───────── 취소: 바뀐 내용이 있으면 확인 ─────────
let opener = null;
const leave = () => { location.href = form.dataset.listHref; };
$("#cancel").addEventListener("click", (e) => {
  if (!dirty) return leave();
  opener = e.currentTarget;
  dialog.showModal();
  $("#leave-stay").focus();
});
const closeDialog = () => dialog.close();
$("#leave-stay").addEventListener("click", closeDialog);
$("#leave-close").addEventListener("click", closeDialog);
dialog.addEventListener("close", () => opener?.focus());
dialog.addEventListener("click", (e) => { if (e.target === dialog) closeDialog(); });
$("#leave-go").addEventListener("click", () => { dirty = false; dialog.close(); leave(); });
window.addEventListener("beforeunload", (e) => { if (dirty) e.preventDefault(); });

// ───────── LNB ─────────
const lnb = $("#lnb");
$("#lnb-collapse").addEventListener("click", () => { lnb.classList.add("is-collapsed"); $("#lnb-expand").focus(); });
$("#lnb-expand").addEventListener("click", () => { lnb.classList.remove("is-collapsed"); $("#lnb-collapse").focus(); });
for (const btn of $$(".lnb-tree-btn", lnb)) {
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", String(open));
    document.getElementById(btn.getAttribute("aria-controls")).hidden = !open;
  });
}

// ───────── 상태 바로 열기 ─────────
form.elements.at.max = nowMinute();
const sample = { equipment: "식각 1호기", kind: "정기", at: "2026-12-12T09:30", inspector: "박정우", item0: "정상", item1: "정상", item2: "이상", item3: "정상", item4: "해당 없음", action2: "압력 게이지 교정 후 재측정 예정", temp: "25", vib: "" };
function fill() {
  for (const [k, v] of Object.entries(sample)) {
    const el = form.elements[k];
    if (el instanceof RadioNodeList) { for (const r of el) r.checked = r.value === v; } else el.value = v;
  }
  ITEMS.forEach(({ i }) => syncAction(i));
  $$("textarea", form).forEach((ta) => ta.dispatchEvent(new Event("input")));
  dirty = false;
  syncJudgement();
}
const state = new URLSearchParams(location.search).get("state");
if (state === "invalid") { validateAll(); summary.focus(); }
else if (state === "saving") { fill(); setSaving(true); }
else if (state === "saved") { fill(); saved(Object.fromEntries(new FormData(form)), $("#verdict-badge").textContent, { persist: true }); }
syncJudgement();
