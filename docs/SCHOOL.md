# Building the school

Sprout introduces an empty lot in the study guide. From there, the learner and a crew of robots build a school over 149 jobs. Each correct answer changes the same 3D campus. The cameras move in close to show how the work gets done, then pull back at the end of a chapter to show the new wing and welcome a class of students.

## Try a build

Run `npm run dev` and open one of these paths on the development server.

| Path | What to watch for |
| --- | --- |
| `/school?q=0` | Sprout introduces the project. |
| `/school?q=1&demo=1` | Paver rolls out 42 tiles in six rows. |
| `/school?q=6&demo=1` | One Helo takes the first section of the roof. Two more arrive when the counter increases. |
| `/school?q=9&demo=1` | Wick assembles a chimney and tests the greeting function with a puff of steam. |
| `/school?q=32&demo=1` | Each pass through a loop doubles the number of sections in a pillar. |
| `/school?q=125&demo=1` | Sonar closes the gate in the order the event loop prints the messages. |
| `/school?q=149&demo=1` | The crew cuts the ribbon and opens the school. |

The preview is available only in development. The action bar, its 9-dot menu and every surface they open are the app's own components, wired the way the course wires them: Settings (with Teams and the modals it opens), Learn, Self-pace, Build your app, Wallet and the study guide. Without an account they save nothing to it, and the ones that load account data (Teams, the wallet) show their signed-out state. Learn generates its lecture with Firebase AI, which needs a registered App Check debug token (`VITE_FIREBASE_APPCHECK_DEBUG_TOKEN`) on localhost; without one the lecture keeps loading, in the classic view too. **Proactive learning** in Settings turns Sprout's note on and off, and the preview asks the tutor for a note on every question, as the course does (this needs the same App Check token as Learn; without one the request is refused and no note appears, as in the classic view). The preview's own test controls sit behind the **Preview tools** tab on the left edge (or press `` ` ``): choose a question, switch themes or languages, switch Sprout's note between live, a fixed sample and the writing state, open any setup check-in, and use **Watch the build** on the question screen to fill in the course answer and play the build. The console shortcut is `__solve()`. Add `&checkin=shift`, `radio` or `fund` to open a check-in, or `&note=sample`, `writing` or `off` for the note. Tutor-graded questions accept any nonempty text in this preview. The signed-in course uses its existing editors and grading.

The `demo=1` option plays the selected job automatically, starting with the preceding structures in place. It skips chapter intros and leaves the learner's 3D construction progress alone. Reload the page to watch a build again, or choose another question to see a different crew.

## The opening

The prologue plays on the same lot as the lessons. The title shot shows the bare lot. Sprout drives in from the service road to introduce itself. After the camera settles, Sprout lays survey lines for the workshop, the classroom block and the office, in the order the dialogue names them. Paver then drives in to the workshop outline. When the first job starts, Sprout drives off, and the crew takes over. Survey lines stay down until a foundation covers them. The cranes stand over the lot for the whole build, and come down once only the opening ribbon is left (`Site.progress` in `three/tasks.js`).

## The action bar

The lesson keeps the classic action bar: the 9-dot menu, **Learn** and **Answer**, then **Next question** with the same answer report (chapter, progress, streak and goals, the tutor's bubble, and hearts after a miss). Only its look changes, with one exception. The school skips the classic cloud transition, so the answer report shows the transition's five bars instead of the chapter progress bar: salary, balance, course progress, daily goal and the community goal. App passes them as `record` (from `buildProgressStats`, the same numbers the transition shows) and the bar renders them with `ProgressRecord`. The title chip shows the wing's jobs as a bar (`JobProgress` in `shared.jsx`), which fills when a part is built. While the school is on screen `<html>` carries `sk-school`, and `school/skin.css` gives the bar, its menu and every modal or drawer it opens the school's look: one outline on the outer surface, filled controls inside, and the school's typeface for labels and titles. The bar stays on screen in every scene except the map. In a story (the prologue, a chapter opening or a setup check-in) its primary button is the story's next step, the way the classic chapter review puts **Start chapter** in the bar. The school reports that step through `onStoryAction`. The board, the story cards and the camera measure the bar (`useBarCover` in `shared.jsx`) and keep clear of it. Builds are framed above the answer report (`engine.inset` in `Task.shot`). A finished wing fills the band between its caption and the report, and the camera moves again if the report changes height.

## Sprout's note

Sprout's note is adaptive learning (**Proactive learning** in Settings), and it works exactly as in the classic view. With it on, the tutor writes a note for each question (`buildProactiveLearningPrompt` through `useAdaptiveLearningGeminiChat`), the app plays its chime and sparkles **Learn** when the note arrives, and the note appears below the question, in full, without a tap. It is rendered with the same markdown renderer as the classic view. Only its look is the school's: a note taped to the board, with Sprout scribbling while the tutor writes, and a little wiggle after a miss. With adaptive learning off there is no note. The 2D sketch shows the same note on its job sheet.

## Setup check-ins

In the classic view, setup pages sit between the first questions. In the school the same choices arrive as short check-ins on the site, each a single decision, at the job after the page they stand in for:

| Classic page | In the school | Where | What it saves |
| --- | --- | --- | --- |
| 2, the course overview | The prologue covers it | — | Marks the page as seen |
| 3, daily goals | **Shift schedule**: how often you clock in (1, 2 or 3 days) and jobs a day, with the date the school would open | Job 2 | The same streak window and daily goal as the classic page |
| 5, notifications | **Site radio**: turn on reminders | Job 4 | This device's push token, as the classic page does (`utility/reminders.js`) |
| 6, Bitcoin | **Scholarship fund**: opens the wallet, optional | Job 5 | Marks setup done |

The account's onboarding step decides when a check-in is due, so a learner who leaves mid-setup gets it back at the same job. The first page, describing the app you want to build, still comes before the school.

## How a lesson plays

1. The chapter guide explains what the crew needs. The camera finds the work area, marked with a dashed outline. The briefing stays on screen until the learner presses **Start the job**, which takes the bar's main button the way a story's next step does (Enter works too). Only the `demo=1` preview moves on by itself. In the 2D sketch the learner taps the scene. **Answer** waits until the board is up.
2. The question, code and answer controls appear on the board. These are accessible page elements over the 3D scene. On wide screens the crew remains visible beside the board and responds to selections.
3. On a miss, the tools recoil and the outline flashes red. The question stays open. Once the app confirms a correct answer, the board rolls away and the camera follows the build.
4. A brief readout shows values, lines or steps from the answer when they fit. Long submissions use the job's authored cues. The animation never executes submitted code.
5. The finished part stays in view with its caption above the answer report. There is no replay or return to the board; **Next question** moves on, which cancels any work in progress and positions the next crew.

### The builders

| Robot | Equipment | Work |
| --- | --- | --- |
| Paver | Tracks, compaction drum and beacon | Rolls out floors, paving and paths |
| Helo | Twin ducted rotors, winch and magnetic pickup | Lifts walls, tilts beams and unfolds the roof |
| Wick | Thruster, optical sensor and jointed torch | Welds, cuts and seals connections |
| Sonar | Hover disc, rotating dish and scanning beam | Inspects, aligns and activates parts |
| Inky | Pigment cartridges and spray head | Prints panels, paints markings and finishes signs |

One to four builders take each job. Some carry separate pieces in parallel. Others share a single assembly or wait for a step in a program before joining in.

### The site map and progress

The map takes the learner inside the school. Each chapter has stations grouped by concept, with exhibits of completed answers. Selecting a station lists its questions. Jumping to a question respects the course's chapter access checks. The map also offers practice.

The furthest completed job on this device keeps the rest of the school standing during earlier lessons. Questions that needed another try appear under **Needs another look**. Completing one on the first try in a later visit clears the repair. These records are stored per language in `src/school/progress.js`.

### Display options

The school's typeface is Rubik, loaded by `useSchoolFont` in `shared.jsx` and used on the 3D canvases too (`FONT` in `three/paint.js`). Code stays monospace, and the classic editors and the tutor's notes keep the app's own font. Light mode uses a sunlit campus and whiteboard. Dark mode has a night sky and chalkboard. Reduced motion skips the timed build and shows the result. If WebGL is unavailable or its context is lost, the lesson switches to the lighter 2D campus. Its interactive line drawing sits over a seeded SVG landscape from `PaintedBackdrop.jsx`. Set `localStorage["rbe.school.stage"] = "2d"` and reload to test it. Remove that key and reload to restore the automatic choice. The top bar also offers the classic question page.

### Painted campus

`SchoolWorld` shares its art direction across the introduction, construction jobs, map, student parade and landing page. Each world owns a `PaintedSite` in `src/school/three/painted/`. Its `prepare` method moves the brush marks with active parts and returns finished work to the shared campus materials. Theme changes update a shared lighting uniform.

`cel.js` shades the matte navy casings and dark visors. `lights.js` bends the signal lights into smiles, blinks and winks. Builders respond in turn. Sprout and the students use the same lights, with matching SVG shapes for board icons. `pigment.js` binds the shaders. `garden.js` and `strokes.js` build the landscape from seeded, instanced geometry. `mobiles.js` adds jointed birds, hanging lights and fireflies. No texture files are required.

## The landing page

The signed-out landing page plays a time-lapse of the school behind its sign-in card: the same campus and the same builds as the lessons, one job from each stretch of the course, from the empty lot to the ribbon and the first class (`SCENES` in `three/showcase.js`). It has no board, sound or learner progress. `Landing/SchoolBackdrop.jsx` loads it on its own, frames each build beside the card on wide screens and above it on phones, and stops drawing while the hero is off screen or the tab is hidden (`Engine.pause`). Reduced motion shows one still of the finished school; without WebGL the hero keeps a plain sky. The step and benefit pictures below it are the game's pen drawings (`Landing/LandingArt.jsx`); the page uses no generated images. In development `window.__showcase` is the running time-lapse: set `__showcase.scenes = [61, 149]` and call `__showcase.start()` to watch particular jobs.

Open `/?hero=classic` to compare the original rendering with the same jobs. The switch applies only to the landing page at that URL.

Five jobs open with a portrait before the camera pulls back into the live build. `PORTRAIT_WIDTH` in `three/showcase.js` sets the width of each shot in multiples of the builder scale. Reduced motion skips these moves.

## Authoring a job

The six phases cover the workshop, structural frame, furnished classrooms, facade, server office and opening day. The order of parts in `src/school/campus.js` connects the two languages to the same models. The prologue uses index 0. The remaining indices identify parts in the current curriculum.

1. Check the question against its part in `WINGS_PARTS`. The corresponding entry in `src/school/jobs.js` defines the team, motions, English and Spanish briefings, and optional readout. Write the brief as a request the learner can solve without revealing the answer.
2. In `src/school/three/site.js`, place the assembly on the campus. Group parts that move together and put the origin of each moving group at its hinge, axle or pickup point. The rest pose is the finished school.
3. Match the motions to the pieces. `three/motion.js` assigns tracks to workers and samples each piece from its rest pose. The last motion in the list repeats for remaining pieces. Where the lesson depends on precise timing, set the start and end of each track to follow the program.
4. Check the tool path and framing in `three/tasks.js`. Each builder in `three/builders.js` receives separate chassis and tool positions. Finished groups of models are combined by `three/batch.js` to reduce draw calls. The active assembly retains its joints for replay.
5. Run `node --test src/school/*.test.js`. The tests check both course translations, crew assignments, motion sequences, sampled pilot positions at desktop and phone sizes, and the final transforms. Also watch the result in the preview. The tests cannot detect a crane blocking a camera or a confusing visual explanation.

The React scene flow and controls live in `src/school/Stage3D.jsx` and `stage3d.css`. The world, board placement, map and student arrivals live in `three/scene.js`. The renderer and animation clock live in `three/engine.js`. The indoor exhibits use `plan.js`, `three/stations.js` and `three/exhibits.js`. `SchoolStage.jsx` selects the renderer and contains the 2D fallback.
