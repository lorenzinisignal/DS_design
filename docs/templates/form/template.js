// 등록 폼 템플릿 동작: 필수·형식 검사, 첫 오류로 이동, 저장 중·저장 완료, 변경 후 취소 확인, LNB.
// 업무를 바꿀 때 rules(검사 규칙)와 save(저장 요청)를 교체한다. ?state=invalid|saving|saved 로 상태를 바로 연다.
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

// ───────── 검사 규칙: name → [라벨, 검사 함수(값) → 오류 문구 또는 ""] ─────────
const digits = (v) => v.replace(/\D/g, "");
const rules = {
  name: ["거래처명", (v) => (v.trim() ? "" : "거래처명을 입력해 주세요.")],
  bizno: ["사업자등록번호", (v) => (!v.trim() ? "사업자등록번호를 입력해 주세요." : digits(v).length !== 10 ? "숫자 10자리를 입력해 주세요." : "")],
  kind: ["거래처 구분", () => (form.elements.kind.value ? "" : "거래처 구분을 선택해 주세요.")],
  manager: ["담당자명", (v) => (v.trim() ? "" : "담당자명을 입력해 주세요.")],
  phone: ["전화번호", (v) => (!v.trim() ? "전화번호를 입력해 주세요." : !/^\d{2,3}-?\d{3,4}-?\d{4}$/.test(v.trim()) ? "전화번호 형식이 아닙니다. 예: 02-1234-5678" : "")],
  email: ["이메일", (v) => (v.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "이메일 형식이 아닙니다." : "")],
  payment: ["결제 조건", (v) => (v ? "" : "결제 조건을 선택해 주세요.")],
};

// 필드의 기준 요소: 일반 입력은 그 요소, 라디오 묶음은 radiogroup
const fieldEl = (name) => (name === "kind" ? $("#kind") : form.elements[name]);
const focusTarget = (name) => (name === "kind" ? $("#kind input:checked") || $("#kind input") : form.elements[name]);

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
  const [, check] = rules[name];
  const el = form.elements[name];
  const msg = check(el && "value" in el ? el.value : "");
  setError(name, msg);
  return msg;
}

// 오류 요약: 지금 화면에 보이는 필드 오류와 항상 같게 그린다(0건이면 숨김)
function renderSummary() {
  const errors = Object.keys(rules)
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
  Object.keys(rules).forEach(validateField);
  return renderSummary();
}

// 요약이 보이는 동안 필드를 다시 검사하면 요약도 함께 고친다
function revalidate(name) {
  validateField(name);
  if (!summary.hidden) renderSummary();
}

// 검사 후 고친 필드는 입력할 때마다 다시 본다(처음 입력 중에는 오류를 띄우지 않는다)
form.addEventListener("input", (e) => {
  dirty = true;
  edits += 1;
  saveStatus.textContent = "";
  const name = e.target.name;
  if (rules[name] && (fieldEl(name).getAttribute("aria-invalid") === "true")) revalidate(name);
});
form.addEventListener("change", (e) => {
  dirty = true;
  edits += 1;
  const name = e.target.name;
  if (rules[name] && fieldEl(name).getAttribute("aria-invalid") === "true") revalidate(name);
});
// 형식이 정해진 필드는 떠날 때 검사한다
for (const name of ["bizno", "phone", "email"]) {
  form.elements[name].addEventListener("focusout", (e) => { if (e.target.value.trim()) revalidate(name); });
}

// 사업자등록번호 하이픈 자동 입력: 000-00-00000
form.elements.bizno.addEventListener("input", (e) => {
  const d = digits(e.target.value).slice(0, 10);
  e.target.value = [d.slice(0, 3), d.slice(3, 5), d.slice(5)].filter(Boolean).join("-");
});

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
const save = (data) => new Promise((resolve) => setTimeout(() => resolve({ id: "CP-0001", ...data }), 900));

// 요청을 보낸 뒤 입력이 또 있었으면 그 내용은 저장되지 않았으므로 변경 상태를 남긴다
function saved(name, opts, changedSince = false) {
  dirty = changedSince;
  saveStatus.textContent = changedSince ? "저장했습니다. 저장 요청 뒤에 바꾼 내용은 아직 저장되지 않았습니다." : "저장했습니다.";
  toast("success", "거래처를 등록했습니다.", `${name} · 목록에서 확인할 수 있습니다.`, opts);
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
  saved(data.name, undefined, edits !== sent);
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
const sample = { name: "한빛상사", bizno: "123-45-67890", kind: "매입처", industry: "도매", ceo: "김하늘", manager: "이수진", phone: "02-1234-5678", email: "sales@example.com", payment: "월말 마감 후 30일", start: "2026-12-14" };
function fill() {
  for (const [k, v] of Object.entries(sample)) {
    const el = form.elements[k];
    if (el instanceof RadioNodeList) { for (const r of el) r.checked = r.value === v; } else el.value = v;
  }
  memoCount();
}
const state = new URLSearchParams(location.search).get("state");
if (state === "invalid") { validateAll(); summary.focus(); }
else if (state === "saving") { fill(); setSaving(true); }
else if (state === "saved") { fill(); saved(sample.name, { persist: true }); }
memoCount();
