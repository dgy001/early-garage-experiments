import test from 'node:test';
import assert from 'node:assert/strict';
import { buildIdentity, identityCardText } from '../src/ceremony/identity.js';
import { scenes } from '../src/ceremony/questions.js';
import { answerDetail, canContinue } from '../src/ceremony/answers.js';
const at = id => scenes.findIndex(scene => scene.id === id);
const choice = index => ({ kind: 'choice', index });
const answersFor = values => Object.assign([], Object.fromEntries(Object.entries(values).map(([id, answer]) => [at(id), answer])));

test('private exposure and embarrassment never classify a student', () => {
  const result = buildIdentity(answersFor({ projection: choice(2), phone: choice(2), caught: choice(3), misunderstood: choice(1), argument: choice(3) }));
  assert.equal(result.key, null);
  assert.deepEqual(Object.values(result.score), [0, 0, 0, 0]);
  assert.equal(result.fragments.length, 5);
});

test('changing a single choice removes its previous vote and fragment', () => {
  const answers = answersFor({ wall: choice(0) });
  const first = buildIdentity(answers);
  assert.equal(first.key, 'rise');
  answers[at('wall')] = choice(1);
  const changed = buildIdentity(answers);
  assert.equal(changed.key, 'wander');
  assert.equal(changed.score.rise, 0);
  assert.equal(changed.fragments.length, 1);
  assert.ok(!changed.fragments.includes(first.fragments[0]));
});

test('custom text replaces a scored option without inventing a classification', () => {
  const answers = answersFor({ wall: choice(0) });
  answers[at('wall')] = { kind: 'custom', text: '  想放一首歌\n也想听别人选什么。  ' };
  const result = buildIdentity(answers);
  assert.equal(result.key, null);
  assert.deepEqual(result.fragments, ['匿名墙：想放一首歌\n也想听别人选什么。']);
  answers[at('wall')] = { kind: 'skip' };
  assert.deepEqual(buildIdentity(answers).fragments, []);
});

test('untouched and blank custom answers cannot advance, explicit skip can', () => {
  const scene = scenes[0];
  for (const answer of [undefined, { kind: 'custom', text: ' \n ' }, choice(-1), choice(4), choice(1.5), [0, 1]]) {
    assert.equal(canContinue(scene, answer), false);
    assert.equal(answerDetail(scene, answer), null);
  }
  assert.equal(canContinue(scene, { kind: 'skip' }), true);
  assert.equal(canContinue(scene, { kind: 'custom', text: '我自己的答案' }), true);
  assert.equal(canContinue(scene, choice(0)), true);
});

test('ties and skipped routes are never broken by array order', () => {
  const result = buildIdentity(answersFor({ wall: choice(0), seat: choice(1) }));
  assert.equal(result.key, null);
  assert.deepEqual(result.candidates, ['rise', 'hide']);
  const skipped = scenes.map(() => ({ kind: 'skip' }));
  assert.equal(buildIdentity(skipped).main, null);
  assert.equal(buildIdentity(skipped, 'gather').main.name, '聚云');
  assert.equal(buildIdentity(skipped, 'invalid').main, null);
});

test('sharing excludes every V3 answer, including self-written text and the final private letter', () => {
  const result = buildIdentity(answersFor({ wall: choice(0), caught: { kind: 'custom', text: '<script>private</script>' }, letter: choice(2) }));
  const text = identityCardText('小云', result);
  assert.equal(text, '小云 · 栖云\n我是行云。');
  assert.deepEqual(result.invitations, []);
  assert.ok(!text.includes('private'));
});

test('V3 keeps 24 questions, four answers each, and balanced identity opportunities', () => {
  assert.equal(scenes.length, 24);
  assert.equal(new Set(scenes.map(s => s.id)).size, 24);
  for (const scene of scenes) assert.equal(scene.options.length, 4, scene.id);
  const scored = scenes.filter(s => s.options.some(o => o.affinity));
  assert.deepEqual(scored.map(s => scenes.indexOf(s) + 1), [5, 15, 19, 23, 24]);
  for (const scene of scored) assert.deepEqual(scene.options.map(o => o.affinity).sort(), ['gather', 'hide', 'rise', 'wander']);
});

test('recognition shows only relevant selected fragments, never fabricated evidence', () => {
  const answers = answersFor({ wall: choice(0), seat: choice(2), caught: choice(1) });
  assert.equal(buildIdentity(answers).resonances.length, 2);
  assert.deepEqual(buildIdentity(answers, 'gather').resonances, []);
});

test('a direct ending resolves a tie by the last relevant answer, and leaves no-evidence routes unassigned', async () => {
  const { resolveHouse } = await import('../src/ceremony/identity.js');
  const answers = answersFor({ wall: choice(0), seat: choice(1), caught: choice(2) });
  assert.equal(resolveHouse(answers).key, 'hide');
  assert.equal(resolveHouse(scenes.map(() => ({ kind: 'skip' }))).key, null);
  assert.equal(resolveHouse(scenes.map(() => ({ kind: 'custom', text: '我自己的答案' }))).key, null);
});
