import { scenes, cloudTypes } from './questions.js';
import { buildIdentity } from './identity.js';
import { answerDetail } from './answers.js';

export const familyKeys = Object.keys(cloudTypes);
export const acts = [
  { id: 'collect', name: '初见', environment: 'inner', line: '把平时没说起的，留在这里。' },
  { id: 'discern', name: '相近', environment: 'shadow', line: '不同的片段，开始有了相近的方向。' },
  { id: 'belong', name: '归属', environment: 'open', line: '你想和怎样的人，在这里相遇。' },
];
export const actFor = sceneIndex => acts[Math.min(acts.length - 1, Math.floor(Math.max(0, sceneIndex) / Math.ceil(scenes.length / acts.length)))];

// The same selected option keeps its grain and position throughout the ceremony.
function hash(text) { let value=2166136261; for(const char of text)value=Math.imul(value^char.charCodeAt(0),16777619); return value>>>0; }
export function composeCloud(answers, sceneIndex, screen='scene', preferred=null) {
  const limit=screen==='scene'?sceneIndex+1:scenes.length;
  const visibleAnswers=answers.slice(0,limit);
  const identity=buildIdentity(visibleAnswers,preferred);
  const total=Object.values(identity.score).reduce((sum,n)=>sum+n,0);
  const weights=familyKeys.map(key=>total?identity.score[key]/total:.25);
  const act=actFor(sceneIndex);
  const traces=[];
  scenes.slice(0,limit).forEach((scene,index)=>{
      const option=answerDetail(scene,answers[index]); if(!option)return;
      const seed=hash(`${scene.id}/${option.id}`);
      const lane=option.affinity?familyKeys.indexOf(option.affinity):-1;
      const angle=lane<0?seed%360: [-65,160,15,95][lane]+(seed%32-16);
      const distance=lane<0?28+(seed%11):30+(seed%6);
      const radians=angle*Math.PI/180;
      traces.push({ id:`${scene.id}/${option.id}`, fragment:option.fragment, affinity:option.affinity, x:50+Math.cos(radians)*distance, y:48+Math.sin(radians)*distance*.72, seed, scene:index });
  });
  const scoredScenes=scenes.slice(0,limit).filter((scene,index)=>answerDetail(scene,answers[index])?.affinity).length;
  const revealing=screen==='reveal'||screen==='welcome';
  const chosen=revealing?identity.key:null;
  return {
    act, traces, identity,
    weights:chosen?familyKeys.map(key=>key===chosen?1:0):weights,
    clarity:chosen?1:Math.min(.88,scoredScenes/4*.82),
    presence:Math.min(1,traces.length/20),
    scoredScenes,
  };
}
