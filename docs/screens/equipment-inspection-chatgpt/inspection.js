const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const form = $("#form");
const summary = $("#error-summary");
const summaryList = $("#error-list");
const saveBtn = $("#save");
const saveStatus = $("#save-status");
const dialog = $("#leave-dialog");
const toastRegion = $("#toast-region");
let dirty = false;
let saving = false;
let edits = 0; // 입력·변경 횟수. 저장 요청 뒤에 바뀐 내용이 있는지 가린다

const checkNames = ["check-1", "check-2", "check-3", "check-4", "check-5"];
const measurementFields = ["temperature", "vibration"].map((name) => form.elements[name]);
const verdict = $("#verdict");

function dateError(input) {
  if (!input.value) return "점검 일시를 입력해 주세요.";
  const timestamp = input.valueAsNumber;
  const now = new Date();
  const localMinute = Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 60000);
  if (input.validity.stepMismatch || !Number.isFinite(timestamp)) return "점검 일시를 분 단위로 입력해 주세요.";
  return timestamp / 60000 > localMinute ? "지금보다 늦은 시각은 입력할 수 없습니다." : "";
}

function measurementError(input) {
  const validity = input.validity;
  if (validity.badInput) return "숫자를 입력해 주세요.";
  if (validity.valueMissing) return "챔버 온도를 입력해 주세요.";
  if (validity.rangeUnderflow || validity.rangeOverflow) {
    return `${input.min}~${input.max} 범위의 값을 입력해 주세요.`;
  }
  if (validity.stepMismatch) return "소수 첫째 자리까지 입력해 주세요.";
  return "";
}

const rules = new Map([
  ["equipment", (input) => input.value ? "" : "설비를 선택해 주세요."],
  ["kind", (input) => input.value ? "" : "점검 유형을 선택해 주세요."],
  ["inspected-at", dateError],
  ["inspector", (input) => !input.value.trim() ? "점검자를 입력해 주세요."
    : input.value.length > 20 ? "점검자는 20자 이내로 입력해 주세요." : ""],
  ...checkNames.flatMap((name) => {
    const action = name.replace("check-", "action-");
    const label = document.getElementById(`${name}-label`).textContent;
    return [
      [name, (input) => input.value ? "" : `${label} 결과를 선택해 주세요.`],
      [action, (input) => input.required && !input.value.trim() ? `${label} 조치 내용을 입력해 주세요.`
        : input.value.length > 200 ? `${label} 조치 내용은 200자 이내로 입력해 주세요.` : ""],
    ];
  }),
  ["temperature", measurementError],
  ["vibration", measurementError],
  ["memo", (input) => input.value.length > 500 ? "비고는 500자 이내로 입력해 주세요." : ""],
]);

const fieldEl = (name) => document.getElementById(name);
function focusTarget(name) {
  const field = fieldEl(name);
  return field.matches('[role="radiogroup"]')
    ? field.querySelector("input:checked") || field.querySelector("input")
    : field;
}

function updateInspection() {
  let needsAction = false;
  for (const name of checkNames) {
    const abnormal = form.elements[name].value === "abnormal";
    const action = name.replace("check-", "action-");
    const input = fieldEl(action);
    if (input.required && !abnormal) setError(action, "");
    input.required = abnormal;
    document.getElementById(`${action}-label`).classList.toggle("is-required", abnormal);
    needsAction ||= abnormal;
  }

  for (const input of measurementFields) {
    const warning = document.getElementById(`${input.name}-warning`);
    const value = input.valueAsNumber;
    const validValue = input.value !== "" && !measurementError(input);
    const beyondReference = input.name === "temperature" ? value < 20 || value > 80 : value > 4.5;
    const show = validValue && beyondReference;
    warning.hidden = !show;
    warning.textContent = show ? "경고 · 기준 범위를 벗어났습니다. 저장할 수 있습니다." : "";
    const descriptions = (input.getAttribute("aria-describedby") || "").split(" ").filter((id) => id && id !== warning.id);
    if (show) descriptions.push(warning.id);
    input.setAttribute("aria-describedby", descriptions.join(" "));
    needsAction ||= show;
  }

  const result = needsAction ? "조치 필요" : "정상";
  if (verdict.textContent !== result) verdict.textContent = result;
  verdict.classList.toggle("badge-warning", needsAction);
  verdict.classList.toggle("badge-success", !needsAction);
}

function setError(name, msg) {
  const el = fieldEl(name);
  const content = el.closest(".fm-content");
  const id = `${name}-error`;
  let li = document.getElementById(id);
  if (!msg) {
    li?.remove();
    const ul = content.querySelector(".fm-messages");
    if (ul && !ul.children.length) ul.remove();
    el.classList.remove("is-invalid");
    el.removeAttribute("aria-invalid");
    el.setAttribute("aria-describedby", (el.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== id).join(" "));
    if (!el.getAttribute("aria-describedby")) el.removeAttribute("aria-describedby");
    return;
  }
  let ul = content.querySelector(".fm-messages");
  if (!ul) { ul = document.createElement("ul"); ul.className = "fm-messages"; content.append(ul); }
  if (!li) { li = document.createElement("li"); li.id = id; li.className = "field-message is-invalid"; ul.prepend(li); }
  li.textContent = msg;
  if (el.matches("input, select, textarea")) el.classList.add("is-invalid");
  el.setAttribute("aria-invalid", "true");
  const ids = (el.getAttribute("aria-describedby") || "").split(" ").filter(Boolean);
  if (!ids.includes(id)) el.setAttribute("aria-describedby", [id, ...ids].join(" "));
}

function validateField(name) {
  const msg = rules.get(name)(form.elements[name]);
  setError(name, msg);
  return msg;
}

// 오류 요약: 지금 화면에 보이는 필드 오류와 항상 같게 그린다(0건이면 숨김)
function renderSummary() {
  const errors = [...rules.keys()]
    .filter((name) => fieldEl(name).getAttribute("aria-invalid") === "true")
    .map((name) => [name, document.getElementById(`${name}-error`).textContent]);
  // 이미 있는 링크는 그대로 두고 글자만 바꾼다. 통째로 바꾸면 누르는 중인 링크가 사라져 클릭이 끝나지 않는다
  const keep = new Set(errors.map(([name]) => name));
  for (const li of [...summaryList.children]) if (!keep.has(li.dataset.field)) li.remove();
  errors.forEach(([name, msg], i) => {
    let li = summaryList.querySelector(`li[data-field="${name}"]`);
    if (!li) {
      li = document.createElement("li");
      li.dataset.field = name;
      const a = document.createElement("a");
      a.href = `#${focusTarget(name).id || name}`;
      a.className = "text-current underline";
      a.addEventListener("click", (e) => { e.preventDefault(); focusTarget(name).focus(); });
      li.append(a);
    }
    if (li.firstChild.textContent !== msg) li.firstChild.textContent = msg;
    if (summaryList.children[i] !== li) summaryList.insertBefore(li, summaryList.children[i] || null);
  });
  $("#error-title").textContent = `입력 내용 ${errors.length}건을 확인해 주세요.`;
  summary.hidden = errors.length === 0;
  if (errors.length) summary.setAttribute("role", "alert"); else summary.removeAttribute("role");
  return errors;
}

function validateAll() {
  [...rules.keys()].forEach(validateField);
  return renderSummary();
}

// 수정된 오류는 즉시 갱신하고, 처음 오류는 저장 또는 필드 이탈 시에 표시한다.
function trackEdit(event) {
  dirty = true;
  edits += 1;
  saveStatus.textContent = "";
  updateInspection();
  const name = event.target.name;
  if (rules.has(name) && fieldEl(name).getAttribute("aria-invalid") === "true") validateField(name);
  if (!summary.hidden) renderSummary();
}
form.addEventListener("input", trackEdit);
form.addEventListener("change", trackEdit);

for (const name of ["inspected-at", "temperature", "vibration"]) {
  form.elements[name].addEventListener("focusout", (event) => {
    if (event.target.value || event.target.validity.badInput) validateField(name);
    if (!summary.hidden) renderSummary();
  });
}

// 비고 글자 수
const memo = form.elements.memo;
const memoCount = () => { $("#memo-count").textContent = `${memo.value.length} / ${memo.maxLength}자`; };
memo.addEventListener("input", memoCount);

// ───────── 저장 ─────────
function setSaving(on) {
  saving = on;
  saveBtn.disabled = on;
  saveBtn.setAttribute("aria-busy", String(on));
  $("#save-spinner").hidden = !on;
  $("#save-label").textContent = on ? "저장 중" : "저장";
  $("#cancel").disabled = on;
  saveStatus.textContent = on ? "저장하고 있습니다." : saveStatus.textContent;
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

// 요청을 보낸 뒤 입력이 또 있었으면 그 내용은 저장되지 않았으므로 변경 상태를 남긴다
function saved(equipment, opts, changedSince = false) {
  dirty = changedSince;
  saveStatus.textContent = changedSince ? "저장했습니다. 저장 요청 뒤에 바꾼 내용은 아직 저장되지 않았습니다." : "저장했습니다.";
  toast("success", "설비 점검을 등록했습니다.", equipment, opts);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (saving) return;
  const errors = validateAll();
  if (errors.length) {
    focusTarget(errors[0][0]).focus();
    return;
  }
  setSaving(true);
  const sent = edits;
  const data = Object.fromEntries(new FormData(form));
  await save(data);
  setSaving(false);
  saved(data.equipment, undefined, edits !== sent);
});

// ───────── 취소: 바뀐 내용이 있으면 확인 ─────────
let opener = null;
function leave() { location.href = form.dataset.listHref; }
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
dialog.addEventListener("click", (e) => { if (e.target === dialog) closeDialog(); }); // 바깥(backdrop) 누르면 닫기
$("#leave-go").addEventListener("click", () => { dirty = false; dialog.close(); leave(); });
window.addEventListener("beforeunload", (e) => { if (dirty) e.preventDefault(); });

// ───────── LNB 접기·트리 ─────────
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

// ───────── 상태 바로 열기 (?state=invalid|saving|saved) ─────────
function fillSample() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  const sample = {
    equipment: "식각 1호기",
    kind: "regular",
    "inspected-at": local.toISOString().slice(0, 16),
    inspector: "이점검",
    temperature: "25",
    ...Object.fromEntries(checkNames.map((name) => [name, "normal"])),
  };
  for (const [name, value] of Object.entries(sample)) form.elements[name].value = value;
}

const state = new URLSearchParams(location.search).get("state");
if (state === "saving" || state === "saved") fillSample();
updateInspection();
if (state === "invalid") { validateAll(); summary.focus(); }
else if (state === "saving") setSaving(true);
else if (state === "saved") saved(form.elements.equipment.value, { persist: true });
memoCount();
