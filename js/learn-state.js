// Learn has its own device save. It never writes to the existing course/review state.
import { currentUser } from "./auth.js";
import { LEARN_SENTENCES, LEARN_DECKS } from "./learn-content.js";
let owner, state;
export let learnStorageAvailable = true;
const blank = () => ({ collections: [], reviews: {}, favorites: [], settings: {
  translation: true, repeat: 1, pause: 1, size: "normal", order: "original", dual: false,
}, resume: null });
const key = () => `sprachpfad-learn-v1:${currentUser()?.id || "guest"}`;
export function learnState() {
  if (owner === key() && state) return state;
  owner = key(); state = blank(); learnStorageAvailable = true;
  try {
    const saved = JSON.parse(localStorage.getItem(owner));
    if (saved && typeof saved === "object") {
      state.collections = Array.isArray(saved.collections) ? saved.collections.filter(c =>
        typeof c.id === "string" && typeof c.name === "string" && Array.isArray(c.lines)).map(c => ({
        id: c.id, name: c.name, source: c.source,
        lines: c.lines.filter(line => typeof line.id === "string" && typeof line.de === "string" && typeof line.en === "string"),
      })) : [];
      state.reviews = saved.reviews && typeof saved.reviews === "object" ? saved.reviews : {};
      state.favorites = Array.isArray(saved.favorites) ? saved.favorites.filter(id => typeof id === "string") : [];
      state.resume = saved.resume?.href?.startsWith("#/learn/") ? saved.resume : null;
      const options = saved.settings || {};
      state.settings = {
        translation: options.translation !== false, dual: options.dual === true,
        repeat: [1, 2, 3].includes(options.repeat) ? options.repeat : 1,
        pause: [0, 1, 2, 3, 4].includes(options.pause) ? options.pause : 1,
        size: options.size === "large" ? "large" : "normal",
        order: options.order === "shuffle" ? "shuffle" : "original",
      };
    }
  } catch { learnStorageAvailable = false; }
  return state;
}
export function saveLearn() {
  learnState();
  try { localStorage.setItem(owner, JSON.stringify(state)); learnStorageAvailable = true; }
  catch { learnStorageAvailable = false; }
  return learnStorageAvailable;
}
export const allLearnLines = () => new Map([
  ...LEARN_SENTENCES,
  ...LEARN_DECKS.flatMap(deck => deck.vocab.map(word => [word.id, word])),
  ...learnState().collections.flatMap(collection => collection.lines.map(line => [line.id, line])),
]);
export const learnDue = () => [...allLearnLines().values()].filter(line => {
  const review = learnState().reviews[line.id];
  const latest = review?.recall || review?.listen;
  return latest && latest.due <= Date.now();
});
export function rateLearn(id, mode, rating) {
  if (!allLearnLines().has(id) || !["listen", "recall"].includes(mode) || !Number.isInteger(rating) || rating < 1 || rating > 5) return false;
  const record = learnState().reviews[id] ||= {};
  record[mode] = { rating, due: Date.now() + [0, 0, 1, 2, 4, 7][rating] * 86400000 };
  saveLearn(); return true;
}
export function toggleLearnFavorite(id) {
  const s = learnState();
  s.favorites = s.favorites.includes(id) ? s.favorites.filter(value => value !== id) : [...s.favorites, id];
  saveLearn();
}
export function saveLearnPack(pack) {
  const s = learnState(), id = `pack-${pack.id}`;
  if (!s.collections.some(c => c.id === id)) {
    s.collections.push({ id, name: pack.title, source: pack.id, lines: Object.values(pack.sections).flat().map(line => ({ ...line })) });
    saveLearn();
  }
  return id;
}
export function parseLearnPairs(text) {
  return text.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map((line, index) => {
    const split = line.includes("\t") ? line.indexOf("\t") : line.indexOf(" | ");
    const width = line.includes("\t") ? 1 : 3;
    const de = line.slice(0, split).trim(), en = line.slice(split + width).trim();
    if (split < 1 || !de || !en || de.length > 500 || en.length > 500) throw new Error(`Line ${index + 1}: use German | English, with text on both sides.`);
    return { de, en };
  });
}
export function putLearnCollection(name, text, id) {
  name = name.trim();
  if (!name || name.length > 80) throw new Error("Give your collection a name (up to 80 characters).");
  const pairs = parseLearnPairs(text);
  if (!pairs.length || pairs.length > 200) throw new Error("Add between 1 and 200 German–English lines.");
  const s = learnState(), existing = s.collections.find(c => c.id === id);
  id = existing?.id || `own-${globalThis.crypto.randomUUID()}`;
  const lines = pairs.map((line, index) => {
    const original = existing?.lines[index];
    return { ...line, id: original?.de === line.de && original?.en === line.en ? original.id : `${id}-${globalThis.crypto.randomUUID()}` };
  });
  const next = { id, name, lines };
  if (existing) s.collections[s.collections.indexOf(existing)] = next;
  else s.collections.push(next);
  saveLearn(); return id;
}
export function deleteLearnCollection(id) {
  const s = learnState();
  s.collections = s.collections.filter(c => c.id !== id);
  saveLearn();
}
