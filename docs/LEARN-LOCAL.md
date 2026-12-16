# Learn local redesign

The 6 December redesign is contained in `#/learn`. The existing Learn menu entry opens it. The mobile dock, Home, Lessons, Flashcards, profile and global settings retain their previous behavior. No live deployment was made.

## Available locally

- Situation catalogue with search, CEFR level and topic filters: 54 original starter packs, 486 German–English lines across phrases, dialogue and story.
- Vocabulary Builder: 20 independent topic sets, 160 words, A1–C1. These words are not added to the existing Flashcards queues.
- Pack previews, German playback, favorites and pack saving.
- In-Learn listening, active recall and sentence building. Recall hides German until reveal, including accessible labels. Listening and recall confidence are stored separately; build results do not fabricate confidence ratings.
- Practice options: translation, optional English audio, repetitions, pauses, text size and next-session ordering. Playback follows the existing website audio speed and uses the existing selected live German voice when that service is available.
- Learn-only review and favorites sessions.
- Private collections: save a pack, create/import bilingual pairs, edit, delete and practise. Imports accept `German | English` or tab-separated columns.
- Responsive light/dark layouts, keyboard focus and reduced-motion support. CSS is scoped to Learn.

Community publishing/discovery remains a labeled future feature. The starter catalogue is not equivalent to the reference service's reported 9,021 listings.

## Isolation and persistence

`js/learn-content.js` loads the two Learn JSON catalogues on demand. It never registers them with `SETS`, `WORDS`, course sentences or the main review scheduler. Today’s changes to `content.js`, `state.js`, `views/cards.js` and `views/sentences.js` were reversed against the pre-today published build, retaining the local source import versions and earlier coursebook changes.

`js/learn-state.js` saves to `sprachpfad-learn-v1:<account-id-or-guest>`. Collections, favorites, settings and ratings stay on this browser and are separate for each account. Device sync is not implemented; the Collections screen says so. Storage failures are reported and retain the current visit in memory. Existing course and account progress is not reset or migrated.

The earlier Learn recordings are in `audio/learn/`, with a separate manifest. The original `audio/index.json` was restored and the shared audio generator no longer includes Learn. Live voice and existing recordings/browser speech are reused through the existing playback interface where available. New private sentences depend on those existing voice capabilities.

Source integration outside Learn is limited to the existing router accepting Learn subroutes and the Learn stylesheet link. All practice links remain under `#/learn/…`.

## Checks

Run `node tools/check_learn_catalog.mjs` for catalogue integrity, lazy loading, recall/build behavior, save/edit/import behavior, split ratings, account separation, unavailable storage, recording existence and unchanged main course/Flashcards state.

The existing A1 coursebook, sentence study and playback-speed checks also pass. Visual review covered the local hub, catalogue, pack and recall on desktop and a phone-sized viewport.
