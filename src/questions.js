import { BANKS } from './banks.js';
import { localDB } from './store.js';
const SafeStore = {
  _mem: {},
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return this._mem[key] ?? null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      this._mem[key] = value;
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      delete this._mem[key];
    }
  }
};
class QuestionEngine {
  config = {
    subject: "pinyin",
    grade: 4,
    volume: "",
    answerMode: "choice",
    battleSpeed: true
  };
  custom = { pinyinChars: [], englishWords: [], mathQuestions: [], chineseQuestions: [] };
  ready = Promise.resolve();
  constructor() {
    this.loadCustom();
  }
  _rand(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  _ri(a, b) {
    return a + Math.floor(Math.random() * (b - a + 1));
  }
  _shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  _choice(text, sub, correct, distractors, tip, kp, passage) {
    const answer = String(correct);
    const options = this._shuffle([answer, ...distractors.map(String)]);
    return { text, sub, options, answer, tip: tip || "", kp, input: false, passage };
  }
  _input(text, sub, answer, tip, kp) {
    return { text, sub, options: null, answer: String(answer), tip: tip || "", kp, input: true };
  }
  // ==================== 拼音 ====================
  _genPinyin(grade) {
    const P = BANKS.pinyin;
    const allYunmu = P.yunmu_single.concat(P.yunmu_compound);
    const types = ["char2p", "p2char", "classify", "spell"];
    if (grade >= 2) types.push("zhengti", "sanpin");
    if (grade >= 3) types.push("sanpin", "biaodiao");
    const t = this._rand(types);
    if (t === "char2p") {
      const pool = this.custom.pinyinChars.length && Math.random() < 0.5 ? this.custom.pinyinChars : P.chars;
      const w = this._rand(pool);
      const others = pool.filter((x) => x.p !== w.p);
      const ds = this._shuffle(others).slice(0, 3).map((x) => x.p);
      return this._choice(`" ${w.h} " \u7684\u6B63\u786E\u62FC\u97F3\u662F\uFF1F`, "\u7ED9\u6C49\u5B57\u9009\u62FC\u97F3", w.p, ds.length === 3 ? ds : P.chars.slice(0, 3).map((x) => x.p), "", "\u62FC\u97F3\u6807\u6CE8");
    }
    if (t === "p2char") {
      const pool = this.custom.pinyinChars.length && Math.random() < 0.5 ? this.custom.pinyinChars : P.chars;
      const w = this._rand(pool);
      const ds = this._shuffle(pool.filter((x) => x.h !== w.h)).slice(0, 3).map((x) => x.h);
      return this._choice(`\u62FC\u97F3" ${w.p} "\u5BF9\u5E94\u7684\u6C49\u5B57\u662F\uFF1F`, "\u7ED9\u62FC\u97F3\u9009\u6C49\u5B57", w.h, ds, "", "\u62FC\u97F3\u8BA4\u8BFB");
    }
    if (t === "classify") {
      const items = [
        { v: this._rand(P.shengmu), c: "\u58F0\u6BCD" },
        { v: this._rand(allYunmu), c: "\u97F5\u6BCD" },
        { v: this._rand(P.zhengti), c: "\u6574\u4F53\u8BA4\u8BFB\u97F3\u8282" }
      ];
      const it = this._rand(items);
      return this._choice(`" ${it.v} " \u5C5E\u4E8E\u54EA\u4E00\u7C7B\uFF1F`, "\u5B57\u6BCD\u5206\u7C7B", it.c, ["\u58F0\u6BCD", "\u97F5\u6BCD", "\u6574\u4F53\u8BA4\u8BFB\u97F3\u8282"].filter((x) => x !== it.c), "\u6574\u4F53\u8BA4\u8BFB\u97F3\u8282\u8981\u6574\u4F53\u8BB0\u5FC6\uFF0C\u4E0D\u7528\u62FC\u8BFB\u3002", "\u62FC\u97F3\u5206\u7C7B");
    }
    if (t === "spell") {
      const s = this._rand(P.shengmu.filter((x) => x.length <= 1));
      const y = this._rand(allYunmu);
      const correct = s + y;
      const ds = [y + s, s + this._rand(allYunmu.filter((x) => x !== y)), this._rand(P.zhengti)].filter((x) => x !== correct);
      const two = P.yunmu_compound.includes(y);
      return this._choice(`\u58F0\u6BCD" ${s} "\u548C\u97F5\u6BCD" ${y} "\u62FC\u5728\u4E00\u8D77\u662F\uFF1F`, "\u62FC\u97F3\u7EC4\u5408", correct, ds.slice(0, 3), two ? BANKS.pinyin.koujue.liangpin : "", "\u62FC\u8BFB\u7EC4\u5408");
    }
    if (t === "zhengti") {
      const zt = this._rand(P.zhengti);
      const ds = [];
      let guard = 0;
      while (ds.length < 3 && guard++ < 200) {
        const s = this._rand(P.shengmu), y = this._rand(allYunmu);
        const c = s + y;
        if (c !== zt && !P.zhengti.includes(c) && !ds.includes(c)) ds.push(c);
      }
      return this._choice("\u4E0B\u9762\u54EA\u4E00\u4E2A\u662F\u6574\u4F53\u8BA4\u8BFB\u97F3\u8282\uFF1F", "\u6574\u4F53\u8BA4\u8BFB", zt, ds, BANKS.pinyin.koujue.zhengti, "\u6574\u4F53\u8BA4\u8BFB\u97F3\u8282");
    }
    if (t === "sanpin") {
      const san = ["gu\u0101", "hu\xE1", "xi\xE0", "ji\u0101", "ku\xE0i", "shu\u014D", "gu\u01D2", "hu\u0101", "ji\u01CEo", "xi\xF3ng", "zu\xF2", "hu\xE0i"];
      const liang = ["b\u0101", "m\u01D4", "d\xE0", "t\xEC", "n\u01DA", "l\xE8", "p\xF3", "f\u01CE", "s\xEC", "b\u01D0", "m\u01CE", "t\xE8"];
      const pickSan = Math.random() < 0.5;
      const correct = pickSan ? this._rand(san) : this._rand(liang);
      const ds = this._shuffle(pickSan ? liang : san).slice(0, 3);
      return this._choice("\u4E0B\u9762\u54EA\u4E00\u4E2A\u97F3\u8282\u662F" + (pickSan ? "\u4E09" : "\u4E24") + "\u62FC\u97F3\u8282\uFF1F", "\u62FC\u8BFB\u5224\u65AD", correct, ds, BANKS.pinyin.koujue.sanpin, "\u4E09\u62FC\u97F3\u8282");
    }
    const pairs = [["iu", "u"], ["ui", "i"], ["ao", "a"], ["ou", "o"]];
    const pr = this._rand(pairs);
    return this._choice(`" ${pr[0]} " \u4E24\u4E2A\u5B57\u6BCD\u5E76\u5217\u65F6\uFF0C\u58F0\u8C03\u5E94\u6807\u5728\u8C01\u4E0A\u9762\uFF1F`, "\u6807\u8C03\u89C4\u5219", pr[1], pr[0].split("").filter((x) => x !== pr[1]), BANKS.pinyin.koujue.biaodiao, "\u6807\u8C03\u89C4\u5219");
  }
  // ==================== 英语 ====================
  _genEnglish(grade, volume) {
    const W = BANKS.english.words;
    let pool = [];
    for (let g2 = 1; g2 <= grade; g2++) {
      const v = W[g2];
      if (!v) continue;
      for (const w2 of [...v.up, ...v.down]) pool.push({ ...w2, grade: g2 });
    }
    let poolVol = "";
    if (volume && W[grade]) {
      const vp = (W[grade][volume] || []).map((w2) => ({ ...w2, grade }));
      if (vp.length >= 4) {
        pool = vp;
        poolVol = volume;
      }
    }
    const custom = volume ? this.custom.englishWords.filter((w2) => !w2.volume || w2.volume === volume) : this.custom.englishWords;
    const words = custom.length ? custom.concat(pool) : pool;
    if (this.config.answerMode === "input" && Math.random() < 0.6) {
      const w2 = this._rand(words);
      return { ...this._input(`\u8BF7\u62FC\u5199\uFF1A" ${w2.zh} " \u7684\u82F1\u8BED\u5355\u8BCD`, "\u770B\u4E2D\u6587\u62FC\u82F1\u8BED", w2.en, "", "\u82F1\u8BD1\u62FC\u5199"), volume: poolVol };
    }
    const t = Math.random() < 0.5 ? "e2z" : "z2e";
    const w = this._rand(words);
    const others = words.filter((x) => x.zh !== w.zh && x.en !== w.en);
    const ds = this._shuffle(others).slice(0, 3);
    if (t === "e2z") {
      return { ...this._choice(`" ${w.en} " \u7684\u4E2D\u6587\u610F\u601D\u662F\uFF1F`, "\u770B\u82F1\u6587\u9009\u4E2D\u6587", w.zh, ds.map((x) => x.zh), "", "\u82F1\u8BD1\u4E2D"), volume: poolVol };
    }
    return { ...this._choice(`" ${w.zh} " \u7684\u82F1\u8BED\u662F\uFF1F`, "\u770B\u4E2D\u6587\u9009\u82F1\u8BED", w.en, ds.map((x) => x.en), "", "\u4E2D\u8BD1\u82F1"), volume: poolVol };
  }
  // ==================== 数学 ====================
  _genMath(grade, volume) {
    if (!volume) return this._genMathCore(grade, "");
    let q = this._genMathCore(grade, volume);
    for (let i = 0; i < 40 && !this._mathKpInVolume(q.kp, grade, volume); i++) q = this._genMathCore(grade, volume);
    return q;
  }
  _mathKpInVolume(kp, grade, volume) {
    const cat = BANKS.math.catalog || [];
    for (const c of cat) {
      if (c.grade !== grade) continue;
      if ((kp === c.kp || kp.startsWith(c.kp)) && c.volume === volume) return true;
    }
    return false;
  }
  _mathVolumeOf(kp, grade) {
    const cat = BANKS.math.catalog || [];
    for (const c of cat) {
      if (c.grade !== grade) continue;
      if (kp === c.kp || kp.startsWith(c.kp)) return c.volume;
    }
    return null;
  }
  _genMathCore(grade, volume) {
    const custom = volume ? this.custom.mathQuestions.filter((q) => !q.volume || q.volume === volume) : this.custom.mathQuestions;
    if (custom.length && Math.random() < 0.5) {
      const q = this._rand(custom);
      return { text: q.q, sub: "\u81EA\u5B9A\u4E49\u9898\u5E93", options: null, answer: String(q.a), tip: "", kp: q.kp || "\u81EA\u5B9A\u4E49", input: true, volume: q.volume || "" };
    }
    const g = grade;
    if (g === 1) {
      if (volume === "down" || Math.random() < 0.4) {
        const t1 = this._rand(["a20borrow", "num100", "add100", "flat"]);
        if (t1 === "a20borrow") {
          const a = this._ri(11, 18), b = this._ri(a - 9, 9);
          return this._input(`${a} − ${b} = ?`, "20以内退位减", a - b, "个位不够减，用「破十法」或「想加算减」。", "20以内加减法");
        }
        if (t1 === "num100") {
          if (Math.random() < 0.5) {
            const t = this._ri(1, 9), u = this._ri(0, 9);
            return this._input(`${t} 个十和 ${u} 个一组成的数是多少？`, "100以内数的组成", t * 10 + u, "几个十就是几十，再加几个一。", "100以内数的认识");
          }
          let a = this._ri(21, 99), b = this._ri(21, 99);
          while (b === a) b = this._ri(21, 99);
          const ans = a > b ? ">" : "<";
          return this._choice(`比大小：${a} ○ ${b}，○ 里应填什么？`, "100以内比大小", ans, [">", "<", "="].filter((x) => x !== ans), "先比十位，十位相同再比个位。", "100以内数的认识");
        }
        if (t1 === "add100") {
          if (Math.random() < 0.5) {
            const aT = this._ri(1, 8), aU = this._ri(1, 8), bT = this._ri(1, 9 - aT), bU = this._ri(1, 9 - aU);
            return this._input(`${aT * 10 + aU} + ${bT * 10 + bU} = ?`, "100以内不进位加", (aT + bT) * 10 + aU + bU, "", "100以内加法");
          }
          const aT = this._ri(2, 9), aU = this._ri(1, 8), sT = this._ri(1, aT - 1), sU = this._ri(1, aU);
          return this._input(`${aT * 10 + aU} − ${sT * 10 + sU} = ?`, "100以内不退位减", (aT - sT) * 10 + aU - sU, "", "100以内减法");
        }
        const items = [
          { q: "红领巾的形状是哪种图形？", a: "三角形", d: ["圆形", "正方形", "长方形"] },
          { q: "方手帕的形状是哪种图形？", a: "正方形", d: ["三角形", "圆形", "长方形"] },
          { q: "硬币的形状是哪种图形？", a: "圆形", d: ["三角形", "正方形", "长方形"] },
          { q: "教室门的形状是哪种图形？", a: "长方形", d: ["三角形", "圆形", "正方形"] },
          { q: "车轮的形状是哪种图形？", a: "圆形", d: ["三角形", "正方形", "长方形"] },
          { q: "三角板的形状是哪种图形？", a: "三角形", d: ["圆形", "正方形", "长方形"] },
          { q: "数学书封面的形状是哪种图形？", a: "长方形", d: ["三角形", "圆形", "正方形"] },
          { q: "魔方每个面的形状是哪种图形？", a: "正方形", d: ["三角形", "圆形", "长方形"] }
        ];
        const it = this._rand(items);
        return this._choice(it.q, "认识图形", it.a, it.d, "", "有趣的图形");
      }
      const t2 = this._rand(["a10", "a20carry", "compare10", "clock", "solid"]);
      if (t2 === "a10") {
        const a2 = this._ri(1, 9), b2 = this._ri(1, 9 - a2 + 1);
        return Math.random() < 0.5 ? this._input(`${a2} + ${b2} = ?`, "10以内加法", a2 + b2, "", "10以内加减法") : this._input(`${a2 + b2} - ${a2} = ?`, "10以内减法", b2, "", "10以内加减法");
      }
      if (t2 === "a20carry") {
        const a = this._ri(2, 9), b = this._ri(10 - a, 9);
        return this._input(`${a} + ${b} = ?`, "20以内进位加", a + b, "个位相加满十，向十位进一（凑十法）。", "20以内加减法");
      }
      if (t2 === "compare10") {
        let a = this._ri(1, 10), b = this._ri(1, 10);
        while (b === a) b = this._ri(1, 10);
        const ans = a > b ? ">" : "<";
        return this._choice(`比大小：${a} ○ ${b}，○ 里应填什么？`, "比大小", ans, [">", "<", "="].filter((x) => x !== ans), "", "比大小");
      }
      if (t2 === "clock") {
        const h = this._ri(1, 12);
        return this._input(`钟面上分针指向 12，时针指向 ${h}，是几时？`, "认识钟表", h, "分针指向 12 是整时，时针指向几就是几时。", "认识钟表");
      }
      const items = [
        { q: "足球的形状像哪种立体图形？", a: "球", d: ["圆柱", "正方体", "长方体"] },
        { q: "魔方的形状是哪种立体图形？", a: "正方体", d: ["球", "圆柱", "长方体"] },
        { q: "牙膏盒的形状是哪种立体图形？", a: "长方体", d: ["球", "圆柱", "正方体"] },
        { q: "易拉罐的形状是哪种立体图形？", a: "圆柱", d: ["球", "正方体", "长方体"] }
      ];
      const it = this._rand(items);
      return this._choice(it.q, "认识图形", it.a, it.d, "", "认识图形·立体图形");
    }
    if (g === 2) {
      const types = volume === "up"
        ? ["add100", "sub100", "multiply"]
        : volume === "down"
          ? ["divide", "big", "addBig", "angles"]
          : ["add100", "sub100", "multiply", "divide", "big", "addBig", "angles"];
      const type = this._rand(types);
      if (type === "add100" || type === "sub100") {
        const a = this._ri(11, 89), b = this._ri(10, 99 - a);
        return type === "add100"
          ? this._input(`${a} + ${b} = ?`, "100\u4EE5\u5185\u52A0\u6CD5", a + b, "", "100\u4EE5\u5185\u52A0\u6CD5")
          : this._input(`${a + b} - ${b} = ?`, "100\u4EE5\u5185\u51CF\u6CD5", a, "", "100\u4EE5\u5185\u51CF\u6CD5");
      }
      if (type === "multiply") {
        const a = this._ri(2, 9), b = this._ri(2, 9);
        return this._input(`${a} \xD7 ${b} = ?`, "\u8868\u5185\u4E58\u6CD5", a * b, BANKS.math.koujue.chengfa, "\u8868\u5185\u4E58\u6CD5");
      }
      if (type === "divide") {
        const groups = this._ri(2, 9), each = this._ri(2, 9);
        return this._input(`${groups * each} \xF7 ${groups} = ?`, "\u8868\u5185\u9664\u6CD5", each, "\u7528\u4E58\u6CD5\u53E3\u8BC0\u60F3\u9664\u6CD5\u3002", "\u8868\u5185\u9664\u6CD5");
      }
      if (type === "big") {
        const thousands = this._ri(1, 9), hundreds = this._ri(0, 9), tens = this._ri(0, 9), ones = this._ri(0, 9);
        const number = thousands * 1000 + hundreds * 100 + tens * 10 + ones;
        return this._input(`${thousands} \u4E2A\u5343\u3001${hundreds} \u4E2A\u767E\u3001${tens} \u4E2A\u5341\u548C ${ones} \u4E2A\u4E00\u7EC4\u6210\u7684\u6570\u662F\u591A\u5C11\uFF1F`, "\u8BA4\u8BC6\u4E07\u4EE5\u5185\u7684\u6570", number, "\u6309\u5343\u3001\u767E\u3001\u5341\u3001\u4E2A\u4F4D\u7EC4\u6210\u6570\u5B57\u3002", "\u751F\u6D3B\u4E2D\u7684\u5927\u6570");
      }
      if (type === "addBig") {
        const a = this._ri(1000, 8999), b = this._ri(1, 9999 - a);
        return Math.random() < 0.5
          ? this._input(`${a} + ${b} = ?`, "\u4E07\u4EE5\u5185\u52A0\u6CD5", a + b, "", "\u4E07\u4EE5\u5185\u52A0\u51CF\u6CD5")
          : this._input(`${a + b} - ${b} = ?`, "\u4E07\u4EE5\u5185\u51CF\u6CD5", a, "", "\u4E07\u4EE5\u5185\u52A0\u51CF\u6CD5");
      }
      const smaller = Math.random() < 0.5;
      return this._choice(
        smaller ? "\u4E00\u4E2A\u89D2\u6BD4\u76F4\u89D2\u5C0F\uFF0C\u5B83\u662F\u4EC0\u4E48\u89D2\uFF1F" : "\u4E00\u4E2A\u89D2\u6BD4\u76F4\u89D2\u5927\uFF0C\u5B83\u662F\u4EC0\u4E48\u89D2\uFF1F",
        "\u8BA4\u8BC6\u89D2",
        smaller ? "\u9510\u89D2" : "\u949D\u89D2",
        ["\u76F4\u89D2", "\u9510\u89D2", "\u949D\u89D2"].filter((x) => x !== (smaller ? "\u9510\u89D2" : "\u949D\u89D2")),
        "\u76F4\u89D2\u6709\u4E00\u4E2A\u76F4\u89D2\u5F62\u7684\u89D2\u3002",
        "\u8BA4\u8BC6\u89D2"
      );
    }
    if (g === 3) {
      const types = volume === "up"
        ? ["twoStep", "fourOp", "addSub", "perimeter", "decimal"]
        : volume === "down"
          ? ["multiply2", "weight", "area", "fraction"]
          : ["twoStep", "fourOp", "addSub", "perimeter", "decimal", "multiply2", "weight", "area", "fraction"];
      const type = this._rand(types);
      if (type === "twoStep" || type === "fourOp") {
        const subtract = type === "fourOp" && Math.random() < 0.5;
        const a = this._ri(2, 9), b = this._ri(2, 9), c = this._ri(2, subtract ? a * b : 30);
        return this._input(`${a} \xD7 ${b} ${subtract ? "−" : "+"} ${c} = ?`, type === "twoStep" ? "\u4E24\u6B65\u6DF7\u5408\u8FD0\u7B97" : "\u56DB\u5219\u6DF7\u5408\u8FD0\u7B97", subtract ? a * b - c : a * b + c, BANKS.math.koujue.yunsuan, type === "twoStep" ? "\u4E24\u6B65\u6DF7\u5408\u8FD0\u7B97" : "\u56DB\u5219\u6DF7\u5408\u8FD0\u7B97");
      }
      if (type === "addSub") {
        const a = this._ri(1000, 7999), b = this._ri(1, 9999 - a);
        return Math.random() < 0.5
          ? this._input(`${a} + ${b} = ?`, "\u4E07\u4EE5\u5185\u52A0\u51CF\u6CD5", a + b, "", "\u4E07\u4EE5\u5185\u7684\u52A0\u51CF\u6CD5")
          : this._input(`${a + b} − ${b} = ?`, "\u4E07\u4EE5\u5185\u52A0\u51CF\u6CD5", a, "", "\u4E07\u4EE5\u5185\u7684\u52A0\u51CF\u6CD5");
      }
      if (type === "perimeter") {
        const length = this._ri(5, 30), width = this._ri(2, length - 1);
        return this._input(`\u957F ${length} \u7C73\u3001\u5BBD ${width} \u7C73\u7684\u957F\u65B9\u5F62\uFF0C\u5468\u957F\u662F\u591A\u5C11\u7C73\uFF1F`, "\u957F\u65B9\u5F62\u5468\u957F", 2 * (length + width), "\u957F\u65B9\u5F62\u5468\u957F = (\u957F + \u5BBD) \xD7 2\u3002", "\u5468\u957F");
      }
      if (type === "decimal") {
        const a = this._ri(11, 99) / 10, b = this._ri(11, 99) / 10;
        return this._input(`${a.toFixed(1)} + ${b.toFixed(1)} = ?`, "\u8BA4\u8BC6\u5C0F\u6570", +(a + b).toFixed(1), "\u5C0F\u6570\u52A0\u6CD5\u8981\u5C0F\u6570\u70B9\u5BF9\u9F50\u3002", "\u8BA4\u8BC6\u5C0F\u6570");
      }
      if (type === "multiply2") {
        const a = this._ri(11, 99), b = this._ri(11, 99);
        return this._input(`${a} \xD7 ${b} = ?`, "\u4E24\u4F4D\u6570\u4E58\u4E24\u4F4D\u6570", a * b, "", "\u4E24\u4F4D\u6570\u4E58\u4E24\u4F4D\u6570");
      }
      if (type === "weight") {
        const kind = this._rand(["g", "kg", "t"]);
        if (kind === "g") {
          const kg = this._ri(2, 9);
          return this._input(`${kg} \u5343\u514B = ? \u514B`, "\u5343\u514B\u4E0E\u514B\u6362\u7B97", kg * 1000, "1 \u5343\u514B = 1000 \u514B\u3002", "\u5343\u514B\u514B\u5428");
        }
        if (kind === "kg") {
          const grams = this._ri(2, 9) * 100;
          return this._input(`${grams} \u514B = ? \u5343\u514B`, "\u514B\u4E0E\u5343\u514B\u6362\u7B97", grams / 1000, "1000 \u514B = 1 \u5343\u514B\u3002", "\u5343\u514B\u514B\u5428");
        }
        const tons = this._ri(2, 9);
        return this._input(`${tons} \u5428 = ? \u5343\u514B`, "\u5428\u4E0E\u5343\u514B\u6362\u7B97", tons * 1000, "1 \u5428 = 1000 \u5343\u514B\u3002", "\u5343\u514B\u514B\u5428");
      }
      if (type === "area") {
        const length = this._ri(4, 20), width = this._ri(3, 15);
        return this._input(`\u957F ${length} \u7C73\u3001\u5BBD ${width} \u7C73\u7684\u957F\u65B9\u5F62\uFF0C\u9762\u79EF\u662F\u591A\u5C11\u5E73\u65B9\u7C73\uFF1F`, "\u957F\u65B9\u5F62\u9762\u79EF", length * width, "\u957F\u65B9\u5F62\u9762\u79EF = \u957F \xD7 \u5BBD\u3002", "\u9762\u79EF");
      }
      const denominator = this._ri(4, 10), numerator = this._ri(1, denominator - 1);
      return this._input(`\u4E00\u4E2A\u86CB\u7CD5\u5E73\u5747\u5206\u6210 ${denominator} \u4EFD\uFF0C\u53D6\u5176\u4E2D ${numerator} \u4EFD\uFF0C\u7528\u5206\u6570\u8868\u793A\u662F\u591A\u5C11\uFF1F`, "\u5206\u6570\u7684\u521D\u6B65\u8BA4\u8BC6", `${numerator}/${denominator}`, "\u5206\u6BCD\u8868\u793A\u5E73\u5747\u5206\u7684\u4EFD\u6570\uFF0C\u5206\u5B50\u8868\u793A\u53D6\u51FA\u7684\u4EFD\u6570\u3002", "\u5206\u6570\u521D\u6B65\u8BA4\u8BC6");
    }
    if (g === 4) {
      if (volume === "down" || Math.random() < 0.25) {
        const t4 = this._rand(["decAdd", "decMul", "triQuad", "equation", "avg", "view"]);
        if (t4 === "decAdd") return this._genDecimalAddSub();
        if (t4 === "decMul") return this._genDecimalMul();
        if (t4 === "triQuad") return this._genTriangleQuad();
        if (t4 === "equation") return this._genEquation();
        if (t4 === "avg") return this._genAverage();
        return this._genObservation();
      }
      const t2 = Math.random();
      if (t2 < 0.12) return this._genFourMix(volume);
      if (t2 < 0.24) return this._genWordMultiStep();
      if (t2 < 0.42) return this._genOpLaws();
      if (t2 < 0.58) return this._genBigNumbers();
      if (t2 < 0.72) return this._genAngles();
      if (t2 < 0.84) return this._genMul2();
      return this._genQuantity();
    }
    if (g === 5) {
      if (volume === "down" || Math.random() < 0.4) {
        const t5 = this._rand(["fracAdd", "fracMul", "fracDiv", "box", "eq5", "pos5"]);
        if (t5 === "fracAdd") return this._genFracAdd();
        if (t5 === "fracMul") return this._genFracMul();
        if (t5 === "fracDiv") return this._genFracDiv();
        if (t5 === "box") return this._genBox();
        if (t5 === "eq5") return this._genEq5();
        return this._genPos5();
      }
      const t5 = this._rand(["decDiv", "symMove", "factor", "area5", "fracMean", "possibility"]);
      if (t5 === "decDiv") return this._genDecDiv();
      if (t5 === "symMove") return this._genSymMove();
      if (t5 === "factor") return this._genFactor();
      if (t5 === "area5") return this._genArea5();
      if (t5 === "fracMean") return this._genFracMean();
      return this._genPossibility();
    }
    if (g === 6) {
      const types = volume === "up"
        ? ["circle", "fracMix", "percent", "ratio", "data"]
        : volume === "down"
          ? ["cylinder", "proportion", "directInverse"]
          : ["circle", "fracMix", "percent", "ratio", "data", "cylinder", "proportion", "directInverse"];
      const type = this._rand(types);
      if (type === "circle") {
        const radius = this._ri(2, 10), isArea = Math.random() < 0.5;
        return isArea
          ? this._input(`\u5706\u7684\u534A\u5F84\u662F ${radius} \u5398\u7C73\uFF0C\u9762\u79EF\u7EA6\u662F\u591A\u5C11\u5E73\u65B9\u5398\u7C73\uFF1F\uFF08\u03C0 \u53D6 3.14\uFF09`, "\u5706\u7684\u9762\u79EF", +(3.14 * radius * radius).toFixed(2), "\u5706\u9762\u79EF = \u03C0r\xB2\u3002", "\u5706")
          : this._input(`\u5706\u7684\u534A\u5F84\u662F ${radius} \u5398\u7C73\uFF0C\u5468\u957F\u7EA6\u662F\u591A\u5C11\u5398\u7C73\uFF1F\uFF08\u03C0 \u53D6 3.14\uFF09`, "\u5706\u7684\u5468\u957F", +(2 * 3.14 * radius).toFixed(2), "\u5706\u5468\u957F = 2\u03C0r\u3002", "\u5706");
      }
      if (type === "fracMix") {
        const items = [
          { q: "1/2 + 1/3", a: "5/6" },
          { q: "3/4 − 1/2", a: "1/4" },
          { q: "2/3 × 3/5", a: "2/5" },
          { q: "3/4 ÷ 1/2", a: "3/2" }
        ];
        const item = this._rand(items);
        return this._input(`${item.q} = ?`, "\u5206\u6570\u6DF7\u5408\u8FD0\u7B97", item.a, "\u5148\u5224\u65AD\u8FD0\u7B97\u987A\u5E8F\uFF0C\u518D\u901A\u5206\u6216\u7EA6\u5206\u3002", "\u5206\u6570\u6DF7\u5408\u8FD0\u7B97");
      }
      if (type === "percent") {
        const whole = this._ri(2, 20) * 100, percent = this._rand([10, 20, 25, 50, 75]);
        return this._input(`${whole} \u7684 ${percent}% \u662F\u591A\u5C11\uFF1F`, "\u767E\u5206\u6570\u7684\u5E94\u7528", whole * percent / 100, "\u7528\u6570\u91CF \xD7 \u767E\u5206\u7387\u8BA1\u7B97\u3002", "\u767E\u5206\u6570");
      }
      if (type === "ratio") {
        const divisor = this._ri(2, 6), a = this._ri(1, 5), b = this._ri(1, 5);
        const greatestCommonDivisor = (dividend, remainder) => remainder ? greatestCommonDivisor(remainder, dividend % remainder) : dividend;
        const common = greatestCommonDivisor(a, b);
        return this._input(`\u6BD4 ${a * divisor}:${b * divisor} \u5316\u6210\u6700\u7B80\u6574\u7684\u6574\u6570\u6BD4\u3002`, "\u5316\u7B80\u6BD4", `${a / common}:${b / common}`, "\u6BD4\u7684\u524D\u9879\u548C\u540E\u9879\u540C\u65F6\u9664\u4EE5\u540C\u4E00\u4E2A\u6570\u3002", "\u6BD4\u7684\u8BA4\u8BC6");
      }
      if (type === "data") {
        const average = this._ri(7, 9) * 10;
        const values = this._shuffle([average - 10, average, average + 10, average, average]);
        return this._input(`\u4E00\u7EC4\u6570\u636E\u662F ${values.join("\u3001")}\uFF0C\u5E73\u5747\u6570\u662F\u591A\u5C11\uFF1F`, "\u6C42\u5E73\u5747\u6570", average, "\u5E73\u5747\u6570 = \u603B\u6570 \xF7 \u6570\u636E\u4E2A\u6570\u3002", "\u6570\u636E\u5904\u7406");
      }
      if (type === "cylinder") {
        const radius = this._ri(1, 5), height = this._ri(2, 10), cone = Math.random() < 0.5;
        const volume = 3.14 * radius * radius * height / (cone ? 3 : 1);
        const shape = cone ? "\u5706\u9525" : "\u5706\u67F1";
        const formula = cone ? "\u5706\u9525\u4F53\u79EF = \u03C0r\xB2h \xF7 3" : "\u5706\u67F1\u4F53\u79EF = \u03C0r\xB2h";
        return this._input(`\u4E00\u4E2A${shape}\u5E95\u9762\u534A\u5F84 ${radius} \u5398\u7C73\u3001\u9AD8 ${height} \u5398\u7C73\uFF0C\u4F53\u79EF\u662F\u591A\u5C11\u7ACB\u65B9\u5398\u7C73\uFF1F\uFF08\u03C0 \u53D6 3.14\uFF09`, "\u5706\u67F1\u4E0E\u5706\u9525\u4F53\u79EF", +volume.toFixed(2), `${formula}\u3002`, "\u5706\u67F1\u4E0E\u5706\u9525");
      }
      if (type === "proportion") {
        const a = this._ri(2, 9), b = this._ri(2, 9), factor = this._ri(2, 8);
        return this._input(`\u6BD4\u4F8B\u5F0F ${a}:${b} = ${a * factor}:x \u4E2D\uFF0Cx = ?`, "\u6C42\u6BD4\u4F8B\u4E2D\u7684\u672A\u77E5\u9879", b * factor, "\u4E24\u4E2A\u6BD4\u7684\u6BD4\u503C\u76F8\u7B49\u3002", "\u6BD4\u4F8B");
      }
      const direct = Math.random() < 0.5;
      return this._choice(
        direct ? "\u901F\u5EA6\u4E00\u5B9A\u65F6\uFF0C\u8DEF\u7A0B\u548C\u65F6\u95F4\u6210\u4EC0\u4E48\u6BD4\u4F8B\uFF1F" : "\u603B\u8DEF\u7A0B\u4E00\u5B9A\u65F6\uFF0C\u901F\u5EA6\u548C\u65F6\u95F4\u6210\u4EC0\u4E48\u6BD4\u4F8B\uFF1F",
        "\u6B63\u6BD4\u4F8B\u4E0E\u53CD\u6BD4\u4F8B",
        direct ? "正比例" : "反比例",
        direct ? ["反比例", "不成比例", "无法确定"] : ["正比例", "不成比例", "无法确定"],
        direct ? "路程 ÷ 时间 = 速度，商一定。" : "速度 × 时间 = 路程，积一定。",
        "\u6B63\u6BD4\u4F8B\u4E0E\u53CD\u6BD4\u4F8B"
      );
    }
    const t = Math.random();
    if (t < 0.4) {
      const a = this._ri(2, 20), b = this._ri(2, 9), c = this._ri(2, 9), d = this._ri(2, 5);
      return this._input(`${a} \xD7 ${b} + ${c} \xD7 ${d} = ?`, "\u591A\u6B65\u6DF7\u5408\u8FD0\u7B97", a * b + c * d, BANKS.math.koujue.yunsuan, "\u56DB\u5219\u6DF7\u5408\u8FD0\u7B97");
    }
    const v = this._ri(20, 60), h = this._ri(2, 5);
    return this._input(`\u4E00\u8F86\u6C7D\u8F66\u6BCF\u5C0F\u65F6\u884C\u9A76 ${v} \u5343\u7C73\uFF0C\u884C\u9A76\u4E86 ${h} \u5C0F\u65F6\uFF0C\u4E00\u5171\u884C\u9A76\u591A\u5C11\u5343\u7C73\uFF1F`, "\u884C\u7A0B\u5E94\u7528\u9898", v * h, "", "\u7B80\u5355\u5E94\u7528\u9898");
  }
  _genOpLaws() {
    const t = this._rand(["addNice", "mulNice", "distributive", "distributiveSub", "minusNice", "divNice", "mulSplit", "lawName", "fillBlank"]);
    if (t === "addNice") {
      const p = this._ri(11, 88), q = 100 - p, c2 = this._ri(11, 89);
      return this._input(`${p} + ${c2} + ${q} = ?`, "\u52A0\u6CD5\u7B80\u4FBF\u8BA1\u7B97", 100 + c2, "", "\u8FD0\u7B97\u5F8B\xB7\u52A0\u6CD5");
    }
    if (t === "mulNice") {
      const pair = this._rand([[25, 4], [125, 8], [50, 2], [20, 5]]);
      const p = pair[0], q = pair[1], a2 = this._ri(2, 9);
      return this._input(`${a2} \xD7 ${p} \xD7 ${q} = ?`, "\u4E58\u6CD5\u7B80\u4FBF\u8BA1\u7B97", a2 * p * q, "", "\u8FD0\u7B97\u5F8B\xB7\u4E58\u6CD5");
    }
    if (t === "distributive") {
      const c2 = this._rand([12, 15, 16, 24, 25, 35, 45]);
      const a2 = this._ri(11, 89), b = 100 - a2;
      return this._input(`${a2} \xD7 ${c2} + ${b} \xD7 ${c2} = ?`, "\u4E58\u6CD5\u5206\u914D\u5F8B\u7B80\u4FBF\u8BA1\u7B97", 100 * c2, "", "\u8FD0\u7B97\u5F8B\xB7\u4E58\u6CD5\u5206\u914D\u5F8B");
    }
    if (t === "distributiveSub") {
      const c2 = this._rand([12, 15, 25, 35, 45]);
      const big = this._ri(60, 99), diff = this._ri(11, big - 10), small = big - diff;
      return this._input(`${big} \xD7 ${c2} \u2212 ${small} \xD7 ${c2} = ?`, "\u4E58\u6CD5\u5206\u914D\u5F8B\u7B80\u4FBF\u8BA1\u7B97", diff * c2, `\u63D0\u53D6\u516C\u56E0\u6570 ${c2}\uFF0C\u5148\u7B97 ${big} \u2212 ${small}\u3002`, "\u8FD0\u7B97\u5F8B\xB7\u4E58\u6CD5\u5206\u914D\u5F8B");
    }
    if (t === "minusNice") {
      const b = this._ri(11, 89), c2 = 100 - b, a2 = this._ri(150, 500);
      return this._input(`${a2} \u2212 ${b} \u2212 ${c2} = ?`, "\u8FDE\u51CF\u7B80\u4FBF\u8BA1\u7B97", a2 - 100, "", "\u8FD0\u7B97\u5F8B\xB7\u51CF\u6CD5\u6027\u8D28");
    }
    if (t === "divNice") {
      const b = this._ri(2, 9), c2 = this._ri(2, 9), q = this._ri(5, 25);
      return this._input(`${b * c2 * q} \xF7 ${b} \xF7 ${c2} = ?`, "\u8FDE\u9664\u7B80\u4FBF\u8BA1\u7B97", q, "\u8FDE\u7EE7\u9664\u4EE5\u4E24\u4E2A\u6570\uFF0C\u76F8\u5F53\u4E8E\u9664\u4EE5\u5B83\u4EEC\u7684\u79EF\u3002", "\u8FD0\u7B97\u5F8B\xB7\u9664\u6CD5\u6027\u8D28");
    }
    if (t === "mulSplit") {
      const p = this._ri(12, 48), base = this._rand([10, 100]), n = base === 10 ? this._ri(9, 99) : this._ri(11, 99);
      return this._input(`${p} \xD7 ${n} = ?`, "\u4E24\u4F4D\u6570\u4E58\u4E24\u4F4D\u6570", p * n, `\u53EF\u4EE5\u628A ${n} \u62C6\u6210\u6574\u5341\u548C\u4E2A\u4F4D\u518D\u5206\u522B\u76F8\u4E58\u3002`, "\u8FD0\u7B97\u5F8B\xB7\u4E58\u6CD5\u5206\u914D\u5F8B");
    }
    if (t === "lawName") {
      const laws = [
        ["\u52A0\u6CD5\u4EA4\u6362\u5F8B", "a + b = b + a"],
        ["\u52A0\u6CD5\u7ED3\u5408\u5F8B", "(a + b) + c = a + (b + c)"],
        ["\u4E58\u6CD5\u4EA4\u6362\u5F8B", "a \xD7 b = b \xD7 a"],
        ["\u4E58\u6CD5\u7ED3\u5408\u5F8B", "(a \xD7 b) \xD7 c = a \xD7 (b \xD7 c)"],
        ["\u4E58\u6CD5\u5206\u914D\u5F8B", "(a + b) \xD7 c = a \xD7 c + b \xD7 c"],
        ["\u51CF\u6CD5\u7684\u6027\u8D28", "a \u2212 b \u2212 c = a \u2212 (b + c)"]
      ];
      const law = this._rand(laws);
      const ds = this._shuffle(laws.filter((x) => x[0] !== law[0])).slice(0, 3).map((x) => x[0]);
      return this._choice(`\u7B49\u5F0F\u300C${law[1]}\u300D\u8FD0\u7528\u7684\u662F\u4EC0\u4E48\u8FD0\u7B97\u5F8B\uFF1F`, "\u8BA4\u8BC6\u8FD0\u7B97\u5F8B", law[0], ds, "", "\u8FD0\u7B97\u5F8B\xB7\u8FA8\u6790");
    }
    const kind = this._rand(["addSwap", "addAssoc", "mulSwap", "mulDist"]);
    if (kind === "addSwap") {
      const a2 = this._ri(11, 45), b = this._ri(46, 99 - a2);
      return this._input(`\u6839\u636E\u52A0\u6CD5\u4EA4\u6362\u5F8B\uFF1A${a2} + ${b} = ${b} + ( )\uFF0C( )\u91CC\u5E94\u586B\u51E0\uFF1F`, "\u8FD0\u7B97\u5F8B\u586B\u7A7A", a2, "", "\u8FD0\u7B97\u5F8B\xB7\u52A0\u6CD5");
    }
    if (kind === "addAssoc") {
      const a2 = this._ri(11, 60), b = this._ri(11, 60), c2 = this._ri(11, 60);
      return this._input(`\u6839\u636E\u52A0\u6CD5\u7ED3\u5408\u5F8B\uFF1A(${a2} + ${b}) + ${c2} = ${a2} + (${b} + ( ))\uFF0C( )\u91CC\u5E94\u586B\u51E0\uFF1F`, "\u8FD0\u7B97\u5F8B\u586B\u7A7A", c2, "", "\u8FD0\u7B97\u5F8B\xB7\u52A0\u6CD5");
    }
    if (kind === "mulSwap") {
      const a2 = this._ri(2, 9);
      let b = this._ri(2, 9);
      if (b === a2) b = a2 === 9 ? 1 : a2 + 1;
      return this._input(`\u6839\u636E\u4E58\u6CD5\u4EA4\u6362\u5F8B\uFF1A${a2} \xD7 ${b} = ${b} \xD7 ( )\uFF0C( )\u91CC\u5E94\u586B\u51E0\uFF1F`, "\u8FD0\u7B97\u5F8B\u586B\u7A7A", a2, "", "\u8FD0\u7B97\u5F8B\xB7\u4E58\u6CD5");
    }
    const a = this._ri(2, 9), c = this._ri(2, 9);
    let d = this._ri(2, 9);
    if (d === c) d = c === 9 ? 8 : c + 1;
    return this._input(`\u6839\u636E\u4E58\u6CD5\u5206\u914D\u5F8B\uFF1A${a} \xD7 (${c} + ${d}) = ${a} \xD7 ${c} + ${a} \xD7 ( )\uFF0C( )\u91CC\u5E94\u586B\u51E0\uFF1F`, "\u8FD0\u7B97\u5F8B\u586B\u7A7A", d, "", "\u8FD0\u7B97\u5F8B\xB7\u4E58\u6CD5\u5206\u914D\u5F8B");
  }
  _genBigNumbers() {
    const t = this._rand(["rewrite", "round", "roundRange", "digitValue", "compare", "compose"]);
    if (t === "rewrite") {
      const isYi = Math.random() < 0.5;
      const unit = isYi ? 1e8 : 1e4, label = isYi ? "\u4EBF" : "\u4E07";
      const w = isYi ? this._ri(11, 99) : this._ri(11, 999);
      const tail = this._ri(1, unit / 10 - 1);
      return this._input(`${w * unit + tail} \u6539\u5199\u6210\u7528\u300C${label}\u300D\u4F5C\u5355\u4F4D\u7684\u6570\u662F ( ) ${label}\u3002`, "\u5927\u6570\u6539\u5199", w, "\u53EA\u5C06\u4E07\u4F4D\u6216\u4EBF\u4F4D\u540E\u9762\u7684\u5C3E\u6570\u7701\u7565\uFF0C\u4E0D\u56DB\u820D\u4E94\u5165\u3002", "\u5927\u6570\xB7\u6539\u5199");
    }
    if (t === "round") {
      const base = this._ri(11, 98), extra = this._ri(1, 9999);
      const num = base * 1e4 + extra;
      const ans = extra >= 5e3 ? base + 1 : base;
      return this._input(`${num} \u56DB\u820D\u4E94\u5165\u5230\u4E07\u4F4D\u7EA6\u662F ( ) \u4E07\u3002`, "\u6C42\u8FD1\u4F3C\u6570", ans, "\u770B\u5343\u4F4D\u4E0A\u7684\u6570\u5B57\u51B3\u5B9A\u56DB\u820D\u4E94\u5165\u3002", "\u5927\u6570\xB7\u8FD1\u4F3C\u6570");
    }
    if (t === "roundRange") {
      const approx = this._ri(12, 98), min = (approx - 1) * 1e4 + 5000, max = approx * 1e4 + 4999;
      const askMax = Math.random() < 0.5;
      return this._input(`\u4E00\u4E2A\u6574\u6570\u56DB\u820D\u4E94\u5165\u5230\u4E07\u4F4D\u7EA6\u662F ${approx} \u4E07\uFF0C\u8FD9\u4E2A\u6570${askMax ? "\u6700\u5927" : "\u6700\u5C0F"}\u662F\u591A\u5C11\uFF1F`, "\u8FD1\u4F3C\u6570\u8303\u56F4", askMax ? max : min, `\u6700\u5C0F\u662F ${min}\uFF0C\u6700\u5927\u662F ${max}\u3002`, "\u5927\u6570\xB7\u8FD1\u4F3C\u6570");
    }
    if (t === "digitValue") {
      const places = [[1e8, "\u4EBF"], [1e7, "\u5343\u4E07"], [1e6, "\u767E\u4E07"], [1e5, "\u5341\u4E07"], [1e4, "\u4E07"], [1e3, "\u5343"], [100, "\u767E"]];
      const [v, name] = this._rand(places);
      const d = this._ri(2, 9);
      const num = d * v + this._ri(0, v / 10 - 1);
      return this._input(`\u5728 ${num} \u4E2D\uFF0C\u6570\u5B57 ${d} \u5728${name}\u4F4D\u4E0A\uFF0C\u5B83\u8868\u793A\u591A\u5C11\uFF1F`, "\u6570\u4F4D\u4E0E\u8BA1\u6570\u5355\u4F4D", d * v, "\u6570\u5B57\u6240\u5728\u6570\u4F4D\u7684\u8BA1\u6570\u5355\u4F4D\u4E58\u4EE5\u8BE5\u6570\u5B57\u3002", "\u5927\u6570\xB7\u6570\u4F4D");
    }
    if (t === "compare") {
      let a = this._ri(100, 999) * 1e4 + this._ri(0, 9999);
      let b = this._ri(100, 999) * 1e4 + this._ri(0, 9999);
      while (b === a) b = this._ri(100, 999) * 1e4 + this._ri(0, 9999);
      const ans = a > b ? ">" : "<";
      return this._choice(`\u6BD4\u8F83\u5927\u5C0F\uFF1A${a} \u25CB ${b}\uFF0C\u25CB \u91CC\u5E94\u586B\u4EC0\u4E48\uFF1F`, "\u5927\u6570\u6BD4\u8F83\u5927\u5C0F", ans, [">", "<", "="].filter((x) => x !== ans), "", "\u5927\u6570\xB7\u6BD4\u8F83\u5927\u5C0F");
    }
    const places = [
      [1e7, "\u5343\u4E07"],
      [1e6, "\u767E\u4E07"],
      [1e5, "\u5341\u4E07"],
      [1e4, "\u4E07"],
      [1e3, "\u5343"],
      [100, "\u767E"],
      [10, "\u5341"],
      [1, "\u4E2A"]
    ];
    const picked = this._shuffle(places).slice(0, 3);
    const comps = picked.map(([v, name]) => ({ v, name, d: this._ri(1, 9) }));
    const correct = comps.reduce((s, c) => s + c.d * c.v, 0);
    const desc = comps.map((c) => `${c.d} \u4E2A${c.name}`).join("\u3001");
    const wrong = /* @__PURE__ */ new Set();
    let guard = 0;
    while (wrong.size < 3 && guard++ < 80) {
      const c = this._rand(comps);
      const nv = Math.random() < 0.5 ? c.v * 10 : Math.floor(c.v / 10);
      if (!nv) continue;
      const cand = correct - c.d * c.v + c.d * nv;
      if (cand > 0 && cand !== correct && !wrong.has(cand)) wrong.add(cand);
    }
    let k = 1;
    while (wrong.size < 3) {
      const cand = correct + k * 1e3;
      if (cand !== correct && !wrong.has(cand)) wrong.add(cand);
      k++;
    }
    return this._choice(`\u4E00\u4E2A\u6570\u7531 ${desc} \u7EC4\u6210\uFF0C\u8FD9\u4E2A\u6570\u662F\uFF1F`, "\u6570\u7684\u7EC4\u6210", correct, [...wrong], "", "\u5927\u6570\xB7\u6570\u7684\u7EC4\u6210");
  }
  _genAngles() {
    const t = this._rand(["complement", "clock", "angleSum", "triangle", "classify", "concept"]);
    if (t === "complement") {
      const kind = this._rand(["right", "straight", "round"]);
      if (kind === "right") {
        const x2 = this._ri(10, 80);
        return this._input(`\u4E00\u4E2A\u76F4\u89D2\u51CF\u53BB ${x2}\xB0 \u7684\u89D2\uFF0C\u5269\u4E0B\u7684\u89D2\u662F\u591A\u5C11\u5EA6\uFF1F`, "\u89D2\u5EA6\u8BA1\u7B97", 90 - x2, "", "\u7EBF\u4E0E\u89D2\xB7\u89D2\u5EA6\u8BA1\u7B97");
      }
      if (kind === "straight") {
        const x2 = this._ri(15, 165);
        return this._input(`\u4E00\u4E2A\u5E73\u89D2\u51CF\u53BB ${x2}\xB0 \u7684\u89D2\uFF0C\u5269\u4E0B\u7684\u89D2\u662F\u591A\u5C11\u5EA6\uFF1F`, "\u89D2\u5EA6\u8BA1\u7B97", 180 - x2, "", "\u7EBF\u4E0E\u89D2\xB7\u89D2\u5EA6\u8BA1\u7B97");
      }
      const x = this._ri(20, 340);
      return this._input(`\u4E00\u4E2A\u5468\u89D2\u51CF\u53BB ${x}\xB0 \u7684\u89D2\uFF0C\u5269\u4E0B\u7684\u89D2\u662F\u591A\u5C11\u5EA6\uFF1F`, "\u89D2\u5EA6\u8BA1\u7B97", 360 - x, "", "\u7EBF\u4E0E\u89D2\xB7\u89D2\u5EA6\u8BA1\u7B97");
    }
    if (t === "classify") {
      const kinds = [
        ["\u9510\u89D2", this._ri(10, 80)],
        ["\u76F4\u89D2", 90],
        ["\u949D\u89D2", this._ri(100, 170)],
        ["\u5E73\u89D2", 180],
        ["\u5468\u89D2", 360]
      ];
      const [name, deg] = this._rand(kinds);
      const ds = this._shuffle(["\u9510\u89D2", "\u76F4\u89D2", "\u949D\u89D2", "\u5E73\u89D2", "\u5468\u89D2"].filter((x) => x !== name)).slice(0, 3);
      return this._choice(`\u4E00\u4E2A ${deg}\xB0 \u7684\u89D2\u662F\u4EC0\u4E48\u89D2\uFF1F`, "\u89D2\u7684\u5206\u7C7B", name, ds, "", "\u7EBF\u4E0E\u89D2\xB7\u89D2\u7684\u5206\u7C7B");
    }
    if (t === "clock") {
      const h = this._ri(1, 11), m = this._rand([0, 30]);
      const hourDeg = (h % 12) * 30 + m * 0.5, minDeg = m * 6;
      const diff = Math.abs(hourDeg - minDeg);
      const ans = Math.min(diff, 360 - diff);
      const time = `${h}\u65F6${m ? m + "\u5206" : "\u6574"}`;
      return this._input(`\u949F\u9762\u4E0A ${time}\uFF0C\u65F6\u9488\u548C\u5206\u9488\u7684\u5939\u89D2\u662F\u591A\u5C11\u5EA6\uFF1F`, "\u949F\u9762\u89D2", ans, "\u949F\u9762\u4E00\u5927\u683C\u662F 30\xB0\uFF0C\u5206\u9488\u6BCF\u5206\u949F\u8D70 6\xB0\u3001\u65F6\u9488\u6BCF\u5206\u949F\u8D70 0.5\xB0\u3002", "\u7EBF\u4E0E\u89D2\xB7\u949F\u9762\u89D2");
    }
    if (t === "angleSum") {
      const a = this._ri(20, 70), b = this._ri(20, 160 - a), rest = 180 - a - b;
      return this._input(`\u5E73\u89D2\u88AB\u5206\u6210\u4E09\u4E2A\u89D2\uFF0C\u5176\u4E2D\u4E24\u4E2A\u5206\u522B\u662F ${a}\xB0 \u548C ${b}\xB0\uFF0C\u7B2C\u4E09\u4E2A\u89D2\u662F\u591A\u5C11\u5EA6\uFF1F`, "\u5E73\u89D2\u89D2\u5EA6\u5173\u7CFB", rest, "\u5E73\u89D2\u662F 180\xB0\uFF0C\u51CF\u53BB\u5DF2\u77E5\u7684\u4E24\u4E2A\u89D2\u3002", "\u7EBF\u4E0E\u89D2\xB7\u89D2\u5EA6\u8BA1\u7B97");
    }
    if (t === "triangle") {
      const pairs = [[30, 45], [45, 60], [45, 90], [30, 90], [60, 90], [90, 90]];
      const pr = this._rand(pairs);
      return this._input(`\u7528\u4E00\u526F\u4E09\u89D2\u677F\u62FC\u89D2\uFF1A${pr[0]}\xB0 \u7684\u89D2\u548C ${pr[1]}\xB0 \u7684\u89D2\u62FC\u5728\u4E00\u8D77\uFF0C\u662F\u591A\u5C11\u5EA6\uFF1F`, "\u4E09\u89D2\u677F\u62FC\u89D2", pr[0] + pr[1], "", "\u7EBF\u4E0E\u89D2\xB7\u4E09\u89D2\u677F");
    }
    const bank = [
      {
        q: "\u4E0B\u9762\u5173\u4E8E\u7EBF\u6BB5\u7684\u8BF4\u6CD5\uFF0C\u6B63\u786E\u7684\u662F\uFF1F",
        a: "\u7EBF\u6BB5\u6709\u4E24\u4E2A\u7AEF\u70B9\uFF0C\u53EF\u4EE5\u91CF\u51FA\u957F\u5EA6",
        d: ["\u7EBF\u6BB5\u53EA\u6709\u4E00\u4E2A\u7AEF\u70B9", "\u7EBF\u6BB5\u53EF\u4EE5\u5411\u4E24\u7AEF\u65E0\u9650\u5EF6\u4F38", "\u7EBF\u6BB5\u6CA1\u6709\u7AEF\u70B9"]
      },
      {
        q: "\u4E0B\u9762\u5173\u4E8E\u5C04\u7EBF\u7684\u8BF4\u6CD5\uFF0C\u6B63\u786E\u7684\u662F\uFF1F",
        a: "\u5C04\u7EBF\u53EA\u6709\u4E00\u4E2A\u7AEF\u70B9\uFF0C\u53EF\u4EE5\u5411\u4E00\u7AEF\u65E0\u9650\u5EF6\u4F38",
        d: ["\u5C04\u7EBF\u6709\u4E24\u4E2A\u7AEF\u70B9", "\u5C04\u7EBF\u53EF\u4EE5\u5411\u4E24\u7AEF\u65E0\u9650\u5EF6\u4F38", "\u5C04\u7EBF\u6CA1\u6709\u7AEF\u70B9"]
      },
      {
        q: "\u4E0B\u9762\u5173\u4E8E\u76F4\u7EBF\u7684\u8BF4\u6CD5\uFF0C\u6B63\u786E\u7684\u662F\uFF1F",
        a: "\u76F4\u7EBF\u6CA1\u6709\u7AEF\u70B9\uFF0C\u53EF\u4EE5\u5411\u4E24\u7AEF\u65E0\u9650\u5EF6\u4F38",
        d: ["\u76F4\u7EBF\u53EA\u6709\u4E00\u4E2A\u7AEF\u70B9", "\u76F4\u7EBF\u6709\u4E24\u4E2A\u7AEF\u70B9", "\u76F4\u7EBF\u53EF\u4EE5\u91CF\u51FA\u957F\u5EA6"]
      },
      {
        q: "\u4E0B\u9762\u5173\u4E8E\u5782\u76F4\u7684\u8BF4\u6CD5\uFF0C\u6B63\u786E\u7684\u662F\uFF1F",
        a: "\u4E24\u6761\u76F4\u7EBF\u76F8\u4EA4\u6210\u76F4\u89D2\uFF0C\u8FD9\u4E24\u6761\u76F4\u7EBF\u4E92\u76F8\u5782\u76F4",
        d: ["\u4E24\u6761\u76F4\u7EBF\u76F8\u4EA4\uFF0C\u5C31\u4E00\u5B9A\u4E92\u76F8\u5782\u76F4", "\u4E24\u6761\u76F4\u7EBF\u4E92\u76F8\u5782\u76F4\uFF0C\u5B83\u4EEC\u4E00\u5B9A\u4E0D\u76F8\u4EA4", "\u4E24\u6761\u76F4\u7EBF\u76F8\u4EA4\u6210\u9510\u89D2\uFF0C\u8FD9\u4E24\u6761\u76F4\u7EBF\u4E92\u76F8\u5782\u76F4"]
      },
      {
        q: "\u4E0B\u9762\u5173\u4E8E\u5E73\u884C\u7684\u8BF4\u6CD5\uFF0C\u6B63\u786E\u7684\u662F\uFF1F",
        a: "\u540C\u4E00\u5E73\u9762\u5185\u4E0D\u76F8\u4EA4\u7684\u4E24\u6761\u76F4\u7EBF\u4E92\u76F8\u5E73\u884C",
        d: ["\u4E24\u6761\u76F4\u7EBF\u76F8\u4EA4\uFF0C\u5B83\u4EEC\u5C31\u4E92\u76F8\u5E73\u884C", "\u4E24\u6761\u4E92\u76F8\u5E73\u884C\u7684\u76F4\u7EBF\u4E00\u5B9A\u76F8\u4EA4", "\u4E24\u6761\u5E73\u884C\u7EBF\u4E4B\u95F4\u7684\u8DDD\u79BB\u4E0D\u76F8\u7B49"]
      }
    ];
    const item = this._rand(bank);
    return this._choice(item.q, "\u7EBF\u7684\u8BA4\u8BC6", item.a, item.d, "", "\u7EBF\u4E0E\u89D2\xB7\u6982\u5FF5");
  }
  _genMul2() {
    const t = this._rand(["mul3x2", "mul3x2", "change", "changeBoth", "zeroEnd", "estimate", "pattern"]);
    if (t === "mul3x2") {
      const a = this._ri(101, 999), b = this._ri(11, 99);
      return this._input(`${a} \xD7 ${b} = ?`, "\u4E09\u4F4D\u6570\u4E58\u4E24\u4F4D\u6570", a * b, "\u5148\u7528\u4E24\u4F4D\u6570\u4E2A\u4F4D\u4E0A\u7684\u6570\u53BB\u4E58\uFF0C\u518D\u7528\u5341\u4F4D\u4E0A\u7684\u6570\u53BB\u4E58\uFF0C\u6CE8\u610F\u5BF9\u9F50\u3002", "\u6574\u6570\u4E58\u6CD5\xB7\u4E09\u4F4D\u6570\u4E58\u4E24\u4F4D\u6570");
    }
    if (t === "change") {
      const a = this._ri(12, 49), b = this._ri(11, 49), k = this._rand([2, 3, 4, 5, 10]);
      return this._input(`\u5DF2\u77E5 ${a} \xD7 ${b} = ${a * b}\uFF0C\u90A3\u4E48 ${a * k} \xD7 ${b} = ?`, "\u79EF\u7684\u53D8\u5316\u89C4\u5F8B", a * b * k, "\u4E00\u4E2A\u56E0\u6570\u4E58 k\uFF0C\u53E6\u4E00\u4E2A\u4E0D\u53D8\uFF0C\u79EF\u4E5F\u4E58 k\u3002", "\u6574\u6570\u4E58\u6CD5\xB7\u79EF\u7684\u53D8\u5316\u89C4\u5F8B");
    }
    if (t === "changeBoth") {
      const a = this._ri(12, 40), b = this._ri(12, 40), k = this._rand([2, 3, 4, 5]);
      return this._input(`\u5DF2\u77E5 ${a} \xD7 ${b} = ${a * b}\uFF0C\u90A3\u4E48 ${a * k} \xD7 ${b * k} = ?`, "\u79EF\u7684\u53D8\u5316\u89C4\u5F8B", a * b * k * k, `\u4E24\u4E2A\u56E0\u6570\u90FD\u4E58 ${k}\uFF0C\u79EF\u5C31\u4E58 ${k * k}\u3002`, "\u6574\u6570\u4E58\u6CD5\xB7\u79EF\u7684\u53D8\u5316\u89C4\u5F8B");
    }
    if (t === "zeroEnd") {
      const a = this._ri(12, 89) * 10, b = this._ri(11, 89) * 10;
      return this._input(`${a} \xD7 ${b} = ?`, "\u672B\u5C3E\u6709 0 \u7684\u4E58\u6CD5", a * b, `\u5148\u7B97 ${a / 10} \xD7 ${b / 10}\uFF0C\u518D\u5728\u79EF\u540E\u9762\u8865\u4E24\u4E2A 0\u3002`, "\u6574\u6570\u4E58\u6CD5\xB7\u672B\u5C3E\u6709 0 \u7684\u4E58\u6CD5");
    }
    if (t === "estimate") {
      const a = this._ri(2, 9) * 100 + this._ri(-40, 40);
      const b = this._ri(2, 9) * 10 + this._ri(-4, 4);
      const ra = Math.round(a / 100) * 100, rb = Math.round(b / 10) * 10;
      const ans = ra * rb;
      const ds = [ra * (rb + 10), (ra + 100) * rb, ra * (rb - 10), (ra - 100) * rb]
        .map((x) => Math.round(x / 100) * 100)
        .filter((x) => x !== ans && x > 0);
      return this._choice(`\u4F30\u7B97\uFF1A${a} \xD7 ${b} \u7684\u79EF\u5927\u7EA6\u662F\uFF1F`, "\u4E58\u6CD5\u4F30\u7B97", ans, [...new Set(ds)].slice(0, 3), `\u628A ${a} \u770B\u6210 ${ra}\uFF0C${b} \u770B\u6210 ${rb}\u3002`, "\u6574\u6570\u4E58\u6CD5\xB7\u4F30\u7B97");
    }
    const pats = [
      ["11 \xD7 11 = 121\uFF0C111 \xD7 111 = 12321", "1111 \xD7 1111", 1111 * 1111],
      ["9 \xD7 9 = 81\uFF0C99 \xD7 99 = 9801", "999 \xD7 999", 999 * 999],
      ["142857 \xD7 1 = 142857\uFF0C142857 \xD7 2 = 285714", "142857 \xD7 3", 142857 * 3],
      ["1 \xD7 9 + 2 = 11\uFF0C12 \xD7 9 + 3 = 111", "123 \xD7 9 + 4", 123 * 9 + 4]
    ];
    const pa = this._rand(pats);
    return this._input(`\u627E\u89C4\u5F8B\uFF1A${pa[0]}\uFF0C\u90A3\u4E48 ${pa[1]} = ?`, "\u627E\u89C4\u5F8B", pa[2], "", "\u6574\u6570\u4E58\u6CD5\xB7\u627E\u89C4\u5F8B");
  }
  _genQuantity() {
    const t = this._rand(["totalPrice", "price", "count", "distance", "speed", "time", "meet", "sumPart"]);
    const items = [["\u7B14\u8BB0\u672C", "\u672C"], ["\u94A2\u7B14", "\u652F"], ["\u6545\u4E8B\u4E66", "\u672C"], ["\u94C5\u7B14", "\u652F"], ["\u9762\u5305", "\u4E2A"], ["\u82F9\u679C", "\u4E2A"]];
    if (t === "totalPrice") {
      const it = this._rand(items), p = this._ri(3, 15), n = this._ri(2, 9);
      return this._input(`\u6BCF${it[1]}${it[0]} ${p} \u5143\uFF0C\u4E70 ${n} ${it[1]}\u4E00\u5171\u9700\u8981\u591A\u5C11\u5143\uFF1F`, "\u5355\u4EF7\xB7\u6570\u91CF\xB7\u603B\u4EF7", p * n, "", "\u6570\u91CF\u5173\u7CFB\xB7\u5355\u4EF7\u6570\u91CF\u603B\u4EF7");
    }
    if (t === "price") {
      const it = this._rand(items), p = this._ri(3, 15), n = this._ri(2, 9);
      return this._input(`\u4E70 ${n} ${it[1]}${it[0]}\u4E00\u5171\u7528\u4E86 ${p * n} \u5143\uFF0C\u6BCF${it[1]}\u591A\u5C11\u5143\uFF1F`, "\u5355\u4EF7\xB7\u6570\u91CF\xB7\u603B\u4EF7", p, "", "\u6570\u91CF\u5173\u7CFB\xB7\u5355\u4EF7\u6570\u91CF\u603B\u4EF7");
    }
    if (t === "count") {
      const it = this._rand(items), p = this._ri(3, 15), n = this._ri(2, 9);
      return this._input(`\u7528 ${p * n} \u5143\u4E70${it[0]}\uFF0C\u6BCF${it[1]} ${p} \u5143\uFF0C\u53EF\u4EE5\u4E70\u591A\u5C11${it[1]}\uFF1F`, "\u5355\u4EF7\xB7\u6570\u91CF\xB7\u603B\u4EF7", n, "", "\u6570\u91CF\u5173\u7CFB\xB7\u5355\u4EF7\u6570\u91CF\u603B\u4EF7");
    }
    const vh = this._rand(["\u6C7D\u8F66", "\u706B\u8F66", "\u5BA2\u8F66"]);
    if (t === "distance") {
      const v = this._ri(40, 120), h = this._ri(2, 8);
      return this._input(`\u4E00\u8F86${vh}\u6BCF\u5C0F\u65F6\u884C\u9A76 ${v} \u5343\u7C73\uFF0C${h} \u5C0F\u65F6\u884C\u9A76\u591A\u5C11\u5343\u7C73\uFF1F`, "\u901F\u5EA6\xB7\u65F6\u95F4\xB7\u8DEF\u7A0B", v * h, "", "\u6570\u91CF\u5173\u7CFB\xB7\u901F\u5EA6\u65F6\u95F4\u8DEF\u7A0B");
    }
    if (t === "speed") {
      const v = this._ri(40, 120), h = this._ri(2, 8);
      return this._input(`\u4E00\u8F86${vh} ${h} \u5C0F\u65F6\u884C\u9A76\u4E86 ${v * h} \u5343\u7C73\uFF0C\u5B83\u7684\u901F\u5EA6\u662F\u6BCF\u5C0F\u65F6\u591A\u5C11\u5343\u7C73\uFF1F`, "\u901F\u5EA6\xB7\u65F6\u95F4\xB7\u8DEF\u7A0B", v, "", "\u6570\u91CF\u5173\u7CFB\xB7\u901F\u5EA6\u65F6\u95F4\u8DEF\u7A0B");
    }
    if (t === "time") {
      const v = this._ri(40, 120), h = this._ri(2, 8);
      return this._input(`\u4E00\u8F86${vh}\u6BCF\u5C0F\u65F6\u884C\u9A76 ${v} \u5343\u7C73\uFF0C\u884C\u9A76 ${v * h} \u5343\u7C73\u9700\u8981\u591A\u5C11\u5C0F\u65F6\uFF1F`, "\u901F\u5EA6\xB7\u65F6\u95F4\xB7\u8DEF\u7A0B", h, "", "\u6570\u91CF\u5173\u7CFB\xB7\u901F\u5EA6\u65F6\u95F4\u8DEF\u7A0B");
    }
    if (t === "meet") {
      const v1 = this._ri(40, 80), v2 = this._ri(40, 80), h = this._ri(2, 6);
      return this._input(`\u7532\u3001\u4E59\u4E24\u8F66\u4ECE\u4E24\u5730\u540C\u65F6\u51FA\u53D1\u76F8\u5411\u800C\u884C\uFF0C\u7532\u8F66\u6BCF\u5C0F\u65F6\u884C ${v1} \u5343\u7C73\uFF0C\u4E59\u8F66\u6BCF\u5C0F\u65F6\u884C ${v2} \u5343\u7C73\uFF0C${h} \u5C0F\u65F6\u540E\u76F8\u9047\uFF0C\u4E24\u5730\u76F8\u8DDD\u591A\u5C11\u5343\u7C73\uFF1F`, "\u76F8\u9047\u95EE\u9898", (v1 + v2) * h, "", "\u6570\u91CF\u5173\u7CFB\xB7\u76F8\u9047\u95EE\u9898");
    }
    if (Math.random() < 0.5) {
      const total = this._ri(80, 300), a2 = this._ri(10, Math.floor((total - 10) / 2)), b2 = this._ri(10, total - 10 - a2);
      return this._input(`\u6C34\u679C\u5E97\u6709 ${total} \u5343\u514B\u82F9\u679C\uFF0C\u4E0A\u5348\u5356\u51FA ${a2} \u5343\u514B\uFF0C\u4E0B\u5348\u5356\u51FA ${b2} \u5343\u514B\uFF0C\u8FD8\u5269\u591A\u5C11\u5343\u514B\uFF1F`, "\u603B\u91CF\u4E0E\u5206\u91CF", total - a2 - b2, "", "\u6570\u91CF\u5173\u7CFB\xB7\u603B\u91CF\u4E0E\u5206\u91CF");
    }
    const a = this._ri(12, 60), b = this._ri(5, 40);
    return this._input(`\u7B2C\u4E00\u5C0F\u7EC4\u6458\u4E86 ${a} \u4E2A\u6843\u5B50\uFF0C\u7B2C\u4E8C\u5C0F\u7EC4\u6BD4\u7B2C\u4E00\u5C0F\u7EC4\u591A\u6458 ${b} \u4E2A\uFF0C\u4E24\u4E2A\u5C0F\u7EC4\u4E00\u5171\u6458\u4E86\u591A\u5C11\u4E2A\uFF1F`, "\u603B\u91CF\u4E0E\u5206\u91CF", a + (a + b), "", "\u6570\u91CF\u5173\u7CFB\xB7\u603B\u91CF\u4E0E\u5206\u91CF");
  }
  // ---------- 四年级上册：四则混合与两步应用 ----------
  _genFourMix(volume) {
    const kp = volume === "up" ? "\u8FD0\u7B97\u5F8B\u00B7\u56DB\u5219\u6DF7\u5408\u8FD0\u7B97" : "\u56DB\u5219\u6DF7\u5408\u8FD0\u7B97";
    const t = this._ri(0, 4);
    const tip = BANKS.math.koujue.yunsuan;
    if (t === 0) {
      const a = this._ri(12, 48), b = this._ri(12, 48), c = this._ri(3, 12);
      return this._input(`(${a} + ${b}) \xD7 ${c} = ?`, "\u5E26\u62EC\u53F7\u6DF7\u5408\u8FD0\u7B97", (a + b) * c, tip, kp);
    }
    if (t === 1) {
      const b = this._ri(12, 40), a = b + this._ri(3, 20), c = this._ri(3, 12);
      return this._input(`(${a} \u2212 ${b}) \xD7 ${c} = ?`, "\u5E26\u62EC\u53F7\u6DF7\u5408\u8FD0\u7B97", (a - b) * c, tip, kp);
    }
    if (t === 2) {
      const a = this._ri(12, 40), b = this._ri(3, 12), c = this._ri(12, 40), d = this._ri(3, 12);
      return this._input(`${a} \xD7 ${b} + ${c} \xD7 ${d} = ?`, "\u4E24\u7EA7\u6DF7\u5408\u8FD0\u7B97", a * b + c * d, tip, kp);
    }
    if (t === 3) {
      const d = this._ri(3, 9), q = this._ri(4, 20), c = d * q, a = this._ri(12, 40), b = this._ri(3, 12);
      return this._input(`${a} \xD7 ${b} \u2212 ${c} \xF7 ${d} = ?`, "\u4E58\u9664\u6DF7\u5408\u8FD0\u7B97", a * b - q, tip, kp);
    }
    const a = this._ri(20, 60), b = this._ri(3, 12), c = this._ri(10, a * b - 10);
    return this._input(`${a} \xD7 ${b} \u2212 ${c} = ?`, "\u4E58\u51CF\u6DF7\u5408\u8FD0\u7B97", a * b - c, tip, kp);
  }
  _genWordMultiStep() {
    const kp = "\u7B80\u5355\u5E94\u7528\u9898\u00B7\u4E24\u6B65\u5E94\u7528";
    const t = this._ri(0, 5);
    if (t === 0) {
      const per = this._ri(12, 30), boxes = this._ri(3, 8), more = this._ri(2, 6);
      return this._input(`\u6BCF\u76D2\u88C5 ${per} \u652F\u94A5\u7B14\uFF0C\u4E70\u4E86 ${boxes} \u76D2\uFF0C\u53C8\u5355\u72EC\u4E70\u4E86 ${more} \u652F\uFF0C\u4E00\u5171\u6709\u591A\u5C11\u652F\u94A5\u7B14\uFF1F`, "\u4E24\u6B65\u5E94\u7528\u9898", per * boxes + more, `\u5148\u7B97 ${boxes} \u76D2\u6709\u591A\u5C11\u652F\uFF0C\u518D\u52A0\u4E0A\u5355\u72EC\u4E70\u7684\u3002`, kp);
    }
    if (t === 1) {
      const price = this._ri(12, 45), n = this._ri(3, 8), pay = price * n + this._ri(10, 90);
      return this._input(`\u6BCF\u4E2A\u4E66\u5305 ${price} \u5143\uFF0C\u4E70 ${n} \u4E2A\u4E66\u5305\u4ED8\u4E86 ${pay} \u5143\uFF0C\u5E94\u627E\u56DE\u591A\u5C11\u5143\uFF1F`, "\u4E24\u6B65\u5E94\u7528\u9898", pay - price * n, "\u5148\u7B97\u603B\u4EF7\uFF0C\u518D\u7528\u4ED8\u7684\u94B1\u51CF\u603B\u4EF7\u3002", kp);
    }
    if (t === 2) {
      const base = this._ri(12, 40), times = this._ri(2, 5);
      return this._input(`\u679C\u56ED\u91CC\u6709 ${base} \u68F5\u6843\u6811\uFF0C\u68A8\u6811\u7684\u68F5\u6570\u662F\u6843\u6811\u7684 ${times} \u500D\uFF0C\u4E24\u79CD\u6811\u4E00\u5171\u6709\u591A\u5C11\u68F5\uFF1F`, "\u500D\u6570\u4E24\u6B65\u5E94\u7528\u9898", base + base * times, "\u5148\u7B97\u68A8\u6811\u7684\u68F5\u6570\uFF0C\u518D\u52A0\u4E0A\u6843\u6811\u3002", kp);
    }
    if (t === 3) {
      const v1 = this._ri(40, 90), v2 = this._ri(40, 90), h = this._ri(2, 5);
      return this._input(`\u7532\u3001\u4E59\u4E24\u8F66\u540C\u65F6\u4ECE\u4E24\u5730\u76F8\u5411\u800C\u884C\uFF0C\u7532\u8F66\u6BCF\u5C0F\u65F6\u884C ${v1} \u5343\u7C73\uFF0C\u4E59\u8F66\u6BCF\u5C0F\u65F6\u884C ${v2} \u5343\u7C73\uFF0C${h} \u5C0F\u65F6\u540E\u76F8\u9047\u3002\u4E24\u5730\u76F8\u8DDD\u591A\u5C11\u5343\u7C73\uFF1F`, "\u76F8\u9047\u95EE\u9898", (v1 + v2) * h, "\u5148\u7B97\u4E24\u8F66\u6BCF\u5C0F\u65F6\u5171\u884C\u591A\u5C11\u5343\u7C73\uFF0C\u518D\u4E58\u65F6\u95F4\u3002", kp);
    }
    if (t === 4) {
      const boxes = this._ri(4, 9), per = this._ri(6, 12);
      return this._input(`\u5B66\u6821\u4E70\u4E86 ${boxes} \u7BB1\u7EB8\u5F20\uFF0C\u6BCF\u7BB1 ${per} \u5305\uFF0C\u5DF2\u7ECF\u7528\u6389 ${boxes + per} \u5305\uFF0C\u8FD8\u5269\u591A\u5C11\u5305\uFF1F`, "\u4E24\u6B65\u5E94\u7528\u9898", boxes * per - (boxes + per), "\u5148\u7B97\u4E00\u5171\u6709\u591A\u5C11\u5305\uFF0C\u518D\u51CF\u53BB\u7528\u6389\u7684\u3002", kp);
    }
    const price = this._ri(8, 20), n = this._ri(3, 7), other = this._ri(5, 15);
    return this._input(`\u4E70 ${n} \u4E2A\u7B14\u8BB0\u672C\uFF0C\u6BCF\u4E2A ${price} \u5143\uFF1B\u53C8\u4E70\u4E00\u652F ${other * 2} \u5143\u7684\u94A2\u7B14\u3002\u4E00\u5171\u82B1\u4E86\u591A\u5C11\u5143\uFF1F`, "\u4E24\u6B65\u5E94\u7528\u9898", price * n + other * 2, "\u5206\u522B\u7B97\u4E24\u6837\u7684\u4EF7\u94B1\uFF0C\u518D\u52A0\u8D77\u6765\u3002", kp);
  }
  // ---------- 北师大版四年级下册 ----------
  _genDecimalAddSub() {
    const t = this._rand(["add", "sub", "compare", "mix"]);
    if (t === "add") {
      const a = (this._ri(10, 900) / 10).toFixed(1), b = (this._ri(10, 900) / 10).toFixed(1);
      const A = parseFloat(a), B = parseFloat(b);
      return this._input(`${a} + ${b} = ?`, "\u5C0F\u6570\u52A0\u6CD5", +(A + B).toFixed(2), "", "\u5C0F\u6570\u52A0\u51CF\u6CD5");
    }
    if (t === "sub") {
      const a = (this._ri(10, 900) / 10).toFixed(1), b = (this._ri(10, 900) / 10).toFixed(1);
      const A = parseFloat(a), B = parseFloat(b);
      return this._input(`${Math.max(A, B)} \u2212 ${Math.min(A, B)} = ?`, "\u5C0F\u6570\u51CF\u6CD5", +Math.abs(A - B).toFixed(2), "", "\u5C0F\u6570\u52A0\u51CF\u6CD5");
    }
    if (t === "compare") {
      let a = this._ri(11, 999) / 10, b = this._ri(11, 999) / 10;
      while (b === a) b = this._ri(11, 999) / 10;
      const ans = a > b ? ">" : "<";
      return this._choice(`比大小：${+a.toFixed(1)} ○ ${+b.toFixed(1)}，○ 里应填什么？`, "小数比大小", ans, [">", "<", "="].filter((x) => x !== ans), "先比整数部分，再依次比十分位、百分位。", "小数加减法·比大小");
    }
    const A = this._ri(10, 400) / 10, B = this._ri(10, 400) / 10;
    const C = this._ri(10, Math.floor((A + B) * 10) - 1) / 10;
    return this._input(`${+A.toFixed(1)} + ${+B.toFixed(1)} − ${+C.toFixed(1)} = ?`, "小数加减混合", +(A + B - C).toFixed(1), "小数加减混合运算，注意小数点对齐。", "小数加减法·加减混合");
  }
  _genDecimalMul() {
    const t = this._rand(["int", "dec", "law", "app"]);
    if (t === "int") {
      const a = (this._ri(11, 99) / 10).toFixed(1), b = this._ri(2, 9);
      return this._input(`${a} × ${b} = ?`, "小数乘整数", +(parseFloat(a) * b).toFixed(1), "", "小数乘法·小数乘整数");
    }
    if (t === "dec") {
      const a = this._ri(2, 9) / 10, b = this._ri(2, 9) / 10;
      return this._input(`${a} × ${b} = ?`, "小数乘小数", +(a * b).toFixed(2), "", "小数乘法·小数乘小数");
    }
    if (t === "app") {
      const it = this._rand([["钢笔", "支"], ["橡皮", "块"], ["笔记本", "本"], ["贴纸", "张"]]);
      const p = this._ri(15, 98) / 10, n = this._ri(2, 9);
      return this._input(`每${it[1]}${it[0]} ${+p.toFixed(1)} 元，买 ${n} ${it[1]}一共需要多少元？`, "小数乘法应用", +(p * n).toFixed(1), "总价 = 单价 × 数量。", "小数乘法·应用");
    }
    const A = this._ri(11, 29), B = this._ri(2, 5), k = this._rand([10, 100]);
    const newA = k === 10 ? A : A * 10;
    return this._input(`已知 ${+(A / 10).toFixed(1)} × ${B} = ${+(A / 10 * B).toFixed(1)}，那么 ${newA} × ${B} = ?`, "积的变化规律", A * B * (k === 10 ? 1 : 10), "", "小数乘法·积的变化规律");
  }
  _genTriangleQuad() {
    const t = this._rand(["angleSum", "classify", "quad", "sides", "isoceles"]);
    if (t === "angleSum") {
      const a = this._ri(30, 80), b = this._ri(30, 170 - a);
      return this._input(`三角形中已知两个角分别是 ${a}° 和 ${b}°，第三个角是多少度？`, "三角形内角和", 180 - a - b, "三角形三个内角的和是 180°。", "三角形与四边形·内角和");
    }
    if (t === "isoceles") {
      const apex = this._ri(2, 44) * 2;
      return this._input(`一个等腰三角形的顶角是 ${apex}°，它的一个底角是多少度？`, "等腰三角形", (180 - apex) / 2, "等腰三角形两个底角相等，内角和 180°。", "三角形与四边形·等腰三角形");
    }
    if (t === "classify") {
      const items = [
        { q: "三个角都是锐角的三角形是（　）三角形。", a: "锐角", d: ["直角", "钝角", "等边"] },
        { q: "有一个角是直角的三角形是（　）三角形。", a: "直角", d: ["锐角", "钝角", "等边"] },
        { q: "有一个角是钝角的三角形是（　）三角形。", a: "钝角", d: ["锐角", "直角", "等边"] },
        { q: "三条边都相等的三角形也叫正三角形，它是（　）三角形。", a: "等边", d: ["等腰", "直角", "锐角"] }
      ];
      const it = this._rand(items);
      return this._choice(it.q, "三角形的分类", it.a, it.d, "", "三角形与四边形·分类");
    }
    if (t === "quad") {
      const items = [
        { q: "四条边都相等、四个角都是直角的四边形是（　）。", a: "正方形", d: ["长方形", "平行四边形", "梯形"] },
        { q: "对边相等、四个角都是直角的四边形是（　）。", a: "长方形", d: ["正方形", "平行四边形", "梯形"] },
        { q: "两组对边分别平行的四边形是（　）。", a: "平行四边形", d: ["长方形", "正方形", "梯形"] },
        { q: "只有一组对边平行的四边形是（　）。", a: "梯形", d: ["平行四边形", "长方形", "正方形"] }
      ];
      const it = this._rand(items);
      return this._choice(it.q, "四边形的分类", it.a, it.d, "", "三角形与四边形·分类");
    }
    const a = this._ri(2, 6), b = this._ri(a, a + 4);
    const ok = this._rand([true, true, false]);
    const c = ok ? this._ri(Math.abs(a - b) + 1, a + b - 1) : a + b + this._ri(1, 3);
    const ans = ok ? "能" : "不能";
    return this._choice(`三根小棒长度分别是 ${a} 厘米、${b} 厘米、${c} 厘米，能围成三角形吗？`, "三角形三边关系", ans, ["能", "不能"].filter((x) => x !== ans), "三角形任意两边之和大于第三边。", "三角形与四边形·三边关系");
  }
  _genEquation() {
    const t = this._rand(["solve", "value", "expr", "judge", "guess"]);
    if (t === "solve") {
      const kind = this._rand(["add", "sub", "mul", "div"]);
      if (kind === "add") {
        const x = this._ri(5, 40), a = this._ri(5, 40);
        return this._input(`解方程：x + ${a} = ${x + a}，x = ?`, "解简单方程", x, "方程两边同时减去同一个数。", "认识方程·解方程");
      }
      if (kind === "sub") {
        const x = this._ri(20, 60), a = this._ri(5, 19);
        return this._input(`解方程：x − ${a} = ${x - a}，x = ?`, "解简单方程", x, "", "认识方程·解方程");
      }
      if (kind === "div") {
        const a = this._ri(2, 9), x = this._ri(4, 12) * a;
        return this._input(`解方程：x ÷ ${a} = ${x / a}，x = ?`, "解简单方程", x, "方程两边同时乘同一个数。", "认识方程·解方程");
      }
      const x = this._ri(3, 12), a = this._ri(2, 9);
      return this._input(`解方程：${a} × x = ${a * x}，x = ?`, "解简单方程", x, "方程两边同时除以同一个数。", "认识方程·解方程");
    }
    if (t === "value") {
      const a = this._ri(2, 9), b = this._ri(2, 20);
      return this._input(`已知 a = ${a}，求 3a + ${b} 的值。`, "用字母表示数", 3 * a + b, "3a 表示 3 × a。", "认识方程·用字母表示数");
    }
    if (t === "expr") {
      const items = [
        { q: "每支钢笔 x 元，买 5 支一共需要多少元？", a: "5x", d: ["x5", "5+x", "5−x"] },
        { q: "小明今年 a 岁，比小红大 3 岁，小红今年多少岁？", a: "a − 3", d: ["a + 3", "3a", "a ÷ 3"] },
        { q: "一辆汽车每小时行驶 v 千米，行驶 4 小时一共行驶多少千米？", a: "4v", d: ["v4", "4+v", "4−v"] }
      ];
      const it = this._rand(items);
      return this._choice(it.q, "用字母表示数量关系", it.a, it.d, "", "认识方程·用字母表示数");
    }
    if (t === "guess") {
      const x = this._ri(3, 15), a = this._ri(2, 9), b = this._ri(2, 15);
      return this._input(`淘气心里想了一个数，把它乘 ${a} 再加 ${b} 正好等于 ${a * x + b}，这个数是多少？`, "等量关系", x, "先列方程：这个数 × a + b = 结果。", "认识方程·等量关系");
    }
    const A = this._ri(4, 20), X = this._ri(3, 15);
    return this._choice("下面哪一个式子是方程？", "方程的意义", `x + ${A} = ${X + A}`, [`x + ${A}`, `${X} + ${A} = ${X + A}`, `x + ${A} > ${X + A}`], "含有未知数的等式叫方程。", "认识方程·方程的意义");
  }
  _genAverage() {
    const t = this._rand(["avg", "total", "find"]);
    if (t === "avg") {
      for (let tries = 0; tries < 60; tries++) {
        const n = this._ri(3, 5);
        const nums = Array.from({ length: n }, () => this._ri(4, 20));
        const total = nums.reduce((s, v) => s + v, 0);
        if (total % n) continue;
        return this._input(`小明 ${n} 次跳绳成绩分别是 ${nums.join("、")} 下，平均每次跳多少下？`, "求平均数", total / n, "平均数 = 总数 ÷ 个数。", "平均数·求平均数");
      }
    }
    if (t === "total") {
      const k = this._ri(6, 25), d = this._ri(3, 7);
      return this._input(`小华平均每天看 ${k} 页书，看了 ${d} 天，一共看了多少页？`, "总数与平均数", k * d, "总数 = 平均数 × 个数。", "平均数·总数与平均数");
    }
    const n = this._ri(4, 6), k = this._ri(8, 20), x = this._ri(2, 10);
    return this._input(`${n} 个数的平均数是 ${k}，其中 ${n - 1} 个数的和是 ${n * k - x}，剩下的那个数是多少？`, "由平均数求数", x, "先求出总数：平均数 × 个数。", "平均数·由平均数求数");
  }
  _genObservation() {    const cfgs = [
      { desc: "3 个小正方体排成一横排", views: { front: 3, top: 3, side: 1 } },
      { desc: "2 个小正方体竖着叠成一摞", views: { front: 2, top: 1, side: 2 } },
      { desc: "6 个小正方体摆成两排，每排 3 个", views: { front: 3, top: 6, side: 2 } },
      { desc: "4 个小正方体：下层横排 3 个，上层最左边再放 1 个", views: { front: 4, top: 3, side: 2 } }
    ];
    const c = this._rand(cfgs);
    const view = this._rand(["front", "top", "side"]);
    const name = { front: "正面", top: "上面", side: "侧面" }[view];
    const ans = c.views[view];
    return this._choice(`用小正方体搭立体图形：${c.desc}。从${name}看到几个小正方形？`, "观察物体", ans, [1, 2, 3, 4, 6].filter((x) => x !== ans), "", "观察物体·三视图");
  }
  // ---------- 北师大版五年级上册 ----------
  _genDecDiv() {
    const b = this._ri(2, 9);
    let q = this._ri(11, 99);
    while ((b * q) % 10 === 0) q = this._ri(11, 99);
    if (Math.random() < 0.5) return this._input(`${b * q} ÷ ${b} = ?`, "整数除以整数", q, "", "小数除法·整数除以整数");
    return this._input(`${(b * q / 10).toFixed(1)} ÷ ${b} = ?`, "小数除以整数", +(q / 10).toFixed(1), "商的小数点要和被除数的小数点对齐。", "小数除法·小数除以整数");
  }
  _genSymMove() {
    const items = [
      { q: "正方形有几条对称轴？", a: "4 条", d: ["2 条", "1 条", "无数条"], kp: "轴对称与平移·对称轴" },
      { q: "长方形有几条对称轴？", a: "2 条", d: ["4 条", "1 条", "无数条"], kp: "轴对称与平移·对称轴" },
      { q: "圆有几条对称轴？", a: "无数条", d: ["4 条", "2 条", "1 条"], kp: "轴对称与平移·对称轴" },
      { q: "等边三角形有几条对称轴？", a: "3 条", d: ["1 条", "2 条", "无数条"], kp: "轴对称与平移·对称轴" },
      { q: "图形平移后，下列说法正确的是？", a: "形状、大小都不变，位置变了", d: ["形状变了，大小不变", "大小变了，形状不变", "形状和大小都变了"], kp: "轴对称与平移·平移" }
    ];
    const it = this._rand(items);
    return this._choice(it.q, "轴对称与平移", it.a, it.d, "", it.kp);
  }
  _genFactor() {
    const t = this._rand(["three", "five", "two", "count", "prime"]);
    if (t === "count") {
      const n = this._ri(12, 36);
      const cnt = Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0).length;
      return this._input(`${n} 的因数一共有几个？`, "找因数", cnt, "一对一对地找因数，不重不漏。", "倍数与因数·因数");
    }
    if (t === "prime") {
      const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
      const p = this._rand(primes);
      const ds = [];
      let guard = 0;
      while (ds.length < 3 && guard++ < 60) {
        const c = p + this._ri(-4, 9);
        if (c > 3 && !primes.includes(c) && !ds.includes(c)) ds.push(c);
      }
      return this._choice("下面哪个数是质数（素数）？", "找质数", p, ds, "只有 1 和它本身两个因数的数是质数。", "倍数与因数·质数");
    }
    const m = { three: 3, five: 5, two: 2 }[t];
    const name = { three: "3", five: "5", two: "2" }[t];
    const ok = m * this._ri(4, 33);
    const ds = [];
    let guard = 0;
    while (ds.length < 3 && guard++ < 60) {
      const c = ok + this._ri(1, 15);
      if (c % m !== 0 && !ds.includes(c)) ds.push(c);
    }
    return this._choice(`下面哪个数是 ${name} 的倍数？`, "倍数的特征", ok, ds, "2 的倍数个位是偶数；5 的倍数个位是 0 或 5；3 的倍数各数位之和是 3 的倍数。", "倍数与因数·倍数");
  }
  _genArea5() {
    const t = this._rand(["para", "tri", "trapezoid", "formula"]);
    if (t === "para") {
      const a = this._ri(3, 15), h = this._ri(2, 12);
      return this._input(`一个平行四边形的底是 ${a} 厘米，高是 ${h} 厘米，面积是多少平方厘米？`, "平行四边形面积", a * h, "平行四边形面积 = 底 × 高。", "多边形面积·平行四边形");
    }
    if (t === "tri") {
      const h = this._ri(1, 6) * 2, a = this._ri(2, 18);
      return this._input(`一个三角形的底是 ${a} 厘米，高是 ${h} 厘米，面积是多少平方厘米？`, "三角形面积", a * h / 2, "三角形面积 = 底 × 高 ÷ 2。", "多边形面积·三角形");
    }
    if (t === "trapezoid") {
      const h = this._ri(1, 5) * 2, a = this._ri(2, 10), b = this._ri(a + 1, a + 12);
      return this._input(`一个梯形上底 ${a} 厘米、下底 ${b} 厘米、高 ${h} 厘米，面积是多少平方厘米？`, "梯形面积", (a + b) * h / 2, "梯形面积 = (上底 + 下底) × 高 ÷ 2。", "多边形面积·梯形");
    }
    const items = [
      { q: "平行四边形的面积公式是？", a: "底 × 高", d: ["底 × 高 ÷ 2", "(上底 + 下底) × 高 ÷ 2", "边长 × 边长"] },
      { q: "三角形的面积公式是？", a: "底 × 高 ÷ 2", d: ["底 × 高", "(上底 + 下底) × 高 ÷ 2", "长 × 宽"] },
      { q: "梯形的面积公式是？", a: "(上底 + 下底) × 高 ÷ 2", d: ["底 × 高", "底 × 高 ÷ 2", "边长 × 边长"] }
    ];
    const it = this._rand(items);
    return this._choice(it.q, "面积公式", it.a, it.d, "", "多边形面积·公式");
  }
  _genFracMean() {
    const items = [
      { q: "把一个月饼平均分成 8 份，每份是它的几分之几？", a: "1/8", d: ["1/4", "3/8", "1/16"], kp: "分数的意义·分数", tip: "" },
      { q: "5/9 的分数单位是？", a: "1/9", d: ["5/9", "1/5", "9/5"], kp: "分数的意义·分数单位", tip: "把单位「1」平均分成几份，每一份就是几分之一。" },
      { q: "7/8 里面有几个 1/8？", a: "7", d: ["8", "1", "5"], kp: "分数的意义·分数单位", tip: "" },
      { q: "比大小：3/7 ○ 5/7，○ 里应填什么？", a: "<", d: [">", "="], kp: "分数的意义·比大小", tip: "分母相同，分子大的分数大。" },
      { q: "比大小：1/3 ○ 1/2，○ 里应填什么？", a: "<", d: [">", "="], kp: "分数的意义·比大小", tip: "分子相同，分母小的分数反而大。" }
    ];
    const it = this._rand(items);
    return this._choice(it.q, "分数的意义", it.a, it.d, it.tip, it.kp);
  }
  _genPossibility() {
    const items = [
      { q: "盒子里有 6 个红球、2 个白球，任意摸一个，摸到（　）的可能性大。", a: "红球", d: ["白球", "一样大", "无法确定"] },
      { q: "抛一枚硬币，正面朝上和反面朝上的可能性（　）。", a: "一样大", d: ["正面朝上大", "反面朝上大", "无法确定"] },
      { q: "盒子里有 3 个红球、3 个白球，任意摸一个，摸到红球和白球的可能性（　）。", a: "一样大", d: ["红球大", "白球大", "无法确定"] }
    ];
    const it = this._rand(items);
    return this._choice(it.q, "可能性", it.a, it.d, "数量多的可能性大；数量相同则可能性相等。", "可能性·可能性大小");
  }
  // ---------- 北师大版五年级下册 ----------
  _genFracAdd() {
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    const t = this._rand(["same", "half"]);
    if (t === "same") {
      let c = 7, a = 2, b = 3;
      for (let tries = 0; tries < 60; tries++) {
        c = this._ri(5, 9); a = this._ri(1, c - 2); b = this._ri(1, c - a - 1);
        if (gcd(a + b, c) === 1 && gcd(b, c) === 1 && gcd(a, c) === 1) break;
      }
      if (Math.random() < 0.5) {
        return this._input(`${a}/${c} + ${b}/${c} = ？（用分数作答，如 3/4）`, "同分母分数加法", `${a + b}/${c}`, "同分母分数相加减，分母不变，只把分子相加减。", "分数加减法·同分母");
      }
      return this._input(`${a + b}/${c} − ${a}/${c} = ？（用分数作答，如 3/4）`, "同分母分数减法", `${b}/${c}`, "", "分数加减法·同分母");
    }
    const d = this._rand([3, 5, 7, 9]);
    if (Math.random() < 0.5) return this._input(`1/2 + 1/${d} = ？（用分数作答，如 3/4）`, "异分母分数加法", `${d + 2}/${2 * d}`, "先通分再计算。", "分数加减法·异分母");
    return this._input(`1/2 − 1/${d} = ？（用分数作答，如 3/4）`, "异分母分数减法", `${d - 2}/${2 * d}`, "先通分再计算。", "分数加减法·异分母");
  }
  _genFracMul() {
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    const t = this._rand(["int", "frac"]);
    if (t === "int") {
      const c = this._ri(2, 5), a = this._ri(1, 5), b = this._ri(2, 9);
      const num = c * a, den = b, g = gcd(num, den);
      const ansStr = `${num / g}/${den / g}`;
      const ds = [num !== den * g ? `${num}/${den}` : `${num + 1}/${den}`, `${num}/${den + 1}`, `${num + 1}/${den}`].filter((x) => x !== ansStr);
      return this._choice(`${c} × ${a}/${b} = ?`, "整数乘分数", ansStr, [...new Set(ds)].slice(0, 3), "分子与整数相乘，分母不变，能约分要约分。", "分数乘法·整数乘分数");
    }
    const b1 = this._ri(2, 5), a1 = this._ri(1, b1 - 1), b2 = this._ri(2, 5), a2 = this._ri(1, b2 - 1);
    const num = a1 * a2, den = b1 * b2, g = gcd(num, den);
    const ansStr = `${num / g}/${den / g}`;
    const ds = [num !== den ? `${num}/${den}` : `${num + 1}/${den}`, `${num}/${den + 1}`, `${num + 1}/${den}`].filter((x) => x !== ansStr);
    return this._choice(`${a1}/${b1} × ${a2}/${b2} = ?`, "分数乘分数", ansStr, [...new Set(ds)].slice(0, 3), "分子乘分子，分母乘分母，能约分要约分。", "分数乘法·分数乘分数");
  }
  _genFracDiv() {
    const a = this._ri(2, 9), b = this._ri(2, 6);
    return this._input(`${a} ÷ 1/${b} = ?`, "除以分数", a * b, "除以一个不为 0 的数，等于乘这个数的倒数。", "分数除法·除以分数");
  }
  _genBox() {
    const t = this._rand(["cuboidV", "cuboidS", "cubeV", "cubeS"]);
    if (t === "cuboidV") {
      const a = this._ri(2, 9), b = this._ri(2, 9), c = this._ri(2, 9);
      return this._input(`一个长方体长 ${a} 厘米、宽 ${b} 厘米、高 ${c} 厘米，体积是多少立方厘米？`, "长方体体积", a * b * c, "长方体体积 = 长 × 宽 × 高。", "长方体·体积");
    }
    if (t === "cuboidS") {
      const a = this._ri(2, 9), b = this._ri(2, 9), c = this._ri(2, 9);
      return this._input(`一个长方体长 ${a} 厘米、宽 ${b} 厘米、高 ${c} 厘米，表面积是多少平方厘米？`, "长方体表面积", 2 * (a * b + a * c + b * c), "表面积 = (长×宽 + 长×高 + 宽×高) × 2。", "长方体·表面积");
    }
    const a = this._ri(2, 7);
    if (t === "cubeV") return this._input(`一个正方体棱长 ${a} 厘米，体积是多少立方厘米？`, "正方体体积", a * a * a, "正方体体积 = 棱长 × 棱长 × 棱长。", "长方体·正方体体积");
    return this._input(`一个正方体棱长 ${a} 厘米，表面积是多少平方厘米？`, "正方体表面积", 6 * a * a, "正方体表面积 = 棱长² × 6。", "长方体·正方体表面积");
  }
  _genEq5() {
    if (Math.random() < 0.5) {
      const x = this._ri(3, 8), p = this._ri(2, 5), chg = this._ri(1, 6);
      return this._input(`小明买了 x 支铅笔，每支 ${p} 元，付了 ${p * x + chg} 元，找回 ${chg} 元。x = ?`, "列方程解决问题", x, "等量关系：每支价钱 × 支数 + 找回 = 付出的钱。", "用方程解决问题·列方程");
    }
    const x = this._ri(3, 9), m = this._ri(2, 4);
    return this._input(`果园里有梨树 x 棵，苹果树的棵数是梨树的 ${m} 倍，两种果树一共有 ${x * (1 + m)} 棵。x = ?`, "列方程解决问题", x, "等量关系：梨树 + 梨树的 m 倍 = 总数。", "用方程解决问题·列方程");
  }
  _genPos5() {
    const c = this._ri(1, 6), r = this._ri(1, 6);
    const ans = `(${c},${r})`;
    const ds = [`(${r},${c})`, `(${c + 1},${r})`, `(${c},${r + 1})`].filter((x) => x !== ans);
    return this._choice(`小明在教室里第 ${c} 列第 ${r} 行，用数对表示他的位置是（　）。`, "用数对确定位置", ans, ds, "用数对表示位置，一般先写列，再写行。", "确定位置·数对");
  }
  // ==================== 语文（人教版统编，按 年级→册别 取题池） ====================
  _genChinese(grade, volume) {
    const grades = BANKS.chinese.grades;
    const G = grades[grade] || grades[4];
    const vol = volume && G[volume] ? volume : "";
    const catPool = (cat) => {
      const parts = [];
      if (vol) {
        if (G[vol] && G[vol][cat]) parts.push(G[vol][cat]);
      } else {
        if (G.up && G.up[cat]) parts.push(G.up[cat]);
        if (G.down && G.down[cat]) parts.push(G.down[cat]);
      }
      if (G.common && G.common[cat]) parts.push(G.common[cat]);
      return parts.flat();
    };
    const customPool = vol ? this.custom.chineseQuestions.filter((q2) => !q2.volume || q2.volume === vol) : this.custom.chineseQuestions;
    if (customPool.length && Math.random() < 0.4) {
      const q = this._rand(customPool);
      const ans = String(q.a);
      if (q.options && q.options.length >= 2) {
        const ds = this._shuffle(q.options.map(String).filter((x) => x !== ans)).slice(0, 3);
        return this._choice(q.q, "\u81EA\u5B9A\u4E49\u9898\u5E93", ans, ds, "", q.kp || "\u81EA\u5B9A\u4E49", q.passage);
      }
      return { text: q.q, sub: "\u81EA\u5B9A\u4E49\u9898\u5E93", options: null, answer: ans, tip: "", kp: q.kp || "\u81EA\u5B9A\u4E49", input: true, passage: q.passage };
    }
    const fromPool = (pool, sub, kp, extra) => {
      const it = this._rand(pool);
      const ans = String(it.a);
      const taken = /* @__PURE__ */ new Set([ans]);
      const ds = [];
      for (const d of extra ? extra(it) : it.ds || []) {
        const s = String(d);
        if (!taken.has(s)) {
          ds.push(s);
          taken.add(s);
        }
      }
      for (const s of this._shuffle(pool.map((x) => String(x.a)))) {
        if (ds.length >= 3) break;
        if (!taken.has(s)) {
          ds.push(s);
          taken.add(s);
        }
      }
      return this._choice(it.q, sub, ans, ds.slice(0, 3), it.tip || "", kp || it.kp || sub);
    };
    const C = {};
    for (const cat of ["poems", "polyphones", "confuse", "synonyms", "antonyms", "idioms", "rhetoric", "conjunctions", "sentenceFix", "meanings", "collocations", "accumulation", "literature", "pinyinWords", "sentenceRewrite", "reading", "measures"]) {
      const p = catPool(cat);
      if (p.length) C[cat] = p;
    }
    const pairs = [["poemNext", "poems"], ["poemAuthor", "poems"], ["polyphone", "polyphones"], ["confuse", "confuse"], ["synonym", "synonyms"], ["antonym", "antonyms"], ["idiom", "idioms"], ["rhetoric", "rhetoric"], ["conjunction", "conjunctions"], ["sentenceFix", "sentenceFix"], ["meaning", "meanings"], ["collocation", "collocations"], ["accumulation", "accumulation"], ["literature", "literature"], ["pinyinWords", "pinyinWords"], ["sentenceRewrite", "sentenceRewrite"], ["reading", "reading"], ["measure", "measures"]];
    const opts = pairs.filter(([n, cat]) => C[cat]).map(([n]) => n);
    const t = this._rand(opts);
    if (t === "poemNext") {
      const all = [];
      C.poems.forEach((p) => p.couplets.forEach((pair) => all.push({ up: pair[0], down: pair[1] })));
      const c = this._rand(all);
      const reverse = Math.random() < 0.3;
      const ans = reverse ? c.up : c.down;
      const pool = all.map((x) => reverse ? x.up : x.down);
      return this._choice(
        reverse ? `\u300C${c.down}\u300D\u7684\u4E0A\u4E00\u53E5\u662F\uFF1F` : `\u300C${c.up}\u300D\u7684\u4E0B\u4E00\u53E5\u662F\uFF1F`,
        "\u53E4\u8BD7\u8865\u53E5",
        ans,
        this._shuffle(pool.filter((x) => x !== ans)).slice(0, 3),
        "",
        "\u53E4\u8BD7\u80CC\u8BF5"
      );
    }
    if (t === "poemAuthor") {
      const p = this._rand(C.poems);
      const mode = this._rand(["author", "title", "dynasty"]);
      if (mode === "author") {
        const ds2 = this._shuffle([...new Set(C.poems.map((x) => x.author))].filter((x) => x !== p.author)).slice(0, 3);
        return this._choice(`\u300C${p.couplets[0].join("\uFF0C")}\u2026\u2026\u300D\u7684\u4F5C\u8005\u662F\uFF1F`, "\u53E4\u8BD7\u4F5C\u8005", p.author, ds2, "", "\u53E4\u8BD7\u5E38\u8BC6");
      }
      if (mode === "title") {
        const line = this._rand(p.couplets)[Math.random() < 0.5 ? 0 : 1];
        const ds2 = this._shuffle([...new Set(C.poems.map((x) => "\u300A" + x.title + "\u300B"))].filter((x) => x !== "\u300A" + p.title + "\u300B")).slice(0, 3);
        return this._choice(`\u300C${line}\u300D\u51FA\u81EA\u54EA\u9996\u8BD7\uFF1F`, "\u53E4\u8BD7\u51FA\u5904", "\u300A" + p.title + "\u300B", ds2, "", "\u53E4\u8BD7\u5E38\u8BC6");
      }
      const ds = ["\u5510", "\u5B8B", "\u5143", "\u660E", "\u6E05"].filter((x) => x !== p.dynasty).slice(0, 3);
      return this._choice(`\u300A${p.title}\u300B\u7684\u4F5C\u8005${p.author}\u662F\uFF08\u3000\uFF09\u4EE3\u4EBA\uFF1F`, "\u53E4\u8BD7\u671D\u4EE3", p.dynasty, ds, "", "\u53E4\u8BD7\u5E38\u8BC6");
    }
    if (t === "polyphone") return fromPool(C.polyphones, "\u591A\u97F3\u5B57\u8FA8\u6790", "\u591A\u97F3\u5B57");
    if (t === "confuse") {
      return fromPool(C.confuse, "\u9009\u5B57\u586B\u7A7A", "\u5F62\u8FD1\u5B57", (it) => {
        const m = it.q.match(/（(.+?)）/);
        return m ? m[1].split(/\s*\/\s*/).filter((x) => x !== it.a) : [];
      });
    }
    if (t === "synonym") return fromPool(C.synonyms, "\u8FD1\u4E49\u8BCD", "\u8FD1\u4E49\u8BCD");
    if (t === "antonym") return fromPool(C.antonyms, "\u53CD\u4E49\u8BCD", "\u53CD\u4E49\u8BCD");
    if (t === "idiom") return fromPool(C.idioms, "\u6210\u8BED\u8865\u5145", "\u6210\u8BED\u79EF\u7D2F");
    if (t === "rhetoric") return fromPool(C.rhetoric, "\u4FEE\u8F9E\u5224\u65AD", "\u4FEE\u8F9E\u624B\u6CD5", () => this._shuffle(["\u6BD4\u55BB", "\u62DF\u4EBA", "\u6392\u6BD4", "\u5938\u5F20", "\u8BBE\u95EE", "\u53CD\u95EE", "\u53CD\u590D"]));
    if (t === "conjunction") return fromPool(C.conjunctions, "\u5173\u8054\u8BCD\u642D\u914D", "\u5173\u8054\u8BCD", () => this._shuffle(["\u56E0\u4E3A\u2026\u2026\u6240\u4EE5\u2026\u2026", "\u867D\u7136\u2026\u2026\u4F46\u662F\u2026\u2026", "\u4E0D\u4F46\u2026\u2026\u800C\u4E14\u2026\u2026", "\u5982\u679C\u2026\u2026\u5C31\u2026\u2026", "\u53EA\u8981\u2026\u2026\u5C31\u2026\u2026", "\u65E0\u8BBA\u2026\u2026\u90FD\u2026\u2026", "\u65E2\u2026\u2026\u53C8\u2026\u2026", "\u4E0D\u662F\u2026\u2026\u800C\u662F\u2026\u2026"]));
    if (t === "sentenceFix") return fromPool(C.sentenceFix, "\u75C5\u53E5\u4FEE\u6539", "\u75C5\u53E5\u8FA8\u6790");
    if (t === "meaning") return fromPool(C.meanings, "\u5B57\u8BCD\u91CA\u4E49", "\u5B57\u8BCD\u7406\u89E3");
    if (t === "collocation") return fromPool(C.collocations, "\u8BCD\u8BED\u642D\u914D", "\u8BCD\u8BED\u642D\u914D");
    if (t === "accumulation") return fromPool(C.accumulation, "\u65E5\u79EF\u6708\u7D2F", "\u65E5\u79EF\u6708\u7D2F");
    if (t === "literature") return fromPool(C.literature, "\u6587\u5B66\u5E38\u8BC6", "\u6587\u5B66\u5E38\u8BC6");
    if (t === "pinyinWords") return fromPool(C.pinyinWords, "\u770B\u62FC\u97F3\u5199\u8BCD\u8BED", "\u770B\u62FC\u97F3\u5199\u8BCD\u8BED");
    if (t === "sentenceRewrite") return fromPool(C.sentenceRewrite, "\u53E5\u5B50\u6539\u5199", "\u53E5\u5B50\u6539\u5199");
    if (t === "measure") return fromPool(C.measures, "\u91CF\u8BCD\u586B\u7A7A", "\u91CF\u8BCD");
    const art = this._rand(C.reading);
    const item = this._rand(art.questions);
    return this._choice(item.q, "\u9605\u8BFB\u7406\u89E3", item.a, item.ds, "", "\u9605\u8BFB\u7406\u89E3", `\u300A${art.title}\u300B
${art.passage}`);
  }
  gen(subject, grade, kp, volume) {
    const s = subject || this.config.subject;
    const g = grade || this.config.grade;
    const v = volume || this.config.volume || "";
    const make = () => s === "pinyin" ? this._genPinyin(g) : s === "english" ? this._genEnglish(g, v) : s === "chinese" ? this._genChinese(g, v) : this._genMath(g, v);
    if (!kp) return make();
    for (let i = 0; i < 60; i++) {
      const q = make();
      if (q.kp === kp || q.kp.startsWith(`${kp}·`)) return q;
    }
    return make();
  }
  // ---------- 选择题干扰项生成 ----------
  /** 按答案的小数位格式化数值 */
  _formatLikeAnswer(value, answerText) {
    const text = String(answerText);
    const dot = text.indexOf(".");
    const digits = dot === -1 ? 0 : Math.min(text.length - dot - 1, 4);
    return String(digits > 0 ? Number(value.toFixed(digits)) : Math.round(value));
  }
  /** 从题干中提取等号前的纯算术表达式（如 "25 × 3 × 4 = ?" → "25 × 3 × 4"） */
  _extractMathExpression(text) {
    const match = String(text || "").match(/([\d\s().+\-−×÷*/]+)\s*=\s*[?？]/);
    if (!match) return "";
    const expr = match[1].trim();
    if (!/\d/.test(expr) || !/[+\-−×÷*/]/.test(expr)) return "";
    return expr;
  }
  /** 计算纯四则表达式；leftToRight 为 true 时忽略运算优先级（模拟常见错算） */
  _evalMathExpression(expr, leftToRight = false) {
    const src = String(expr)
      .replace(/\s+/g, "")
      .replace(/[×*]/g, "*")
      .replace(/÷/g, "/")
      .replace(/[−–—]/g, "-");
    let pos = 0;
    const apply = (a, op, b) => {
      if (op === "+") return a + b;
      if (op === "-") return a - b;
      if (op === "*") return a * b;
      if (op === "/") return b === 0 ? NaN : a / b;
      return NaN;
    };
    const parseAtom = () => {
      if (src[pos] === "(") {
        pos++;
        const value = parseExpr();
        if (src[pos] === ")") pos++;
        return value;
      }
      const m = src.slice(pos).match(/^\d+(?:\.\d+)?/);
      if (!m) return NaN;
      pos += m[0].length;
      return parseFloat(m[0]);
    };
    const parseExpr = () => {
      if (leftToRight) {
        let value = parseAtom();
        while (pos < src.length && "+-*/".includes(src[pos])) {
          const op = src[pos++];
          const right = parseAtom();
          value = apply(value, op, right);
        }
        return value;
      }
      const parseTerm = () => {
        let value = parseAtom();
        while (pos < src.length && (src[pos] === "*" || src[pos] === "/")) {
          const op = src[pos++];
          const right = parseAtom();
          value = apply(value, op, right);
        }
        return value;
      };
      let value = parseTerm();
      while (pos < src.length && (src[pos] === "+" || src[pos] === "-")) {
        const op = src[pos++];
        const right = parseTerm();
        value = apply(value, op, right);
      }
      return value;
    };
    const result = parseExpr();
    return pos < src.length ? NaN : result;
  }
  /** 构造常见的「算错」结果：符号看错、忽略运算顺序、去括号、只算一步 */
  _buildWrongMathResults(expr) {
    const text = String(expr).replace(/\s+/g, "");
    const results = [];
    const symbolSwaps = [
      [/[×*]/, "+"],
      [/\+/, "×"],
      [/÷/, "×"],
      [/[−\-]/, "+"],
    ];
    for (const [pattern, replacement] of symbolSwaps) {
      if (!pattern.test(text)) continue;
      results.push(this._evalMathExpression(text.replace(pattern, replacement)));
    }
    results.push(this._evalMathExpression(text, true));
    if (/[()]/.test(text)) results.push(this._evalMathExpression(text.replace(/[()]/g, "")));
    const firstStep = text.match(/^\(?(\d+(?:\.\d+)?)([+\-−×÷])(\d+(?:\.\d+)?)\)?/);
    if (firstStep) results.push(this._evalMathExpression(`${firstStep[1]}${firstStep[2]}${firstStep[3]}`));
    return results;
  }
  /** 数值题干扰项：优先常见错解，其次按数量级取合理比例，避免「答案 ±1」这种敷衍选项 */
  _numericDistractors(q, answerText, num) {
    const out = [];
    const abs = Math.abs(num);
    const minGap = abs >= 100 ? abs * 0.05 : abs >= 10 ? Math.max(2, abs * 0.08) : abs >= 1 ? 1 : Math.max(abs * 0.15, 0.01);
    const push = (value) => {
      if (typeof value !== "number" || !isFinite(value) || value < 0) return;
      const text = this._formatLikeAnswer(value, answerText);
      if (text === answerText || out.includes(text)) return;
      const parsed = parseFloat(text);
      if (!isFinite(parsed) || parsed < 0 || Math.abs(parsed - num) < minGap) return;
      if (abs > 0 && (Math.abs(parsed) < abs * 0.2 || Math.abs(parsed) > abs * 5)) return;
      out.push(text);
    };
    const expr = this._extractMathExpression(q.text);
    if (expr) {
      // 随机取 1~2 个典型错解，其余用不同量级的候选补足，避免每次选项组合完全一样
      const wrongs = this._shuffle(this._buildWrongMathResults(expr));
      for (const wrong of wrongs.slice(0, this._ri(1, 2))) {
        push(wrong);
        if (out.length >= 3) break;
      }
    }
    for (const ratio of this._shuffle([2, 1.5, 0.5, 0.8, 1.2, 3, 0.25, 4, 10, 0.1])) {
      if (out.length >= 3) break;
      push(num * ratio);
    }
    let guard = 0;
    while (out.length < 3 && guard++ < 300) push(num * (0.3 + Math.random() * 1.7));
    while (out.length < 3) {
      const d = num + this._ri(-10, 10);
      if (d >= 0 && String(d) !== answerText && !out.includes(String(d))) out.push(String(d));
    }
    return out.slice(0, 3);
  }
  /** 分数题干扰项：改分子/分母，保证不重复且数值不和答案太接近 */
  _fractionDistractors(answerText) {
    const match = String(answerText).match(/^(\d+)\/(\d+)$/);
    if (!match) return [];
    const p = parseInt(match[1], 10);
    const q = parseInt(match[2], 10);
    const proper = p < q;
    const out = [];
    const values = [];
    const push = (a, b) => {
      if (!Number.isInteger(a) || !Number.isInteger(b) || a <= 0 || b <= 0) return;
      // 答案是真分数时，干扰项也保持真分数形式，避免出现 4/4 这类不规范的假分数选项
      if (proper && a >= b) return;
      const text = `${a}/${b}`;
      if (text === answerText || out.includes(text)) return;
      const value = a / b;
      if (values.some((v) => Math.abs(v - value) < 1e-9)) return;
      if (Math.abs(value - p / q) < 0.05 * Math.max(1, p / q)) return;
      values.push(value);
      out.push(text);
    };
    for (const [a, b] of [[p + 1, q], [p - 1, q], [p, q + 1], [p, q - 1], [p + 1, q + 1], [p * 2, q], [p, q * 2]]) push(a, b);
    let guard = 0;
    while (out.length < 3 && guard++ < 100) push(this._ri(1, 9), this._ri(2, 9));
    return this._shuffle(out).slice(0, 3);
  }
  toChoice(q) {
    if (!q.input) return q;
    const ans = String(q.answer);
    let ds = [];
    if (/^\d+\/\d+$/.test(ans)) {
      ds = this._fractionDistractors(ans);
    } else {
      const unitMatch = ans.match(/^(\d+(?:\.\d+)?)([^\d.\/%]+)$/);
      const suffix = unitMatch ? unitMatch[2] : "";
      const numericAnswer = unitMatch ? unitMatch[1] : ans;
      const num = parseFloat(numericAnswer);
      if (!isNaN(num)) {
        ds = this._numericDistractors(q, numericAnswer, num).map((x) => `${x}${suffix}`);
      } else if (/[\u4e00-\u9fa5]/.test(ans)) {
        const pool = [];
        for (const G of Object.values(BANKS.chinese.grades)) {
          for (const sec of [G.up, G.down, G.common]) {
            if (!sec) continue;
            for (const list of Object.values(sec)) {
              if (!Array.isArray(list)) continue;
              for (const item of list) {
                if (typeof item.a === "string") pool.push(item.a);
                else if (Array.isArray(item.couplets)) for (const pair of item.couplets) pool.push(...pair);
              }
            }
          }
        }
        ds = this._shuffle(pool.filter((x) => x !== ans)).slice(0, 3);
      } else {
        const pool = Object.values(BANKS.english.words).flatMap((v) => [...v.up, ...v.down]).map((w) => w.en).filter((e) => e !== ans.toLowerCase());
        ds = this._shuffle(pool).slice(0, 3);
      }
    }
    return { ...q, input: false, options: this._shuffle([...new Set([ans, ...ds])]) };
  }
  genPair(subject, grade, volume) {
    const s = subject || this.config.subject;
    const g = grade || this.config.grade;
    const v = volume || this.config.volume || "";
    const pick = () => {
      for (let i = 0; i < 30; i++) {
        const q = this.toChoice(this.gen(s, g, void 0, v));
        if (!q.passage) return q;
      }
      return this.toChoice(this.gen(s, g, void 0, v));
    };
    return [pick(), pick()];
  }
  // ---------- 自定义题库 ----------
  loadCustom() {
    try {
      const raw = SafeStore.get("pvzEduCustomBanks");
      if (raw) this.custom = Object.assign(this.custom, JSON.parse(raw));
    } catch (error) {
      console.warn("\u81EA\u5B9A\u4E49\u9898\u5E93\u8BFB\u53D6\u5931\u8D25", error);
    }
    this.ready = localDB.ready.then(() => this._loadCustomFromDB());
  }
  async _loadCustomFromDB() {
    try {
      let data = await localDB.getKV("customBanks");
      if (!data) {
        const raw = SafeStore.get("pvzEduCustomBanks");
        if (raw) {
          data = JSON.parse(raw);
          await localDB.setKV("customBanks", data);
        }
      }
      if (data) {
        this.custom = Object.assign({ pinyinChars: [], englishWords: [], mathQuestions: [], chineseQuestions: [] }, data);
      }
    } catch (error) {
      console.warn("\u81EA\u5B9A\u4E49\u9898\u5E93(IndexedDB)\u8BFB\u53D6\u5931\u8D25", error);
    }
  }
  saveCustom() {
    const data = JSON.parse(JSON.stringify(this.custom));
    SafeStore.set("pvzEduCustomBanks", JSON.stringify(data));
    localDB.setKV("customBanks", data).catch((error) => console.warn("\u81EA\u5B9A\u4E49\u9898\u5E93\u5199\u5165\u5931\u8D25", error));
  }
  importBank(subject, data) {
    let added = 0;
    if (subject === "pinyin") {
      if (!Array.isArray(data)) throw new Error("\u62FC\u97F3\u9898\u5E93\u5E94\u4E3A\u6570\u7EC4\uFF0C\u5143\u7D20\u683C\u5F0F {h:\u6C49\u5B57, p:\u62FC\u97F3}");
      data.forEach((it) => {
        if (it && it.h && it.p) {
          this.custom.pinyinChars.push({ h: String(it.h), p: String(it.p) });
          added++;
        }
      });
    } else if (subject === "english") {
      if (!Array.isArray(data)) throw new Error("\u82F1\u8BED\u9898\u5E93\u5E94\u4E3A\u6570\u7EC4\uFF0C\u5143\u7D20\u683C\u5F0F {en:\u82F1\u6587, zh:\u4E2D\u6587, grade:\u5E74\u7EA7}");
      data.forEach((it) => {
        if (it && it.en && it.zh) {
          this.custom.englishWords.push({ en: String(it.en).trim().toLowerCase(), zh: String(it.zh), grade: Number(it.grade) || 3, volume: it.volume === "up" || it.volume === "down" ? it.volume : void 0 });
          added++;
        }
      });
    } else if (subject === "math") {
      if (!Array.isArray(data)) throw new Error("\u6570\u5B66\u9898\u5E93\u5E94\u4E3A\u6570\u7EC4\uFF0C\u5143\u7D20\u683C\u5F0F {q:\u9898\u76EE, a:\u7B54\u6848, kp:\u77E5\u8BC6\u70B9}");
      data.forEach((it) => {
        if (it && it.q && it.a !== void 0) {
          this.custom.mathQuestions.push({ q: String(it.q), a: String(it.a), kp: it.kp || "\u81EA\u5B9A\u4E49", volume: it.volume === "up" || it.volume === "down" ? it.volume : void 0 });
          added++;
        }
      });
    } else if (subject === "chinese") {
      if (!Array.isArray(data)) throw new Error("\u8BED\u6587\u9898\u5E93\u5E94\u4E3A\u6570\u7EC4\uFF0C\u5143\u7D20\u683C\u5F0F {q:\u9898\u76EE, a:\u7B54\u6848, kp:\u77E5\u8BC6\u70B9, options?:\u9009\u9879\u6570\u7EC4, passage?:\u77ED\u6587}");
      data.forEach((it) => {
        if (it && it.q && it.a !== void 0) {
          this.custom.chineseQuestions.push({
            q: String(it.q),
            a: String(it.a),
            kp: it.kp || "\u81EA\u5B9A\u4E49",
            options: Array.isArray(it.options) ? it.options.map(String) : void 0,
            passage: it.passage ? String(it.passage) : void 0,
            volume: it.volume === "up" || it.volume === "down" ? it.volume : void 0
          });
          added++;
        }
      });
    } else throw new Error("\u79D1\u76EE\u5FC5\u987B\u662F pinyin / english / math / chinese");
    this.saveCustom();
    return added;
  }
  clearCustom(subject) {
    if (subject === "pinyin") this.custom.pinyinChars = [];
    if (subject === "english") this.custom.englishWords = [];
    if (subject === "math") this.custom.mathQuestions = [];
    if (subject === "chinese") this.custom.chineseQuestions = [];
    this.saveCustom();
  }
  customCount() {
    return { pinyin: this.custom.pinyinChars.length, english: this.custom.englishWords.length, math: this.custom.mathQuestions.length, chinese: this.custom.chineseQuestions.length };
  }
}
const questionEngine = new QuestionEngine();
class StatStore {
  KEY = "pvzEduStats";
  MASTERED_KEY = "wrongMastered";
  _list = [];
  _mastered = [];
  _ready = null;
  _initialized = false;
  constructor() {
    this.init();
  }
  init() {
    if (this._initialized) return this._ready;
    this._initialized = true;
    this._ready = (async () => {
      await localDB.ready;
      let list = [];
      try {
        list = await localDB.loadStats();
      } catch {
        list = [];
      }
      if (localDB.usingIDB() && (!list || !list.length)) {
        try {
          const raw = SafeStore.get(this.KEY);
          const legacy = raw ? JSON.parse(raw) || [] : [];
          if (legacy.length) {
            for (const r of legacy) await localDB.addStat(r);
            SafeStore.remove(this.KEY);
            list = legacy;
          }
        } catch (error) {
          console.warn("\u65E7\u7248\u7EDF\u8BA1\u6570\u636E\u8FC1\u79FB\u5931\u8D25", error);
        }
      }
      this._list = (Array.isArray(list) ? list : []).concat(this._list);
      if (this._list.length > 5e3) this._list = this._list.slice(-5e3);
      this._mastered = await localDB.getKV(this.MASTERED_KEY) || [];
      return this;
    })();
    return this._ready;
  }
  whenReady() {
    return this._ready || this.init();
  }
  record(q, correct, seconds, mode) {
    try {
      const r = {
        kp: q.kp || "\u672A\u5206\u7C7B",
        subject: questionEngine.config.subject,
        grade: questionEngine.config.grade,
        correct: !!correct,
        t: Math.round((seconds || 0) * 10) / 10,
        time: Date.now(),
        mode: mode || "solo",
        text: (q.text || "").slice(0, 60)
      };
      if (!correct) {
        r.sub = q.sub;
        r.options = Array.isArray(q.options) ? Array.from(q.options) : null;
        r.answer = q.answer;
        r.tip = q.tip;
        r.input = q.input;
      }
      this._list.push(r);
      if (this._list.length > 5e3) this._list = this._list.slice(-5e3);
      localDB.addStat(r).catch((error) => console.warn("\u7EDF\u8BA1\u5199\u5165\u5931\u8D25\uFF08\u4E0D\u5F71\u54CD\u6E38\u620F\uFF09", error));
    } catch (error) {
      console.warn("\u7EDF\u8BA1\u8BB0\u5F55\u5931\u8D25\uFF08\u4E0D\u5F71\u54CD\u6E38\u620F\uFF09", error);
    }
  }
  /** Recent unique wrong questions, newest first; mastered ones are excluded. */
  wrongQuestions(limit = 50) {
    const seen = /* @__PURE__ */ new Set();
    const out = [];
    for (let i = this._list.length - 1; i >= 0 && out.length < limit; i--) {
      const r = this._list[i];
      if (r.correct || !r.answer || this._mastered.includes(r.text)) continue;
      if (seen.has(r.text)) continue;
      seen.add(r.text);
      out.push({ text: r.text, sub: r.sub || "", options: r.options ?? null, answer: r.answer, tip: r.tip || "", kp: r.kp, input: !!r.input });
    }
    return out;
  }
  masterWrong(text) {
    const key = text.slice(0, 60);
    if (this._mastered.includes(key)) return;
    this._mastered.push(key);
    localDB.setKV(this.MASTERED_KEY, this._mastered).catch((error) => console.warn("\u9519\u9898\u638C\u63E1\u6807\u8BB0\u5199\u5165\u5931\u8D25", error));
  }
  all() {
    return this._list;
  }
  calc(arr) {
    const total = arr.length;
    const right = arr.filter((r) => r.correct).length;
    const timeSum = arr.reduce((s, r) => s + (+r.t || 0), 0);
    return {
      total,
      right,
      acc: total ? Math.round(right / total * 100) : 0,
      avgT: total ? Math.round(timeSum / total * 10) / 10 : 0
    };
  }
  report() {
    const all = this._list;
    const overall = this.calc(all);
    const byKp = {};
    all.forEach((r) => {
      const k = r.kp || "\u672A\u5206\u7C7B";
      (byKp[k] = byKp[k] || []).push(r);
    });
    const kps = Object.entries(byKp).map(([kp, arr]) => ({ kp, ...this.calc(arr) })).sort((a, b) => a.acc - b.acc || b.total - a.total);
    const weak = kps.filter((x) => x.total >= 3 && x.acc < 70).slice(0, 6);
    const bySubject = {
      pinyin: this.calc(all.filter((r) => r.subject === "pinyin")),
      english: this.calc(all.filter((r) => r.subject === "english")),
      math: this.calc(all.filter((r) => r.subject === "math")),
      chinese: this.calc(all.filter((r) => r.subject === "chinese"))
    };
    const byMode = {
      solo: this.calc(all.filter((r) => r.mode !== "battle")),
      battle: this.calc(all.filter((r) => r.mode === "battle"))
    };
    const byGradeMap = {};
    all.forEach((r) => {
      if (r.grade) (byGradeMap[r.grade] = byGradeMap[r.grade] || []).push(r);
    });
    const grades = Object.keys(byGradeMap).map((g) => ({ grade: +g, ...this.calc(byGradeMap[Number(g)]) })).sort((a, b) => a.grade - b.grade);
    const dayKey = (ts) => {
      const d = new Date(ts);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };
    const now = /* @__PURE__ */ new Date();
    const todayKey = dayKey(Date.now());
    const today = this.calc(all.filter((r) => dayKey(r.time) === todayKey));
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = dayKey(d.getTime());
      const c = this.calc(all.filter((r) => dayKey(r.time) === key));
      days.push({ key, label: `${d.getMonth() + 1}/${d.getDate()}`, total: c.total, acc: c.acc });
    }
    let streakDays = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const has = all.some((r) => dayKey(r.time) === dayKey(d.getTime()));
      if (has) streakDays++;
      else if (i === 0) continue;
      else break;
    }
    return {
      ...overall,
      today,
      days,
      bySubject,
      byMode,
      grades,
      kps,
      weak,
      streakDays,
      recent: all.slice(-30).reverse(),
      storage: localDB.usingIDB() ? "IndexedDB" : "localStorage"
    };
  }
  async clear() {
    this._list = [];
    this._mastered = [];
    try {
      SafeStore.remove(this.KEY);
    } catch {
    }
    try {
      await localDB.removeKV(this.MASTERED_KEY);
    } catch {
    }
    try {
      await localDB.clearStats();
    } catch (error) {
      console.warn("\u6E05\u7A7A\u7EDF\u8BA1\u6570\u636E\u5931\u8D25", error);
    }
  }
}
const statStore = new StatStore();
export {
  QuestionEngine,
  StatStore,
  questionEngine,
  statStore
};
