// 何が軽犯罪？の問題を作る（ブラウザと node の両方で使う）。
// 中身は、軽犯罪法（昭和23年法律第39号）の条文だけ（e-Gov法令検索。2026-12-25 に読んだ）。刑は刑法第16条（拘留）・第17条（科料）。
// 使う条文：第1条の第2号（刃物）・第3号（侵入の道具）・第9号（火）・第11号（投げる・注ぐ）・第12号（犬）・第14号（大きな音）・第16号（うその申し出）・第23号（のぞき）・第27号（ごみ）・第32号（立入禁止）・第33号（はり札）、第2〜4条。
// 刑は条文のとおり「拘留又は科料」。判例で分かれる場面・法律相談になる場面は出さない。
// 1問は、場面から軽犯罪法のどの行いか（11）を選ぶか、条文の決まりの問いに答える。ふつう・むずかしいの行いの問題と、やさしいの「あぶない行い」は、正解したら2段目「条文では、どんな言い方？」（4つ）も選ぶ。
// 乱数 R は呼ぶ回数が毎回同じになるように使う（sort の比較の中では引かない）。同じ tag なら、どの端末でも同じ問題になる。
// KINDS・言い回し・まちがいの選び肢は、足すだけでも過去の日の問題が変わる（選ぶ範囲が変わるため）。公開したあとは変えず、変えるときは qa/run.mjs の PINS を作り直して PR に理由を書く。
(function (root) {
  "use strict";
  const LV = ["やさしい", "ふつう", "むずかしい"];

  // 出典（画面の「なぜ」に出す）
  const SRC = {
    law: ["e-Gov法令検索「軽犯罪法」（昭和23年法律第39号）", "https://laws.e-gov.go.jp/law/323AC0000000039"],
  };

  // 1段目の答えになる行い（番号で持つ）。名前は問いの言葉をそのまま使わない（問いに答えが出てしまう）
  const TERMS = ["刃物の隠し持ち", "侵入道具の隠し持ち", "のぞき見", "禁止場所への立入り", "危ない犬の放置", "火の不注意", "物の投げつけ", "ごみ・廃物の投棄", "はり札・はり紙", "近所迷惑の大音量", "うその通報"];
  const T = Object.fromEntries(TERMS.map((t, i) => [t, i]));

  // 2段目「条文では、どんな言い方？」の4つ。名前と sub に1段目の答えの言葉を書かない。行いごとに1つ
  const GROUPS = {
    g0: { name: "「正当な理由がなくて」", sub: "例：わけもなく、という意味の言葉" },
    g1: { name: "「相当の注意をしないで」", sub: "例：うっかりが問われる言葉" },
    g2: { name: "「みだりに」", sub: "例：むやみに、という言葉" },
    g3: { name: "「公務員」が出てくる", sub: "例：役所の人にかかわる言葉" },
  };
  const GK = Object.keys(GROUPS);
  const GOF = [0, 0, 0, 0, 0, 1, 1, 2, 2, 3, 3]; // 行いの番号 → 言い方の番号
  const GWHY = [
    "条文で、「正当な理由がなくて」とあります。第2・3・12・23・32号です。",
    "条文で、「相当の注意をしないで」とあります。第9・11号です。",
    "条文で、「みだりに」とあります。第27・33号です。",
    "条文で、「公務員」が出てきます。第14号（制止）・第16号（申し出）です。",
  ];
  const GSRC = Object.fromEntries(GK.map((g) => [g, ["law"]]));

  // part:ri:begin（shared-workflows の template/parts/data/ri.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  // part:ri:end
  // part:shuffle:begin（shared-workflows の template/parts/data/shuffle.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function shuffle(R, a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(R, 0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  // part:shuffle:end
  // part:pickN:begin（shared-workflows の template/parts/data/pickN.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function pickN(R, a, n) { return shuffle(R, a).slice(0, n); }
  // part:pickN:end
  // part:wrongByRank:begin（shared-workflows の template/parts/data/wrongByRank.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function wrongByRank(R, ans, pool, n) { const u = [...new Set(pool)].filter((v) => v !== ans), lo = u.filter((v) => v < ans), hi = u.filter((v) => v > ans); if (lo.length + hi.length < n) return pickN(R, u, n); const a = Math.max(0, n - hi.length), b = Math.min(n, lo.length), r = a + Math.floor(R() * (b - a + 1)); return [...pickN(R, lo, r), ...pickN(R, hi, n - r)]; }
  // part:wrongByRank:end
  // 数の選び肢は「正解より小さい選び肢の数」をどれも同じ割合にする（正解がいつも大きさの真ん中、をなくす。2026-12-25 の公開から）
  const numOf = (o) => { const ms = String(o).replace(/(\d),(?=\d{3})/g, "$1").match(/-?\d+(?:\.\d+)?万?/g); return ms && ms.length === 1 ? parseFloat(ms[0]) * (ms[0].endsWith("万") ? 1e4 : 1) : NaN; };
  function wrongOf(R, ans, ws, n) {
    const u = [...new Set(ws)].filter((x) => x !== ans), byNum = new Map(u.map((x) => [numOf(x), x]));
    if (typeof ans !== "string" || !Number.isFinite(numOf(ans)) || byNum.has(NaN) || byNum.size !== u.length || byNum.size < n || byNum.has(numOf(ans))) return pickN(R, ws, n);
    return wrongByRank(R, numOf(ans), [...byNum.keys()], n).map((v) => byNum.get(v));
  }
  const MEDIA = { abu: "あぶない行い", meiwaku: "迷惑・うそ", basho: "場所・物", fact: "条文の決まり" };

  // 行いを選ぶ問題の選び肢：やさしいは3つ、ふつう・むずかしいは4つ。むずかしいはまぎらわしい相手 p を必ず入れる。pool：選び肢の候補（番号）
  function distract(R, a, lv, p, pool) {
    const out = [], n = lv === 0 ? 2 : 3;
    if (lv === 2 && p != null) out.push(p);
    for (const i of shuffle(R, pool.filter((x) => x !== a && !out.includes(x)))) { if (out.length >= n) break; out.push(i); }
    return out;
  }
  // 場面の言い回し（行いごとに3つ）。使う言葉は、行いごとに決まった手がかり（qa/run.mjs の表）だけ
  const W = ["包丁", "ナイフ", "刺身包丁", "鉄の棒"];
  const K = ["合かぎ", "のみ", "ガラス切り"];
  const PL = ["夜の住宅街", "駅の裏の道", "アパートの外", "暗い路地"];
  const PE = ["近所の人", "隣の家の人", "知り合い", "同じ階の人"];
  const BD = ["資材置き場", "工事現場", "私有地の林", "工場の敷地"];
  const BL = ["木造の建物", "森林", "わらの山", "枯れ草の原"];
  const OB = ["小石", "ガラスのびん", "空き缶", "木の枝"];
  const JU = ["ソファ", "自転車", "ストーブ", "古いテレビ"];
  const CH = ["ビラ", "宣伝のポスター", "シール"];
  const SO = ["ラジオ", "スピーカー", "楽器", "カラオケ"];
  const SK = ["火事", "がけ崩れ", "ひったくり事件"];
  const SCENE = [
    // 0 刃物の隠し持ち（第2号）
    [(x) => `正当な理由がないのに、${x.W}をかばんの奥に隠して持ち歩いていた`, (x) => `正当な理由なく、上着の内側に${x.W}を隠して、街を歩いた`, (x) => `${x.PL}で、正当な理由がないのに${x.W}を服の下に隠して持っていた`],
    // 1 侵入道具の隠し持ち（第3号）
    [(x) => `正当な理由がないのに、${x.K}をかばんの奥に隠して持ち歩いていた`, (x) => `正当な理由なく、ポケットに${x.K}を隠して持っていた`, (x) => `${x.PL}で、正当な理由がないのに${x.K}を服の下に隠して持っていた`],
    // 2 のぞき見（第23号）
    [(x) => `正当な理由がないのに、${x.PE}の家のふろ場を、窓のすきまからひそかにのぞいた`, (x) => `正当な理由がなく、銭湯の更衣室を、ひそかにのぞいた`, (x) => `正当な理由なく、公衆トイレの中を、ひそかにのぞいた`],
    // 3 禁止場所への立入り（第32号）
    [(x) => `「立入禁止」の${x.BD}に、正当な理由がないのに入った`, (x) => `正当な理由がないのに、他人の田畑に入った`, (x) => `入ることを禁じた${x.BD}に、理由もなく入った`],
    // 4 危ない犬の放置（第12号）
    [(x) => `人にかみつく癖があると分かっている犬を、正当な理由がないのに放した`, (x) => `人にかみつく癖があるとはっきりしている犬のくさりを、正当な理由がないのにはずして放した`, (x) => `人にかみつく癖があると分かっている${x.PE}の犬を、わけもなく庭から放した`],
    // 5 火の不注意（第9号）
    [(x) => `相当の注意をしないで、${x.BL}のすぐ近くで火をたいた`, (x) => `強い風の日に、相当の注意をしないで、${x.BL}の近くで火をたいた`, (x) => `相当の注意をしないで、ガソリンの近くで火気を用いた`],
    // 6 物の投げつけ（第11号）
    [(x) => `相当の注意をしないで、人が通る歩道に向けて、${x.OB}を投げた`, (x) => `相当の注意をしないで、ベランダから人通りのある道に、${x.OB}を投げ落とした`, (x) => `相当の注意をしないで、通行人のいる道に向けて、バケツの水を注いだ`],
    // 7 ごみ・廃物の投棄（第27号）
    [(x) => `道ばたに、家庭ごみの袋をみだりに捨てた`, (x) => `川原に、いらなくなった${x.JU}を、みだりに捨てた`, (x) => `公共の利益に反して、公園の隅にごみの袋をみだりに捨てた`],
    // 8 はり札・はり紙（第33号）
    [(x) => `他人の家のかべに、みだりに${x.CH}をはった`, (x) => `他人の家の塀に、断りなく${x.CH}をはった`, (x) => `他人の店のシャッターに、みだりに${x.CH}をはった`],
    // 9 近所迷惑の大音量（第14号）
    [(x) => `公務員の制止をきかずに、${x.SO}の音を異常に大きく出して、近所に迷惑をかけた`, (x) => `警察官に制止されたのに、夜中に${x.SO}の音を異常に大きく出し続けて、近所に迷惑をかけた`, (x) => `役所の職員に制止されたのに、${x.SO}の音を異常に大きく出して、静けさをこわした`],
    // 10 うその通報（第16号）
    [(x) => `実際には起きていない${x.SK}を、「起きた」と警察や消防に申し出た`, (x) => `ありもしない${x.SK}を、「今起きている」と公務員に申し出た`, (x) => `起きていない${x.SK}を、「見た」と警察にうそをついて申し出た`],
  ];
  // 2026-12-26 の出題から使う場面（場面の文に2段目の答え「正当な理由がなくて／相当の注意をしないで／みだりに／公務員」の言葉を入れない。
  // 条文の要件（使う用事がない・火の始末をしない・無断・警察官の制止）は、別の言い方で場面に残す。12/25までの日付つきの種は上の SCENE のまま）
  const SCENE2 = [
    // 0 刃物の隠し持ち（第2号）
    [(x) => `使う用事は何もないのに、${x.W}をかばんの奥に隠して持ち歩いていた`, (x) => `仕事でも料理でもなく、上着の内側に${x.W}を隠して、街を歩いた`, (x) => `${x.PL}で、使う用事もないまま${x.W}を服の下に隠して持っていた`],
    // 1 侵入道具の隠し持ち（第3号）
    [(x) => `使う用事は何もないのに、${x.K}をかばんの奥に隠して持ち歩いていた`, (x) => `仕事でもなく、ポケットに${x.K}を隠して持っていた`, (x) => `${x.PL}で、使う用事もないまま${x.K}を服の下に隠して持っていた`],
    // 2 のぞき見（第23号）
    [(x) => `${x.PE}の家のふろ場を、窓のすきまからひそかにのぞいた`, (x) => `銭湯の更衣室を、ひそかにのぞいた`, (x) => `公衆トイレの中を、ひそかにのぞいた`],
    // 3 禁止場所への立入り（第32号）
    [(x) => `「立入禁止」の${x.BD}に、用もないのに入った`, (x) => `なんの用もないのに、他人の田畑に入った`, (x) => `入ることを禁じた${x.BD}に、ただ見たいだけで入った`],
    // 4 危ない犬の放置（第12号）
    [(x) => `人にかみつく癖があると分かっている犬を、気晴らしにくさりからはずして放した`, (x) => `人にかみつく癖があるとはっきりしている犬のくさりを、ただ面白がってはずして放した`, (x) => `人にかみつく癖があると分かっている${x.PE}の犬を、気まぐれに庭から放した`],
    // 5 火の不注意（第9号）
    [(x) => `火の始末を気にかけないまま、${x.BL}のすぐ近くで火をたいた`, (x) => `強い風の日に、水の用意も見張りもないまま、${x.BL}の近くで火をたいた`, (x) => `火の用心をせずに、ガソリンの近くで火気を用いた`],
    // 6 物の投げつけ（第11号）
    [(x) => `下を確かめずに、人が通る歩道に向けて、${x.OB}を投げた`, (x) => `下の人通りを確かめずに、ベランダから人通りのある道に、${x.OB}を投げ落とした`, (x) => `確かめもせずに、通行人のいる道に向けて、バケツの水を注いだ`],
    // 7 ごみ・廃物の投棄（第27号）
    [(x) => `道ばたに、家庭ごみの袋を黙って捨てた`, (x) => `川原に、いらなくなった${x.JU}を、持ち帰らずに捨てた`, (x) => `公園の隅に、誰も見ていないうちに、ごみの袋を捨てた`],
    // 8 はり札・はり紙（第33号）
    [(x) => `他人の家のかべに、持ち主に無断で${x.CH}をはった`, (x) => `他人の家の塀に、許しを得ないまま${x.CH}をはった`, (x) => `他人の店のシャッターに、持ち主に断らず${x.CH}をはった`],
    // 9 近所迷惑の大音量（第14号：警察官は公務員）
    [(x) => `警察官に「やめなさい」と止められたのに、${x.SO}の音を異常に大きく出して、近所に迷惑をかけた`, (x) => `警察官に止められたのに、夜中に${x.SO}の音を異常に大きく出し続けて、近所に迷惑をかけた`, (x) => `交番の警察官に強く止められたのに、${x.SO}の音を異常に大きく出して、静けさをこわした`],
    // 10 うその通報（第16号：警察・消防の職員は公務員）
    [(x) => `実際には起きていない${x.SK}を、「起きた」と警察署に申し出た`, (x) => `ありもしない${x.SK}を、「今起きている」と消防署に申し出た`, (x) => `起きていない${x.SK}を、「見た」と交番でうそをついて申し出た`],
  ];
  const SINCE = "2026-12-26"; // この日の出題から SCENE2。日付のない種（練習・とことん）も SCENE2
  let sceneTable = SCENE;
  const pk = (R, a) => ri(R, 0, a.length - 1);
  // 場面を作る。呼ぶ回数は行いによらず同じ（乱数 R を11回引く）
  function scene(R, a) {
    const i = [pk(R, W), pk(R, K), pk(R, PL), pk(R, PE), pk(R, BD), pk(R, BL), pk(R, OB), pk(R, JU), pk(R, CH), pk(R, SO), pk(R, SK)], s = ri(R, 0, 2);
    const x = { W: W[i[0]], K: K[i[1]], PL: PL[i[2]], PE: PE[i[3]], BD: BD[i[4]], BL: BL[i[5]], OB: OB[i[6]], JU: JU[i[7]], CH: CH[i[8]], SO: SO[i[9]], SK: SK[i[10]] };
    return { q: sceneTable[a][s](x), v: `${a}.${s}.${i.join("")}` };
  }
  // 行いを選ぶ問題。ans：答えになる行いの候補（番号）、p：答えごとのまぎらわしい相手、pool：選び肢の候補
  function nameQ(col, ans, p, pool) {
    return (R, lv) => {
      const a = ans[ri(R, 0, ans.length - 1)], sc = scene(R, a), ds = distract(R, a, lv, p[a], pool);
      return { type: "act", media: MEDIA[col], q: sc.q, opts: shuffle(R, [a, ...ds]).map((i) => TERMS[i]), ans: TERMS[a], rev: false, v: `${sc.v}:${ds.join(".")}` };
    };
  }
  // 決まりの問題。pick(R)：{ q, ans, ws, v }
  function factQ(pick) {
    return (R, lv) => {
      const x = pick(R), ds = wrongOf(R, x.ans, x.ws, lv === 0 ? 2 : 3);
      return { type: "fact", media: MEDIA.fact, q: x.q, opts: shuffle(R, [x.ans, ...ds]), ans: x.ans, rev: false, ...(x.why ? { why: x.why } : {}), v: `${x.v}:${ds.map((d) => x.ws.indexOf(d)).join(".")}` };
    };
  }
  // A：行いを答える問題（grp は make で付く）。F：決まりの問題
  const A = (id, lv, col, name, look, key, why, make) => ({ id, lv, a: 0, ans: null, grp: lv > 0 || id === "abu", col, name, look, key, why, src: ["law"], make });
  const F = (id, lv, name, look, key, why, make) => ({ id, lv, a: -1, ans: null, grp: false, col: "fact", name, look, key, why, src: ["law"], make });
  const NL = "軽犯罪法では、";

  const KINDS = [
    // ---- やさしい ----
    A("abu", 0, "abu", "あぶない行い（刃物・犬・火）", "持ち歩いたか、放したか、火を使ったか。", "刃物を隠すのは刃物、犬を放すのは犬、火は火の不注意です。",
      NL + "正当な理由なく刃物を隠して持つこと、危ない犬を放すこと、注意せずに火をたくことが罰されます。",
      nameQ("abu", [0, 4, 5], {}, [0, 4, 5])),
    A("meiwaku", 0, "meiwaku", "人にかける迷惑（のぞき・大きな音・ごみ）", "のぞいたか、音を出したか、捨てたか。", "のぞけばのぞき見、大きな音は大音量、捨てればごみです。",
      NL + "ひそかにのぞくこと、制止をきかず大きな音を出すこと、みだりにごみを捨てることが罰されます。",
      nameQ("meiwaku", [2, 9, 7], {}, [2, 9, 7])),
    A("uso", 0, "basho", "うそ・立入り・はり札", "うそを言ったか、入ったか、はったか。", "うそを申し出ればうその通報、禁止場所に入れば立入り、はればはり札です。",
      NL + "起きていないことを公務員に申し出ること、入ることを禁じた所に入ること、みだりにはり札をすることが罰されます。",
      nameQ("basho", [10, 3, 8], {}, [10, 3, 8])),
    // ---- ふつう ----
    A("abu2", 1, "abu", "あぶない行い（刃物・道具・火・投げる）", "何を隠したか、火か、投げたかを見ます。", "刃物と道具は隠して持つ、火は火の不注意、投げれば投げつけです。",
      NL + "刃物・侵入の道具を隠して持つこと、火の不注意、人の通る所へ物を投げることが罰されます。",
      nameQ("abu", [0, 1, 5, 6], {}, [0, 1, 4, 5, 6])),
    A("basho2", 1, "basho", "場所・物・のぞき（立入り・ごみ・はり札・のぞき）", "入った・捨てた・はった・のぞいた、のどれかです。", "入れば立入り、捨てればごみ、はればはり札、のぞけばのぞき見です。",
      NL + "禁止場所に入ること、ごみを捨てること、はり札をすること、ひそかにのぞくことが罰されます。",
      nameQ("basho", [3, 7, 8, 2], {}, [3, 7, 8, 2, 4, 9])),
    A("kyoku2", 1, "meiwaku", "音・うそ・のぞき・ごみ", "音を出した・うそを言った・のぞいた・捨てた。", "大きな音は大音量、うそは通報、のぞけばのぞき見、捨てればごみです。",
      NL + "制止をきかず大きな音を出すこと、起きていないことの申し出、のぞき、ごみの投棄が罰されます。",
      nameQ("meiwaku", [9, 10, 2, 7], {}, [9, 10, 2, 7, 3, 6])),
    F("kei", 1, "刑の決まり（拘留と科料）", "刑法の拘留・科料の決まりです。", "軽犯罪法の刑は、拘留または科料です。拘留は30日未満です。",
      NL + "第1条の行いは、拘留（1日以上30日未満）または科料（千円以上一万円未満）に処されます。",
      factQ((R) => {
        const L = [
          { q: "軽犯罪法の第1条の行いは、どんな刑？", ans: "拘留または科料", ws: ["拘禁刑または罰金", "拘禁刑だけ", "罰金だけ", "科料だけ", "拘留だけ"] },
          { q: "拘留は、何日未満？", ans: "30日", ws: ["3日", "10日", "20日", "60日", "100日", "300日"] },
          { q: "科料は、何円未満？", ans: "1万円", ws: ["100円", "1,000円", "5,000円", "10万円", "100万円", "1,000万円"] },
        ], i = ri(R, 0, L.length - 1);
        return { ...L[i], v: `${i}` };
      })),
    // ---- むずかしい ----
    A("kakushi", 2, "abu", "何を隠したか（刃物と侵入の道具）", "隠して持ったものは何か。", "刃物などは刃物、合かぎなどは侵入の道具の隠し持ちです。",
      NL + "刃物・鉄棒などを隠して持てば第2号、合かぎ・のみ・ガラス切りなどを隠して持てば第3号です。",
      nameQ("abu", [0, 1], { 0: 1, 1: 0 }, [0, 1, 3, 7, 2])),
    A("hinage", 2, "abu", "火か、投げるか（火の不注意と物の投げつけ）", "火をたいたか、物を投げ注いだか。", "火をたけば火の不注意、投げ・注げば物の投げつけです。",
      NL + "相当の注意をしないで、火をたけば第9号、人に害の出るおそれのある所へ物を投げ・注げば第11号です。",
      nameQ("abu", [5, 6], { 5: 6, 6: 5 }, [5, 6, 0, 4, 9])),
    A("mida", 2, "basho", "捨てたか、はったか（ごみと、はり札）", "捨てたか、はったか。", "捨てればごみ・廃物の投棄、はればはり札です。",
      NL + "みだりにごみや廃物を棄てれば第27号、他人の家などにみだりにはり札をすれば第33号です。",
      nameQ("basho", [7, 8], { 7: 8, 8: 7 }, [7, 8, 3, 2, 10])),
    A("nozoki", 2, "basho", "のぞいたか、入ったか（のぞきと立入り）", "のぞいたか、入ったか。", "のぞけばのぞき見、禁止場所や田畑に入れば立入りです。",
      NL + "ひそかにのぞけば第23号、入ることを禁じた場所や他人の田畑に正当な理由なく入れば第32号です。",
      nameQ("basho", [2, 3], { 2: 3, 3: 2 }, [2, 3, 1, 8, 7])),
    F("joken", 2, "条文の言葉", "条文の言い回しを思い出します。", "第4条は、国民の権利を不当に侵害しないよう留意する、とあります。",
      NL + "第2条は刑の免除、第3条は教唆・幇助、第4条は権利を不当に侵害しない留意を定めています。",
      factQ((R) => {
        const L = [
          { q: "第1条の罪は、拘留か何に処される？", ans: "科料", ws: ["罰金", "拘禁刑", "没収", "過料"], why: NL + "第1条の行いは、拘留または科料に処されます。" },
          { q: "第4条：適用するとき、国民の何を不当に侵害しないよう留意する？", ans: "権利", ws: ["財産", "時間", "名誉", "自由"], why: NL + "第4条で、適用するときは国民の権利を不当に侵害しないよう留意するとされています。" },
          { q: "第2条：情状により、刑を何することができる？", ans: "免除", ws: ["2倍に", "重く", "延期", "公表"], why: NL + "第2条で、情状によって、刑を免除することができるとされています。" },
          { q: "第3条：第1条の罪を教唆・幇助した者は、何に準ずる？", ans: "正犯", ws: ["未遂", "共犯", "被害者", "証人"], why: NL + "第3条で、第1条の罪を教唆・幇助した者は正犯に準ずるとされています。" },
          { q: "刃物を隠して持つのは、何がないとき罰される？", ans: "正当な理由", ws: ["許可", "届け出", "目的", "年齢"], why: NL + "第2号で、正当な理由がなくて刃物などを隠して携帯していた者が罰されます。" },
          { q: "ごみを棄てる罪は、何に反して、みだりにしたとき？", ans: "公共の利益", ws: ["道路の決まり", "近所の約束", "個人の好み", "町内の習わし"], why: NL + "第27号で、公共の利益に反してみだりにごみなどを棄てた者が罰されます。" },
        ], i = ri(R, 0, L.length - 1);
        return { ...L[i], v: `${i}` };
      })),
    F("kei2", 2, "刑の決まり（以上）", "拘留・科料の下の線です。", "拘留は1日以上、科料は千円以上です。",
      NL + "拘留は1日以上30日未満、科料は1,000円以上1万円未満です（刑法第16・17条）。",
      factQ((R) => {
        const L = [
          { q: "拘留は、何日以上？", ans: "1日", ws: ["3日", "10日", "30日", "100日"] },
          { q: "科料は、何円以上？", ans: "1,000円", ws: ["100円", "500円", "5,000円", "1万円", "10万円"] },
          { q: "拘留は、1日以上で、何日未満？", ans: "30日", ws: ["3日", "10日", "20日", "60日", "100日", "300日"] },
          { q: "科料は、1,000円以上で、何円未満？", ans: "1万円", ws: ["2,000円", "3,000円", "5,000円", "10万円", "100万円", "1,000万円"] },
        ], i = ri(R, 0, L.length - 1);
        return { ...L[i], v: `${i}` };
      })),
  ];
  const BY = Object.fromEntries(KINDS.map((k) => [k.id, k]));
  const kindsOf = (lv) => KINDS.filter((k) => k.lv === lv).map((k) => k.id);

  // part:seedOf:begin（shared-workflows の template/parts/data/seedOf.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function seedOf(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // part:seedOf:end
  // part:rng:begin（shared-workflows の template/parts/data/rng.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // part:rng:end
  // 1問を作る。tag は「種類|種」（例 "gou|2026-12-25:d0"）。同じ tag ならいつも同じ問題
  function make(tag) {
    const [kind] = String(tag).split("|"), k = Object.prototype.hasOwnProperty.call(BY, kind) ? BY[kind] : null;
    if (!k) return null;
    const dm = /^[^|]*\|(\d{4}-\d{2}-\d{2})/.exec(String(tag));
    sceneTable = dm && dm[1] < SINCE ? SCENE : SCENE2; // 12/25までの日付つきの種は昔の場面のまま（過去の出題と記録を変えない）
    const p = k.make(rng(seedOf(tag)), k.lv), grp = k.grp ? GK[GOF[TERMS.indexOf(p.ans)]] : null;
    return { tag, kind, lv: k.lv, name: k.name, look: k.look, key: k.key, why: k.why, ...p, grp, gwhy: grp ? GWHY[GK.indexOf(grp)] : "", src: [...new Set([...k.src, ...(grp ? GSRC[grp] : [])])].map((s) => SRC[s]) };
  }
  const keyOf = (P) => `${P.kind}:${P.q}:${P.opts.slice().sort().join("/")}`;

  // part:hardPick:begin（shared-workflows の template/parts/data/hardPick.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function hardPick(date, pool, extra, n) { const ord = (a) => a.slice().sort((x, y) => seedOf("hard-order:" + x) - seedOf("hard-order:" + y)), p = ord(pool), e = ord(extra || []); while (p.length < 2 * n && e.length) p.push(e.shift()); const s = (Math.floor(Date.parse(date) / 864e5) * n) % p.length; return Array.from({ length: Math.min(n, p.length) }, (_, i) => p[(s + i) % p.length]); }
  // part:hardPick:end
  // 上級の種類は前の日と重ならないよう回して選ぶ（公開の日から。むずかしい6種類から3つ）。今日のむずかしい1問は上級の3種類のほかから選ぶ
  const hardWin = (date) => hardPick(date, kindsOf(2), kindsOf(1), 3);
  function dailyTags(date) {
    const R = rng(seedOf("day:" + date)), e = pickN(R, kindsOf(0), 2), n = pickN(R, kindsOf(1), 2), h = pickN(R, kindsOf(2).filter((x) => !hardWin(date).includes(x)), 1);
    return [...e, ...n, ...h].map((id, i) => `${id}|${date}:d${i}`);
  }
  function hardTags(date) { return hardWin(date).map((id, i) => `${id}|${date}:h${i}`); }

  const KHZ = { KINDS, BY, GROUPS, GOF, GWHY, GSRC, LV, SRC, TERMS, ORGS: TERMS, MEDIA, kindsOf, seedOf, rng, make, keyOf, dailyTags, hardTags, pickN };
  if (typeof module !== "undefined" && module.exports) module.exports = KHZ; else root.KHZ = KHZ;
})(typeof self !== "undefined" ? self : this);
