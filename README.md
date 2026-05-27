# css-animation-designer

[![Demo](https://img.shields.io/badge/demo-sen.ltd%2Fportfolio%2Fcss--animation--designer-7cc4ff)](https://sen.ltd/portfolio/css-animation-designer/)

Visual CSS `@keyframes` editor with live preview. Edit keyframe stops, transforms, opacity, and colors on a timeline; copy the generated CSS. Pure generator separated from UI, 14 unit tests under `node --test`.

**Live demo**: https://sen.ltd/portfolio/css-animation-designer/

![Screenshot](./assets/screenshot.png)

## 特徴

- 6 presets (bounce / fade / spin / pulse / shake / slide) — pick one and the timeline + preview update instantly
- Edit keyframe stops (0–100%) with multiple animated properties per frame
- Animation config: name, duration, easing (7 presets including cubic-bezier back-out), iterations, fill-mode
- **Live preview** — the generated CSS is injected as a `<style>` tag so DevTools "Animations" inspector picks it up
- **Replay** button (re-applies the animation with a forced reflow)
- Copy generated CSS to clipboard
- 14 unit tests for the pure `@keyframes` + animation-shorthand generator
- Zero dependencies, no build step

## ローカル起動

```sh
npm run serve
# → http://localhost:8080
```

## テスト

```sh
npm test
```

## アーキテクチャ

```
keyframes.js  ← @keyframes / animation 短縮プロパティ生成（DOM 非依存、Node テスト可）
presets.js    ← bounce / fade / spin など 6 種のプリセット config
app.js        ← UI グルー（state 編集 → keyframes.js → <style> 注入 + 出力）
```

`keyframes.js` には DOM も `<style>` も登場しない。`{ name, duration, easing, frames: [{ stop, props }] }` を受け取って文字列を返すだけ。Node の組み込みテストランナーで 14 件のケースを検証している。UI 層は state を編集して都度 `<style>` タグを書き換える単純な構造。

## ライセンス

MIT. See [LICENSE](./LICENSE).

<!-- sen-publish:links -->
## Links

- 🌐 Demo: https://sen.ltd/portfolio/css-animation-designer/
- 📝 記事: https://qiita.com/sen-ltd/items/2ea3bc1bb1eb6dda0a2d
- 📝 dev.to: https://dev.to/sendotltd/a-visual-css-keyframes-editor-in-500-lines-plus-the-same-animation-wont-restart-trap-and-how-23o
<!-- /sen-publish:links -->
