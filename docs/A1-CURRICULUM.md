# A1 course: Mein Kursbuch A1

Updated 2026-11-28. The supplied 122-page coursebook replaces the previous A1 lesson sequence. The PDF remains a private authoring source; the website publishes structured content, with no course download link.

## Structure

24 lessons in the exact book order, 103 exercise groups and three coursebook tests. Vocabulary, full grammar tables, tips, examples and translation drills follow the book. Optional English meanings support the existing sentence-practice features.

| Lesson | Title | Source pages | Exercise groups |
| --- | --- | --- | --- |
| 1 | Hallo! | 5–8 | 4 |
| 2 | Tage, Monate, Jahreszeiten | 9–11 | 4 |
| 3 | Ich wohne in Jaipur | 12–15 | 4 |
| 4 | Wer bist du? | 16–19 | 5 |
| 5 | Beruf und Sprachen | 20–23 | 4 |
| 6 | Meine Familie | 24–27 | 4 |
| 7 | Dinge und Daten | 28–32 | 6 |
| 8 | Fragen und Hobbys | 33–36 | 4 |
| 9 | Essen und Trinken | 40–43 | 4 |
| 10 | Nein, danke! | 44–46 | 5 |
| 11 | Im Restaurant | 47–50 | 4 |
| 12 | Uhrzeit und Alltag | 51–56 | 4 |
| 13 | Wohnen | 57–60 | 5 |
| 14 | Modalverben | 61–64 | 4 |
| 15 | Gesundheit | 67–70 | 4 |
| 16 | Akkusativ – Pronomen und Präpositionen | 71–75 | 4 |
| 17 | Imperativ | 76–78 | 4 |
| 18 | Dativ | 79–82 | 4 |
| 19 | Präpositionen mit Dativ | 83–87 | 5 |
| 20 | Präteritum – war und hatte (A2 Preview) | 88–90 | 3 |
| 21 | Dativ und Akkusativ zusammen (A2 Preview) | 91–94 | 4 |
| 22 | Wo oder wohin? (A2 Preview) | 95–98 | 5 |
| 23 | Farben und Kleidung (A2 Preview) | 99–102 | 4 |
| 24 | Datum und Himmelsrichtungen | 103–105 | 5 |

## Coursebook tests

- Teil A, lessons 1–8: Test A, 50 points, about 45 minutes.
- Teil B, lessons 9–14: Test B, 50 points, about 45 minutes.
- Teil C, lessons 15–24: Test C, 60 points, about 60 minutes.

Objective answers are checked against the reviewed solutions, with accepted alternatives. Open writing uses a model and learner review. Test B writing points are self-assessed and displayed separately from automatic marks. These are coursebook checks; the separate mock examination remains available.

## References and corrections

The grammar reference comes from pages 108–111. The searchable A–Z reference contains the vocabulary-box entries with links back to their lessons. Individual alphabet buttons and the existing alphabet video are retained. Audio uses the existing shared voice and playback-speed system.

Corrected two printed examples: page 7 pairs Jaipur with the spelling of Pune; page 111 pairs the date 25 September with the word twelfth. The website uses the corresponding correct forms.

## Progress

The new lessons use IDs 1001–1024, checkpoints use 101–103, and the course version is 2. Saved results from the previous A1 IDs remain separate. Earlier links return to the new A1 overview. Known-word history for retired vocabulary is retained. Drafts, individual answers and retries are saved on the current device within the active learner scope. Completion scores continue through the existing progress system. A content hash prevents attempts from a different exercise revision being applied to new items.

The existing 8-, 16- and 24-week pace settings schedule 24 lessons plus three checkpoints. Lessons 20–23 retain the book’s A2 Preview labels.

## Authoring and verification

Run `python tools/build_a1_book.py` with pdfplumber installed and the private PDF in Refrence Materials. Exercise adaptations are in `tools/a1_book_exercises.py`; optional English meanings are in `tools/a1_book_meanings.json`. The older A1 generator refuses to overwrite this course.

Run `node tools/check_a1_book.mjs`, `node tools/check_course_plan.mjs`, `node tools/check_sentence_study.mjs`, `node tools/check_practice.mjs` and `node tools/check_audio_speed.mjs`. Browser checks cover all 24 lessons, all three tests, complete attempts, answer restoration, selective retries, sentence saving and ratings, references, mobile layouts, themes and the existing app pages.
