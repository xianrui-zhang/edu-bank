import { strict as assert } from 'node:assert';
import { QuestionEngine, statStore, BANKS } from '../src/index.js';

const engine = new QuestionEngine();

// 出题：四个科目各来一道，选择题答案必须在选项里，输入题答案非空
for (const subject of ['pinyin', 'english', 'math', 'chinese']) {
  const q = engine.gen(subject, 4);
  assert.ok(q.text, `${subject} 应有题干`);
  if (q.input) assert.ok(q.answer !== undefined, `${subject} 输入题应有答案`);
  else assert.ok(q.options.includes(q.answer), `${subject} 选择题答案应在选项内`);
}

// 判题记录 + 错题本
await statStore.whenReady();
const q = engine.gen('math', 4);
statStore.record(q, false, 5, 'solo');
assert.ok(statStore.wrongQuestions().some(w => w.text === q.text), '答错的题应进错题本');

// 运算律等细分题型可用 kp 过滤
const kpq = engine.gen('math', 4, '四则混合运算');
assert.equal(kpq.kp, '四则混合运算');

// 自定义题库导入
const added = engine.importBank('math', [{ q: '1+1=?', a: '2' }]);
assert.equal(added, 1);

// 内置题库非空
assert.ok(BANKS.english.length > 50 && BANKS.chinese.poems.length > 10);

console.log('edu-bank self-check: all passed');
