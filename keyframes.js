// Pure CSS @keyframes generator. No DOM. Tests pass synthetic keyframe data.
//
// A "keyframe" is { stop: number (0..100), props: { [cssProp]: string } }.
// An "animation" is { name, duration, easing, iterations, fillMode, frames: Keyframe[] }.

// Generate a CSS @keyframes block from a list of frames.
//
// e.g.
//   buildKeyframes("bounce", [
//     { stop:   0, props: { transform: "translateY(0)" } },
//     { stop:  50, props: { transform: "translateY(-40px)" } },
//     { stop: 100, props: { transform: "translateY(0)" } },
//   ])
// →
//   @keyframes bounce {
//     0% { transform: translateY(0); }
//     50% { transform: translateY(-40px); }
//     100% { transform: translateY(0); }
//   }
export function buildKeyframes(name, frames) {
  if (!frames || frames.length === 0) {
    return `@keyframes ${name} {}`;
  }
  // Sort by stop position to keep output deterministic regardless of input order.
  const sorted = [...frames].sort((a, b) => a.stop - b.stop);
  const lines = sorted.map((f) => {
    const decls = Object.entries(f.props)
      .filter(([, v]) => v !== "" && v != null)
      .map(([k, v]) => `${k}: ${v};`)
      .join(" ");
    return `  ${f.stop}% { ${decls} }`;
  });
  return `@keyframes ${name} {\n${lines.join("\n")}\n}`;
}

// Build the shorthand `animation:` declaration from an animation config.
//
// CSS animation shorthand order: name | duration | timing-function | delay |
// iteration-count | direction | fill-mode | play-state. We support
// (name, duration, easing, iterations, fillMode) — the common subset.
export function buildAnimationDecl(animation) {
  const parts = [
    animation.name,
    `${animation.duration}s`,
    animation.easing || "ease",
  ];
  if (animation.iterations !== undefined && animation.iterations !== 1) {
    parts.push(animation.iterations === "infinite" ? "infinite" : String(animation.iterations));
  }
  if (animation.fillMode && animation.fillMode !== "none") {
    parts.push(animation.fillMode);
  }
  return parts.join(" ");
}

// Build the full CSS block: @keyframes definition + a `.preview` selector
// with the animation declaration applied.
export function buildFullCSS(animation, selector = ".preview") {
  const kf = buildKeyframes(animation.name, animation.frames);
  const decl = buildAnimationDecl(animation);
  return `${kf}\n\n${selector} {\n  animation: ${decl};\n}`;
}

// Standard timing-function presets users will reach for. Cubic-bezier values
// match common UI libraries (Material, iOS).
export const EASING_PRESETS = [
  { value: "linear",         label: "linear" },
  { value: "ease",           label: "ease" },
  { value: "ease-in",        label: "ease-in" },
  { value: "ease-out",       label: "ease-out" },
  { value: "ease-in-out",    label: "ease-in-out" },
  { value: "cubic-bezier(0.34, 1.56, 0.64, 1)", label: "back-out" },
  { value: "cubic-bezier(0.68, -0.55, 0.27, 1.55)", label: "back-in-out" },
];

// Common CSS properties users animate. Each entry is the property name and a
// hint for the placeholder UI.
export const ANIMATABLE_PROPS = [
  { prop: "transform",        placeholder: "translateY(-40px), rotate(360deg), scale(1.2)" },
  { prop: "opacity",          placeholder: "0..1" },
  { prop: "background-color", placeholder: "#3b82f6 or rgb()" },
  { prop: "border-radius",    placeholder: "8px or 50%" },
  { prop: "filter",           placeholder: "blur(4px), hue-rotate(90deg)" },
];

// Find the unique CSS properties touched anywhere in the animation. Used by
// the renderer to decide which property inputs to show by default.
export function propsUsed(frames) {
  const seen = new Set();
  for (const f of frames) {
    for (const k of Object.keys(f.props)) seen.add(k);
  }
  return [...seen];
}
