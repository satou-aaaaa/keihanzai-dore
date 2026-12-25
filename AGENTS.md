# AGENTS.md

何が軽犯罪？：場面から、軽犯罪法の行い11（刃物の隠し持ち・侵入道具の隠し持ち・のぞき見・禁止場所への立入り・危ない犬の放置・火の不注意・物の投げつけ・ごみ・廃物の投棄・はり札・近所迷惑の大音量・うその通報）を当てる1日5問の学習ゲーム。ふつう・むずかしいの行いの問題は正解のあとに「条文ではどんな言い方？」（4つ）も選ぶ。拘留・科料など、条文の決まりの問題も出る。`index.html` と `data.js`（問題の種類）を GitHub Pages で公開する。

## 準備（最初に一度）

```bash
bash scripts/setup.sh   # Node.js（版は .nvmrc）を確かめ、検査の依存とブラウザを入れる。何度実行してもよい
```

Claude Code のクラウドセッションでは `.claude/settings.json` のフックが自動で実行する。

## push する前の確認

```bash
node qa/run.mjs   # 問題（13種類×3000問：選び肢・答えは1つ・答えと2段目が出典の決め方どおり・出典）・今日の5問と上級（3年分）・とことん・通しで遊ぶ・続きから・2段目・復習・幅320px・PWA・引き継ぎ・見やすさ（CI の QA と同じ）
```

## このリポジトリの決まり

- 中身は軽犯罪法（昭和23年法律第39号）の条文だけ（e-Gov法令検索 <https://laws.e-gov.go.jp/law/323AC0000000039>。URL は `data.js` の `SRC`。2026-12-25 に第1条の第2・3・9・11・12・14・16・23・27・32・33号と第2〜4条を読んだ）。刑は刑法第16条（拘留は1日以上30日未満）・第17条（科料は千円以上一万円未満）。法律が変わったら条文を読み直す。
- 扱うのは上の11の行いだけ。判例で分かれる場面・実際の事件・実在の人名は出さない。場面の言い方は行いごとに決まった手がかりだけを使い、QA が別の表で「ちょうど1つの行いに当たる」ことを確かめる。2段目の言い方は条文の言葉（正当な理由がなくて・相当の注意をしないで・みだりに・公務員）で、場面にもその言葉を入れて条文と合わせる。
- 言い方：遊び方と「このゲームについて」と README に、実際の事件の判断や法律相談には使わず、弁護士などに相談することを置く（QA が見る）。
- 問題は2つの形。行いの問題（場面から11を選ぶ）と決まりの問題（刑・条文の言葉）。やさしいは選び肢3つ、ふつう・むずかしいは4つ（むずかしいはまぎらわしい相手を必ず入れる）。やさしいの「あぶない行い」・ふつう・むずかしいの行いの問題は、正解したら2段目「条文ではどんな言い方？」（4つ）を選ぶ。決まりの問題とほかのやさしい問題に2段目は無い。2回目のヒントはまちがいを消して2つにしぼり、要点（`key`）も見せる。
- 今日の5問（やさしい2・ふつう2・むずかしい1、種類は重ねない）・上級（むずかしい3、今日のむずかしいと別）は日本時間の日付の種で決まり、だれでも同じ。`Math.random()` は練習・とことんの種だけ。乱数は `sort` の比較の中で引かない。`KINDS`・言い回し・まちがいの選び肢は、足すだけでも過去の日の問題が変わる。公開後は変えず、変えるときは QA の `PINS`・`PINQ` を作り直して理由を PR に書く。`data.js` を変える PR は自動ではマージされない（`hold_paths`）。
- 上級の種類は `hardPick`（`data.js` の部品。shared-workflows `template/parts/data/hardPick.js` の写しで、ここでは直さない）で回して選び、前の日の上級と重ならない（QA が見る）。
- ★はまちがい＋ヒントの数（0で★3・1で★2・2以上で★1）。上級はヒントなし。時間制限なし。
- 好きなだけ遊べる：チケット・ライフ・回数制限・🔒で開くモードを入れない（shared-workflows `routines/game-dev.md` F1〜F7。QA が見る）。とことん（`runs.e`）はまちがえても続き、「ここで降りる」で終わる。
- 1問を深くする：`depth.js` と `qa/depth-check.mjs` は shared-workflows `template/` の写しで、ここでは直さない。自信あり・2段目「条文ではどんな言い方？」・復習（1→3→7日後）。記録 `khz-v1`・文字 `khz-fs`・復習 `khz-depth`。
- 共有は遊ぶ人が押したときに開くリンクだけ。シェアの文に問題・答えを出さない。感想は Issue フォーム（`.github/ISSUE_TEMPLATE/feedback.yml`）を開くだけ。応援は Ko-fi へのただのリンクだけ。
- 外へ通信しない（CSP の `connect-src 'self'` を広げない）。見やすさ（`<!-- a11y:begin -->`〜`end`・`qa/a11y.mjs`）と引き継ぎ（`transfer.js`・`qa/transfer-check.mjs`）は shared-workflows `template/` の写しで、ここでは直さない。
- 画面の土台は、同じ法律系の「どの罪？」（tsumi-dore。画面の部品は shared-workflows の `scripts/new-game.mjs` で入れた）から写した。写し元の言葉が残っていないかを QA が見る。保存の読み直しは共通部品 GameStore（`<!-- store:begin -->`〜`end`。shared-workflows `template/store/store.js` の写しで、ここでは直さない）。
- PWA：画面のファイルを足したら `sw.js` の `SHELL` にも足し、中身を大きく変えたら `CACHE` の版を上げる。アイコンは `node tools/make-icons.cjs`、`og.png` は `node tools/make-og.cjs`。
- 公開リポジトリなので、個人情報・鍵を入れない。

## 公開

- GitHub Pages は `main` のルート（`/`）を公開する。PR の QA と Secret scan が ✅ になると `automerge.yml` が自動でマージする。止めたいときは下書きにするか、ラベル「自動マージしない」を付ける。
- `sw.js`・`manifest.webmanifest`・`data.js` を変える PR は自動ではマージされない（`hold_paths`）。CodeRabbit のレビューを読み、手でマージする直前に今の head へのレビューを読み直す。CodeRabbit は PR に `@coderabbitai review` とコメントして頼む。

## 共通のきまり

- PR の作り方・マージの仕方は satou-aaaaa/shared-workflows の `routines/pr.md`、全体のきまりは `routines/common.md` に従う。
- CI の部品は shared-workflows の共通部品を呼ぶ。リポジトリ側の .github/workflows には呼び出しと設定値だけを書く。
- Claude 以外の AI・人が作業するときは、shared-workflows の `routines/tool-map.md` と `routines/without-claude.md` を読む。
