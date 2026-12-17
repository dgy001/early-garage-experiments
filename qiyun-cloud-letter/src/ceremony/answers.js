// A question holds exactly one choice, one custom response, or an explicit skip.
export function answerDetail(scene, answer) {
  if (answer?.kind === 'choice' && Number.isInteger(answer.index)) {
    return scene.options[answer.index] || null;
  }
  if (answer?.kind === 'custom' && typeof answer.text === 'string' && answer.text.trim()) {
    return { id: `${scene.id}-custom`, text: answer.text.trim(), fragment: `${scene.chapter}：${answer.text.trim()}`, affinity: null };
  }
  return null;
}

export function canContinue(scene, answer) {
  return answer?.kind === 'skip' || !!answerDetail(scene, answer);
}
