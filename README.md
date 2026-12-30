# coc-growing-checker

CoC（クトゥルフ神話TRPG）6版・7版のオンラインセッションログから技能の成長判定・経験チェックを自動集計・ダイスロールする Web アプリケーション。ログはサーバーへ送信せず、ブラウザ内で完結する。

## 対応ツール・形式

オンラインセッションツール:

- CCFOLIA（ココフォリア）: 全ログ HTML（旧）、JSON 出力、ログ出力＋、HTML 出力（ZIP / 解凍後 HTML）
- Tekey: Tekey 形式 HTML、どどんとふ形式 HTML、タブ別 HTML、ダークテーマ / タイムスタンプ付き HTML
- Udonarium（ユドナリウム）: ルームデータ ZIP（`data.xml`）、単体 `data.xml`
- Udonarium Lycoris: 通常ログ HTML、にわとり風 HTML
- Udonarium Axe: 通常ログ HTML、タブ別 HTML、装飾スタイル HTML、互換形式 HTML、テキスト形式
- VESPERNA: チャットログテキスト

キャラクターシート管理ツール（初期技能値の読み込み）:

- いあきゃら: チャットパレット形式
- Charaeno（キャラエノ）: チャットパレット形式（各種技能表記・専門分野対応）

## 機能

- 6版 / 7版両対応（ログ形式からの自動判定と画面上の手動切替）
- BCDice のローカル実行による経験チェック（`1D100 > 現在値`、7版の 96〜100 自動成長救済）と成長ロール（既定 `1D10`、`1D6` や固定値へ変更可）
- 対象チャンネル選択（`main` / `other` / `info` 等）と成長対象の判定結果フィルタ
- 除外ロール設定（正気度ロール、能力値ロール、シークレットダイス）
- 幸運の成長設定（全員に自動追加 / ログにあれば成否不問 / 通常の成功判定）
- 90% 到達時の正気度（SAN）回復ルール（2D6、7版公式）
- 専門分野: 転換可能な技能（Transferable Skills）選択ルール
- ドラッグ＆ドロップ読み込み（ZIP 対応）、キャラクター別タブ、技能値のインライン編集と手動追加・削除
- 技能単独ロール・キャラ単位一括ロール・全探索者一括ロール、成長結果サマリーのクリップボードコピー

## 開発

```bash
pnpm install
pnpm dev
pnpm check
pnpm test
pnpm run test:mutation
pnpm build
pnpm run deploy
```

Cloudflare Workers（Static Assets）で配信する。
