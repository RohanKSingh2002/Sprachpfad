import { LEARN_GROUPS, LEARN_PACKS, LEARN_DECKS, LEARN_LEVELS, LEARN_SECTIONS, learnReady, loadLearnContent, learnPackHref } from '../learn-content.js';
import { learnState, saveLearn, learnStorageAvailable, allLearnLines, learnDue, rateLearn, toggleLearnFavorite, saveLearnPack, putLearnCollection, deleteLearnCollection } from '../learn-state.js';
import { playLearnLine, stopLearnAudio } from '../learn-audio.js';
import { audioPlaybackSpeed } from '../state.js';
import { SPEAKER_ICON } from '../ui/icons.js';
import { esc } from '../utils.js';

const ROOT = '#/learn';
const modes = { listen: 'Listen & repeat', recall: 'Active recall', build: 'Build a sentence' };
let route = [], session = null, loadError = '', mountId = 0, audioRequest = 0;
const icon = (name) => {
  const paths = { words: '<path d="M4 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-2H4zM13 7a3 3 0 0 1 3-3h5v15h-4a4 4 0 0 0-4 2"/>',
    situation: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>', saved: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>', star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>',
    community: '<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m2-16a3 3 0 0 1 0 6m1 4a5 5 0 0 1 3 5"/>',
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.arrow}</svg>`;
};
const query = () => new URLSearchParams(location.hash.split('?')[1] || '');
const pill = text => `<span class="learn-pill">${esc(text)}</span>`;
const link = (href, text, primary = false) => `<a class="learn-button${primary ? ' learn-primary' : ''}" href="${esc(href)}">${esc(text)}${primary ? icon('arrow') : ''}</a>`;
const heading = (title, description = '') => `<header class="learn-heading"><h1>${esc(title)}</h1>${description ? `<p>${esc(description)}</p>` : ''}</header>`;
const crumb = (...parents) => `<nav class="learn-crumb" aria-label="Breadcrumb">${parents.map(([title, href]) => `<a href="${esc(href)}">${esc(title)}</a>`).join('<span aria-hidden="true">/</span>')}</nav>`;
const playButton = line => `<button type="button" class="learn-play" data-learn-play="${esc(line.id)}" aria-label="Play German: ${esc(line.de)}">${SPEAKER_ICON}</button>`;
const favorite = line => `<button class="learn-favorite" type="button" data-learn-favorite="${esc(line.id)}" aria-label="${session ? 'Favorite this item' : `Favorite: ${esc(line.de)}`}" aria-pressed="${learnState().favorites.includes(line.id)}">${icon('star')}</button>`;
const linesMarkup = lines => `<ol class="learn-lines">${lines.map((line, i) => `<li class="learn-line"><span class="learn-line-number">${i + 1}</span><div><strong lang="de">${esc(line.de)}</strong><span lang="en">${esc(line.en)}</span></div><div class="learn-line-actions">${playButton(line)}${favorite(line)}</div></li>`).join('')}</ol>`;
function navigation() {
  const selected = route[0] === 'vocabulary' ? 'vocabulary' : route[0] === 'collections' ? 'collections' : route[0] ? 'real-life' : '';
  return `<nav class="learn-navigation" aria-label="Learn sections">${[['', 'Overview'], ['real-life', 'Situations'], ['vocabulary', 'Vocabulary'], ['collections', 'My Collections']].map(([path, title]) => `<a href="${ROOT}${path ? '/' + path : ''}"${path === selected ? ' aria-current="page"' : ''}>${title}</a>`).join('')}</nav>`;
}
function hub() {
  const s = learnState(), due = learnDue().length;
  return `${heading('Learn', 'A little German for the life you live.')}
    ${(s.resume || due) ? `<section class="learn-resume"><div><span class="learn-eyebrow">${due ? 'Ready for another look' : 'Pick up where you left off'}</span><h2>${due ? `${due} ${due === 1 ? 'item' : 'items'} ready to review` : esc(s.resume.label)}</h2><p>${due ? 'A short recall session with the material you have practised here.' : 'Return to your last pack in Learn.'}</p></div>${link(due ? ROOT + '/review' : s.resume.href, due ? 'Review now' : 'Continue', true)}</section>` : ''}
    <div class="learn-hub-grid">
      <a class="learn-hub-card learn-situations-card" href="${ROOT}/real-life"><span class="learn-card-icon">${icon('situation')}</span><span class="learn-eyebrow">For everyday conversations</span><h2>Real-life German</h2><p>Find the words for a journey, a new job or a conversation with a friend.</p><div class="learn-tags">${['Phrases', 'Dialogue', 'Story'].map(pill).join('')}</div><span class="learn-card-action">Explore ${LEARN_PACKS.size} situations ${icon('arrow')}</span></a>
      <a class="learn-hub-card" href="${ROOT}/vocabulary"><span class="learn-card-icon">${icon('words')}</span><span class="learn-eyebrow">Build your vocabulary</span><h2>Useful words, by topic</h2><p>Choose a word set, listen to the German and test what you remember.</p><div class="learn-tags">${LEARN_LEVELS.map(pill).join('')}</div><span class="learn-card-action">Browse ${LEARN_DECKS.length} word sets ${icon('arrow')}</span></a>
      <a class="learn-hub-card learn-collection-card" href="${ROOT}/collections"><span class="learn-card-icon">${icon('saved')}</span><div><h2>My Collections</h2><p>Your saved packs and the things you want to say.</p><span class="learn-note">${s.collections.length} saved ${s.collections.length === 1 ? 'collection' : 'collections'} · on this browser</span></div>${icon('arrow')}</a>
    </div>${s.favorites.length ? `<div class="learn-actions learn-favorites-link">${link(ROOT + '/favorites', `Practise favorites (${s.favorites.length})`)}</div>` : ''}<aside class="learn-community">${icon('community')}<div><strong>Community packs</strong><span>Sharing and discovery are planned for a later update.</span></div><span class="learn-pill">Coming later</span></aside>`;
}
function filters(levels, groups = false) {
  const p = query();
  return `<div class="learn-filters"><label class="learn-search">Search<input type="search" data-learn-search placeholder="${groups ? 'Try travel, work or family…' : 'Find a word set…'}" value="${esc(p.get('q') || '')}"></label><label>Level<select data-learn-level><option value="">All levels</option>${levels.map(level => `<option${p.get('level') === level ? ' selected' : ''}>${level}</option>`).join('')}</select></label>${groups ? `<label>Topic<select data-learn-topic><option value="">All topics</option>${LEARN_GROUPS.map(group => `<option value="${group.id}"${p.get('topic') === group.id ? ' selected' : ''}>${esc(group.title)}</option>`).join('')}</select></label>` : ''}</div>`;
}
function directory(kind) {
  const words = kind === 'vocabulary';
  const rows = words ? LEARN_DECKS.map(deck => ({ ...deck, href: `${ROOT}/vocabulary/${deck.id}`, count: `${deck.vocab.length} words`, topic: '' })) : [...LEARN_PACKS.values()].map(pack => ({ ...pack, href: learnPackHref(pack), count: `${Object.values(pack.sections).flat().length} lines`, topic: pack.group.id }));
  return `${heading(words ? 'Vocabulary Builder' : 'Real-life German', words ? 'Choose a topic. Learn the words. Make them yours.' : 'Choose a situation, preview the German, then give it a go.')}
    ${filters(words ? LEARN_LEVELS : LEARN_LEVELS.slice(0, 4), !words)}<p class="learn-result-count" data-learn-count role="status"></p><div class="learn-catalog">${rows.map(row => `<a class="learn-catalog-card" href="${row.href}" data-learn-row data-level="${row.level}" data-topic="${row.topic}"><div class="learn-card-top">${pill(row.level)}<small>${row.count}</small></div><h2>${esc(row.title)}</h2><p>${esc(row.summary)}</p><span class="learn-card-action">${words ? 'Open word set' : esc(row.group.title)} ${icon('arrow')}</span></a>`).join('')}</div><div class="learn-empty" data-learn-empty hidden><h2>No matches this time</h2><p>Try another topic or level, or clear your search.</p><button class="learn-button" type="button" data-learn-clear>Clear filters</button></div>`;
}
function packPage(pack) {
  const part = Object.hasOwn(LEARN_SECTIONS, query().get('part')) ? query().get('part') : 'phrases';
  const lines = pack.sections[part], saved = learnState().collections.find(c => c.source === pack.id);
  return `${crumb(['Learn', ROOT], ['Situations', ROOT + '/real-life'])}<div class="learn-pack-heading">${pill(pack.level)}<span class="learn-eyebrow">${esc(pack.group.title)}</span>${heading(pack.title, pack.summary)}<span class="learn-note">${Object.values(pack.sections).flat().length} lines · about 5 minutes</span></div>
    <div class="learn-section-toolbar"><nav class="learn-segments" aria-label="Pack sections">${Object.entries(LEARN_SECTIONS).map(([id, title]) => `<a href="${learnPackHref(pack, id)}"${id === part ? ' aria-current="page"' : ''}>${title}</a>`).join('')}</nav>${saved ? link(`${ROOT}/collections/${saved.id}`, 'View saved pack') : `<button type="button" class="learn-button" data-learn-save-pack="${pack.id}">${icon('saved')} Save pack</button>`}</div>
    ${linesMarkup(lines)}<div class="learn-practice-choices">${Object.entries(modes).map(([mode, title]) => link(`${learnPackHref(pack, part)}${part === 'phrases' ? '?' : '&'}practice=${mode}`, title, mode === 'listen')).join('')}</div><p class="learn-note">Listen for the rhythm, recall the German from English, or put a sentence together.</p>`;
}
function vocabularyPage(deck) {
  return `${crumb(['Learn', ROOT], ['Vocabulary', ROOT + '/vocabulary'])}<div class="learn-pack-heading">${pill(deck.level)}${heading(deck.title, deck.summary)}<span class="learn-note">${deck.vocab.length} words</span></div>${linesMarkup(deck.vocab)}${link(`${ROOT}/vocabulary/${deck.id}?practice=recall`, 'Practise these words', true)}`;
}
function collectionForm(collection) {
  return `${crumb(['Learn', ROOT], ['My Collections', ROOT + '/collections'])}${heading(collection ? 'Edit collection' : 'Create a collection', 'Write your own lines or paste German–English pairs.')}
    <form class="learn-form" data-learn-collection-form data-id="${esc(collection?.id || '')}"><label>Name<input name="name" required maxlength="80" value="${esc(collection?.name || '')}" placeholder="Things I want to say"></label><label>German and English<textarea name="pairs" required rows="9" placeholder="Guten Morgen! | Good morning!&#10;Wie geht es dir? | How are you?">${esc(collection?.lines.map(line => `${line.de} | ${line.en}`).join('\n') || '')}</textarea></label><p class="learn-note">One pair per line: German | English. Pasted tab-separated columns work too. Up to 200 lines.</p><p class="learn-error" data-learn-form-error role="alert"></p><div class="learn-actions"><button class="learn-button learn-primary" type="submit">Save collection</button>${link(collection ? `${ROOT}/collections/${collection.id}` : ROOT + '/collections', 'Cancel')}</div></form>`;
}
function collectionsPage(id) {
  const s = learnState(), collection = s.collections.find(c => c.id === id);
  if (id === 'new' || (collection && query().has('edit'))) return collectionForm(collection);
  if (collection) return `${crumb(['Learn', ROOT], ['My Collections', ROOT + '/collections'])}${heading(collection.name, `${collection.lines.length} lines · saved on this browser`)}<div class="learn-actions">${link(`${ROOT}/collections/${id}?practice=listen`, 'Listen & repeat', true)}${link(`${ROOT}/collections/${id}?practice=recall`, 'Active recall')}${link(`${ROOT}/collections/${id}?edit=1`, 'Edit collection')}<button type="button" class="learn-button learn-delete" data-learn-delete="${esc(id)}">Delete</button></div>${linesMarkup(collection.lines)}`;
  if (id) return unavailable();
  return `${heading('My Collections', 'Keep the German you want to come back to.')}<div class="learn-section-toolbar">${link(ROOT + '/collections/new', 'Create or import', true)}<span class="learn-note">Saved privately on this browser. Device sync is not enabled.</span></div>${s.collections.length ? `<div class="learn-catalog">${s.collections.map(c => `<a class="learn-catalog-card" href="${ROOT}/collections/${esc(c.id)}"><span class="learn-card-icon">${icon('saved')}</span><h2>${esc(c.name)}</h2><p>${c.lines.length} lines · ${c.source ? 'Saved practice pack' : 'Your own German'}</p><span class="learn-card-action">Open collection ${icon('arrow')}</span></a>`).join('')}</div>` : `<div class="learn-empty"><span class="learn-card-icon">${icon('saved')}</span><h2>A place for your German</h2><p>Save a situation pack, or start with a few sentences you want to use in real life.</p>${link(ROOT + '/real-life', 'Explore situations')}</div>`}`;
}
function unavailable() { return `${heading('This item is unavailable', 'Choose another set from Learn.')}${link(ROOT, 'Back to Learn', true)}`; }
function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy;
}
function startSession(lines, label, back, mode) {
  session = { lines: learnState().settings.order === 'shuffle' ? shuffle(lines) : [...lines], label, back, mode: Object.hasOwn(modes, mode) ? mode : 'recall', index: 0, revealed: false, rating: 0, picked: [], options: [], checked: false, correct: false, rated: 0, token: 0 };
  if (!lines.length) return;
  learnState().resume = { label, href: back }; saveLearn();
  prepareItem();
}
function prepareItem() {
  session.revealed = session.mode === 'listen'; session.rating = 0; session.checked = false; session.picked = [];
  session.options = shuffle((session.lines[session.index]?.de.match(/\S+/g) || []).map((word, id) => ({ word, id })));
}
function settingsPanel() {
  const s = learnState().settings;
  return `<details class="learn-settings"><summary>Practice options</summary><div class="learn-settings-grid"><label><input type="checkbox" data-learn-setting="translation"${s.translation ? ' checked' : ''}> Show translation in listening</label><label><input type="checkbox" data-learn-setting="dual"${s.dual ? ' checked' : ''}> English audio before German</label><label>Repetitions<select data-learn-setting="repeat">${[1, 2, 3].map(n => `<option value="${n}"${s.repeat == n ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label>Pause between repeats<select data-learn-setting="pause">${[0, 1, 2, 3, 4].map(n => `<option value="${n}"${s.pause == n ? ' selected' : ''}>${n} seconds</option>`).join('')}</select></label><label>Text size<select data-learn-setting="size"><option value="normal"${s.size === 'normal' ? ' selected' : ''}>Standard</option><option value="large"${s.size === 'large' ? ' selected' : ''}>Large</option></select></label><label>Order for the next session<select data-learn-setting="order"><option value="original"${s.order === 'original' ? ' selected' : ''}>Original</option><option value="shuffle"${s.order === 'shuffle' ? ' selected' : ''}>Shuffled</option></select></label></div><p class="learn-note">Playback: ${audioPlaybackSpeed()}× · follows your website audio speed in Settings.</p></details>`;
}
function playerPage() {
  const s = session, item = s.lines[s.index], settings = learnState().settings;
  if (!item) return `<div class="learn-complete"><span class="learn-card-icon">✓</span><span class="learn-eyebrow">Session complete</span>${heading('A little more German, yours.', `${s.lines.length} items practised in ${modes[s.mode].toLowerCase()}.`)}<p>${s.mode === 'build' ? 'Try active recall next to say the German without word tiles.' : 'Your confidence ratings will guide review in Learn.'}</p><div class="learn-actions">${link(s.back, 'Back to pack', true)}<button class="learn-button" type="button" data-learn-restart>Practise again</button></div></div>`;
  const record = learnState().reviews[item.id]?.[s.mode === 'listen' ? 'listen' : 'recall'];
  return `${crumb(['Learn', ROOT], [s.label, s.back])}<div class="learn-player-head"><div><span class="learn-eyebrow">${esc(s.label)}</span><h1>${modes[s.mode]}</h1></div><span>${s.index + 1} / ${s.lines.length}</span></div><progress class="learn-progress" max="${s.lines.length}" value="${s.index}">${s.index} of ${s.lines.length}</progress>
    <nav class="learn-segments learn-mode-switch" aria-label="Practice mode">${Object.entries(modes).map(([id, title]) => `<button type="button" data-learn-mode="${id}" aria-pressed="${s.mode === id}">${title}</button>`).join('')}</nav>
    <section class="learn-player-card${settings.size === 'large' ? ' learn-large-text' : ''}"><div class="learn-player-card-top"><span class="learn-eyebrow">${s.mode === 'listen' ? 'Listen, then say it aloud' : s.mode === 'recall' ? 'How would you say this in German?' : 'Put the German words in order'}</span>${favorite(item)}</div>
      ${s.mode === 'listen' ? `<h2 lang="de">${esc(item.de)}</h2>${settings.translation ? `<p lang="en">${esc(item.en)}</p>` : ''}` : `<h2 lang="en">${esc(item.en)}</h2>`}
      ${s.mode === 'build' ? `<div class="learn-answer" aria-label="Your sentence">${s.picked.length ? s.picked.map(id => `<button type="button" data-learn-unpick="${id}"${s.checked ? ' disabled' : ''}>${esc(s.options.find(t => t.id === id).word)}</button>`).join('') : '<span>Tap words below to build your answer</span>'}</div><div class="learn-word-bank">${s.options.map(t => `<button type="button" data-learn-pick="${t.id}"${s.picked.includes(t.id) || s.checked ? ' disabled' : ''}>${esc(t.word)}</button>`).join('')}</div>${s.checked ? `<p class="${s.correct ? 'learn-success' : 'learn-error'}" role="status">${s.correct ? 'That’s right.' : `Compare your answer: ${esc(item.de)}`}</p>` : `<button class="learn-button learn-primary" type="button" data-learn-check${s.picked.length === s.options.length ? '' : ' disabled'}>Check sentence</button>`}` : ''}
      ${s.mode === 'recall' ? s.revealed ? `<div class="learn-revealed" lang="de">${esc(item.de)}</div>` : '<button type="button" class="learn-button learn-primary learn-reveal" data-learn-reveal>Reveal German</button>' : ''}
      ${(s.mode === 'listen' || s.revealed || s.checked) ? `<div class="learn-playback">${playButton(item)}<span>Listen in German</span></div>` : ''}
    </section>
    ${(s.mode !== 'build' && s.revealed) ? `<fieldset class="learn-ratings"><legend>${s.mode === 'listen' ? 'How easily could you repeat it?' : 'How well did you remember it?'}</legend><div>${[1, 2, 3, 4, 5].map(n => `<button type="button" data-learn-rate="${n}" aria-label="${n} of 5 confidence" aria-pressed="${s.rating === n}">${n}</button>`).join('')}</div><span class="learn-note">1 · need practice <span>5 · feels easy</span>${record ? ` · previous: ${record.rating}/5` : ''}</span></fieldset>` : ''}
    <div class="learn-player-footer"><a href="${esc(s.back)}">End session</a><button class="learn-button learn-primary" type="button" data-learn-next${s.mode === 'build' ? s.checked ? '' : ' disabled' : s.rating ? '' : ' disabled'}>${s.index + 1 === s.lines.length ? 'Finish session' : 'Next'}${icon('arrow')}</button></div>${settingsPanel()}`;
}
function resolvePage() {
  const [page, id] = route, practice = query().get('practice');
  if (!page) return hub();
  if (page === 'review' || page === 'favorites') {
    const lines = page === 'review' ? learnDue().slice(0, 20) : [...allLearnLines().values()].filter(line => learnState().favorites.includes(line.id));
    if (!session) startSession(lines, page === 'review' ? 'Learn review' : 'Your favorites', ROOT, 'recall');
    return session?.lines.length ? playerPage() : `${heading('You’re all caught up', 'Explore a new situation or return when more items are due.')}${link(ROOT, 'Back to Learn', true)}`;
  }
  const candidate = LEARN_PACKS.get(id);
  const pack = page === 'situation' || candidate?.group.id === page ? candidate : null;
  const deck = page === 'vocabulary' && LEARN_DECKS.find(d => d.id === id);
  const collection = page === 'collections' && learnState().collections.find(c => c.id === id);
  if (practice && (pack || deck || collection)) {
    const part = Object.hasOwn(LEARN_SECTIONS, query().get('part')) ? query().get('part') : 'phrases';
    if (!session) startSession(pack ? pack.sections[part] : deck ? deck.vocab : collection.lines, pack?.title || deck?.title || collection.name, pack ? learnPackHref(pack, part) : `${ROOT}/${page}/${id}`, practice);
    return playerPage();
  }
  if (pack) return packPage(pack);
  if (page === 'situation') return unavailable();
  if (page === 'vocabulary') return id ? deck ? vocabularyPage(deck) : unavailable() : directory(page);
  if (page === 'real-life') return directory(page);
  if (page === 'collections') return collectionsPage(id);
  return unavailable();
}
function content() {
  const page = loadError ? `${heading('Learn couldn’t load', loadError)}<button type="button" class="learn-button" data-learn-retry>Try again</button>` : !learnReady ? '<p class="learn-loading" role="status">Getting Learn ready…</p>' : resolvePage();
  return `${session ? '' : navigation()}${page}<p class="learn-save-status" data-learn-save-status role="status">${!learnStorageAvailable ? 'Browser storage is unavailable. Your changes will last only for this visit.' : ''}</p>`;
}
export function render(params = []) {
  route = params; session = null;
  return `<section class="learn-page" aria-label="Learn">${content()}</section>`;
}
function repaint(selector) {
  const root = document.querySelector('.learn-page');
  if (!root) return;
  root.innerHTML = content(); bind();
  if (selector) root.querySelector(selector)?.focus({ preventScroll: true });
}
export async function mount() {
  const id = ++mountId;
  if (!learnReady) try { await loadLearnContent(); loadError = ''; } catch (error) { loadError = error.message; }
  if (id !== mountId || !document.querySelector('.learn-page')) return;
  repaint();
}
function bind() {
  const root = document.querySelector('.learn-page');
  const search = root.querySelector('[data-learn-search]'), level = root.querySelector('[data-learn-level]'), topic = root.querySelector('[data-learn-topic]');
  if (search) {
    const rows = [...root.querySelectorAll('[data-learn-row]')];
    const filter = () => {
      rows.forEach(row => { row.hidden = !row.textContent.toLocaleLowerCase().includes(search.value.trim().toLocaleLowerCase()) || !!level.value && row.dataset.level !== level.value || !!topic?.value && row.dataset.topic !== topic.value; });
      const count = rows.filter(row => !row.hidden).length;
      root.querySelector('[data-learn-count]').textContent = `${count} ${route[0] === 'vocabulary' ? count === 1 ? 'word set' : 'word sets' : count === 1 ? 'situation' : 'situations'}`;
      root.querySelector('[data-learn-empty]').hidden = count !== 0;
    };
    search.addEventListener('input', filter); level.addEventListener('change', filter); topic?.addEventListener('change', filter); filter();
  }
  root.querySelector('[data-learn-collection-form]')?.addEventListener('submit', event => {
    event.preventDefault(); const form = event.currentTarget;
    try { const id = putLearnCollection(form.elements.name.value, form.elements.pairs.value, form.dataset.id); location.hash = `${ROOT}/collections/${id}`; }
    catch (error) { root.querySelector('[data-learn-form-error]').textContent = error.message; }
  });
  root.querySelectorAll('[data-learn-setting]').forEach(input => input.addEventListener('change', () => {
    const key = input.dataset.learnSetting, value = input.type === 'checkbox' ? input.checked : ['repeat', 'pause'].includes(key) ? Number(input.value) : input.value;
    learnState().settings[key] = value; saveLearn();
    root.querySelector('[data-learn-save-status]').textContent = learnStorageAvailable ? '' : 'Browser storage is unavailable. Your changes will last only for this visit.';
    if (key === 'translation' || key === 'size') {
      repaint('summary'); root.querySelector('details')?.setAttribute('open', '');
    }
  }));
}
export async function onClick(_event, button) {
  if (!button || !button.closest('.learn-page')) return;
  const d = button.dataset;
  if (d.learnPlay) {
    const item = allLearnLines().get(d.learnPlay); if (!item) return;
    const request = ++audioRequest;
    const token = session ? ++session.token : 0, current = session, s = learnState().settings;
    if (s.dual && item.en) {
      const played = await playLearnLine(item.en, { language: 'en', button });
      if (!played || request !== audioRequest || !button.isConnected || current !== session || current && token !== current.token) return;
    }
    await playLearnLine(item.de, { button, repeat: s.repeat, pause: s.pause }); return;
  }
  if (d.learnFavorite) { toggleLearnFavorite(d.learnFavorite); button.setAttribute('aria-pressed', String(learnState().favorites.includes(d.learnFavorite))); document.querySelector('[data-learn-save-status]').textContent = learnStorageAvailable ? '' : 'Browser storage is unavailable. Your changes will last only for this visit.'; return; }
  if (d.learnSavePack) { const id = saveLearnPack(LEARN_PACKS.get(d.learnSavePack)); repaint(); document.querySelector(`[href="${ROOT}/collections/${id}"]`)?.focus(); return; }
  if (d.learnDelete) { if (confirm('Delete this Learn collection from this browser?')) { deleteLearnCollection(d.learnDelete); location.hash = ROOT + '/collections'; } return; }
  if (d.learnRetry !== undefined) { loadError = ''; mount(); return; }
  if (d.learnClear !== undefined) { document.querySelectorAll('[data-learn-search], [data-learn-level], [data-learn-topic]').forEach(input => { input.value = ''; input.dispatchEvent(new Event('input')); input.dispatchEvent(new Event('change')); }); return; }
  if (!session) return;
  const s = session;
  if (d.learnMode) { stopLearnAudio(); s.token++; s.mode = d.learnMode; prepareItem(); repaint('[data-learn-mode][aria-pressed="true"]'); }
  else if (d.learnReveal !== undefined) { s.revealed = true; repaint('[data-learn-rate="1"]'); }
  else if (d.learnRate) { s.rating = Number(d.learnRate); repaint(`[data-learn-rate="${s.rating}"]`); }
  else if (d.learnPick !== undefined) { const id = Number(d.learnPick); if (!s.checked && !s.picked.includes(id)) s.picked.push(id); repaint(s.picked.length === s.options.length ? '[data-learn-check]' : '[data-learn-pick]:not(:disabled)'); }
  else if (d.learnUnpick !== undefined) { if (!s.checked) s.picked = s.picked.filter(id => id !== Number(d.learnUnpick)); repaint('[data-learn-pick]:not(:disabled)'); }
  else if (d.learnCheck !== undefined) { s.correct = s.picked.map(id => s.options.find(t => t.id === id).word).join(' ') === s.lines[s.index].de.trim().replace(/\s+/g, ' '); s.checked = true; repaint('[data-learn-next]'); }
  else if (d.learnNext !== undefined && (s.mode === 'build' ? s.checked : s.rating)) {
    stopLearnAudio(); s.token++;
    if (s.mode !== 'build') { rateLearn(s.lines[s.index].id, s.mode === 'listen' ? 'listen' : 'recall', s.rating); s.rated++; }
    s.index++; prepareItem(); repaint('[data-learn-mode][aria-pressed="true"]');
  } else if (d.learnRestart !== undefined) { s.index = 0; prepareItem(); repaint(); }
}
export function unmount() { mountId++; audioRequest++; if (session) session.token++; stopLearnAudio(); session = null; }
export function teacherContext() { return { label: session?.label || 'Learn', text: session?.lines[session.index]?.de || document.querySelector('.learn-page')?.innerText.slice(0, 5000) || '' }; }
