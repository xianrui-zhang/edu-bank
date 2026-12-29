import { strict as assert } from 'node:assert';
import { QuestionEngine, statStore, localDB, BANKS } from '../src/index.js';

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

{
  const originalAddStat = localDB.addStat;
  const persisted = [];
  const options = new Proxy(['2', '3'], {});
  const reactiveQuestion = new Proxy({ ...q, text: '1 + 1 = ?', answer: '2', options }, {});
  localDB.addStat = async record => { persisted.push(structuredClone(record)); };
  try {
    statStore.record(reactiveQuestion, false, 4, 'solo');
    statStore.record(reactiveQuestion, true, 3, 'solo');
    statStore.record(reactiveQuestion, false, 45, 'timeout');
    await Promise.resolve();
    assert.equal(persisted.length, 3, '响应式题目的答对、答错和超时记录均应可持久化');
    assert.deepEqual(persisted[0].options, ['2', '3']);
    assert.equal(persisted[2].mode, 'timeout');
    options[0] = 'changed';
    assert.equal(persisted[0].options[0], '2', '历史记录不能随题目选项变化');
  } finally {
    localDB.addStat = originalAddStat;
  }
}

// 运算律等细分题型可用 kp 过滤
const kpq = engine.gen('math', 4, '四则混合运算');
assert.equal(kpq.kp, '四则混合运算');

// 按册别出题（数学：北师大版，kp 需落在对应册的知识点目录里）
for (const volume of ['up', 'down']) {
  const seen = new Set();
  for (let i = 0; i < 300; i++) {
    const mq = engine.gen('math', 4, undefined, volume);
    assert.ok(mq.text, `math grade4 ${volume} 应能出题`);
    const vol = engine._mathVolumeOf(mq.kp, 4);
    assert.equal(vol, volume, `math ${volume} 出题 kp「${mq.kp}」应归属该册`);
    seen.add(mq.kp.split('·')[0]);
  }
  const expect = volume === 'down'
    ? ['小数加减法', '小数乘法', '三角形与四边形', '认识方程', '平均数', '观察物体']
    : ['大数', '线与角', '整数乘法', '运算律', '数量关系'];
  for (const kp of expect) assert.ok(seen.has(kp), `math grade4 ${volume} 应覆盖知识点「${kp}」，实际出过：${[...seen].join(',')}`);
}

// 按册别出题（英语 / 语文）
const eq = engine.gen('english', 3, undefined, 'down');
assert.ok(eq.text, 'english grade3 down 应能出题');
const cq = engine.gen('chinese', 4, undefined, 'up');
assert.ok(cq.text, 'chinese grade4 up 应能出题');
// 四上出题应能命中四上古诗（多试几次覆盖 poemNext）
let hitPoem = false;
for (let i = 0; i < 40 && !hitPoem; i++) hitPoem = engine.gen('chinese', 4, '古诗背诵').sub === '古诗补句';
assert.ok(hitPoem, 'chinese grade4 应能出古诗题');

// 自定义题库导入（含册别字段）
const added = engine.importBank('math', [{ q: '1+1=?', a: '2', volume: 'up' }]);
assert.equal(added, 1);
const addedEn = engine.importBank('english', [{ en: 'dragon', zh: '龙', grade: 3, volume: 'up' }]);
assert.equal(addedEn, 1);

// 一年级：三科上下册覆盖
{
  const g1Seen = { up: new Set(), down: new Set() };
  for (const volume of ['up', 'down']) {
    for (let i = 0; i < 400; i++) {
      const mq = engine.gen('math', 1, undefined, volume);
      assert.ok(engine._mathKpInVolume(mq.kp, 1, volume), `math grade1 ${volume} 出题 kp「${mq.kp}」应归属该册`);
      g1Seen[volume].add(mq.kp.split('·')[0]);
    }
  }
  for (const kp of ['10以内加减法', '比大小', '认识图形', '认识钟表', '20以内加减法'])
    assert.ok(g1Seen.up.has(kp), `一年级上册应覆盖「${kp}」`);
  for (const kp of ['20以内加减法', '100以内数的认识', '100以内加法', '100以内减法', '有趣的图形'])
    assert.ok(g1Seen.down.has(kp), `一年级下册应覆盖「${kp}」`);
  // 一年级语文：上/下册古诗都能出，量词题型可用
  assert.ok(BANKS.chinese.grades[1].up.poems.length >= 5 && BANKS.chinese.grades[1].down.poems.length >= 6, '一年级古诗应按册归位');
  let gotMeasure = false;
  for (let i = 0; i < 60 && !gotMeasure; i++) gotMeasure = engine.gen('chinese', 1, '量词').sub === '量词填空';
  assert.ok(gotMeasure, '一年级语文应能量词填空题');
  // 一年级英语词汇量
  const en1 = BANKS.english.words[1];
  assert.ok(en1.up.length >= 12 && en1.down.length >= 12, '一年级英语上下册词汇各应不少于 12 个');
}

// 五年级：数学上下册覆盖
{
  const g5Seen = { up: new Set(), down: new Set() };
  for (const volume of ['up', 'down']) {
    for (let i = 0; i < 500; i++) {
      const mq = engine.gen('math', 5, undefined, volume);
      assert.ok(engine._mathKpInVolume(mq.kp, 5, volume), `math grade5 ${volume} 出题 kp「${mq.kp}」应归属该册`);
      g5Seen[volume].add(mq.kp.split('·')[0]);
    }
  }
  for (const kp of ['小数除法', '轴对称与平移', '倍数与因数', '多边形面积', '分数的意义', '可能性'])
    assert.ok(g5Seen.up.has(kp), `五年级上册应覆盖「${kp}」`);
  for (const kp of ['分数加减法', '分数乘法', '分数除法', '长方体', '用方程解决问题', '确定位置'])
    assert.ok(g5Seen.down.has(kp), `五年级下册应覆盖「${kp}」`);
  // 五年级语文：上/下册古诗都能出，通用题型可用
  assert.ok(BANKS.chinese.grades[5].up.poems.length >= 10 && BANKS.chinese.grades[5].down.poems.length >= 6, '五年级古诗应按册归位');
  const g5Cats = new Set();
  for (let i = 0; i < 100; i++) g5Cats.add(engine.gen('chinese', 5).sub);
  for (const sub of ['古诗补句', '成语补充', '近义词', '反义词', '文学常识', '字词释义'])
    assert.ok(g5Cats.has(sub), `五年级语文应能出「${sub}」题型，实际出过：${[...g5Cats].join(',')}`);
  // 五年级英语词汇量
  const en5 = BANKS.english.words[5];
  assert.ok(en5.up.length >= 15 && en5.down.length >= 15, '五年级英语上下册词汇各应不少于 15 个');
}

// 二年级：三科上下册覆盖
{
  const g2Seen = { up: new Set(), down: new Set() };
  for (const volume of ['up', 'down']) {
    for (let i = 0; i < 500; i++) {
      const mq = engine.gen('math', 2, undefined, volume);
      assert.ok(engine._mathKpInVolume(mq.kp, 2, volume), `math grade2 ${volume} 出题 kp「${mq.kp}」应归属该册`);
      g2Seen[volume].add(mq.kp);
    }
  }
  for (const kp of ['100以内加法', '100以内减法', '表内乘法'])
    assert.ok(g2Seen.up.has(kp), `二年级上册应覆盖「${kp}」`);
  for (const kp of ['表内除法', '生活中的大数', '万以内加减法', '认识角'])
    assert.ok(g2Seen.down.has(kp), `二年级下册应覆盖「${kp}」`);

  const en2 = BANKS.english.words[2];
  assert.ok(en2.up.length >= 15 && en2.down.length >= 15, '二年级英语上下册词汇各应不少于 15 个');

  const g2Chinese = BANKS.chinese.grades[2];
  assert.ok(g2Chinese, '应有二年级语文题库');
  assert.ok(g2Chinese.up.poems.length >= 2 && g2Chinese.down.poems.length >= 2, '二年级语文古诗应按册归位');
  for (const cat of ['synonyms', 'antonyms', 'idioms', 'reading'])
    assert.ok(g2Chinese.common[cat]?.length, `二年级语文应有「${cat}」题型`);
  for (const volume of ['up', 'down']) {
    for (let i = 0; i < 30; i++) {
      const cq2 = engine.gen('chinese', 2, undefined, volume);
      assert.ok(cq2.text, `chinese grade2 ${volume} 应有题干`);
      assert.ok(cq2.options.includes(cq2.answer), `chinese grade2 ${volume} 答案应在选项内`);
    }
  }
}

// 内置题库结构：学科→版本→年级→册别
assert.equal(BANKS.english.edition, '外研版');
assert.equal(BANKS.math.edition, '北师大版');
assert.equal(BANKS.chinese.edition.startsWith('人教版'), true, '语文应为人教版');
for (let grade = 1; grade <= 6; grade++) {
  const words = BANKS.english.words[grade];
  assert.ok(words.up.length >= 15 && words.down.length >= 15, `${grade}年级英语上下册词汇各应不少于 15 个`);

  const chinese = BANKS.chinese.grades[grade];
  assert.ok(chinese?.up?.poems?.length && chinese?.down?.poems?.length, `${grade}年级语文上下册都应有古诗题`);
  for (const volume of ['up', 'down']) {
    for (let i = 0; i < 20; i++) {
      const q = engine.gen('chinese', grade, undefined, volume);
      assert.ok(q.text && q.options.includes(q.answer), `chinese grade${grade} ${volume} 应能正常出题`);
    }
  }
}
for (const item of BANKS.math.catalog) {
  const q = engine.gen('math', item.grade, item.kp, item.volume);
  assert.ok(q.kp === item.kp || q.kp.startsWith(`${item.kp}·`), `math grade${item.grade} ${item.volume} 应能按知识点出题「${item.kp}」，实际为「${q.kp}」`);
}
const gcd = (a, b) => b ? gcd(b, a % b) : a;
for (let i = 0; i < 100; i++) {
  const mixed = engine.gen('math', 3, '四则混合运算', 'up');
  assert.ok(Number(mixed.answer) >= 0, '三年级四则混合运算答案不应为负数');

  const ratio = engine.gen('math', 6, '比的认识', 'up').answer.split(':').map(Number);
  assert.equal(gcd(ratio[0], ratio[1]), 1, '六年级比的认识应生成最简比');
}
for (let i = 0; i < 300; i++) {
  const data = engine.gen('math', 6, '数据处理', 'up');
  const values = data.text.match(/是 (.+)，平均数/);
  assert.ok(values, '数据处理题应包含数据列表');
  const numbers = values[1].split('、').map(Number);
  assert.ok(numbers.every(value => value >= 60 && value <= 100), '平均数题数据应在 60 到 100 之间');
  assert.equal(numbers.reduce((sum, value) => sum + value, 0) / numbers.length, Number(data.answer), '平均数答案应与题面数据一致');
}
const enCount = Object.values(BANKS.english.words).reduce((s, v) => s + v.up.length + v.down.length, 0);
assert.ok(enCount > 50, '英语词汇应超过 50 个');
const G4 = BANKS.chinese.grades[4];
assert.ok(G4.up.poems.length >= 8 && G4.down.poems.length >= 4, '四上/四下古诗应按册归位');
assert.ok(BANKS.math.catalog.length >= 40, '数学知识点目录应覆盖各年级上下册');
for (const c of BANKS.math.catalog) {
  assert.ok(c.volume === 'up' || c.volume === 'down', `目录项 ${c.kp} 册别应为 up/down`);
}

console.log('edu-bank self-check: all passed');
