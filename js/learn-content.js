// Loaded only when Learn is opened. Nothing is registered with the course or Flashcards.
export const LEARN_GROUPS = [];
export const LEARN_PACKS = new Map();
export const LEARN_SENTENCES = new Map();
export const LEARN_DECKS = [];
export const LEARN_LEVELS = ["A1", "A2", "B1", "B2", "C1"];
export const LEARN_SECTIONS = { phrases: "Phrases", dialogue: "Dialogue", story: "Story" };

let pending;
export let learnReady = false;
export async function loadLearnContent() {
  if (learnReady) return;
  if (!pending) pending = Promise.all(["learn-situations.json", "learn-vocabulary.json"].map(async file => {
    const response = await fetch(new URL(`../data/${file}`, import.meta.url));
    if (!response.ok) throw new Error("Learn couldn't load. Please try again.");
    return response.json();
  })).then(([groups, decks]) => {
  for (const group of groups) {
    LEARN_GROUPS.push(group);
    for (const pack of group.packs) {
      pack.group = group;
      LEARN_PACKS.set(pack.id, pack);
      for (const items of Object.values(pack.sections)) {
        for (const item of items) {
          item.id = `learn-${pack.id}-${item.id}`;
          LEARN_SENTENCES.set(item.id, item);
        }
      }
    }
  }
  for (const deck of decks) {
    deck.vocab.forEach((word, index) => { word.id = `learn-word-${deck.id}-${index}`; });
    LEARN_DECKS.push(deck);
  }
    learnReady = true;
  }).catch(error => { pending = null; throw error; });
  return pending;
}

export const learnPackHref = (pack, section = "phrases") =>
  `#/learn/situation/${pack.id}${section === "phrases" ? "" : `?part=${section}`}`;
