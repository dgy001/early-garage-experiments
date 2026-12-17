import test from 'node:test';
import assert from 'node:assert/strict';
import { composeCloud, actFor } from '../src/ceremony/composition.js';
import { scenes } from '../src/ceremony/questions.js';
const at=id=>scenes.findIndex(scene=>scene.id===id);
const choice=index=>({ kind:'choice', index });

test('private choices persist without identity influence',()=>{
 const answers=[]; answers[at('projection')]=choice(2);
 const early=composeCloud(answers,at('projection'));
 const later=composeCloud(answers,20);
 assert.equal(early.traces.length,1);assert.deepEqual(early.traces,later.traces);
 assert.deepEqual(early.weights,[.25,.25,.25,.25]);assert.equal(early.clarity,0);
});
test('replacing a scored answer with writing withdraws its identity influence',()=>{
 const answers=[];answers[at('wall')]=choice(0);
 const first=composeCloud(answers,8);
 answers[at('wall')]={kind:'custom',text:'我会等大家都走了再说。'};
 const changed=composeCloud(answers,8);
 assert.deepEqual(first.weights,[1,0,0,0]);assert.deepEqual(changed.weights,[.25,.25,.25,.25]);
 assert.equal(changed.traces.length,1);assert.equal(changed.scoredScenes,0);
 answers[at('wall')]={kind:'skip'};
 assert.equal(composeCloud(answers,8).traces.length,0);
});
test('backward viewing does not preview later answers',()=>{
 const answers=[];answers[0]=choice(0);answers[at('wall')]=choice(0);
 const back=composeCloud(answers,1);
 assert.equal(back.traces.length,1);assert.equal(back.scoredScenes,0);
});
test('recognition changes the final form without deleting personal fragments',()=>{
 const answers=[];answers[0]=choice(1);answers[at('wall')]=choice(0);
 const suggested=composeCloud(answers,23,'reveal');
 const chosen=composeCloud(answers,23,'reveal','hide');
 assert.deepEqual(suggested.weights,[1,0,0,0]);assert.deepEqual(chosen.weights,[0,1,0,0]);
 assert.deepEqual(chosen.traces,suggested.traces);
});
test('24 questions use three equal stages rather than finishing the route at question nine',()=>{
 assert.equal(actFor(0).id,'collect');assert.equal(actFor(7).id,'collect');
 assert.equal(actFor(8).id,'discern');assert.equal(actFor(15).id,'discern');
 assert.equal(actFor(16).id,'belong');assert.equal(actFor(23).id,'belong');
 const blank=composeCloud(scenes.map(()=>({kind:'skip'})),23,'reveal');
 assert.equal(blank.traces.length,0);assert.equal(blank.identity.key,null);
});
