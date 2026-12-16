// Verify Learn's working flows and its boundary with the established course/review systems.
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { webcrypto } from 'node:crypto';
import vm from 'node:vm';

const storage = new Map(), writes = [];
globalThis.localStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => { storage.set(key, value); writes.push(key); } };
globalThis.crypto ||= webcrypto;
globalThis.fetch = async url => ({ ok: true, json: async () => JSON.parse(await readFile(url, 'utf8')) });
globalThis.Audio = class { pause() {} };
globalThis.window = { matchMedia: () => ({ matches: false }) };
globalThis.location = { hash: '#/learn' };
const content = await import('../js/content.js');
await content.loadContent();
const state = await import('../js/state.js');
state.initState({ value: {} });
const before = JSON.stringify({ words: [...content.WORDS.keys()], sets: [...content.SETS.keys()], progress: state.stateSnapshot() });
writes.length = 0;
const learn = await import('../js/learn-content.js');
assert.equal(learn.LEARN_PACKS.size, 0, 'The main content loader must not load Learn');
await Promise.all([learn.loadLearnContent(), learn.loadLearnContent()]);
await learn.loadLearnContent();
assert.equal(learn.LEARN_PACKS.size, 54);
assert.equal(learn.LEARN_SENTENCES.size, 486);
assert.equal(learn.LEARN_DECKS.length, 20);
assert.equal(learn.LEARN_DECKS.reduce((sum, deck) => sum + deck.vocab.length, 0), 160);
const ids = new Set(), texts = new Set();
for (const pack of learn.LEARN_PACKS.values()) {
  assert.deepEqual(Object.keys(pack.sections), Object.keys(learn.LEARN_SECTIONS));
  for (const item of Object.values(pack.sections).flat()) {
    assert.ok(item.de.trim() && item.en.trim());
    assert.ok(!ids.has(item.id), `Duplicate id: ${item.id}`); ids.add(item.id);
    assert.ok(!texts.has(item.de), `Repeated German: ${item.de}`); texts.add(item.de);
  }
}
const saved = await import('../js/learn-state.js');
const pack = learn.LEARN_PACKS.get('train-tram-and-taxi'), line = pack.sections.phrases[0];
const collectionId = saved.saveLearnPack(pack);
assert.equal(saved.saveLearnPack(pack), collectionId);
assert.equal(saved.learnState().collections.length, 1);
saved.toggleLearnFavorite(line.id);
assert.ok(saved.learnState().favorites.includes(line.id));
saved.rateLearn(line.id, 'listen', 2);
saved.rateLearn(line.id, 'recall', 1);
assert.equal(saved.learnState().reviews[line.id].listen.rating, 2);
assert.equal(saved.learnState().reviews[line.id].recall.rating, 1);
assert.ok(saved.learnDue().some(item => item.id === line.id));
saved.rateLearn(line.id, 'recall', 5);
assert.ok(!saved.learnDue().some(item => item.id === line.id));
assert.equal(saved.rateLearn('missing', 'recall', 5), false);
assert.throws(() => saved.parseLearnPairs('missing translation'));
assert.throws(() => saved.putLearnCollection('Empty', ''));
const custom = saved.putLearnCollection('<My German>', 'Guten Morgen! | Good morning!\nWie geht es dir?\tHow are you?');
const customLine = saved.learnState().collections.find(c => c.id === custom).lines[0];
saved.putLearnCollection('<My German>', 'Guten Morgen! | Good morning!\nDanke. | Thanks.', custom);
assert.equal(saved.learnState().collections.find(c => c.id === custom).lines[0].id, customLine.id);
saved.putLearnCollection('<My German>', 'Guten Tag! | Good day!', custom);
assert.notEqual(saved.learnState().collections.find(c => c.id === custom).lines[0].id, customLine.id);
assert.equal(learn.LEARN_SENTENCES.get(line.id).de, line.de);

const view = await import('../js/views/learn.js');
for (const item of learn.LEARN_PACKS.values()) for (const part of Object.keys(learn.LEARN_SECTIONS)) {
  location.hash = `${learn.learnPackHref(item, part)}`;
  const page = view.render(['situation', item.id]);
  assert.match(page, /practice=recall/);
  assert.doesNotMatch(page, /#\/(?:karten|sentences|a1\/)/);
}
location.hash = '#/learn/collections';
assert.match(view.render(['collections']), /&lt;My German&gt;/);
location.hash = '#/learn/situation/train-tram-and-taxi?practice=recall';
assert.doesNotMatch(view.render(['situation', pack.id]), /Eine Fahrkarte/, 'Recall must not expose the answer before reveal, even in labels');
const root = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] };
globalThis.document = { querySelector: selector => selector === '.learn-page' ? root : null };
const click = async dataset => view.onClick({}, { dataset, closest: () => root });
await click({ learnReveal: '' }); assert.match(root.innerHTML, /Eine Fahrkarte/);
await click({ learnRate: '4' }); await click({ learnNext: '' }); assert.match(root.innerHTML, /Which line/);
// A wrong build answer offers feedback and never invents recall ratings.
await click({ learnMode: 'build' });
const optionIds = [...root.innerHTML.matchAll(/data-learn-pick="(\d+)"/g)].map(m => m[1]);
for (const id of optionIds) await click({ learnPick: id });
await click({ learnCheck: '' }); assert.match(root.innerHTML, /That’s right|Compare your answer/);
assert.doesNotMatch(root.innerHTML, /data-learn-next disabled/);
const recallBefore = JSON.stringify(saved.learnState().reviews);
await click({ learnNext: '' }); assert.equal(JSON.stringify(saved.learnState().reviews), recallBefore);
for (const item of saved.learnDue()) saved.rateLearn(item.id, 'recall', 5);
saved.rateLearn(line.id, 'recall', 1);
location.hash = '#/learn/review'; view.render(['review']);
await click({ learnReveal: '' }); await click({ learnRate: '5' }); await click({ learnNext: '' });
assert.match(root.innerHTML, /Session complete/, 'Finishing the last due item must show the session result');
location.hash = '#/learn/work-and-business/train-tram-and-taxi';
assert.match(view.render(['work-and-business', pack.id]), /unavailable/);
saved.deleteLearnCollection(custom);
assert.ok(!saved.learnState().collections.some(c => c.id === custom));
assert.equal(JSON.stringify({ words: [...content.WORDS.keys()], sets: [...content.SETS.keys()], progress: state.stateSnapshot() }), before, 'Learn must leave existing content and progress untouched');
assert.ok(writes.every(key => key.startsWith('sprachpfad-learn-v1:')));

// The same browser gives each account its own Learn save; storage failure preserves the current visit.
const stateSource = (await readFile(new URL('../js/learn-state.js', import.meta.url), 'utf8')).replace(/^import .*;\n/gm, '').replaceAll('export ', '');
let user = { id: 'one' };
const box = vm.createContext({ currentUser: () => user, LEARN_SENTENCES: learn.LEARN_SENTENCES, LEARN_DECKS: learn.LEARN_DECKS, localStorage, crypto, Date });
vm.runInContext(stateSource, box);
vm.runInContext('learnState().favorites.push("first-account"); saveLearn()', box);
user = { id: 'two' };
assert.equal(vm.runInContext('learnState().favorites.length', box), 0);
user = { id: 'one' };
assert.equal(vm.runInContext('learnState().favorites[0]', box), 'first-account');
box.localStorage = { getItem() { throw Error('denied'); }, setItem() { throw Error('denied'); } };
user = null;
assert.equal(vm.runInContext('saveLearn()', box), false);
vm.runInContext('learnState().favorites.push("in-memory")', box);
assert.equal(vm.runInContext('learnState().favorites[0]', box), 'in-memory');

const manifest = JSON.parse(await readFile(new URL('../audio/learn/index.json', import.meta.url), 'utf8'));
for (const id of manifest.clips) await access(new URL(`../audio/learn/${id}.mp3`, import.meta.url));
// Learn's isolated recordings still follow the website's playback speed and cancel cleanly.
const audio = await import('../js/learn-audio.js');
const { clipId } = await import('../js/ui/audio.js');
const recording = [...learn.LEARN_SENTENCES.values()].find(item => manifest.clips.includes(clipId(item.de)));
let autoEnd = true;
const players = [];
globalThis.Audio = class {
  constructor(src) { this.src = String(src); players.push(this); }
  play() { if (autoEnd) queueMicrotask(() => this.onended?.()); return Promise.resolve(); }
  pause() { this.paused = true; }
};
state.setSentencePreferences({ speed: 1.25 });
assert.equal(await audio.playLearnLine(recording.de, { repeat: 2, pause: 0 }), true);
assert.equal(players.length, 2);
assert.ok(players.every(player => player.playbackRate === 1.25 && player.src.includes('/audio/learn/')));
autoEnd = false;
const cancelled = audio.playLearnLine(recording.de);
await new Promise(setImmediate);
audio.stopLearnAudio();
assert.equal(await cancelled, false);
assert.equal(players.at(-1).paused, true);
console.log('Learn verified: 54 situations, 486 lines, 20 decks; recall/build, collections, separate ratings, account separation and unchanged course/Flashcards progress.');


