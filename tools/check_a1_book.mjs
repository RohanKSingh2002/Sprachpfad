// Coursebook coverage, answer checking and isolation from the older A1 course.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { bookSummary, checkBookTask } from '../js/book-engine.js';

const course=JSON.parse(await readFile(new URL('../data/a1-course.json',import.meta.url),'utf8'));
assert.equal(course.format,'coursebook');
assert.equal(course.lessons.length,24);
assert.equal(course.lessons.reduce((n,l)=>n+l.exerciseGroups.length,0),103);
assert.deepEqual(course.lessonOrder,Array.from({length:24},(_,i)=>1001+i));
assert.deepEqual(course.modules.map(m=>m.lessonIds.length),[8,6,10]);
assert.deepEqual(course.lessons.filter(l=>l.preview).map(l=>l.bookNumber),[20,21,22,23]);
assert.equal(Object.keys(course.book.letterAudio).length,30);
let closed=0,writing=0;
for (const pack of [...course.lessons,...course.book.tests]) {
  const records={};
  assert.ok(pack.tasks.length>0);
  const groups=pack.exerciseGroups || pack.groups;
  assert.equal(groups.flatMap(g=>g.taskIndices).length,pack.tasks.length);
  assert.deepEqual(groups.flatMap(g=>g.taskIndices),pack.tasks.map((_,i)=>i));
  pack.tasks.forEach((task,i)=>{
    assert.ok(task.prompt && task.modelAnswer);
    assert.ok(task.answers.length && task.answers.every(answer=>typeof answer==='string' && answer.trim()));
    if (task.type==='write') {
      writing++;
      assert.equal(checkBookTask(task,'different valid writing'),null);
      records[i]={response:'My independent draft',reviewed:true,selfScore:task.points || 0};
    } else {
      closed++;
      const response=task.type==='choice' ? task.answer : task.type==='order' ? task.words.join(' ') : task.answers[0];
      assert.equal(checkBookTask(task,response),true,`${pack.germanTitle || pack.title}: ${task.question}`);
      assert.equal(checkBookTask(task,task.type==='choice' ? -1 : 'definitely incorrect'),false);
      records[i]={response};
    }
  });
  const summary=bookSummary(pack.tasks,records);
  assert.equal(summary.complete,true);
  assert.equal(summary.correct,summary.objective);
  if (pack.total) {
    assert.ok(Math.abs(pack.tasks.reduce((n,t)=>n+t.points,0)-pack.total)<1e-8);
    assert.equal(Math.round(summary.earned+summary.selfEarned),pack.total);
  }
  delete records[0];
  assert.equal(bookSummary(pack.tasks,records).complete,false);
}
const store=new Map();
globalThis.localStorage={getItem:key=>store.get(key)??null,setItem:(key,v)=>store.set(key,v)};
globalThis.fetch=async url=>({ok:true,json:async()=>JSON.parse(await readFile(url,'utf8'))});
globalThis.window={matchMedia:()=>({matches:false})};
const content=await import('../js/content.js');await content.loadContent();
const state=await import('../js/state.js');
state.initState({value:{lessons:{'a1-1':{done:true,score:99},'a1-9':{done:true,score:99}},known:[],review:{}}});
const level=content.LEVEL_BY_ID.a1;
assert.equal(level.lessons.length,24);
assert.equal(state.doneCount(level),0);
assert.equal(level.lessons[0].dialogue,undefined);
assert.equal(level.lessons[0].tasks.length,course.lessons[0].tasks.length);
assert.ok(level.lessons.every(l=>l.examples.every(e=>e.de && e.en)),'Every book example remains available to sentence practice');
assert.ok(content.isSavedWord('A') && !content.ALL_WORDS.includes('A'),'Alphabet review history is retained without adding letter cards');
state.recordLesson(level.lessons[0],content.gradedTasks(level.lessons[0]).length);
assert.equal(state.doneCount(level),1);
assert.ok(JSON.parse(store.get('sprachpfad-v1')).lessons['a1-9'].done,'Older lesson record preserved');
const {studyPlan,moduleReviewed}=await import('../js/course-plan.js');
assert.equal(studyPlan(level).units.length,27);
assert.equal(moduleReviewed(level,level.course.modules[0]),false);
for (const pace of [8,16,24]) {
  state.setCoursePace(level,pace);
  const plan=studyPlan(level);
  assert.equal(plan.sessions.length,pace*6);
  assert.equal(plan.units.length,27);
  assert.equal(plan.units.filter(u=>u.type==='checkpoint').length,3);
}
const {grammarReviewSets}=await import('../js/grammar-review.js');
const review=grammarReviewSets(level);
assert.equal(review.length,24);
assert.ok(review.every(set=>set.items.length && set.grammarLessons.every(l=>l.id>=1001)));
console.log(`A1 coursebook verified: 24 lessons, 103 groups, ${closed} closed-answer tasks and ${writing} writing/review tasks across the lessons and three tests. Old A1 completion remains separate.`);
