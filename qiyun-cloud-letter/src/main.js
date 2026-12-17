import { scenes, cloudTypes } from './ceremony/questions.js';
import { resolveHouse } from './ceremony/identity.js';
import { environments } from './ceremony/world.js';
import { actFor } from './ceremony/composition.js';
import { canContinue } from './ceremony/answers.js';
import './style.css';
import './ceremony/questions-v3.css';

const app = document.querySelector('#app');
const state = { screen: 'cover', scene: 0, choices: [], drafts: [], pending: false };
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const escapeHtml = (value = '') => String(value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
const arrow = '<svg viewBox="0 0 32 16" fill="none" aria-hidden="true"><path d="M1 8h28m-7-6 7 6-7 6" stroke="currentColor" stroke-width="1"/></svg>';
let transitionTimer;

app.innerHTML = `<main class="experience cover-screen">
  <div class="sky-art" aria-hidden="true">${Object.entries(environments).map(([key, file], i) => `<div class="sky-view ${i === 0 ? 'is-active' : ''}" data-sky="${key}"><div class="cloud-distance"><img src="/assets/${file}" alt="" ${i === 0 ? 'fetchpriority="high"' : 'decoding="async"'}/></div><div class="cloud-near" style="background-image:url('/assets/${file}')"></div></div>`).join('')}<div class="scene-shade"></div></div>
  <div class="veil" aria-hidden="true"></div>
  <div class="world-field" aria-hidden="true"></div>
  <div class="page-view"></div>
  <footer class="footnote"><span>QIYUN</span><span>栖云 · 入院礼</span></footer>
</main>`;
const experience = app.querySelector('.experience');
const sky = app.querySelector('.sky-art');
const page = app.querySelector('.page-view');

function applyEnvironment() {
  const act = actFor(state.scene);
  const environment = state.screen === 'cover' ? 'sea' : act.environment;
  experience.dataset.act = act.id;
  experience.dataset.environment = environment;
  sky.querySelectorAll('.sky-view').forEach(view => view.classList.toggle('is-active', view.dataset.sky === environment));
  sky.style.setProperty('--route-x', '0%');
  sky.style.setProperty('--route-y', state.screen === 'cover' ? '0%' : '-3%');
  sky.style.setProperty('--route-scale', state.screen === 'cover' ? 1.025 : 1.12);
}
function topbar() {
  return `<header class="topbar"><a href="#" class="brand" data-action="home" aria-label="返回入口">栖云</a><span class="act-label">入院礼</span><div class="progress" aria-label="第 ${state.scene + 1} 题，共 ${scenes.length} 题"><span>${String(state.scene + 1).padStart(2, '0')}</span><span class="progress-line" aria-hidden="true" style="--progress:${(state.scene + 1) / scenes.length}"></span><span>${scenes.length}</span></div></header>`;
}
function renderCover() {
  return `<section class="cover-layout"><div class="cover-copy"><p class="cover-eyebrow">入 院 礼</p><h1 class="hero-brand">栖云</h1><p class="hero-brand-en">QIYUN</p><div class="cloud-families">${Object.values(cloudTypes).map(type => `<span>${type.name}</span>`).join('')}</div><button class="primary entrance-button" data-action="begin">${state.choices.some(Boolean) ? '继续入院礼' : '进入'}${arrow}</button></div></section>`;
}
function selectionLabel() {
  const answer = state.choices[state.scene];
  if (answer?.kind === 'choice') return '已选择';
  if (answer?.kind === 'custom') return answer.text.trim() ? '自己写的' : '';
  if (answer?.kind === 'skip') return '已跳过';
  return '单选';
}
function answerContent() {
  const scene = scenes[state.scene];
  const answer = state.choices[state.scene];
  return `<div class="choice-list" role="radiogroup" aria-label="选择一个答案">${scene.options.map((option, index) => {
    const active = answer?.kind === 'choice' && answer.index === index;
    return `<label class="choice ${active ? 'is-selected' : ''}"><input type="radio" name="scene-answer" value="${index}" ${active ? 'checked' : ''}/><span class="choice-number" aria-hidden="true">${String.fromCharCode(65 + index)}</span><span class="choice-copy">${escapeHtml(option.text)}</span><span class="choice-mark" aria-hidden="true">↗</span></label>`;
  }).join('')}</div><div class="custom-answer" ${answer?.kind === 'custom' ? '' : 'hidden'}><label for="own-answer">我会……</label><textarea id="own-answer" rows="3" maxlength="2000" placeholder="写你的答案。">${escapeHtml(state.drafts[state.scene] || '')}</textarea></div>`;
}
function renderScene() {
  const scene = scenes[state.scene];
  const promptStarts = [
    '灯亮之前', '你愿意', '你最不想', '你先去哪儿', '哪一句', '你会怎么',
    '第五局结束时', '你会先回', '你会？', '下课后', '你真实的', '你会？',
    '你会？', '你先做什么', '你第一眼', '下面哪件事', '你会拍什么', '哪一种',
    '你最希望', '哪件事', '下面哪一种', '哪一句', '你会选哪', '你最希望',
  ];
  const split = scene.title.lastIndexOf(promptStarts[state.scene]);
  const setting = scene.title.slice(0, split);
  const prompt = scene.title.slice(split);
  return `${topbar()}<section class="scene-layout"><div class="scene-heading"><p class="scene-kicker">${actFor(state.scene).name}<span aria-hidden="true"></span>${String(state.scene + 1).padStart(2, '0')}</p><p class="scene-title ${scene.chapter.length > 4 ? 'long-title' : ''}" aria-hidden="true">${escapeHtml(scene.chapter)}</p><p class="scene-setting">${escapeHtml(setting)}</p></div><div class="answer-area"><h2 class="scene-prompt" tabindex="-1">${escapeHtml(prompt)}</h2>${answerContent()}</div></section><nav class="scene-nav" aria-label="入院礼进度"><button class="quiet back-button" data-action="back"><span aria-hidden="true">←</span>${state.scene ? '上一题' : '回到入口'}</button><div class="answer-alternatives"><button class="quiet custom-toggle" data-action="custom" aria-expanded="${state.choices[state.scene]?.kind === 'custom'}" aria-controls="own-answer">都不是，我自己写</button><button class="quiet" data-action="skip">跳过</button></div><span class="selection-count" role="status">${selectionLabel()}</span><button class="primary next-button" data-action="next" ${canContinue(scene, state.choices[state.scene]) ? '' : 'disabled'}>${state.scene === scenes.length - 1 ? '查看结果' : '继续'}${arrow}</button></nav>`;
}
function renderReveal() {
  const identity = resolveHouse(state.choices);
  const title = identity.main ? `${identity.main.name}院` : '栖云';
  return `<section class="house-ending"><h1 tabindex="-1">${title}</h1></section>`;
}
function render(focus = false) {
  experience.className = `experience ${state.screen}-screen`;
  applyEnvironment();
  page.innerHTML = ({ cover: renderCover, scene: renderScene, reveal: renderReveal })[state.screen]();
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (focus) page.querySelector('h2, .house-ending h1')?.focus({ preventScroll: true });
}
function navigate(screen, scene = state.scene, transition = 'dissolve') {
  if (state.pending) return;
  state.pending = true;
  experience.dataset.transition = transition;
  experience.classList.add('is-leaving');
  page.querySelectorAll('button,input,textarea').forEach(control => { control.disabled = true; });
  clearTimeout(transitionTimer);
  transitionTimer = setTimeout(() => {
    state.screen = screen; state.scene = scene; state.pending = false;
    render(true);
  }, reducedMotion.matches ? 0 : transition === 'pass' ? 300 : 180);
}
function refreshChoices() {
  const answer = state.choices[state.scene];
  page.querySelectorAll('[name="scene-answer"]').forEach(input => {
    input.checked = answer?.kind === 'choice' && answer.index === Number(input.value);
    input.closest('.choice').classList.toggle('is-selected', input.checked);
  });
  const custom = answer?.kind === 'custom';
  page.querySelector('.custom-answer').hidden = !custom;
  page.querySelector('[data-action="custom"]').setAttribute('aria-expanded', custom);
  page.querySelector('[data-action="next"]').disabled = !canContinue(scenes[state.scene], answer);
  page.querySelector('.selection-count').textContent = selectionLabel();
}
function advance() {
  if (state.scene === scenes.length - 1) navigate('reveal', state.scene, 'pass');
  else navigate('scene', state.scene + 1, actFor(state.scene + 1) !== actFor(state.scene) ? 'pass' : 'dissolve');
}
page.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  event.preventDefault();
  if (state.pending) return;
  const action = button.dataset.action;
  if (action === 'begin') navigate('scene', state.scene, 'pass');
  if (action === 'home') navigate('cover');
  if (action === 'custom') {
    state.choices[state.scene] = { kind: 'custom', text: state.drafts[state.scene] || '' };
    refreshChoices();
    page.querySelector('#own-answer').focus();
  }
  if (action === 'skip') {
    state.choices[state.scene] = { kind: 'skip' };
    state.drafts[state.scene] = '';
    advance();
  }
  if (action === 'next' && canContinue(scenes[state.scene], state.choices[state.scene])) advance();
  if (action === 'back') state.scene ? navigate('scene', state.scene - 1) : navigate('cover');
});
page.addEventListener('change', event => {
  if (state.pending || !event.target.matches('[name="scene-answer"]')) return;
  state.choices[state.scene] = { kind: 'choice', index: Number(event.target.value) };
  refreshChoices();
});
page.addEventListener('input', event => {
  if (state.pending || !event.target.matches('#own-answer')) return;
  state.drafts[state.scene] = event.target.value;
  state.choices[state.scene] = { kind: 'custom', text: event.target.value };
  refreshChoices();
});
let pointerFrame;
experience.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch' || reducedMotion.matches || state.screen === 'reveal') return;
  cancelAnimationFrame(pointerFrame);
  pointerFrame = requestAnimationFrame(() => {
    sky.style.setProperty('--px', ((event.clientX / innerWidth - .5) * 2).toFixed(3));
    sky.style.setProperty('--py', ((event.clientY / innerHeight - .5) * 2).toFixed(3));
  });
});
experience.addEventListener('pointerleave', () => {
  cancelAnimationFrame(pointerFrame); sky.style.setProperty('--px', 0); sky.style.setProperty('--py', 0);
});
render();
if (import.meta.hot) import.meta.hot.dispose(() => { clearTimeout(transitionTimer); cancelAnimationFrame(pointerFrame); });
