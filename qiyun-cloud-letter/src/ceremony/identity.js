import { scenes, cloudTypes } from './questions.js';
import { answerDetail } from './answers.js';

export function buildIdentity(answers = [], preferred = null) {
  const score = Object.fromEntries(Object.keys(cloudTypes).map(key => [key, 0]));
  const fragments = [];
  const invitations = [];
  const details = [];
  scenes.forEach((scene, index) => {
    const option = answerDetail(scene, answers[index]);
    if (!option) return;
    details.push(option);
    if (option.affinity && Object.hasOwn(score, option.affinity)) score[option.affinity] += 1;
    fragments.push(option.fragment);
  });
  const highest = Math.max(...Object.values(score));
  const candidates = Object.keys(score).filter(key => Math.abs(score[key] - highest) < 1e-9);
  const key = Object.hasOwn(cloudTypes, preferred) ? preferred : candidates.length === 1 ? candidates[0] : null;
  const resonances = key ? details.filter(option => option.affinity === key).map(option => option.fragment).slice(0, 3) : [];
  return { key, main: key ? cloudTypes[key] : null, candidates, fragments, invitations, score, resonances };
}

// V3 has no public invitation question. All answers, including custom text, stay private.
export function identityCardText(name, result) {
  if (!result.main) return '';
  return [`${name} · 栖云`, `我是${result.main.name}。`, '', ...result.invitations].join('\n').trim();
}

// Direct ending: a tie follows the last relevant choice among the tied houses.
// With no scored choices, retain the shared Qiyun identity rather than invent a house.
export function resolveHouse(answers = []) {
  const result = buildIdentity(answers);
  if (result.main) return result;
  for (let index = scenes.length - 1; index >= 0; index--) {
    const affinity = answerDetail(scenes[index], answers[index])?.affinity;
    if (affinity && result.candidates.includes(affinity)) return buildIdentity(answers, affinity);
  }
  return result;
}
