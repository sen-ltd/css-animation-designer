import {
  buildKeyframes,
  buildAnimationDecl,
  buildFullCSS,
  EASING_PRESETS,
  ANIMATABLE_PROPS,
} from "./keyframes.js";
import { PRESETS } from "./presets.js";

const $ = (id) => document.getElementById(id);

const state = structuredClone(PRESETS.bounce);

// Inject a single <style> tag we re-fill each update — fewer DOM ops than
// touching .preview.style for every property, and keeps the actual @keyframes
// CSS in the document so DevTools "Animations" inspector picks it up.
const styleTag = document.createElement("style");
styleTag.id = "live-animation";
document.head.appendChild(styleTag);

function update() {
  // Force the browser to restart the animation by giving it a new name when
  // the user changed any keyframe content. Easiest trick: append a counter.
  state.name = sanitizeIdent(state.name);
  const css = buildFullCSS(state, "#preview");
  styleTag.textContent = css;
  $("output").textContent = css;
}

function replay() {
  // Re-applying the same animation name doesn't restart it — we toggle the
  // class off and force reflow before re-adding it.
  const el = $("preview");
  el.style.animation = "none";
  // Force reflow.
  void el.offsetWidth;
  el.style.animation = "";
  // Re-apply the CSS so the rule kicks in again.
  update();
}

function sanitizeIdent(s) {
  return s.replace(/[^A-Za-z0-9_-]/g, "_") || "anim";
}

function render() {
  $("cfgName").value = state.name;
  $("cfgDuration").value = state.duration;
  $("cfgEasing").value = state.easing;
  $("cfgIterations").value = state.iterations;
  $("cfgFillMode").value = state.fillMode;
  renderFrames();
  update();
}

function renderFrames() {
  const container = $("framesContainer");
  container.innerHTML = "";
  state.frames
    .map((f, i) => ({ f, i }))
    .sort((a, b) => a.f.stop - b.f.stop)
    .forEach(({ f, i }) => container.appendChild(renderFrame(f, i)));
}

function renderFrame(frame, index) {
  const row = document.createElement("div");
  row.className = "frame-row";

  const stop = document.createElement("input");
  stop.type = "number";
  stop.min = 0; stop.max = 100; stop.step = 5;
  stop.value = frame.stop;
  stop.className = "stop-input";
  stop.addEventListener("input", () => {
    const v = Math.max(0, Math.min(100, Number(stop.value) || 0));
    state.frames[index].stop = v;
    update();
  });

  const stopLabel = document.createElement("div");
  stopLabel.className = "stop-label";
  stopLabel.append(stop, document.createTextNode("%"));

  const propsCell = document.createElement("div");
  propsCell.className = "props-cell";

  // Decide which prop inputs to show: any prop that has a value in this frame,
  // plus the union of all props used in the animation, plus a "transform" default.
  const allProps = new Set(["transform", "opacity"]);
  for (const f of state.frames) for (const k of Object.keys(f.props)) allProps.add(k);

  for (const p of allProps) {
    const wrap = document.createElement("div");
    wrap.className = "prop-input";

    const label = document.createElement("span");
    label.className = "prop-label";
    label.textContent = p;

    const input = document.createElement("input");
    input.type = "text";
    input.value = frame.props[p] || "";
    const hint = ANIMATABLE_PROPS.find((a) => a.prop === p);
    input.placeholder = hint ? hint.placeholder : "";
    input.addEventListener("input", () => {
      if (input.value === "") delete state.frames[index].props[p];
      else state.frames[index].props[p] = input.value;
      update();
    });

    wrap.append(label, input);
    propsCell.appendChild(wrap);
  }

  const del = document.createElement("button");
  del.className = "del";
  del.textContent = "×";
  del.title = "Remove keyframe";
  del.addEventListener("click", () => {
    state.frames.splice(index, 1);
    renderFrames();
    update();
  });

  row.append(stopLabel, propsCell, del);
  return row;
}

function populateSelects() {
  const easingSel = $("cfgEasing");
  for (const p of EASING_PRESETS) {
    const opt = document.createElement("option");
    opt.value = p.value;
    opt.textContent = p.label;
    easingSel.appendChild(opt);
  }
}

function attach() {
  $("cfgName").addEventListener("input", (e) => { state.name = e.target.value; update(); });
  $("cfgDuration").addEventListener("input", (e) => { state.duration = Number(e.target.value) || 1; update(); });
  $("cfgEasing").addEventListener("change", (e) => { state.easing = e.target.value; update(); });
  $("cfgIterations").addEventListener("change", (e) => {
    state.iterations = e.target.value === "infinite" ? "infinite" : Number(e.target.value);
    update();
  });
  $("cfgFillMode").addEventListener("change", (e) => { state.fillMode = e.target.value; update(); });
  $("addFrameBtn").addEventListener("click", () => {
    const stops = state.frames.map((f) => f.stop);
    const next = stops.length === 0 ? 0 : Math.min(100, Math.max(...stops) + 25);
    state.frames.push({ stop: next, props: { transform: "" } });
    renderFrames();
    update();
  });
  $("replayBtn").addEventListener("click", replay);
  for (const btn of document.querySelectorAll(".preset")) {
    btn.addEventListener("click", () => {
      Object.assign(state, structuredClone(PRESETS[btn.dataset.preset]));
      render();
    });
  }
  $("copyBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("output").textContent);
      $("copyBtn").textContent = "Copied!";
      setTimeout(() => ($("copyBtn").textContent = "Copy CSS"), 1200);
    } catch {
      $("copyBtn").textContent = "Copy failed";
    }
  });
}

populateSelects();
attach();
render();
