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

## 与游戏解耦

本模块只负责「下一道题是什么、这题对不对、统计与错题」。它不关心也不触碰：
奖励逻辑、游戏暂停、题目 UI、任何 DOM。弹题 UI 由各游戏自行实现
（参考 pvz-web 的 `src/edu/quiz.ts`，约百行）。

## 维护说明

单一事实来源：核心逻辑由 `pvz-web/src/edu/*.ts`（TS 版）降级而来。
修改题库内容时先改 TS 版，再用 esbuild 剥类型同步到此仓库
（`esbuild.transformSync(src, { loader: 'ts', format: 'esm' })`，
然后把 `from './banks'` 补成 `from './banks.js'`）。

## 运行自检

```bash
npm test
```
