# edu-bank

可复用的教育题库模块：内置**拼音 / 英语 / 数学 / 语文**题库，附带出题判题引擎、答题统计与错题本。

纯 ESM，**零依赖、无构建**。核心逻辑无 DOM 访问，浏览器与 Node 均可运行。

## 目录

```
src/
  banks.js      内置题库素材 + 自定义题库格式（BANK_TEMPLATE）
  questions.js  QuestionEngine 出题判题 + StatStore 统计/错题本
  store.js      IndexedDB 持久化（不可用时自动降级 localStorage → 内存）
  index.js      统一出口
test/
  self-check.js 自检脚本（npm test）
```

## 接入

### 有构建工具的项目（Vite 等）

```bash
npm install github:xianrui-zhang/edu-bank
```

```js
import { QuestionEngine, statStore } from 'edu-bank';
```

### 无构建的项目

```html
<script type="module">
  import { QuestionEngine, statStore }
    from 'https://cdn.jsdelivr.net/gh/xianrui-zhang/edu-bank@main/src/index.js';
  // 下面一样
</script>
```

> 注意：ESM 在 `file://` 下会被浏览器拦截，本地预览请走 http
> （`python -m http.server` 或 VSCode Live Server）。

## 用法（三步）

```js
const engine = new QuestionEngine();

// 1. 出题。科目：pinyin | english | math | chinese；年级 1-6；册别 'up' | 'down' 可选
const q = engine.gen('math', 4, undefined, 'up');

// 2. 用你自己的 UI 展示 q.text / q.options，收集答案并判定
const ok = q.input
  ? yourInput.trim() === q.answer
  : q.options[yourChoice] === q.answer;

// 3. 记录（自动写入统计与错题本）
statStore.record(q, ok, seconds);
```

`Question` 结构（判题与展示的契约）：

| 字段 | 说明 |
|---|---|
| `text` | 题干 |
| `sub` | 副标题（题型说明） |
| `options` | 选择题选项数组；输入题为 `null` |
| `answer` | 正确答案文本（选择题为正确选项文本） |
| `tip` | 提示语，可为空 |
| `kp` | 知识点标签 |
| `input` | `true` 为输入题，`false` 为选择题 |
| `passage` | 可选短文（阅读理解题） |

## 其他常用接口

```js
// 配置默认科目/年级/答题模式
engine.config.subject = 'math';
engine.config.answerMode = 'input';   // 'choice' | 'input'

// 按知识点出题
engine.gen('math', 4, '四则混合运算');

// 输入题转选择题（自动生成干扰项）
const cq = engine.toChoice(q);

// 双人对战：两道无短文的选择题
const [qa, qb] = engine.genPair('chinese', 4);

// 导入自定义题库（自动存 IndexedDB / localStorage）
engine.importBank('english', [{ en: 'dragon', zh: '龙', grade: 3 }]);

// 错题本
statStore.wrongQuestions();      // 最近的错题
statStore.masterWrong(q.text);   // 标记已掌握
statStore.report();              // 正确率/薄弱知识点/连续天数等报表
```

自定义题库格式见 `BANK_TEMPLATE`（拼音 `{h,p}`、英语 `{en,zh,grade,volume?}`、
数学 `{q,a,kp,volume?}`、语文 `{q,a,kp,options?,passage?,volume?}`）。

## 知识点整理规范

所有知识点必须按**国家最新版教材**编排，教材版本固定如下（若有更新版本，以最新版为准）：

| 学科 | 教材版本 | 说明 |
|---|---|---|
| 语文 | **人教版**（统编版，最新版） | 含拼音（拼音集中在一年级上册），1–6 年级 |
| 数学 | **北师大版**（最新版） | 1–6 年级 |
| 英语 | **外研版**（最新版） | 1–6 年级 |

### 结构约定（已落地）

每门学科按 **学科 → 版本 → 年级（1–6）→ 册别（up=上册 / down=下册）** 组织：

- `BANKS.<subject>.edition` 标注教材版本，与学科一一对应，不得混排；
- 每个年级分 `up` / `down` 两册；不绑定单元的通用语言能力类题型归入 `common`（两册共用）；
- 数学知识点目录 `BANKS.math.catalog`：每条 `{kp, grade, volume, unit}`，`kp` 按前缀匹配，
  出题引擎据此把生成的题过滤到指定册别（目录同时是加题时的单元索引）；
- 统计/错题本按 `kp` 聚合，可还原教材目录结构。

### 出题 API

```js
engine.gen(subject, grade, kp?, volume?)   // volume: 'up' | 'down'，缺省不限册别
engine.genPair(subject, grade, volume?)
engine.config.volume = 'up';               // 也可全局配置
```

### 题库数据结构（现状）

```js
BANKS.pinyin                    // 人教版一年级上册（edition/grade/volume 元信息）
BANKS.english.words[3].up       // 外研版三年级上册词汇 [{en, zh}]
BANKS.math.catalog              // 北师大版知识点目录 [{kp, grade, volume, unit}]
BANKS.chinese.grades[4].up      // 人教版四上：{ poems, literature }
BANKS.chinese.grades[4].down    // 人教版四下：{ poems, literature }
BANKS.chinese.grades[4].common  // 四年级通用题型（多音字/成语/病句/阅读…）
```

> 加题前先确认该知识点落在哪个版本、哪个年级、哪一册，再写入对应位置；
> 不确定单元归属的题，先查教材目录再入库，禁止凭印象挂 `kp`。
> 待办：英语词汇目前按年级内顺序对半分册，待逐词校准外研版模块；
> 数学程序化出题仅覆盖目录中的部分知识点，目录中其余单元是加题蓝图。

## 与游戏解耦

本模块只负责「下一道题是什么、这题对不对、统计与错题」。它不关心也不触碰：
奖励逻辑、游戏暂停、题目 UI、任何 DOM。弹题 UI 由各游戏自行实现
（参考 pvz-web 的 `src/edu/quiz.ts`，约百行）。

## 维护说明

单一事实来源：**本仓库**。`pvz-web` 已改为通过 `link:../edu-bank` 引用本包
（`src/edu/questions.ts` 和 `banks.ts` 只剩转发 shim），修改题库内容直接改本仓库的
`src/banks.js` / `questions.js`，改完跑 `npm test` 并 `git push` 即可。
给其他项目用 GitHub 版时记得同步 `package.json` 里的版本号。

## 运行自检

```bash
npm test
```
