import test from 'node:test';
import assert from 'node:assert/strict';
import { cardSvg, markSvg, normalizeAnswers } from '../src/identity.js';

test('answers are normalized to six binary choices', () => {
  assert.deepEqual(normalizeAnswers([1, 0, 2, null, 1]), [1, 0, 0, 0, 1, 0]);
});

test('the same choices always produce the same mark', () => {
  const answers = [1, 0, 1, 1, 0, 1];
  assert.equal(markSvg(answers, 0), markSvg(answers, 0));
});

test('three variants keep one family but produce distinct SVG', () => {
  const answers = [0, 1, 0, 1, 1, 0];
  const variants = [0, 1, 2].map(variant => markSvg(answers, variant));
  assert.equal(new Set(variants).size, 3);
  assert.ok(variants.every(mark => mark.includes('personal-mark')));
});

test('the identity card carries only Qiyun and the student name, with no type label', () => {
  const card = cardSvg('<小云>', [1, 0, 1, 0, 1, 0], 1);
  assert.match(card, /栖云学院/);
  assert.match(card, /&lt;小云&gt;/);
  assert.doesNotMatch(card, /行云|藏云|逐云|聚云|Cloudwalker|Windrider/);
});
