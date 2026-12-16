// Mein Kursbuch A1: the book's lessons, native exercises, tests and references.
import { audioPlaybackSpeed, courseChecks, isDone, logPractice, markOpened, recordCourseCheck, recordLesson, toggleStudyPin, isStudyPinned, lessonSentence, sentencePreferences, sitePreferences, saveSentenceToCollection, LESSON_SENTENCE_COLLECTION } from '../state.js';
import { readBookAttempt, saveBookAttempt, saveLessonMistake, saveLessonScorecard } from '../practice-progress.js';
import { bookSummary, checkBookTask } from '../book-engine.js';
import { speakerButton, stopAudio } from '../ui/audio.js';
import { onLeave } from '../ui/motion.js';
import { jumpTo } from '../ui/scroll.js';
import { ARROW_ICON } from '../ui/icons.js';
import { esc, shuffle } from '../utils.js';
import { breadcrumb, levelSwitch } from './shared.js';
import { currentGuide, guidedContinue } from '../guided-study.js';
import { sentenceStars, applySentenceStar, copySentenceButton, copySentence } from '../ui/sentence-controls.js';
import { toast } from '../ui/toast.js';

let level, lesson, test, reference, attempt, storageKey, tasks = [], activeTask = null;
let focusMode = false, focusIndex = 0;
const courseLink = () => `#/${level.id}/roadmap`;
const lessonLink = item => `#/${level.id}/lektion/${item.id}`;
const testLink = letter => `#/${level.id}/book-test/${letter}`;
const version = () => level.course.book.contentVersion;
const round = n => Number(n.toFixed(2)).toLocaleString('en');
const action = (label, attrs = '', style = 'ghost') => `<button class="btn small ${style}" type="button" ${attrs}>${label}</button>`;
const preview = item => item.preview ? '<span class="book-preview">A2 Preview</span>' : '';

function restoreAttempt() {
  storageKey = lesson ? lesson.key : `a1-test-${test.id}`;
  const saved = readBookAttempt(storageKey, version());
  attempt = { version: version(), drafts: {}, records: {}, orders: {}, section: saved?.section || 'goals' };
  tasks.forEach((task, index) => {
    const draft = saved?.drafts?.[index];
    if (typeof draft === 'string') attempt.drafts[index] = draft.slice(0, 6000);
    else if (Number.isInteger(draft)) attempt.drafts[index] = draft;
    else if (Array.isArray(draft)) attempt.drafts[index] = draft.filter(v => typeof v === 'string').slice(0, 12);
    const order = saved?.orders?.[index];
    if (Array.isArray(order) && new Set(order).size === order.length && order.every(v => Number.isInteger(v) && v >= 0 && v < (task.words?.length || 0))) {
      attempt.orders[index] = order;
    }
    const record = saved?.records?.[index];
    if (record && (typeof record.response === 'string' || Number.isInteger(record.response))) {
      attempt.records[index] = { response: typeof record.response === 'string' ? record.response.slice(0, 6000) : record.response,
        correct: checkBookTask(task, record.response), reviewed: task.type === 'write' && record.reviewed === true,
        selfScore: Math.max(0, Math.min(task.points || 0, Number(record.selfScore) || 0)) };
    }
  });
}

function persist() {
  const saved = saveBookAttempt(storageKey, attempt);
  const label = document.querySelector('[data-book-save-status]');
  if (label) label.textContent = saved ? 'Exercise answers saved on this device.' : 'Answers are available for this visit. Device storage is unavailable.';
}

function resources() {
  return `<div class="book-resources"><a class="btn small ghost" href="#/a1/book-reference/grammar">Grammar reference</a><a class="btn small ghost" href="#/a1/book-reference/words">Word list A–Z</a></div>`;
}

function outline() {
  const done = level.lessons.filter(isDone).length;
  const next = level.lessons.find(item => !isDone(item)) || level.lessons[0];
  return `<div class="book-course">${breadcrumb(level, 'Lessons')}
    <header class="book-heading"><div><p class="course-eyebrow">A1 · Your coursebook</p><h1 lang="de">Mein Kursbuch A1</h1><p class="intro">24 lessons, from your first German words to dates and directions.</p></div>${levelSwitch(level,'/roadmap','Choose a course level')}</header>
    <section class="panel book-start"><div><h2>${done === 24 ? 'Revisit your course' : done ? 'Keep learning' : 'Start with Hallo!'}</h2><p class="muted">${done} of 24 lessons complete · 3 course tests</p><progress max="24" value="${done}" aria-label="A1 lesson progress">${done} / 24</progress></div><a class="btn" href="${lessonLink(next)}">${done ? `Continue to lesson ${next.position}` : 'Start lesson 1'}${ARROW_ICON}</a></section>
    ${resources()}<p class="book-introduction muted">${esc(level.course.book.introduction)}</p>
    ${level.course.modules.map(module => {
      const lessons = module.lessonIds.map(id => level.lessons.find(item => item.id === id));
      const completed = lessons.filter(isDone).length;
      const pack = level.course.book.tests.find(item => item.id === module.bookTest);
      return `<section class="panel book-part" aria-labelledby="part-${module.letter}"><header><div><p class="course-eyebrow">Teil ${module.letter} · Lessons ${lessons[0].position}–${lessons.at(-1).position}</p><h2 id="part-${module.letter}" lang="de">${esc(module.title)}</h2></div><span class="muted small">${completed}/${lessons.length} complete</span></header>
        <ol class="book-lesson-list" start="${lessons[0].position}">${lessons.map(item => `<li><a href="${lessonLink(item)}"><span class="book-number" aria-hidden="true">${item.position}</span><span class="book-lesson-title"><strong lang="de">${esc(item.germanTitle)}</strong><small>${esc(item.title)}</small></span>${preview(item)}<span class="book-lesson-state" aria-label="${isDone(item) ? 'Completed' : 'Open lesson'}">${isDone(item) ? '✓' : '→'}</span></a></li>`).join('')}</ol>
        <a class="book-test-link" href="${testLink(pack.id)}"><span><strong>Test ${pack.id}</strong><small>Lessons ${lessons[0].position}–${lessons.at(-1).position} · ${pack.total} points · about ${pack.minutes} min</small></span>${courseChecks(level,module.id).workshopScore >= 5 ? '<span class="book-completed">Reviewed ✓</span>' : ARROW_ICON}</a></section>`;
    }).join('')}</div>`;
}

const article = text => esc(text).replace(/^(der|die|das)\b/, '<span class="book-article book-article-$1">$1</span>');
const audioWord = text => text.replace(/,.*$/, '').replace(/\s*\((?:Sg\.|Pl\.)\)/g, '');

function blocksHTML(blocks, { examples = false } = {}) {
  return blocks.map((block, index) => {
    if (block.type === 'table') {
      const alphabet = block.rows.flat().every(cell => !cell || /^[A-ZÄÖÜß] /.test(cell));
      if (alphabet) {
        return `<p class="muted small">Select a letter to hear its name.</p><div class="alphabet-letters book-alphabet">${block.rows.flat().filter(Boolean).map(cell => {
          const [letter,...name] = cell.split(' ');
          return `<button class="spk alphabet-letter" type="button" data-say="${esc(level.course.book.letterAudio[letter])}" aria-label="Play letter ${esc(letter)}"><b lang="de">${esc(letter)}</b><small>${esc(name.join(' '))}</small></button>`;
        }).join('')}</div><a class="btn small ghost book-video" href="https://www.youtube.com/watch?v=hAkxKMlYUI4" target="_blank" rel="noopener noreferrer">Watch the alphabet on YouTube ↗</a>`;
      }
      return `<div class="book-table" role="region" tabindex="0" aria-label="Grammar table ${index+1}"><table>${block.rows.map((row, ri) => `<tr>${row.map(cell => ri === 0 ? `<th scope="col">${esc(cell)}</th>` : `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</table></div>`;
    }
    if (block.type === 'heading') return `<h3>${esc(block.text)}</h3>`;
    if (examples && ['paragraph','dialogue','bullet'].includes(block.type)) {
      const match = block.text.match(/^(A|B|Kellner|Gast):\s*(.*)$/);
      const text = match ? match[2] : block.text;
      if (text === '…' || text.startsWith('HINWEIS')) return `<p class="muted small">${esc(text)}</p>`;
      const [de,...en] = text.split(/ – (?=(?:Today|On|In|My|Our|Her|His|Is|The|I|We|You|He|She|They|At|Do|Does|Are|Can|There|That|This|It)\b)/);
      const exampleIndex=lesson?.examples.findIndex(example=>example.de===de) ?? -1;
      const item=exampleIndex>=0 ? lessonSentence(lesson,exampleIndex) : null;
      const meaning=en.join(' – ') || item?.en;
      return `<div class="book-spoken-line">${speakerButton(de,`Play sentence: ${de}`,undefined,{alternate:match?.[1]==='B' || match?.[1]==='Gast'})}<div>${match ? `<small class="book-speaker">${esc(match[1])}</small>` : ''}<p lang="de">${esc(de)}</p>${meaning ? `<details class="book-meaning"${en.length || sentencePreferences().translation ? ' open' : ''}><summary>English meaning</summary><p class="muted small" lang="en">${esc(meaning)}</p></details>` : ''}${item ? `<div class="book-sentence-actions"><button class="link-btn" type="button" data-book-save-sentence="${exampleIndex}">Save sentence</button>${copySentenceButton(de)}${sentenceStars(item.id,sentencePreferences().mode==='listen'?'listen':'recall')}</div>` : ''}</div></div>`;
    }
    if (block.type === 'bullet') return `<ul class="book-rule"><li>${esc(block.text)}</li></ul>`;
    const note = /^(TIPP|HINWEIS|AUSSPRACHE|REGEL)/.test(block.text);
    return `<p${note ? ' class="book-note"' : ''}>${esc(block.text)}</p>`;
  }).join('');
}

function vocabulary(rows, searchable = false) {
  let group = '';
  return `<div class="book-vocabulary">${rows.map(row => {
    const heading = !searchable && row.group !== group ? `<h3 lang="de">${esc(row.group)}</h3>` : '';
    group = row.group;
    return `${heading}<div class="book-word"${searchable ? ` data-book-word="${esc((row.de+' '+row.en).toLocaleLowerCase('de'))}"` : ''}><div><strong lang="de">${article(row.de)}</strong><span lang="en">${esc(row.en)}</span>${row.lesson ? `<a class="small" href="${lessonLink(row.lesson)}">Lesson ${row.lesson.position}</a>` : ''}</div>${speakerButton(audioWord(row.de))}</div>`;
  }).join('')}</div>`;
}

function referenceHTML() {
  const grammar = reference === 'grammar';
  const rows = new Map();
  if (!grammar) level.lessons.forEach(item => item.vocabRows.forEach(row => {
    const key = row.de+'|'+row.en;
    if (!rows.has(key)) rows.set(key,{...row,lesson:item});
  }));
  return `<div class="book-course">${breadcrumb(level,grammar ? 'Grammar reference' : 'Word list A–Z')}<header class="book-heading"><div><h1>${grammar ? 'Grammar reference' : 'Word list A–Z'}</h1><p class="intro">${grammar ? 'The coursebook’s grammar, in one place.' : 'Find a word, hear it and return to the lesson where it appears.'}</p></div></header><a class="tlink" href="${courseLink()}">← Back to A1 lessons</a>${resources()}
    ${grammar ? `<details class="panel book-content"><summary>Return to a lesson</summary><div class="book-reference-lessons">${level.lessons.map(item=>`<a class="tlink" href="${lessonLink(item)}?part=grammar">${item.position}. ${esc(item.germanTitle)}</a>`).join('')}</div></details><section class="panel book-content">${blocksHTML(level.course.book.grammar)}</section>` : `<label class="book-search">Search German or English<input type="search" data-book-search placeholder="For example: Wohnung or apartment" autocomplete="off"></label><p class="muted small" data-book-search-count>${rows.size} entries</p><section class="panel book-content">${vocabulary([...rows.values()].sort((a,b)=>a.de.replace(/^(der|die|das) /,'').localeCompare(b.de.replace(/^(der|die|das) /,''),'de')),true)}<p data-book-no-results hidden>No matching words. Try another spelling or meaning.</p></section>`}</div>`;
}

function orderControls(task, index) {
  const selected = attempt.orders[index] || [];
  const available = task.words.map((word,i)=>({word,i})).filter(({i})=>!selected.includes(i));
  const bank = shuffle(available);
  return `<div class="book-order" data-book-order="${index}"><div class="book-built" aria-label="Your order">${selected.length ? selected.map((wi,pos)=>`<button class="chip" type="button" data-book-remove="${index}" data-position="${pos}" aria-label="Remove ${esc(task.words[wi])}">${esc(task.words[wi])}<span aria-hidden="true"> ×</span></button>`).join('') : '<span class="muted small">Select the words or lines in order.</span>'}</div><div class="book-word-bank">${bank.map(({word,i})=>`<button class="chip" type="button" data-book-add="${index}" data-word="${i}">${esc(word)}</button>`).join('')}</div>${action('Clear',`data-book-clear="${index}"`)}</div>`;
}

function exerciseHTML(task, index) {
  const record = attempt.records[index], draft = attempt.drafts[index] ?? '';
  let field;
  if (task.type === 'order') field = orderControls(task,index);
  else if (task.type === 'choice') field = `<fieldset class="book-options"><legend class="sr">Choose a category</legend>${task.options.map((option,i)=>`<label><input type="radio" name="book-choice-${index}" value="${i}" data-book-field="${index}"${draft===i ? ' checked' : ''}>${esc(option)}</label>`).join('')}</fieldset>`;
  else if (task.interaction === 'cases') field = `<div class="book-case-fields">${task.labels.map((item,i)=>`<label><span lang="de">${esc(item.text)}</span><select data-book-case="${index}" data-case-position="${i}" aria-label="Case of ${esc(item.text)}"><option value="">Choose the case</option>${['Nominativ','Akkusativ','Dativ'].map(value=>`<option${draft[i]===value ? ' selected' : ''}>${value}</option>`).join('')}</select></label>`).join('')}</div>`;
  else if (task.type === 'write') field = `<label class="sr" for="book-answer-${index}">Your writing</label><textarea id="book-answer-${index}" data-book-field="${index}" lang="de" maxlength="6000" rows="4" placeholder="Schreib auf Deutsch…" data-lenis-prevent>${esc(draft)}</textarea>`;
  else field = `<label class="sr" for="book-answer-${index}">Answer to exercise ${task.item}</label><input id="book-answer-${index}" data-book-field="${index}" type="text" lang="de" autocomplete="off" spellcheck="false" maxlength="1000" placeholder="${task.interaction==='spelling' ? 'Spell the word letter by letter' : 'Write the completed word, phrase or sentence'}" value="${esc(draft)}">`;
  const writing = task.type === 'write';
  return `<article class="book-task${record ? ' is-answered' : ''}" data-book-task="${index}" id="book-task-${index}"><p class="book-task-prompt"><span class="book-task-number">${task.item}.</span><span>${esc(task.prompt)}</span></p>${field}<div class="book-task-actions">${action(writing ? 'Compare with the model' : 'Check answer',`data-book-check="${index}"`,'')}${!writing ? action('Show answer',`data-book-reveal="${index}"`) : ''}</div><div class="book-feedback" data-book-feedback="${index}" role="status" aria-live="polite">${record ? feedbackHTML(task,record,index) : ''}</div></article>`;
}

function feedbackHTML(task, record, index) {
  if (task.type === 'write') return `<div class="fb info"><b>Coursebook model</b><p lang="de">${esc(task.modelAnswer)}</p><p class="small">Your own wording can be different. Check the requested points, verb forms, articles and word order.</p>${test ? `<label>Self-assessed points<select data-book-self-score="${index}">${Array.from({length:Math.floor(task.points)+1},(_,n)=>`<option value="${n}"${record.selfScore===n?' selected':''}>${n} / ${round(task.points)}</option>`).join('')}</select></label>` : ''}<label class="book-review-check"><input type="checkbox" data-book-reviewed="${index}"${record.reviewed?' checked':''}>I compared my writing with the model and reviewed the requested points.</label></div>`;
  const correct = checkBookTask(task,record.response);
  return `<div class="fb ${correct ? 'ok' : 'no'}"><strong>${correct ? 'Correct.' : 'Review this answer.'}</strong>${!correct ? `<p>Coursebook answer: <span lang="de">${esc(task.interaction==='cases' ? task.labels.map(item=>`${item.text}: ${item.answer}`).join(' · ') : task.modelAnswer)}</span></p><p class="small">${task.type==='fill' && !['spelling','cases'].includes(task.interaction) ? 'Other correct wordings may be possible. Compare your answer with the model.' : 'Review the lesson, then try this exercise again.'}</p>` : ''}</div>`;
}

function groupsHTML(groups) {
  return groups.map(group=>`<section class="panel book-exercise-group" aria-labelledby="book-group-${group.number}"><header><p class="course-eyebrow">${test ? 'Section' : 'Übung'} ${group.number}${group.points ? ` · ${group.points} points` : ''}</p><h3 id="book-group-${group.number}" lang="de">${esc(group.title)}</h3>${group.instructions.map(text=>`<p class="muted">${esc(text)}</p>`).join('')}</header>${group.taskIndices.map(index=>exerciseHTML(tasks[index],index)).join('')}</section>`).join('');
}

function progressHTML() {
  const summary=bookSummary(tasks,attempt.records);
  return `<div class="book-progress"><div><span data-book-progress-text>${summary.answered} of ${summary.objective} checked${tasks.length>summary.objective ? ` · ${summary.reviewed} writing tasks reviewed` : ''}</span><progress data-book-progress max="${tasks.length}" value="${summary.answered+summary.reviewed}" aria-label="Exercise progress"></progress></div><span class="book-correct" data-book-correct>${summary.correct} correct</span></div>`;
}

function focusControls() {
  return `<div class="book-focus-controls">${action(focusMode?'Show all exercises':'One at a time','data-book-focus aria-pressed="'+focusMode+'"')}<div class="book-focus-pager" data-book-focus-pager${focusMode?'':' hidden'}>${action('Previous','data-book-previous')}<span class="small muted" data-book-focus-position></span>${action('Next','data-book-next','')}</div></div>`;
}

function applyFocus() {
  if (!lesson) return;
  document.querySelectorAll('.book-exercise-group').forEach(group=>{
    group.querySelectorAll('[data-book-task]').forEach(row=>row.hidden=focusMode && Number(row.dataset.bookTask)!==focusIndex);
    group.hidden=focusMode && !group.querySelector(`[data-book-task="${focusIndex}"]`);
  });
  const toggle=document.querySelector('[data-book-focus]');
  toggle.textContent=focusMode?'Show all exercises':'One at a time';toggle.setAttribute('aria-pressed',String(focusMode));
  document.querySelector('[data-book-focus-pager]').hidden=!focusMode;
  document.querySelector('[data-book-focus-position]').textContent=`${focusIndex+1} / ${tasks.length}`;
  document.querySelector('[data-book-previous]').disabled=focusIndex===0;
  const next=document.querySelector('[data-book-next]');
  next.textContent=focusIndex===tasks.length-1?'See results':'Next';
  const record=attempt.records[focusIndex];next.disabled=!record || tasks[focusIndex].type==='write' && !record.reviewed;
}

function finishHTML() {
  const summary=bookSummary(tasks,attempt.records);
  return `${summary.complete ? `<div class="fb ${summary.correct/Math.max(1,summary.objective)>=.8 ? 'ok' : 'info'}"><b>${test ? `Test ${test.id} reviewed` : 'Lesson exercises complete'}</b><p>${summary.correct} of ${summary.objective} automatically checked answers correct.${summary.reviewed ? ` ${summary.reviewed} writing tasks self-reviewed.` : ''}</p>${test ? `<p>Automatically checked: ${round(summary.earned)} / ${round(summary.automaticTotal)} points.${summary.selfTotal ? ` Self-assessed writing: ${round(summary.selfEarned)} / ${round(summary.selfTotal)} points.` : ''}</p><p>Combined practice result: ${round(summary.earned+summary.selfEarned)} / ${test.total}. This is a coursebook practice test.</p>` : ''}</div>` : `<p class="muted">Complete the exercises${tasks.some(item=>item.type==='write') ? ' and review your writing' : ''} to finish ${test ? 'this test' : 'the lesson'}.</p>`}
    <div class="book-finish-actions">${action('Retry missed answers','data-book-retry')}${action('Start a fresh attempt','data-book-restart')}</div>`;
}

function lessonHTML() {
  const position = level.lessons.indexOf(lesson), next = level.lessons[position+1], prev = level.lessons[position-1];
  const part = level.course.modules.find(module=>module.lessonIds.includes(lesson.id));
  const lastInPart = part.lessonIds.at(-1)===lesson.id;
  const guide = currentGuide();
  return `<div class="book-course book-lesson">${breadcrumb(level,`Lesson ${lesson.position}`)}<header class="book-heading"><div><p class="course-eyebrow">Teil ${part.letter} · Lektion ${lesson.position} ${preview(lesson)}</p><h1 lang="de">${esc(lesson.germanTitle)}</h1><p class="intro">${esc(lesson.intro)}</p><button class="link-btn" type="button" data-book-pin aria-pressed="${isStudyPinned(lesson.key)}">${isStudyPinned(lesson.key)?'★ Lesson favorited':'☆ Favorite lesson'}</button></div></header>
    <div class="book-reading-tools"><a class="tlink" href="${courseLink()}">← All A1 lessons</a><a class="tlink" href="#/settings?section=audio">Audio speed ${audioPlaybackSpeed()}×</a></div>
    <nav class="book-section-nav" aria-label="Lesson sections">${[['goals','Goals'],['vocabulary','A · Vocabulary'],['grammar','B · Grammar'],['examples','C · Examples'],['exercises','D · Exercises']].map(([id,label])=>`<button type="button" data-book-jump="${id}"${attempt.section===id?' aria-current="true"':''}>${label}</button>`).join('')}</nav>
    <section class="panel book-content book-goals" id="book-goals"><p class="course-eyebrow">Lernziele</p><h2>What you will learn</h2><ul>${lesson.outcomes.map(goal=>`<li>${esc(goal)}</li>`).join('')}</ul></section>
    <section class="panel book-content" id="book-vocabulary"><h2>A · Wortschatz</h2><p class="muted small">Learn nouns with their article and plural. Select the speaker to hear a word or phrase.</p>${vocabulary(lesson.vocabRows)}</section>
    <section class="panel book-content" id="book-grammar"><h2>B · Grammatik</h2>${blocksHTML(lesson.grammar)}</section>
    <section class="panel book-content" id="book-examples"><h2>C · Sätze und Dialoge</h2><p class="muted small">Listen to a line, pause and repeat. Then try saying it without reading.</p><a class="btn small ghost" href="#/sentences?lesson=${lesson.key}">Practise these sentences</a>${blocksHTML(lesson.exampleBlocks,{examples:true})}</section>
    <section class="book-exercises" id="book-exercises"><header class="book-exercise-heading"><h2>D · Übungen</h2><p class="muted">Work through the coursebook exercises. For gaps, enter the missing part or the completed word. Personal examples can use invented details.</p>${progressHTML()}${focusControls()}<p class="muted small" data-book-save-status>Exercise answers save on this device as you work.</p></header>${groupsHTML(lesson.exerciseGroups)}<section class="panel book-content book-finish" data-book-finish>${finishHTML()}</section></section>
    ${guide ? `<div class="panel book-content">${guidedContinue(guide)}</div>` : ''}
    <nav class="pager book-pager" aria-label="Lesson navigation">${prev ? `<a class="btn ghost" href="${lessonLink(prev)}">← Lesson ${prev.position}</a>` : `<a class="btn ghost" href="${courseLink()}">All lessons</a>`}${lastInPart ? `<a class="btn" href="${testLink(part.bookTest)}">Test ${part.bookTest}${ARROW_ICON}</a>` : `<a class="btn" href="${lessonLink(next)}">Lesson ${next.position}${ARROW_ICON}</a>`}</nav>${lastInPart && next ? `<a class="tlink book-next-part" href="${lessonLink(next)}">Continue to Teil ${next.module===2?'B':'C'} · Lesson ${next.position} →</a>` : ''}</div>`;
}

function testHTML() {
  const part=level.course.modules.find(module=>module.bookTest===test.id);
  return `<div class="book-course">${breadcrumb(level,test.title)}<header class="book-heading"><div><p class="course-eyebrow">Teil ${part.letter} · Coursebook checkpoint</p><h1>${esc(test.title)}</h1><p class="intro">Lessons ${part.letter==='A'?'1–8':part.letter==='B'?'9–14':'15–24'} · ${test.total} points · about ${test.minutes} minutes</p></div></header><a class="tlink" href="${courseLink()}">← Back to A1 lessons</a><section class="panel book-content"><p>Attempt each section before checking the answers. The coursebook model is used for checking. Writing is self-reviewed and labelled separately in your result.</p>${progressHTML()}<p class="small muted" data-book-save-status>Exercise answers save on this device as you work.</p></section>${groupsHTML(test.groups)}<section class="panel book-content book-finish" data-book-finish>${finishHTML()}</section><a class="btn" href="${courseLink()}">Return to A1 lessons${ARROW_ICON}</a></div>`;
}

export function render(param) {
  ({level,lesson=null,test=null,reference=null}=param);
  activeTask=null;
  tasks=lesson?.tasks || test?.tasks || [];
  if (lesson || test) restoreAttempt();
  focusMode=Boolean(lesson) && sitePreferences().lessonLayout==='focus';
  focusIndex=Math.max(0,tasks.findIndex((task,index)=>!attempt?.records[index]));
  return lesson ? lessonHTML() : test ? testHTML() : reference ? referenceHTML() : outline();
}

export function teacherContext() {
  const task=tasks[activeTask];
  const grammar=(lesson?.grammar || []).filter(block=>block.text).map(block=>block.text).join('\n');
  return { label:lesson ? `A1 · Lesson ${lesson.position}: ${lesson.germanTitle}` : test ? `A1 · ${test.title}` : 'Mein Kursbuch A1',
    mode:task || test ? 'hint' : 'study',
    text:task ? `${task.question}\n${lesson?.outcomes.join('\n') || ''}` : lesson ? `${lesson.outcomes.join('\n')}\n${grammar}` : level.course.book.introduction };
}

function responseFor(index) {
  const task=tasks[index];
  if (task.type==='order') return (attempt.orders[index] || []).map(i=>task.words[i]).join(' ');
  if (task.interaction==='cases') return (attempt.drafts[index] || []).join(' | ');
  return attempt.drafts[index] ?? '';
}

function refreshProgress() {
  const summary=bookSummary(tasks,attempt.records);
  document.querySelector('[data-book-progress-text]').textContent=`${summary.answered} of ${summary.objective} checked${tasks.length>summary.objective ? ` · ${summary.reviewed} writing tasks reviewed` : ''}`;
  document.querySelector('[data-book-progress]').value=summary.answered+summary.reviewed;
  document.querySelector('[data-book-correct]').textContent=`${summary.correct} correct`;
  document.querySelector('[data-book-finish]').innerHTML=finishHTML();
  applyFocus();
  if (summary.complete && lesson) {
    recordLesson(lesson,summary.correct);
    saveLessonScorecard(lesson,Object.fromEntries(Object.entries(attempt.records).filter(([index])=>tasks[index].type!=='write').map(([index,record])=>[index,{correct:checkBookTask(tasks[index],record.response),response:String(record.response)}])));
  } else if (summary.complete && test) {
    const module=level.course.modules.find(item=>item.bookTest===test.id);
    const normalized=summary.percent>=80 ? Math.max(5,Math.round(summary.percent / 100 * 6)) : Math.min(4,Math.round(summary.percent / 100 * 6));
    recordCourseCheck(level,module.id,'workshopScore',Math.max(normalized,courseChecks(level,module.id).workshopScore || 0));
  }
}

function updateFeedback(index) {
  const record=attempt.records[index];
  document.querySelector(`[data-book-feedback="${index}"]`).innerHTML=record ? feedbackHTML(tasks[index],record,index) : '';
  document.querySelector(`[data-book-task="${index}"]`).classList.toggle('is-answered',Boolean(record));
}

function submitTask(index,reveal=false) {
  const task=tasks[index],response=responseFor(index);
  const root=document.querySelector(`[data-book-task="${index}"]`);
  if (!reveal && (response === '' || task.interaction==='cases' && (attempt.drafts[index] || []).filter(Boolean).length!==task.labels.length)) {
    const status=root.querySelector('[data-book-feedback]');status.textContent='Enter your answer first.';root.querySelector('input,textarea,select,button')?.focus();return;
  }
  const previous=attempt.records[index];
  const correct=reveal ? false : checkBookTask(task,response);
  attempt.records[index]={response:reveal ? String(response || '(answer revealed)') : response,correct,reviewed:false,selfScore:0};
  if (task.type!=='write' && !previous) logPractice();
  if (lesson && task.type!=='write') saveLessonMistake(lesson,index,correct);
  updateFeedback(index);refreshProgress();persist();
}

export function onClick(event,button) {
  if (!button) return;
  const d=button.dataset;
  if (d.bookFocus!==undefined || d.bookPrevious!==undefined || d.bookNext!==undefined) {
    if (d.bookFocus!==undefined) focusMode=!focusMode;
    else if (d.bookPrevious!==undefined) focusIndex=Math.max(0,focusIndex-1);
    else if (focusIndex===tasks.length-1) {focusMode=false;applyFocus();jumpTo(document.querySelector('[data-book-finish]'));return;}
    else focusIndex++;
    applyFocus();jumpTo(document.getElementById('book-exercises'));
  } else if (d.starId!==undefined) {
    applySentenceStar(button);
  } else if (d.copySentence!==undefined) {
    void copySentence(d.copySentence);
  } else if (d.bookSaveSentence!==undefined) {
    const result=saveSentenceToCollection(LESSON_SENTENCE_COLLECTION,lessonSentence(lesson,Number(d.bookSaveSentence)));
    if (result?.added) {button.textContent='Saved ✓';toast('Sentence saved to Lesson sentences.');}
    else toast(result?.limit ? 'Your sentence collection is full.' : 'Sentence already saved.');
  } else if (d.bookJump!==undefined) {
    attempt.section=d.bookJump;persist();jumpTo(document.getElementById('book-'+d.bookJump));
    document.querySelectorAll('[data-book-jump]').forEach(item=>item.setAttribute('aria-current',String(item===button)));
  } else if (d.bookPin!==undefined) {
    const pinned=toggleStudyPin(lesson.key);button.setAttribute('aria-pressed',String(pinned));button.textContent=pinned?'★ Lesson favorited':'☆ Favorite lesson';
  } else if (d.bookCheck!==undefined || d.bookReveal!==undefined) {
    const index=Number(d.bookCheck ?? d.bookReveal);activeTask=index;
    submitTask(index,d.bookReveal!==undefined);document.dispatchEvent(new Event('teacherpagechange'));
  } else if (d.bookAdd!==undefined || d.bookRemove!==undefined || d.bookClear!==undefined) {
    const index=Number(d.bookAdd ?? d.bookRemove ?? d.bookClear);
    const selected=attempt.orders[index] ||= [];
    if (d.bookAdd!==undefined && !selected.includes(Number(d.word))) selected.push(Number(d.word));
    else if (d.bookRemove!==undefined) selected.splice(Number(d.position),1);
    else if (d.bookClear!==undefined) attempt.orders[index]=[];
    const root=document.querySelector(`[data-book-order="${index}"]`);
    const wrapper=document.createElement('div');wrapper.innerHTML=orderControls(tasks[index],index);root.replaceWith(wrapper.firstElementChild);
    if (attempt.records[index]) { delete attempt.records[index];updateFeedback(index);refreshProgress(); }
    persist();
  } else if (d.bookRetry!==undefined || d.bookRestart!==undefined) {
    const indices=tasks.flatMap((task,index)=>d.bookRestart!==undefined || attempt.records[index] && checkBookTask(task,attempt.records[index].response)===false ? [index] : []);
    if (!indices.length) { button.textContent='No missed answers to retry';return; }
    indices.forEach(index=>{delete attempt.records[index];delete attempt.drafts[index];delete attempt.orders[index];
      const wrapper=document.createElement('div');wrapper.innerHTML=exerciseHTML(tasks[index],index);
      document.querySelector(`[data-book-task="${index}"]`).replaceWith(wrapper.firstElementChild);});
    focusIndex=indices[0];refreshProgress();persist();jumpTo(document.getElementById('book-task-'+indices[0]));
  }
}

function captureInput(event) {
  const field=event.target,d=field.dataset;
  if (d.bookSearch!==undefined) {
    const query=field.value.toLocaleLowerCase('de').trim();let count=0;
    document.querySelectorAll('[data-book-word]').forEach(row=>{row.hidden=!row.dataset.bookWord.includes(query);if(!row.hidden)count++;});
    document.querySelector('[data-book-search-count]').textContent=`${count} matching ${count===1?'entry':'entries'}`;
    document.querySelector('[data-book-no-results]').hidden=count!==0;return;
  }
  if (d.bookField!==undefined) {
    const index=Number(d.bookField);
    attempt.drafts[index]=field.type==='radio' ? Number(field.value) : field.value;
    if (attempt.records[index]) { delete attempt.records[index];updateFeedback(index);refreshProgress(); }
    persist();
  } else if (d.bookCase!==undefined) {
    const index=Number(d.bookCase);
    attempt.drafts[index] ||= Array(tasks[index].labels.length).fill('');
    attempt.drafts[index][Number(d.casePosition)]=field.value;
    if (attempt.records[index]) { delete attempt.records[index];updateFeedback(index);refreshProgress(); }
    persist();
  }
}

export function onChange(event) {
  const d=event.target.dataset;
  if (d.bookReviewed!==undefined || d.bookSelfScore!==undefined) {
    const index=Number(d.bookReviewed ?? d.bookSelfScore),record=attempt.records[index];
    if (!record) return;
    if (d.bookReviewed!==undefined) { if (!record.reviewed && event.target.checked) logPractice();record.reviewed=event.target.checked; }
    else record.selfScore=Number(event.target.value);
    refreshProgress();persist();
  }
}

export function onKeydown(event) {
  if (event.key==='Enter' && event.target.matches('input[data-book-field]') && event.target.type!=='radio') {
    event.preventDefault();submitTask(Number(event.target.dataset.bookField));
  }
}

export function mount() {
  const app=document.getElementById('app');
  const focusTask=event=>{
    const row=event.target.closest('[data-book-task]');
    if (row && activeTask!==Number(row.dataset.bookTask)) {
      activeTask=Number(row.dataset.bookTask);document.dispatchEvent(new Event('teacherpagechange'));
    }
  };
  app.addEventListener('input',captureInput);
  app.addEventListener('change',captureInput);
  app.addEventListener('focusin',focusTask);
  onLeave(()=>{app.removeEventListener('input',captureInput);app.removeEventListener('change',captureInput);app.removeEventListener('focusin',focusTask);stopAudio();});
  if (lesson) markOpened(lesson);
  applyFocus();
  if (lesson || test) {
    const part=new URLSearchParams(location.hash.split('?')[1]).get('part');
    if (part==='mistakes') document.querySelector('[data-book-retry]').click();
    else if (part==='exercises') jumpTo(document.getElementById('book-exercises'));
    else if (part && ['goals','vocabulary','grammar','examples'].includes(part)) jumpTo(document.getElementById('book-'+part));
    else if (lesson && attempt.section!=='goals') jumpTo(document.getElementById('book-'+attempt.section));
  }
}
