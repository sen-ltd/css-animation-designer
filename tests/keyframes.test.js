import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  buildKeyframes,
  buildAnimationDecl,
  buildFullCSS,
  propsUsed,
} from "../keyframes.js";

describe("buildKeyframes", () => {
  test("single keyframe renders cleanly", () => {
    const out = buildKeyframes("fade", [
      { stop: 0, props: { opacity: "1" } },
    ]);
    assert.match(out, /^@keyframes fade \{/);
    assert.match(out, /0% \{ opacity: 1; \}/);
  });

  test("multiple keyframes render in stop order regardless of input order", () => {
    const out = buildKeyframes("bounce", [
      { stop: 100, props: { transform: "translateY(0)" } },
      { stop: 0,   props: { transform: "translateY(0)" } },
      { stop: 50,  props: { transform: "translateY(-40px)" } },
    ]);
    const lines = out.split("\n");
    assert.ok(lines[1].includes("0%"));
    assert.ok(lines[2].includes("50%"));
    assert.ok(lines[3].includes("100%"));
  });

  test("multiple props on one frame render in one line", () => {
    const out = buildKeyframes("multi", [
      { stop: 0, props: { transform: "scale(1)", opacity: "1" } },
    ]);
    assert.match(out, /transform: scale\(1\);/);
    assert.match(out, /opacity: 1;/);
  });

  test("empty / null prop values are skipped", () => {
    const out = buildKeyframes("partial", [
      { stop: 0, props: { transform: "scale(1)", opacity: "" } },
      { stop: 100, props: { transform: "scale(1.2)", opacity: null } },
    ]);
    assert.doesNotMatch(out, /opacity:/);
    assert.match(out, /transform: scale\(1\)/);
  });

  test("empty frames produces an empty block", () => {
    assert.equal(buildKeyframes("empty", []), "@keyframes empty {}");
  });
});

describe("buildAnimationDecl", () => {
  test("minimal: name + duration + easing", () => {
    assert.equal(
      buildAnimationDecl({ name: "fade", duration: 1, easing: "ease-out" }),
      "fade 1s ease-out",
    );
  });

  test("iterations of 1 are omitted (default)", () => {
    const decl = buildAnimationDecl({
      name: "fade", duration: 1, easing: "ease", iterations: 1,
    });
    assert.equal(decl, "fade 1s ease");
  });

  test("infinite iteration renders as 'infinite'", () => {
    const decl = buildAnimationDecl({
      name: "spin", duration: 2, easing: "linear", iterations: "infinite",
    });
    assert.equal(decl, "spin 2s linear infinite");
  });

  test("fillMode forwards is included", () => {
    const decl = buildAnimationDecl({
      name: "slide", duration: 1, easing: "ease", fillMode: "forwards",
    });
    assert.equal(decl, "slide 1s ease forwards");
  });

  test("fillMode 'none' is omitted", () => {
    const decl = buildAnimationDecl({
      name: "slide", duration: 1, easing: "ease", fillMode: "none",
    });
    assert.equal(decl, "slide 1s ease");
  });
});

describe("buildFullCSS", () => {
  test("combines keyframes + selector + animation declaration", () => {
    const css = buildFullCSS({
      name: "fade",
      duration: 0.5,
      easing: "ease",
      frames: [
        { stop: 0,   props: { opacity: "0" } },
        { stop: 100, props: { opacity: "1" } },
      ],
    });
    assert.match(css, /@keyframes fade/);
    assert.match(css, /opacity: 0/);
    assert.match(css, /opacity: 1/);
    assert.match(css, /\.preview \{/);
    assert.match(css, /animation: fade 0\.5s ease/);
  });

  test("custom selector", () => {
    const css = buildFullCSS({
      name: "x", duration: 1, easing: "ease",
      frames: [{ stop: 0, props: { transform: "scale(1)" } }],
    }, ".my-button");
    assert.match(css, /\.my-button \{/);
  });
});

describe("propsUsed", () => {
  test("collects unique properties across all frames", () => {
    const used = propsUsed([
      { stop: 0,   props: { transform: "scale(1)", opacity: "0" } },
      { stop: 100, props: { transform: "scale(1.2)", "background-color": "#fff" } },
    ]);
    assert.deepEqual(used.sort(), ["background-color", "opacity", "transform"]);
  });

  test("empty frames returns empty array", () => {
    assert.deepEqual(propsUsed([]), []);
  });
});
