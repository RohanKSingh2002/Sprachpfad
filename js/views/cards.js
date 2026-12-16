// Flashcards: tap to flip, swipe right (or press →) if you knew it, left (←) to see it again.
//
// Every answer feeds the review queue (state.js): a word you knew comes back after 1, 3, 7, 14 and
// then 30 days, a word you missed comes back today. The "Due today" deck is what the queue wants to
// see now, and each of its cards says why it is back. "New words" is today's ten words from the
// level's topics; once answered they join the queue too.

import { LEVELS, SETS, WORDS, isFlashcardSet, pluralText, setLabel, wordsOfLevel } from "../content.js";
import {
  addedToday,
  currentLevel,
  dueCount,
  dueWords,
  isStudyPinned,
  knownIn,
  NEW_PER_DAY,
  nextDue,
  nextTopic,
  rateWord,
  reviewOf,
  toggleStudyPin,
  wordsToLearn,
} from "../state.js";
import { speakerButton } from "../ui/audio.js";
import { updateDueBadges } from "../ui/duebadge.js";
import { tilt } from "../ui/effects.js?v=20261113-polish1";
import { SPEAKER_ICON } from "../ui/icons.js";
import { Draggable, enter, gsap, motionOK } from "../ui/motion.js?v=20261113-polish1";
import { daysBetween, esc, shuffle, todayKey } from "../utils.js";
import { refreshInterface } from "../study-language.js";
import { currentGuide, guidedContinue, guidedWords } from "../guided-study.js";
import { lessonsEnabled } from "../site-features.js";
import { breadcrumb } from "./shared.js";

let scope = null; // the chosen deck, see deckScope()
let guide = null;
let deck = []; // cards still to go
let deckWords = []; // every word in the chosen deck
let pos = 0;
let lastDrag = 0;
let deciding = false;
let focusNext = false; // give the next card keyboard focus once it's dealt
let focusDeckMenu = false;
let drag = null;
let stopTilt = null;

const unique = (words) => words.filter((w, i) => words.indexOf(w) === i);
const isStudyMode = value => value === "due" || value === "new";

/**
 * The level picker uses one level or a comma-separated list. Review, new-word and lesson links
 * keep their own decks. Older links can use ?l=all or a bare A1 lesson number.
 */
function deckScope() {
  let v = new URLSearchParams(location.hash.split("?")[1] || "").get("l") || "";
  if (/^\d+$/.test(v)) v = `a1-${v}`;
  if (v === "due") return { due: true };
  if (v === "new") {
    const level = currentLevel();
    return { fresh: true, level, words: wordsToLearn(level) };
  }
  const set = SETS.get(v);
  if (isFlashcardSet(set)) return { words: unique(set.vocab.map((w) => w.de)), level: set.level, set };
  const ids = v.split(",");
  const selected = v === "all" ? LEVELS : LEVELS.filter(level => ids.includes(level.id));
  const levels = selected.length ? selected : [set?.level || currentLevel()];
  return { levels, level: levels[0], words: levels.flatMap(wordsOfLevel) };
}

function deckPicker() {
  const levels = scope.levels || [];
  const selected = scope.due ? "Due today" : scope.fresh ? "New words" : levels.map(level => level.name).join(" + ");
  const options = [
    ["due", "Due today", scope.due, dueCount()],
    ["new", "New words", scope.fresh, scope.fresh ? scope.words.length : wordsToLearn(currentLevel()).length],
    ...LEVELS.map(level => [level.id, level.name, levels.includes(level)]),
  ];
  const rows = options.map(([id, label, checked, count]) => `<label class="cards-deck-option">
    <input type="checkbox" name="deck-option" value="${id}"${checked ? " checked" : ""}><span>${esc(label)}</span>${count === undefined ? "" : `<small class="num muted">${count}</small>`}
  </label>`).join("");
  return `<details class="cards-level-picker" id="deck-level-picker">
    <summary class="btn ghost" id="deck-level-summary"><span class="cards-deck-label">Deck</span><b>${selected || "Choose a deck"}</b></summary>
    <div class="panel cards-level-panel">
      <p id="deck-picker-hint" class="muted small">Choose a study mode or combine levels.</p>
      <fieldset aria-describedby="deck-picker-hint"><legend class="sr">Deck options</legend>${rows}</fieldset>
      <button class="btn small" type="button" data-apply-deck${selected ? "" : " disabled"}>Apply</button>
    </div>
  </details>`;
}

function buildDeck() {
  if (scope.due) deck = (guide ? guidedWords() : dueWords()).map((w) => WORDS.get(w)); // most urgent first
  else if (scope.fresh) deck = scope.words.map((w) => WORDS.get(w)); // in topic order
  else deck = shuffle(scope.words.map((w) => WORDS.get(w)));
  deckWords = deck.map(card => card.de);
  pos = 0;
}

/** The topic a word is new from (for the "New words" deck): the first of the level's topics that has it. */
const topicOf = (word) => scope.level.topics.find(t => isFlashcardSet(t) && t.vocab.some(w => w.de === word));

/** Why a card is in the deck, shown on its front: { text, kind: "new" | "missed" | "seen" }, or null. */
function reason(word) {
  if (scope.fresh) return { text: `New: ${topicOf(word)?.title ?? scope.level.name}`, kind: "new" };
  if (!scope.due) return null;
  const r = reviewOf(word);
  if (!r || !r.seen) {
    if (r?.box) return { text: "Marked known before", kind: "seen" };
    const from = SETS.get(r?.from) || WORDS.get(word).from;
    return { text: `New from ${setLabel(from)}`, kind: "new" };
  }
  if (r.missed) return { text: "Missed last time", kind: "missed" };
  const days = daysBetween(r.seen, todayKey());
  return { text: days === 1 ? "Last seen yesterday" : `Last seen ${days} days ago`, kind: "seen" };
}

/** "tomorrow", "in 3 days" */
function whenDue(date) {
  const days = daysBetween(todayKey(), date);
  return days === 1 ? "tomorrow" : `in ${days} days`;
}

function intro() {
  if (guide) return "Guided session · Review each word once. Missed words stay in your review queue.";
  if (scope.due) {
    return `Words come back just before you'd forget them: after 1, 3, 7, 14 and 30 days when you know them, the same day when you don't. Due now: <b class="num" id="dueNum">${deck.length}</b>.`;
  }
  if (scope.fresh) {
    return `Up to ${NEW_PER_DAY} new words a day ${lessonsEnabled && scope.level.course ? "from your current module and earlier vocabulary gaps" : `from the ${scope.level.name} topics`}. Once you answer a card, the word joins your review queue. New words left today: <b class="num" id="newNum">${deck.length}</b>.`;
  }
  return scope.set ? esc(scope.set.title) : "";
}

/** Every word of a topic deck (or today's new words) with its plural and example, to read or hear. */
function wordList() {
  if (!scope.set && !scope.fresh) return "";
  if (!deck.length) return "";
  const rows = deck
    .map((w) => {
      const pl = pluralText(w);
      const forms = (pl ? `<span class="pl"${w.pl.length > 2 ? ' lang="de"' : ""}>${esc(pl)}</span>` : "") + (w.forms ? `<span class="pl" lang="de">${esc(w.forms)}</span>` : "");
      const ex = w.ex
        ? `<div class="wl-ex">${speakerButton(w.ex.de)}<div><div class="de-line" lang="de">${esc(w.ex.de)}</div><div class="en-line">${esc(w.ex.en)}</div></div></div>`
        : "";
      return `<li><div class="wl-word">${speakerButton(w.de)}<div><b lang="de">${esc(w.de)}</b>${forms}</div><span class="wl-en">${esc(w.en)}</span></div>${ex}</li>`;
    })
    .join("");
  const label = scope.fresh ? "New words in this round" : `All ${deck.length} words in this round`;
  return `<details class="word-list"><summary>${label}</summary><ul>${rows}</ul></details>`;
}

export function render() {
  guide = currentGuide();
  scope = deckScope();
  buildDeck();
  const home = scope.level || currentLevel();
  const description = intro();
  return `
  ${scope.levels?.length > 1 ? '<nav class="crumb" aria-label="Breadcrumb"><a href="#/">Home</a> <span aria-hidden="true">/</span> Flashcards</nav>' : breadcrumb(home, "Flashcards")}
  <div class="cards-head">
    <h1>Flashcards</h1>
    ${guide ? "" : `<div class="cards-deck-picker">
    ${deckPicker()}${scope.set?.kind === "topic" ? `<button class="link-btn" type="button" data-pin-topic aria-pressed="${isStudyPinned(scope.set.key)}">${isStudyPinned(scope.set.key) ? "★ Topic favorited" : "☆ Favorite topic"}</button>` : ""}</div>`}
    ${description ? `<p class="muted">${description}</p>` : ""}
  </div>
  <div class="deck" id="deckbox"></div>
  <div class="card-actions" id="cardActions">
    <button class="btn ghost" type="button" data-again>${guide ? "Review later" : "Again"}</button>
    <button class="spk big" type="button" id="cardSay" data-say="" aria-label="Play audio">${SPEAKER_ICON}</button>
    <button class="btn" type="button" data-known>I knew it</button>
  </div>
  <div class="meter" aria-hidden="true"><i id="cardMeter"></i></div>
  <p class="muted center small num" id="cardCount" style="margin-top:10px"></p>
  <p class="muted center small" id="cardHint">${guide ? "Swipe right if you knew it, left to review it later." : "Swipe right if you knew it, left to see it again. With the card selected, the arrow keys work too."}</p>
  ${wordList()}`;
}

/** What to show when the deck is empty. */
function emptyPanel() {
  const panel = (title, text, links) =>
    `<div class="panel center"><h2 class="h3">${title}</h2><p class="center">${text}</p>${links}</div>`;
  if (guide) return panel(deckWords.length ? "Word review complete" : "Nothing due right now",
    deckWords.length ? `You reviewed ${deckWords.length} ${deckWords.length === 1 ? "word" : "words"}.` : "Continue with the next activity.",
    guidedContinue(guide));
  if (scope.fresh) {
    const level = scope.level;
    const topic = nextTopic(level);
    const due = dueCount();
    const review = due ? `<a class="btn" href="#/karten?l=due">Review ${due} ${due === 1 ? "word" : "words"}</a>` : "";
    const moduleAvailable = lessonsEnabled && level.course;
    if (!topic) {
      return panel(
        moduleAvailable ? 'Module vocabulary in review' : `Every ${level.name} topic started`,
        moduleAvailable ? 'The vocabulary for your current module is in your review queue. Complete its lessons and checkpoint to bring in the next module’s words.' : `All the words from the ${level.name} topics are in your review queue.`,
        `<div class="btn-row">${review || `<a class="btn" href="#/karten?l=${level.id}">Open the ${level.name} deck</a>`}${moduleAvailable ? `<a class="btn ghost" href="#/${level.id}/roadmap">Continue your module</a>` : ''}</div>`,
      );
    }
    const more = `<a class="btn${review ? " ghost" : ""}" href="#/karten?l=${topic.key}">Keep going: ${esc(topic.title)}</a>`;
    const learned = addedToday();
    return panel(
      "That's today's new words",
      `You've met ${learned} new ${learned === 1 ? "word" : "words"} today. Tomorrow brings ten more.`,
      `<div class="btn-row">${review}${more}</div>`,
    );
  }
  if (!scope.due) {
    return panel(
      "Deck finished",
      "Every card in this deck is marked known.",
      `<button class="btn" type="button" data-reshuffle>Shuffle this deck again</button>`,
    );
  }
  const next = nextDue();
  const level = currentLevel();
  const title = deckWords.length ? "All caught up" : "Nothing due right now";
  const text = next
    ? `The next ${next.count === 1 ? "word comes" : `${next.count} words come`} back ${whenDue(next.date)}.`
    : lessonsEnabled ? "Finish a lesson or learn some new words, and they join the review queue."
      : "Learn some new words and they’ll join your review queue.";
  return panel(title, text, `<a class="btn" href="#/karten?l=${level.id}">Open the ${level.name} deck</a>`);
}

function updateCounts() {
  const due = document.getElementById("dueNum");
  if (due) due.textContent = dueCount();
  const fresh = document.getElementById("newNum");
  if (fresh) fresh.textContent = deck.length;
  const dueOption = document.querySelector('#deck option[value="due"]');
  if (dueOption) dueOption.textContent = dueLabel();
  const newOption = document.querySelector('#deck option[value="new"]');
  if (newOption) newOption.textContent = newLabel();
  updateDueBadges();
}

/** Long German words get a smaller size so they fit the card. */
function wordSize(text) {
  const longest = Math.max(...text.split(/\s+/).map((s) => s.length));
  return longest > 15 ? " xlong" : longest > 11 ? " long" : "";
}

function backFace(card) {
  const pl = pluralText(card);
  const plural = pl ? ` · <span${card.pl.length > 2 ? ' lang="de"' : ""}>${esc(pl)}</span>` : "";
  const ex = card.ex
    ? `<span class="ex"><span lang="de">${esc(card.ex.de)}</span><span class="ex-en">${esc(card.ex.en)}</span></span>`
    : "";
  const verbs = card.forms ? `<span class="verb-forms" lang="de">${esc(card.forms)}</span>` : "";
  return `<div class="face back${card.ex ? " has-ex" : ""}"><span class="word${wordSize(card.en)}" lang="en">${esc(card.en)}</span><span class="forms"><span lang="de">${esc(card.de)}</span>${plural}</span>${verbs}${ex}</div>`;
}

function drawCard() {
  const box = document.getElementById("deckbox");
  if (!box) return;
  unmount();
  deciding = false;
  const actions = document.getElementById("cardActions");
  const count = document.getElementById("cardCount");
  const meter = document.getElementById("cardMeter");
  const cleared = deckWords.length ? (deckWords.length - deck.length) / deckWords.length : 1;
  meter.style.width = `${Math.round(cleared * 100)}%`;
  if (!deck.length) {
    box.className = "deck empty";
    box.innerHTML = emptyPanel();
    enter(box.firstChild, { y: 20, scale: 0.97 });
    actions.hidden = true;
    document.getElementById("cardHint").hidden = true;
    count.textContent = "";
    if (focusNext) box.querySelector("a, button")?.focus({ preventScroll: true });
    focusNext = false;
    return;
  }
  box.className = "deck";
  actions.hidden = false;
  document.getElementById("cardHint").hidden = false;
  const index = pos % deck.length;
  const card = deck[index];
  box.classList.toggle('has-verb-forms', !!card.forms);
  const why = reason(card.de);
  const badge = why ? `<span class="why is-${why.kind}">${esc(why.text)}</span>` : "";
  const hint = !scope.due && !scope.fresh && knownIn([card.de]) ? "Marked known before" : "Tap to flip";
  box.innerHTML = `<div class="flash" id="flash" tabindex="0" role="button" aria-label="${esc(card.de)}. Press Enter to flip.">
    <span class="swipe yes" aria-hidden="true">Wusste ich</span><span class="swipe no" aria-hidden="true">Nochmal</span>
    <div class="flash-inner">
      <div class="face front">${badge}<span class="word${wordSize(card.de)}" lang="de">${esc(card.de)}</span><span class="hint">${hint}</span></div>
      ${backFace(card)}
    </div></div>`;
  const audio = document.getElementById("cardSay");
  audio.dataset.say = card.de;
  count.textContent = `${index + 1} of ${deck.length}`;
  const el = document.getElementById("flash");
  if (focusNext) el.focus({ preventScroll: true });
  focusNext = false;
  if (!motionOK()) return;
  // the next card is dealt off the top of the stack (opacity, not visibility: it may already have focus)
  gsap.from(el, { y: 12, scale: 0.985, opacity: 0, duration: 0.42, ease: "power3.out" });
  stopTilt = tilt(el, { max: 2.5, while: () => !drag?.isDragging });
  if (!Draggable) return;
  drag = Draggable.create(el, {
    type: "x",
    onDrag() {
      gsap.set(el, { rotation: this.x / 22 });
      el.classList.toggle("lean-yes", this.x > 50);
      el.classList.toggle("lean-no", this.x < -50);
    },
    onDragEnd() {
      lastDrag = Date.now();
      el.classList.remove("lean-yes", "lean-no");
      if (this.x > 110) decide(1);
      else if (this.x < -110) decide(-1);
      else gsap.to(el, { x: 0, rotation: 0, duration: 0.28, ease: "power3.out" });
    },
  })[0];
}

export function teacherContext() {
  const card = deck.length && deck[pos % deck.length];
  return card ? { label: `Flashcard · ${card.de}`, text: [card.de, card.en, card.pl, card.forms, card.ex?.de, card.ex?.en].filter(Boolean).join('\n') } : null;
}

function flipCard() {
  document.getElementById("flash")?.classList.toggle("flipped");
}

/**
 * dir 1: knew it (the card leaves this deck), dir -1: see it again (it stays, further back).
 * `focusCard` moves keyboard focus to the next card, e.g. after a mouse click on a button.
 */
function decide(dir, { focusCard = false } = {}) {
  const el = document.getElementById("flash");
  if (!el || deciding || !deck.length) return;
  deciding = true;
  focusNext = focusCard || document.activeElement === el;
  unmount();
  const done = () => {
    const index = pos % deck.length;
    rateWord(deck[index].de, dir > 0);
    if (dir > 0 || guide) {
      deck.splice(index, 1);
      pos = deck.length ? index % deck.length : 0;
    } else {
      pos++;
    }
    updateCounts();
    drawCard();
  };
  if (motionOK()) {
    gsap.to(el, {
      x: dir * Math.max(window.innerWidth * 0.6, 380),
      rotation: dir * 18,
      opacity: 0,
      duration: 0.28,
      ease: "power2.in",
      onComplete: done,
    });
  } else {
    done();
  }
}

/** Switching deck is animated by this page itself (see router.js). */
export const updatesInPlace = true;

export function mount(param, { sameKind } = {}) {
  drawCard();
  if (focusDeckMenu) document.getElementById("deck-level-summary")?.focus({ preventScroll: true });
  focusDeckMenu = false;
  if (sameKind) return;
  enter(".crumb, .cards-head > *", { y: 14, stagger: 0.06 });
  enter("#cardActions > *, .meter, #cardCount, #cardHint, .word-list", { y: 10, stagger: 0.05, delay: 0.25 });
}

export function unmount() {
  if (drag) {
    drag.kill();
    drag = null;
  }
  stopTilt?.();
  stopTilt = null;
}

export function onClick(e, button) {
  const picker = document.getElementById("deck-level-picker");
  if (picker?.open && !picker.contains(e.target)) picker.open = false;
  if (!button) {
    if (e.target.closest("#flash") && Date.now() - lastDrag > 350) flipCard();
    return;
  }
  const d = button.dataset;
  if (d.applyDeck !== undefined && picker) {
    const chosen = [...picker.querySelectorAll('[name="deck-option"]:checked')].map(input => input.value);
    const selection = chosen.find(isStudyMode) || LEVELS.filter(level => chosen.includes(level.id)).map(level => level.id).join(",");
    if (!selection) return;
    picker.open = false;
    const hash = `#/karten?l=${selection}`;
    if (hash === location.hash) document.getElementById("deck-level-summary")?.focus();
    else {
      focusDeckMenu = true;
      location.hash = hash;
    }
    return;
  }
  if (d.pinTopic !== undefined && scope.set?.kind === "topic") {
    const pinned = toggleStudyPin(scope.set.key);
    button.setAttribute("aria-pressed", String(pinned));
    button.textContent = pinned ? "★ Topic favorited" : "☆ Favorite topic";
    return;
  }
  // e.detail is 0 when a button is pressed from the keyboard: keep focus on it then
  if (d.known !== undefined) decide(1, { focusCard: e.detail > 0 });
  else if (d.again !== undefined) decide(-1, { focusCard: e.detail > 0 });
  else if (d.reshuffle !== undefined) {
    const app = document.getElementById("app");
    app.innerHTML = render();
    refreshInterface(app);
    mount();
  }
}

/** Arrow keys only steer the card when it, or the page itself, has focus, and never with Alt, Ctrl,
 *  Cmd or Shift held (Alt+← is the browser's Back). On a button, link or menu they belong to that
 *  control. */
const steersCard = (e) =>
  !(e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) &&
  (e.target === document.body || e.target.id === "app" || e.target.id === "flash");

export function onKeydown(e) {
  const picker = document.getElementById("deck-level-picker");
  if (e.key === "Escape" && picker?.open && picker.contains(e.target)) {
    e.preventDefault();
    picker.open = false;
    document.getElementById("deck-level-summary")?.focus();
    return;
  }
  if ((e.key === "Enter" || e.key === " ") && e.target.id === "flash") {
    e.preventDefault();
    flipCard();
    return;
  }
  if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && steersCard(e)) {
    e.preventDefault();
    decide(e.key === "ArrowRight" ? 1 : -1);
  }
}

export function onChange(e) {
  const input = e.target;
  if (input.name !== "deck-option") return;
  const picker = input.closest("#deck-level-picker");
  if (!picker) return;
  if (input.checked) {
    for (const other of picker.querySelectorAll('[name="deck-option"]:checked')) {
      if (other !== input && (isStudyMode(input.value) || isStudyMode(other.value))) other.checked = false;
    }
  }
  picker.querySelector("[data-apply-deck]").disabled = !picker.querySelector('[name="deck-option"]:checked');
}
