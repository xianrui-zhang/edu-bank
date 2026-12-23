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

// 1. 出题。科目：pinyin | english | math | chinese；年级 1-6
const q = engine.gen('math', 4);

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

自定义题库格式见 `BANK_TEMPLATE`（拼音 `{h,p}`、英语 `{en,zh,grade}`、
数学 `{q,a,kp}`、语文 `{q,a,kp,options?,passage?}`）。

## 知识点整理规范

所有知识点必须按**国家最新版教材**编排，教材版本固定如下（若有更新版本，以最新版为准）：

| 学科 | 教材版本 | 说明 |
|---|---|---|
| 语文 | **人教版**（统编版，最新版） | 含拼音，1–6 年级 |
| 数学 | **北师大版**（最新版） | 1–6 年级 |
| 英语 | **外研版**（最新版） | 1–6 年级 |

### 结构约定

每门学科按 **年级（1–6）→ 册别（上册 / 下册）→ 单元 → 知识点** 四级组织：

- `subject`（科目）与 `edition`（版本：人教版 / 北师大版 / 外研版）一一对应，不得混排；
- `volume` 取值固定为 `up`（上册）/ `down`（下册），两册覆盖全学年，不允许只有一册；
- 每个知识点（`kp`）归属唯一的「年级 + 册别 + 单元」路径，出题统计/错题本按 `kp` 聚合时能还原教材目录结构；
- 原按整学年组织的旧数据（如语文四年级题、英语 `grade` 单字段）需迁移为带册别的新结构。

### 题库数据目标格式（示意）

```js
// subject -> grade -> volume -> 单元/知识点条目
BANKS.math[4].up // 北师大版四年级上册：如「认识更大的数」「乘法」「运算律」…
BANKS.chinese[4].down // 人教版四年级下册：如第一单元古诗、第二单元阅读…
BANKS.english[3].up // 外研版三年级上册：词汇/句型，按模块组织
```

> 加题前先确认该知识点落在哪个版本、哪个年级、哪一册，再写入对应位置；
> 不确定单元归属的题，先查教材目录再入库，禁止凭印象挂 `kp`。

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
