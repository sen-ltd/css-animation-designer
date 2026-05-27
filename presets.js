// Animation presets shown in the toolbar. Each preset is a complete
// animation config that replaces the current state when picked.

export const PRESETS = {
  bounce: {
    name: "bounce",
    duration: 1,
    easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    iterations: "infinite",
    fillMode: "none",
    frames: [
      { stop: 0,   props: { transform: "translateY(0)" } },
      { stop: 50,  props: { transform: "translateY(-40px)" } },
      { stop: 100, props: { transform: "translateY(0)" } },
    ],
  },
  fade: {
    name: "fade",
    duration: 0.6,
    easing: "ease-out",
    iterations: "infinite",
    fillMode: "none",
    frames: [
      { stop: 0,   props: { opacity: "0", transform: "translateY(20px)" } },
      { stop: 100, props: { opacity: "1", transform: "translateY(0)" } },
    ],
  },
  spin: {
    name: "spin",
    duration: 1.5,
    easing: "linear",
    iterations: "infinite",
    fillMode: "none",
    frames: [
      { stop: 0,   props: { transform: "rotate(0deg)" } },
      { stop: 100, props: { transform: "rotate(360deg)" } },
    ],
  },
  pulse: {
    name: "pulse",
    duration: 1.2,
    easing: "ease-in-out",
    iterations: "infinite",
    fillMode: "none",
    frames: [
      { stop: 0,   props: { transform: "scale(1)",    opacity: "1" } },
      { stop: 50,  props: { transform: "scale(1.15)", opacity: "0.8" } },
      { stop: 100, props: { transform: "scale(1)",    opacity: "1" } },
    ],
  },
  shake: {
    name: "shake",
    duration: 0.6,
    easing: "ease-in-out",
    iterations: "infinite",
    fillMode: "none",
    frames: [
      { stop: 0,   props: { transform: "translateX(0)" } },
      { stop: 25,  props: { transform: "translateX(-10px)" } },
      { stop: 50,  props: { transform: "translateX(10px)" } },
      { stop: 75,  props: { transform: "translateX(-10px)" } },
      { stop: 100, props: { transform: "translateX(0)" } },
    ],
  },
  slide: {
    name: "slide",
    duration: 0.7,
    easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    iterations: "infinite",
    fillMode: "none",
    frames: [
      { stop: 0,   props: { transform: "translateX(-100px)", opacity: "0" } },
      { stop: 100, props: { transform: "translateX(0)",      opacity: "1" } },
    ],
  },
};
