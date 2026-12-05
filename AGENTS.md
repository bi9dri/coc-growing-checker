# Project Instructions (coc-growing-checker)

CoC（クトゥルフ神話TRPG）6版・7版のオンラインセッションログから技能の成長判定・経験チェックを自動集計・ダイスロールする完全クライアントサイド動作の Web アプリケーション。

## 開発ルール

- パッケージマネージャーは `pnpm` を厳守（npm/yarn/bun 禁止）。
- 依存関係のバージョンはすべて固定（`^` / `~` 禁止）。更新は 7 日以上経過したバージョンのみ採用する。
- コミット前の品質ゲート: `npx vp check`、`npx vp test`、`npx vp build` がすべて成功すること。
- Web 標準の UI・CSS・アクセシビリティ実装には `modern-web-guidance`、テスト作成・修復には `playwright-test-*` スキルを活用する。
