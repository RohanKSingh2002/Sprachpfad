// Learn recordings are kept apart from the main course audio manifest.
import { audioPlaybackSpeed } from "./state.js";
import { clipId, speak, stopAudio, liveGermanAvailable } from "./ui/audio.js";
let player, pending, resolvePlayback, activeButton, generation = 0;
const clips = () => pending ||= fetch(new URL("../audio/learn/index.json", import.meta.url))
  .then(response => response.ok ? response.json() : { clips: [] }).then(data => new Set(data.clips)).catch(() => new Set());
export function stopLearnAudio() {
  generation++;
  activeButton?.classList.remove("is-playing"); activeButton = null;
  if (player) { player.pause(); player = null; }
  resolvePlayback?.(false); resolvePlayback = null;
  stopAudio();
}
export async function playLearnLine(text, { language = "de", button, repeat = 1, pause = 1 } = {}) {
  stopLearnAudio();
  const run = generation;
  const [available, live] = await Promise.all([clips(), language === "de" ? liveGermanAvailable() : false]);
  if (run !== generation) return false;
  activeButton = button;
  button?.classList.add("is-playing");
  let played = false;
  try {
    for (let i = 0; i < Math.min(3, Math.max(1, repeat)); i++) {
      if (run !== generation) return false;
      const id = clipId(text);
      if (language === "de" && !live && available.has(id)) {
        played = await new Promise(resolve => {
          resolvePlayback = resolve;
          player = new Audio(new URL(`../audio/learn/${id}.mp3`, import.meta.url));
          player.playbackRate = audioPlaybackSpeed();
          player.onended = () => resolve(true);
          player.onerror = () => resolve(false);
          player.play().catch(() => resolve(false));
        });
      } else {
        played = await new Promise(resolve => {
          resolvePlayback = resolve;
          speak(text, button, { language, onFinish: resolve }).then(started => {
            if (!started) resolve(false);
          }, () => resolve(false));
        });
      }
      if (!played || run !== generation) return false;
      if (i + 1 < repeat) await new Promise(resolve => setTimeout(resolve, Math.min(4, Math.max(0, pause)) * 1000));
    }
    return played;
  } finally {
    if (run === generation) {
      button?.classList.remove("is-playing"); activeButton = null;
    }
  }
}
