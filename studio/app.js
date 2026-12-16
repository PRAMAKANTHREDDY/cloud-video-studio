/* Studio Editor V1 — plain JS, no build step. Talks to studio.py. */
const $ = (s, el = document) => el.querySelector(s);
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else if (k === "html") el.innerHTML = v;
    else if (v !== undefined && v !== null && v !== false) el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat()) if (c !== null && c !== undefined && c !== false) el.append(c instanceof Node ? c : String(c));
  return el;
};
const api = async (url, body) => {
  const r = await fetch(url, body === undefined ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!r.ok || j.ok === false || j.error) throw new Error(j.error || r.statusText);
  return j;
};
const fileUrl = (p) => "/file?path=" + encodeURIComponent(p);
const IMG_RE = /\.(png|jpe?g|webp|svg|gif)$/i;
const COLOR_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const S = { path: "", sb: null, sel: 0, styles: [], examples: {}, byId: {}, undo: [], redo: [], dirty: false, stills: {} };

function toast(msg, err = false) {
  const t = $("#toast");
  t.textContent = msg; t.className = "toast" + (err ? " err" : ""); t.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), err ? 7000 : 2500);
}

/* ---------- state + history ---------- */
function snapshot() { return JSON.stringify(S.sb); }
function change(fn, rerender = true) {
  S.undo.push(snapshot()); if (S.undo.length > 100) S.undo.shift(); S.redo = [];
  fn(); setDirty(true); if (rerender) render(); else { renderScenes(); renderStrip(); }
}
function setDirty(d) { S.dirty = d; $("#dirty").textContent = d ? "● unsaved changes" : ""; }
function undo() { if (!S.undo.length) return; S.redo.push(snapshot()); S.sb = JSON.parse(S.undo.pop()); clampSel(); setDirty(true); render(); }
function redo() { if (!S.redo.length) return; S.undo.push(snapshot()); S.sb = JSON.parse(S.redo.pop()); clampSel(); setDirty(true); render(); }
function clampSel() { S.sel = Math.max(0, Math.min(S.sel, S.sb.scenes.length - 1)); }
const scene = () => S.sb?.scenes[S.sel];

async function save() {
  if (!S.sb) return;
  try { const r = await api("/api/save", { path: S.path, data: S.sb }); setDirty(false); toast(`Saved ${r.saved} at ${r.at}`); }
  catch (e) { toast("Save failed: " + e.message, true); }
}

/* ---------- loading ---------- */
async function loadProjects() {
  const list = await api("/api/projects");
  const sel = $("#project"); sel.innerHTML = "";
  for (const p of list) sel.append(h("option", { value: p.path }, `${p.title}  ·  ${p.scenes} scenes  ·  ${p.path}`));
  if (list.length) await openProject(list[0].path);
}
async function openProject(path) {
  if (S.dirty && !confirm("You have unsaved changes. Open another storyboard anyway?")) { $("#project").value = S.path; return; }
  S.path = path; S.sb = await api("/api/load?path=" + encodeURIComponent(path));
  S.sel = 0; S.undo = []; S.redo = []; S.stills = {}; setDirty(false);
  $("#project").value = path; render();
}

/* ---------- scenes list ---------- */
function firstImage(obj) {
  let found = null;
  (function walk(o) { if (found || !o) return; if (typeof o === "string") { if (IMG_RE.test(o)) found = o; return; } if (typeof o === "object") for (const v of Object.values(o)) walk(v); })(obj);
  return found;
}
function renderScenes() {
  const ol = $("#scenes"); ol.innerHTML = "";
  S.sb.scenes.forEach((sc, i) => {
    const img = S.stills[sc.id] || firstImage(sc.props);
    const li = h("li", { class: i === S.sel ? "on" : "", draggable: "true", onclick: () => { S.sel = i; render(); } },
      h("div", { class: "thumb", style: img ? `background-image:url('${fileUrl(img)}')` : "" }),
      h("div", {},
        h("div", { class: "n" }, `${String(i + 1).padStart(2, "0")} · ${sc.id}`),
        h("div", { class: "type" }, `${sc.type}  ·  ${(+sc.durationSec || 0).toFixed(1)} s`),
        h("div", { class: "line" }, sc.anchorText || sc.text || "")));
    li.addEventListener("dragstart", (e) => e.dataTransfer.setData("text/plain", String(i)));
    li.addEventListener("dragover", (e) => { e.preventDefault(); li.classList.add("drag-over"); });
    li.addEventListener("dragleave", () => li.classList.remove("drag-over"));
    li.addEventListener("drop", (e) => {
      e.preventDefault(); const from = +e.dataTransfer.getData("text/plain"); if (from === i) return;
      change(() => { const [m] = S.sb.scenes.splice(from, 1); S.sb.scenes.splice(i, 0, m); S.sel = i; });
    });
    ol.append(li);
  });
}
function renderStrip() {
  const st = $("#strip"); st.innerHTML = "";
  const total = S.sb.scenes.reduce((a, s) => a + (+s.durationSec || 0), 0) || 1;
  S.sb.scenes.forEach((sc, i) => st.append(h("div", {
    class: i === S.sel ? "on" : "", title: `${sc.id} · ${sc.durationSec}s`,
    style: `width:${Math.max(40, ((+sc.durationSec || 0) / total) * 100 * 9)}px`, onclick: () => { S.sel = i; render(); },
  }, `${i + 1} ${sc.anchorText || sc.id}`)));
}

/* ---------- inspector ---------- */
const getAt = (obj, path) => path.reduce((o, k) => (o == null ? o : o[k]), obj);
function setAt(obj, path, val) { let o = obj; for (const k of path.slice(0, -1)) o = o[k]; o[path.at(-1)] = val; }

function field(label, input) { return h("div", { class: "field" }, h("label", { title: label }, label), input); }

function valueInput(path, val, onDone) {
  // path is relative to the scene
  const commit = (v) => change(() => setAt(scene(), path, v), false);
  if (typeof val === "boolean") return h("input", { type: "checkbox", checked: val, onchange: (e) => commit(e.target.checked) });
  if (typeof val === "number") return h("input", { type: "number", step: "any", value: val, onchange: (e) => commit(e.target.value === "" ? 0 : +e.target.value) });
  if (typeof val === "string" && COLOR_RE.test(val)) {
    return h("div", { class: "row" },
      h("input", { type: "color", value: val.length === 4 ? "#" + [...val.slice(1)].map((c) => c + c).join("") : val, oninput: (e) => commit(e.target.value) }),
      h("input", { value: val, onchange: (e) => commit(e.target.value), style: "flex:1" }));
  }
  if (typeof val === "string" && IMG_RE.test(val)) return imageRow(path, val);
  if (typeof val === "string" && val.length > 40) return h("textarea", { rows: 2, onchange: (e) => commit(e.target.value) }, val);
  return h("input", { value: val ?? "", onchange: (e) => commit(e.target.value) });
}

function autoForm(path, obj, depth = 0) {
  const box = h("div", { class: depth ? "nest" : "" });
  for (const [k, v] of Object.entries(obj ?? {})) {
    const p = [...path, k];
    if (v && typeof v === "object") {
      const label = Array.isArray(v) ? `${k} [${v.length}]` : k;
      const d = h("details", {}, h("summary", {}, label));
      d.addEventListener("toggle", () => { if (d.open && d.children.length === 1) d.append(autoForm(p, v, depth + 1)); }, { once: false });
      if (Array.isArray(v) && v.length && typeof v[0] !== "object") d.open = false;
      box.append(d);
    } else box.append(field(k, valueInput(p, v)));
  }
  return box;
}

function collectImages(obj, path = ["props"], out = []) {
  if (typeof obj === "string" && IMG_RE.test(obj)) out.push({ path, val: obj });
  else if (obj && typeof obj === "object") for (const [k, v] of Object.entries(obj)) collectImages(v, [...path, k], out);
  return out;
}
function imageRow(path, val) {
  return h("div", { class: "imgrow" },
    h("div", { class: "pic" }, h("img", { src: fileUrl(val), loading: "lazy" })),
    h("div", {},
      h("div", { class: "path" }, val),
      h("div", { class: "row", style: "margin-top:4px" },
        h("button", { class: "mini", onclick: () => pickAsset((p) => change(() => setAt(scene(), path, p))) }, "Swap"),
        h("button", { class: "mini", title: "Remove the background (rembg) and use the cut-out", onclick: () => cutout(path, val) }, "Cut-out"))));
}
async function cutout(path, val) {
  toast("Making cut-out… (first time loads the model, ~20 s)");
  try { const r = await api("/api/cutout", { image: val, kind: "none" }); change(() => setAt(scene(), path, r.image)); toast("Cut-out ready: " + r.image); }
  catch (e) { toast(e.message, true); }
}

function renderInspector() {
  const ins = $("#inspector"); ins.innerHTML = "";
  const sc = scene(); if (!sc) { ins.append(h("p", { class: "muted" }, "No scenes yet. Add one on the left.")); return; }
  const st = S.byId[sc.type];

  ins.append(h("h3", {}, "Style"),
    h("div", { class: "stylebox" },
      h("b", {}, sc.type),
      h("p", {}, st?.looks || "Style not in the catalogue."),
      h("div", { class: "row" },
        h("button", { class: "primary", onclick: () => openStyles() }, "Change style"),
        h("button", { onclick: () => openStyles(true) }, "Suggest for this line"))));

  ins.append(h("h3", {}, "Scene"),
    field("Voice line", h("textarea", { rows: 3, onchange: (e) => change(() => (sc.anchorText = e.target.value), false) }, sc.anchorText || "")),
    field("Scene id", h("input", { value: sc.id, onchange: (e) => change(() => (sc.id = e.target.value.trim() || sc.id)) })),
    field("Length (s)", h("input", { type: "number", step: "0.1", min: "0.3", value: sc.durationSec ?? 3, onchange: (e) => change(() => { sc.durationSec = +e.target.value; }) })),
    field("Transition", (() => {
      const opts = new Set(["cut", "fade", "slide", "wipe", "zoom", "whip", "flash", sc.transition || "cut"]);
      const s = h("select", { onchange: (e) => change(() => (sc.transition = e.target.value), false) }, [...opts].map((o) => h("option", { value: o, selected: o === (sc.transition || "cut") }, o)));
      return s;
    })()),
    field("Mood / SFX", h("input", { value: sc.mood || "", placeholder: "e.g. reveal, tense (leave empty = no sound)", onchange: (e) => change(() => { if (e.target.value) sc.mood = e.target.value; else delete sc.mood; }, false) })));

  const texts = sc.props?.texts;
  if (Array.isArray(texts) && texts.length) {
    ins.append(h("h3", {}, "Big text"));
    texts.forEach((t, i) => ins.append(h("div", { class: "textrow" },
      h("input", { value: t.text ?? "", onchange: (e) => change(() => (sc.props.texts[i].text = e.target.value), false) }),
      h("input", { type: "color", value: COLOR_RE.test(t.color || "") && (t.color || "").length === 7 ? t.color : "#ffffff", oninput: (e) => change(() => (sc.props.texts[i].color = e.target.value), false) }),
      h("input", { type: "number", value: t.size ?? 100, title: "size", onchange: (e) => change(() => (sc.props.texts[i].size = +e.target.value), false) }))));
    ins.append(h("div", { class: "row" },
      h("button", { class: "mini", onclick: () => change(() => sc.props.texts.push({ ...texts.at(-1), text: "NEW TEXT", y: Math.min(0.95, (texts.at(-1).y ?? 0.2) + 0.08) })) }, "+ text"),
      h("button", { class: "mini danger", onclick: () => change(() => sc.props.texts.pop()) }, "− last")));
  }

  const imgs = collectImages(sc.props);
  ins.append(h("h3", {}, `Photos & cut-outs (${imgs.length})`));
  if (!imgs.length) ins.append(h("p", { class: "muted small" }, "This scene has no images. Use “All settings” below or pick another style."));
  imgs.forEach((im) => ins.append(imageRow(im.path, im.val)));

  ins.append(h("h3", {}, "All settings"),
    h("p", { class: "muted small" }, "Every setting of this style, as a form. Changes are kept when you save."),
    autoForm(["props"], sc.props || {}));

  const ta = h("textarea", { rows: 12, spellcheck: "false", style: "font:12px ui-monospace,Consolas,monospace" }, JSON.stringify(sc, null, 2));
  ins.append(h("details", {}, h("summary", {}, "Raw JSON (advanced)"), ta,
    h("button", { class: "mini", onclick: () => { try { const v = JSON.parse(ta.value); change(() => (S.sb.scenes[S.sel] = v)); } catch (e) { toast("JSON error: " + e.message, true); } } }, "Apply JSON")));

  ins.append(h("h3", {}, "Scene actions"), h("div", { class: "row" },
    h("button", { onclick: () => change(() => { const c = structuredClone(sc); c.id = sc.id + "_copy"; S.sb.scenes.splice(S.sel + 1, 0, c); S.sel++; }) }, "Duplicate"),
    h("button", { onclick: () => S.sel > 0 && change(() => { const [m] = S.sb.scenes.splice(S.sel, 1); S.sb.scenes.splice(--S.sel, 0, m); }) }, "Move up"),
    h("button", { onclick: () => S.sel < S.sb.scenes.length - 1 && change(() => { const [m] = S.sb.scenes.splice(S.sel, 1); S.sb.scenes.splice(++S.sel, 0, m); }) }, "Move down"),
    h("button", { class: "danger", onclick: () => confirm(`Delete scene ${sc.id}?`) && change(() => { S.sb.scenes.splice(S.sel, 1); clampSel(); }) }, "Delete")));
}

/* ---------- preview ---------- */
function renderPreview() {
  const sc = scene(); const t = $("#time");
  t.max = Math.max(0.1, +(sc?.durationSec || 3)).toFixed(2);
  if (+t.value > +t.max) t.value = t.max;
  $("#timeLabel").textContent = (+t.value).toFixed(2) + " s";
  const img = sc && S.stills[sc.id];
  $("#still").src = img ? fileUrl(img) + "&v=" + Date.now() : "";
  $("#still").style.visibility = img ? "visible" : "hidden";
  $("#frameHint").hidden = !!img;
}
async function renderFrame() {
  const sc = scene(); if (!sc) return;
  if (S.dirty) await save();
  $("#busy").hidden = false; $("#renderBtn").disabled = true;
  try {
    const r = await api("/api/still", { path: S.path, sceneId: sc.id, t: +$("#time").value });
    S.stills[sc.id] = r.image; renderPreview(); renderScenes(); toast(`Frame ${r.frame} rendered in ${(r.ms / 1000).toFixed(1)} s`);
  } catch (e) { toast(e.message, true); }
  finally { $("#busy").hidden = true; $("#renderBtn").disabled = false; pollWorker(); }
}
async function pollWorker() {
  try { const s = await api("/api/status"); const w = $("#worker"); w.textContent = s.worker ? "preview engine on" : "preview engine off"; w.className = "pill" + (s.worker ? " on" : ""); } catch {}
}

/* ---------- style library ---------- */
function openModal(title, body) { $("#modalTitle").textContent = title; const b = $("#modalBody"); b.innerHTML = ""; b.append(body); $("#modal").hidden = false; }
function closeModal() { $("#modal").hidden = true; }

async function openStyles(suggestFirst = false) {
  const sc = scene();
  let sugg = [];
  if (sc && (suggestFirst || sc.anchorText)) {
    try { const r = await api("/api/suggest", { line: sc.anchorText || "", index: S.sel, n: S.sb.scenes.length }); sugg = r.styles; if (suggestFirst) toast(`Line type: ${r.beat}`); } catch {}
  }
  const groups = ["All", ...new Set(S.styles.map((s) => s.group))];
  let group = suggestFirst ? "Suggested" : "All", q = "", onlyRender = true;
  const grid = h("div", { class: "grid" });
  const chips = h("div", { class: "filters" });
  const draw = () => {
    chips.innerHTML = "";
    chips.append(h("input", { placeholder: "Search styles…", value: q, oninput: (e) => { q = e.target.value.toLowerCase(); drawGrid(); }, style: "width:220px" }));
    for (const g of (sugg.length ? ["Suggested", ...groups] : groups)) chips.append(h("button", { class: "chip" + (g === group ? " on" : ""), onclick: () => { group = g; draw(); } }, g));
    chips.append(h("label", { class: "small" }, h("input", { type: "checkbox", checked: onlyRender, onchange: (e) => { onlyRender = e.target.checked; drawGrid(); } }), " only styles that preview here"));
    drawGrid();
  };
  const drawGrid = () => {
    grid.innerHTML = "";
    let list = group === "Suggested" ? sugg.map((id) => S.byId[id]).filter(Boolean) : S.styles.filter((s) => group === "All" || s.group === group);
    if (onlyRender && group !== "Suggested") list = list.filter((s) => s.renders);
    if (q) list = list.filter((s) => (s.id + " " + s.looks + " " + s.group).toLowerCase().includes(q));
    for (const s of list.slice(0, 300)) {
      grid.append(h("div", { class: "card" + (sugg.includes(s.id) ? " sugg" : "") },
        h("div", { class: "id" }, s.id, s.num ? h("span", { class: "muted small" }, "  " + s.num) : null),
        h("div", {}, s.renders ? h("span", { class: "badge ok" }, "previews here") : h("span", { class: "badge" }, "skill build" + (s.skill ? ": " + s.skill : "")),
          s.hook ? h("span", { class: "badge hook" }, "hook") : null, s.photo ? h("span", { class: "badge" }, "photo") : h("span", { class: "badge" }, "no photo")),
        h("div", { class: "looks" }, s.looks || s.where),
        h("div", { class: "row" },
          s.renders ? h("button", { class: "mini primary", onclick: () => applyStyle(s.id, false) }, "Use") : null,
          S.examples[s.id] ? h("button", { class: "mini", title: "Use with the layout from " + S.examples[s.id]._from, onclick: () => applyStyle(s.id, true) }, "Use with example") : null,
          !s.renders && s.skill ? h("button", { class: "mini", onclick: () => openSkill(s.skill) }, "How to build") : null)));
    }
    if (!list.length) grid.append(h("p", { class: "muted" }, "No styles match."));
  };
  draw();
  openModal(`Style library · ${S.styles.length} styles`, h("div", {}, chips, grid));
}
function applyStyle(id, withExample) {
  change(() => {
    const sc = scene();
    sc.type = id; sc.engine = "remotion";
    if (withExample && S.examples[id]) { const ex = structuredClone(S.examples[id]); sc.props = ex.props || {}; if (!sc.durationSec) sc.durationSec = ex.durationSec; }
  });
  closeModal(); toast(`Style set to ${id}. Press “Preview frame” to see it.`);
}

/* ---------- assets ---------- */
function pickAsset(onPick) {
  const grid = h("div", { class: "assets" });
  const load = async (q = "") => {
    const list = await api("/api/assets?q=" + encodeURIComponent(q)); grid.innerHTML = "";
    for (const p of list) grid.append(h("div", { class: "a", title: p, onclick: () => { closeModal(); onPick(p); } }, h("img", { src: fileUrl(p), loading: "lazy" }), h("div", {}, p.split("/").pop())));
  };
  const drop = h("div", { class: "drop" }, "Drop a photo here, or ", h("label", { style: "text-decoration:underline;cursor:pointer" }, "choose a file", h("input", { type: "file", accept: "image/*", hidden: true, onchange: (e) => upload(e.target.files[0]) })));
  const upload = async (f) => {
    if (!f) return;
    try {
      const r = await fetch("/api/upload", { method: "POST", headers: { "X-Filename": encodeURIComponent(f.name) }, body: f }).then((x) => x.json());
      if (!r.ok) throw new Error(r.error); closeModal(); onPick(r.image); toast("Uploaded " + r.image + ". Press Cut-out to remove the background.");
    } catch (e) { toast(e.message, true); }
  };
  drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
  drop.addEventListener("dragleave", () => drop.classList.remove("over"));
  drop.addEventListener("drop", (e) => { e.preventDefault(); upload(e.dataTransfer.files[0]); });
  const search = h("input", { placeholder: "Search assets…", style: "width:260px;margin-bottom:10px", oninput: (e) => { clearTimeout(search._t); search._t = setTimeout(() => load(e.target.value), 250); } });
  openModal("Pick a photo", h("div", {}, drop, search, grid)); load();
}

/* ---------- skills ---------- */
async function loadSkills() {
  const list = await api("/api/skills"); const ul = $("#skills"); ul.innerHTML = "";
  for (const s of list) ul.append(h("li", { onclick: () => openSkill(s.name) }, h("b", {}, s.name), h("span", {}, s.description.slice(0, 160) + (s.description.length > 160 ? "…" : ""))));
}
async function openSkill(name) {
  try { const txt = await fetch("/api/text?path=" + encodeURIComponent(`.claude/skills/${name}/SKILL.md`)).then((r) => { if (!r.ok) throw new Error("not found"); return r.text(); });
    openModal(`Skill · ${name}`, h("pre", { class: "md" }, txt)); }
  catch { toast(`Skill “${name}” is not in this repo's .claude/skills.`, true); }
}

/* ---------- add scene ---------- */
function addScene() {
  change(() => {
    const base = scene();
    const ex = S.examples["pro_cutout_stage"];
    const sc = ex ? structuredClone(ex) : { engine: "remotion", type: "pro_cutout_stage", durationSec: 3, transition: "cut", props: {} };
    delete sc._from; sc.id = `s${String(S.sb.scenes.length + 1).padStart(2, "0")}_new`; sc.anchorText = ""; sc.durationSec = base?.durationSec || 3;
    S.sb.scenes.splice(S.sel + 1, 0, sc); S.sel++;
  });
}

/* ---------- main ---------- */
function render() { if (!S.sb) return; clampSel(); renderScenes(); renderStrip(); renderInspector(); renderPreview(); }

async function init() {
  $("#project").onchange = (e) => openProject(e.target.value);
  $("#save").onclick = save; $("#undo").onclick = undo; $("#redo").onclick = redo;
  $("#addScene").onclick = addScene; $("#renderBtn").onclick = renderFrame;
  $("#time").oninput = () => ($("#timeLabel").textContent = (+$("#time").value).toFixed(2) + " s");
  $("#safeToggle").onchange = (e) => ($("#safe").hidden = !e.target.checked);
  $("#stopWorker").onclick = async () => { await api("/api/stop", {}); pollWorker(); toast("Preview engine stopped."); };
  $("#modalClose").onclick = closeModal; $("#modal").onclick = (e) => e.target.id === "modal" && closeModal();
  document.querySelectorAll(".tabs button").forEach((b) => (b.onclick = () => {
    document.querySelectorAll(".tabs button").forEach((x) => x.classList.toggle("on", x === b));
    $("#tab-scenes").hidden = b.dataset.tab !== "scenes"; $("#tab-skills").hidden = b.dataset.tab !== "skills";
  }));
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea") && !(e.ctrlKey && e.key === "s")) return;
    if (e.ctrlKey && e.key === "s") { e.preventDefault(); save(); }
    else if (e.ctrlKey && e.key === "z") { e.preventDefault(); undo(); }
    else if (e.ctrlKey && e.key === "y") { e.preventDefault(); redo(); }
    else if (e.key === "Escape") closeModal();
    else if (e.key === "ArrowDown" && S.sb) { S.sel = Math.min(S.sel + 1, S.sb.scenes.length - 1); render(); }
    else if (e.key === "ArrowUp" && S.sb) { S.sel = Math.max(S.sel - 1, 0); render(); }
  });
  window.addEventListener("beforeunload", (e) => { if (S.dirty) { e.preventDefault(); e.returnValue = ""; } });
  const st = await api("/api/styles"); S.styles = st.styles; S.examples = st.examples; S.byId = Object.fromEntries(S.styles.map((s) => [s.id, s]));
  await Promise.all([loadProjects(), loadSkills()]); pollWorker();
  if (location.hash === "#styles") openStyles(true);
  if (location.hash === "#assets") pickAsset(() => {});
}
init().catch((e) => toast("Could not start: " + e.message, true));
