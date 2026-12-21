# Building the school

Sprout introduces an empty lot in the study guide. From there, the learner and a crew of robots build a school over 149 jobs. The crew builds the campus outdoors and programs the systems that run it indoors. Both advance the same 3D campus. The cameras move in close to show how the work gets done, then pull back at the end of a chapter to show the new wing and welcome a class of students.

## Try a build

Run `npm run dev` and open one of these paths on the development server.

| Path | What to watch for |
| --- | --- |
| `/school?q=0` | Sprout introduces the project. |
| `/school?q=1&demo=1` | Burro feeds the hopper. Watch Paver raise the roller, turn its wheels a quarter turn and cross to the next row. |
| `/school?q=6&demo=1` | One Helo lowers a roof sheet. The other two set their sheets together when the counter increases. |
| `/school?q=8&demo=1` | Clamp steadies each pane with two suction cups while Mason fits the window. |
| `/school?q=9&demo=1` | Colibrí lifts each chimney section from a suspended pallet. Wick steadies and fastens it before the steam test. |
| `/school?q=10&demo=1` | Two Rivet drones fasten the workshop sign at opposite ends. |
| `/school?q=16&demo=1` | Mason picks rungs off Tug’s deck and passes them to Wick, who climbs the ladder as they build it. |
| `/school?q=32&demo=1` | Helo lifts bundles of rings while Wick guides the base. The pillar doubles in height with each pass through the loop. |
| `/school?q=75&demo=1` | An empty roster takes the early return and displays the empty state. |
| `/school?q=92&demo=1` | The class timetable goes from loading to the fetched schedule. |
| `/school?q=100&demo=1` | Dew follows the gardener and waters the flower box. |
| `/school?q=106&demo=1` | Helo holds the neon sign while Wick secures it. |
| `/school?q=125&demo=1` | Mason closes the gate in the order the event loop prints the messages. |
| `/school?q=138&demo=1` | Watch the safe reject an anonymous request and a classmate’s ID before opening for the record owner. |
| `/school?q=146&demo=1` | Two clubs use one Firestore service to post notices. |
| `/school?q=147&demo=1` | A slow API request and a JavaScript crash trigger the server room alarm. |
| `/school?q=148&demo=1` | The gradebook unlocks after sign-in, verification and ownership checks. |
| `/school?q=149&demo=1` | The crew cuts the ribbon and opens the school. |

The preview is available only in development. The action bar, its 9-dot menu and every surface they open are the app's own components, wired the way the course wires them: Settings (with Teams and the modals it opens), Learn, Self-pace, Build your app, Wallet and the study guide. Without an account they save nothing to it, and the ones that load account data (Teams, the wallet) show their signed-out state. Learn generates its lecture with Firebase AI, which needs a registered App Check debug token (`VITE_FIREBASE_APPCHECK_DEBUG_TOKEN`) on localhost; without one the lecture keeps loading, in the classic view too. **Proactive learning** in Settings turns Sprout's note on and off, and the preview asks the tutor for a note on every question, as the course does (this needs the same App Check token as Learn; without one the request is refused and no note appears, as in the classic view). The preview's own test controls sit behind the **Preview tools** tab on the left edge (or press `` ` ``): choose a question, switch themes or languages, switch Sprout's note between live, a fixed sample and the writing state, open any setup check-in, and use **Watch the build** on the question screen to fill in the course answer and play the build. The console shortcut is `__solve()`. Add `&checkin=idea`, `shift`, `radio` or `fund` to open a check-in, or `&note=sample`, `writing` or `off` for the note. Tutor-graded questions accept any nonempty text in this preview. The signed-in course uses its existing editors and grading.

The `demo=1` option plays the selected job automatically, starting with the preceding structures in place. It skips chapter intros and leaves the learner's 3D construction progress alone. Reload the page to watch a build again, or choose another question to see a different crew.

## The campus

The school is a campus around a courtyard, and every building faces the street (+Z), the way the cameras and crews expect. The workshop stands on the west (`SHED_X` in `three/site.js`). The classroom hall is set back across the courtyard (`HALL_Z`), and the office and its gate stand on the east. The courtyard opens onto the street between two lampposts (`ENTRY_Z`), where the ribbon is cut. Parts built with `hall()` stand across the courtyard, and their crews keep to the street side of the hall's own building line (`userData.front`, read by `WorkZone`). The side buildings flank a hall crew's aisle but never set its kerb.

The hall has two floors and eight classrooms. A gallery on each floor connects the numbered rooms to the lobby and the west stair. Two piers frame the entrance, leaving a clear route through the double doors. The desks face the boards in two rows with a notebook at each seat. On the site map, the frame and classroom views lift the street face and foreground objects away so the boards are visible (`CUTAWAY` in `three/site.js` and `Site.setCutaway` in `three/tasks.js`).

A glazed arch, clock and open belfry mark the entrance. The classroom windows have cream surrounds, teal sunshades and flower boxes. The crew installs the letters and dots of RO.B.E one at a time, then lights the marquee. Four solar panels follow the slope of the tiled roof.

On opening day, the flag brings in the lawns and playground markings. Three pairs of paving slabs connect the steps to the street. The crew installs the class notice board by the reading bench. Once both entrance lamps are up, the covered walks, basketball hoop, slide and reading garden appear. After the ribbon cutting, twelve students fan out across the yard. Two bounce a ball back and forth while another plays hopscotch. Reduced motion shows the students at their destinations. The scenery and recess movements live in `three/schoolyard.js`.

## The opening

The prologue plays on the same lot as the lessons. The title shot shows packed earth with a paved service road along its front edge. The camera and crew share the same ground colors and sun direction through the handoff to Paver. Sprout drives in from the service road to introduce itself. After the camera settles, Sprout lays survey lines for the workshop, the classroom hall across the courtyard and the office, in the order the dialogue names them. Paver and Burro then drive up to the workshop outline. When the first job starts, Sprout drives off, and the crew takes over. Survey lines stay down until a foundation covers them. The cranes stand over the lot for the whole build, and come down once only the opening ribbon is left (`Site.progress` in `three/tasks.js`).

## The action bar

The lesson keeps the classic action bar: the 9-dot menu, **Learn** and **Answer**, then **Next question** with the same answer report (chapter, progress, streak and goals, the tutor's bubble, and hearts after a miss). On success, the bubble summarizes the skill the learner used. `skillSummary` in `devices.js` uses the tutorial’s classic reward text and the localized `skill` for each later lesson in `utility/content.jsx`. The preview and course use the same summaries. Incorrect responses keep their diagnostic feedback. The school skips the classic cloud transition, so the answer report shows the transition's five bars instead of the chapter progress bar: salary, balance, course progress, daily goal and the community goal. App passes them as `record` (from `buildProgressStats`, the same numbers the transition shows) and the bar renders them with `ProgressRecord`. The title chip shows the wing's questions as a bar ("Question 3 of 17") (`JobProgress` in `shared.jsx`), which fills when a part is built. While the school is on screen `<html>` carries `sk-school`, and `school/skin.css` gives the bar, its menu and every modal or drawer it opens the school's look: one outline on the outer surface, filled controls inside, and the school's typeface for labels and titles. The bar stays on screen in every scene except the map. In a story (the prologue, a chapter opening or a setup check-in) its primary button is the story's next step, the way the classic chapter review puts **Start chapter** in the bar. The school reports that step through `onStoryAction`. The board, the story cards and the camera measure the bar (`useBarCover` in `shared.jsx`) and keep clear of it. Builds are framed above the answer report (`engine.inset` in `Task.shot`). A finished wing fills the band between its caption and the report, and the camera moves again if the report changes height.

## Sprout's note

Sprout's note is adaptive learning (**Proactive learning** in Settings), and it works exactly as in the classic view. With it on, the tutor writes a note for each question (`buildProactiveLearningPrompt` through `useAdaptiveLearningGeminiChat`), the app plays its chime and sparkles **Learn** when the note arrives, and the note appears below the question, in full, without a tap. It is rendered with the same markdown renderer as the classic view. Only its look is the school's: a note taped to the board, with Sprout scribbling while the tutor writes, and a little wiggle after a miss. With adaptive learning off there is no note. The 2D sketch shows the same note on its job sheet.

## Setup check-ins

In the classic view, setup pages sit between the first questions. In the school the same choices arrive as short cards on the site, each a single decision, at the question after the page they stand in for. A new account goes straight into the school (`firstSetupPath` in `App.jsx`), and a classic setup page opened while the school is on redirects to the question it stands before (`OnboardingGate`). The cards use familiar words: app idea, daily goal, streak, questions and notifications.

| Classic page | In the school | Where | What it saves |
| --- | --- | --- | --- |
| 1, your app idea | **Your app idea**: one text field, optional | Question 1, after the prologue | `userBuild`, as the classic page does |
| 2, the course overview | The prologue covers it | — | Marks the page as seen |
| 3, daily goals | **Daily goal**: how often you practice (1, 2 or 3 days) and questions per day, with the date you would finish | Question 2 | The same streak window and daily goal as the classic page |
| 5, notifications | **Notifications**: turn on reminders | Question 4 | This device's push token, as the classic page does (`utility/reminders.js`) |
| 6, Bitcoin | **Scholarship fund**: opens the wallet, optional | Question 5 | Marks setup done |

The account's onboarding step decides when a card is due, so a learner who leaves mid-setup gets it back at the same question. The app idea card is skipped when the learner already gave an idea on the classic page. The classic page also generated a first prototype of the app; in the school the idea is used later, at the Build Your App milestones.

## How a lesson plays

1. The chapter guide explains what the crew needs. The camera finds the construction outline or the equipment the crew will operate inside the school. The briefing stays on screen until the learner presses **Start**, which takes the bar's main button the way a story's next step does (Enter works too). Only the `demo=1` preview moves on by itself. In the 2D sketch the learner taps the scene. **Answer** waits until the board is up.
2. The question, code and answer controls appear on the board. These are accessible page elements over the 3D scene. On wide screens the crew remains visible beside the board and responds to selections.
3. On a miss, the crew recoils. The question stays open. Once the app confirms a correct answer, the board rolls away and the camera follows the build.
4. A brief readout shows values, lines or steps from the answer when they fit. Long submissions use the job's authored cues. The animation never executes submitted code.
5. The finished part or final program state stays in view with its caption above the answer report. There is no replay or return to the board; **Next question** moves on, which cancels any work in progress and positions the next crew.

### Choosing the action

Start with the change the student’s answer should cause. When the code controls a physical build, use `job` in `jobs.js`. For example, the event loop determines the order in which the gate panels close. When the code changes an app or school service, use `indoor`. Give it a station from the chapter, a display type, a localized title, a brief and a sequence of `beat(label, value, signal)` calls. Write the inputs and outcomes in the order the student should see them.

Both the 2D sketch and the 3D monitor draw the same sequence from `lessonDisplay.js`. The first frame withholds the result until a correct answer. Reduced motion goes to the last frame. The sequence uses authored sample data. It never runs submitted code or sends requests to real services.

In `three/workspace.js`, the active machine reads that same frame. In the records office a passing check leaves the safe locked until an explicit `open` signal. A `warn` signal on the monitoring desk lights the alarm. The classroom uses the printer or keypad to work through a roster, form or page. Each indoor job advances exterior progress in the background so the school is ready when the camera returns outside. The landing page time-lapse uses the exterior crew and moves for every job.

### The builders

| Robot | Body and movement | Tools | Work |
| --- | --- | --- | --- |
| Burro | Six-wheeled hauler with a cargo bed | Fork boom, auger and discharge spout | Carries heavy loads and feeds Paver |
| Paver | Four steerable wheels and a mix hopper | Placing arm and side-mounted roller | Floors and path stones |
| Mason | Turret torso on a scissor lift, tracked base | Gripper arm, trowel arm, brick pallet on the deck | Panels, doors, windows, furniture, brick and stone |
| Inky | Print carriage on a telescoping mast, paint cart | Spray and print head with a suction pad | Prints desks and signs, paints murals and banners |
| Wick | Climber with four gripping feet and a safety line | Bracing claw and welding torch | Welds and bolts frames, columns, trim, tubes and masts |
| Helo | Quad-rotor heavy lifter | Winch, hook and spreader bar | Lifts walls, beams and roof sections from above |
| Colibrí | Small quadcopter with a parts bin | Claw on a line | Lights, bulbs, flags, plants and sensors |
| Sonar | Survey quadcopter with a spinning lidar | Laser level, claw | Sets sensors and checks the fit (green line, red on a miss) |
| Gauge | Twin-rotor drone | Gimballed laser and crosshair | Tracks the paving edge and checks alignment |
| Rivet | Two stacked rotors | Rivet gun with a sliding hammer and magazine | Secures panels and signs as they seat |
| Clamp | Wide quadcopter | Sliding vacuum frame | Steadies glass and tilted solar panels |
| Volt | Compact twin-rotor drone | Two contact probes and a meter | Tests lights before switching them on |
| Dew | Four rotors and twin tanks | Swivelling nozzle | Waters flowers and trees |
| Spool | Four-wheel pump cart | Three paint reservoirs, hose and reel | Feeds Inky’s carriage |
| Tug | Low motorised trolley | Rung rack with seven stock lights | Delivers ladder rungs |

Each outdoor job uses one to five robots. The crew letters in `jobs.js` describe where each robot works. P moves on the paving, H flies overhead, and W, I and S work from the front. The corresponding entry in `teams.js` assigns a robot to each slot. Check `fleet[role].bases` in `three/builders.js` for the positions that robot can reach.

`supportFor` in `teams.js` assigns specialists to existing loads. `Task.bots` owns the material queues. `Task.helpers` follows the same timeline for support work, and `Task.crew` includes both groups for rendering, clearance tests and cleanup. The specialist models live in `three/specialists.js` and their movements in `three/support.js`.

`three/drive.js` separates steering from wheel spin. Local +X is the rolling direction. Signed distance along that axis divided by the tyre radius gives the turn in radians. Mason pivots by driving the two belts in opposite directions. A raised deck moves independently of its base. At the start of a build, the pilots turn toward the school (−Z). They keep facing the work through handoffs and tool changes, then turn back toward the street. The cabs on Paver, Burro, Tug and Spool pivot independently of their wheels and loads. On the first floor, `pavingPass` in `three/motion.js` times the roller, tile edge, feed, wheel steering and laser. Paver stays on the bare strip beside the fresh tiles.

Most crews work through separate queues. For a handoff, `carrierFor` maps the job number to the zero-based slot carrying the load. Both robots then follow the same queue. The installer closes its grip before the carrier lets go and fastens the part once seated. The first job uses the same shared timing to keep Burro’s spout over the hopper and Paver’s drum on the leading edge of each tile.

`three/rigging.js` finds tool contacts on each part and checks the space above, in front of and behind its final position. The first load arrives in the robot’s grip. Later loads come from a site hoist, a rack or a pallet. Under a low ceiling the crew can start with parts already suspended in the bay. Rigid parts keep their full size. Only processes listed in `grows`, such as printing, laying paving and running cable, build up material in place.

The motion is scripted. `sample` in `three/motion.js` places each part and `Task.operate` in `three/tasks.js` aims the tools at the moving contacts on the same clock. `WorkZone` in `three/traffic.js` keeps chassis in separate lanes and checks the surfaces under wheels and behind climbing feet. The supply yard at the west end of the lot, past the workshop, empties as the school goes up. Skipping a build clears its hooks and stock. Reduced motion goes straight to the finished assembly.

### The site map and progress

The map shows the finished exterior on opening day and looks inside the building in the frame and classroom chapters. Each chapter has stations grouped by concept, with exhibits of completed answers. Selecting a station lists its questions. Jumping to a question respects the course's chapter access checks. The map also offers practice.

The furthest completed job on this device keeps the rest of the school standing during earlier lessons. Questions that needed another try appear under **Needs another look**. Completing one on the first try in a later visit clears the repair. These records are stored per language in `src/school/progress.js`.

### Display options

The school's typeface is Rubik, loaded by `useSchoolFont` in `shared.jsx` and used on the 3D canvases too (`FONT` in `three/paint.js`). Code stays monospace, and the classic editors and the tutor's notes keep the app's own font. Light mode uses a sunlit campus and whiteboard. Dark mode has a night sky and chalkboard. Reduced motion skips the timed build and shows the result. If WebGL is unavailable or its context is lost, the lesson switches to the lighter 2D campus. Its interactive line drawing sits over a seeded SVG landscape from `PaintedBackdrop.jsx`. Set `localStorage["rbe.school.stage"] = "2d"` and reload to test it. Remove that key and reload to restore the automatic choice. The top bar also offers the classic question page.

### Painted campus

`SchoolWorld` shares its art direction across the introduction, construction jobs, map, student parade and landing page. Each world owns a `PaintedSite` in `src/school/three/painted/`. Its `prepare` method moves the brush marks with active parts and returns finished work to the shared campus materials. Theme changes update a shared lighting uniform.

`cel.js` shades the matte navy casings and dark visors. `lights.js` bends the signal lights into smiles, blinks and winks. Builders respond in turn. Sprout and the students use the same lights, with matching SVG shapes for board icons. `pigment.js` binds the shaders. `garden.js` and `strokes.js` build the landscape from seeded, instanced geometry. `mobiles.js` adds jointed birds, hanging lights and fireflies. No texture files are required.

The whole campus is drawn in the crew's own cel style: flat fills, clean shapes, hard light and no brush texture. The crew stays the darkest, simplest thing in each shot. The palette is one cool family, with gold and ochre as rare accents. Every color gives up some saturation to a shared lavender ambient, and haze carries the trees, town and hills back into the sky.

`PaintedSite.sunMax` is the strongest direct light a face can get in the current theme. The shaders divide by it and snap the toon steps and shadow edges into hard bands. They also read the true sun angle (`paintNdl`). Walls and the crew get three tones: a deep cool shade, the lit color, and a highlight on faces turned up to the sun. Cast shadows on the ground are flat, dark, cool shapes.

The soil has low-contrast patches of clay, dust and scattered pebbles. The three entrance walk jobs (141–143) lay the courtyard paving in rows from the rear fence to the street. Each tile has a fixed color, an inked joint and a light lip. Grass is flat with clean-edged patches. Every mark in `strokes.js` is a clean, flat shape. Tree and bush clumps are clouds of round lobes (a broad middle and a ring of small rim lobes). The ink contour, shade, body and sunlit tones are the same cloud, each shrunk and moved toward the upper-left light, so every tone edge is scalloped and nothing is scattered inside a clump. Hills have a flat lit face on the slopes toward the light, and house walls a flat shade on the far side. The sky is a plain gradient.

## The landing page

The signed-out landing page plays a time-lapse of the school behind its sign-in card: the same campus and the same builds as the lessons, one job from each stretch of the course, from the empty lot to the ribbon and the first class (`SCENES` in `three/showcase.js`). It has no board, sound or learner progress. `Landing/SchoolBackdrop.jsx` loads it on its own, frames each build beside the card on wide screens and above it on phones, and stops drawing while the hero is off screen or the tab is hidden (`Engine.pause`). Reduced motion shows one still of the finished school; without WebGL the hero keeps a plain sky. The step and benefit pictures below it are the game's pen drawings (`Landing/LandingArt.jsx`); the page uses no generated images. In development `window.__showcase` is the running time-lapse: set `__showcase.scenes = [61, 149]` and call `__showcase.start()` to watch particular jobs.

Open `/?hero=classic` to compare the original rendering with the same jobs. The switch applies only to the landing page at that URL.

Five jobs open with a portrait before the camera pulls back into the live build. `PORTRAIT_WIDTH` in `three/showcase.js` sets the width of each shot in multiples of the builder scale. Reduced motion skips these moves.

## Authoring a job

The six phases cover the workshop, structural frame, furnished classrooms, facade, server office and opening day. The order of parts in `src/school/campus.js` connects the two languages to the same models. The prologue uses index 0. The remaining indices identify parts in the current curriculum.

1. Check the question against its part in `WINGS_PARTS`. The corresponding entry in `src/school/jobs.js` defines the team, motions, English and Spanish briefings, and optional readout. Write the brief as a request the learner can solve without revealing the answer.
2. In `src/school/three/site.js`, place the assembly on the campus. Group parts that move together and put the origin of each moving group at its hinge, axle or pickup point. The rest pose is the finished school.
3. Match the motions to the pieces. `three/motion.js` assigns tracks to workers and samples each piece from its rest pose. The last motion in the list repeats for remaining pieces. Where the lesson depends on precise timing, set the start and end of each track to follow the program.
4. Check the paths and framing in `three/tasks.js`. Each builder in `three/builders.js` receives separate chassis and tool positions, and its arm, winch or line reaches the piece. Finished groups of models are combined by `three/batch.js` to reduce draw calls. The active assembly retains its joints for replay.
5. Run `node --test src/school/*.test.js`. The tests check both translations, the classroom layout, crew assignments, pilot orientation, tool contact during handoffs, wheel travel and steering, specialist timing, paving, clearances, desktop and phone framing, final poses and cleanup. Also watch the result in the preview. The tests cannot detect a crane blocking a camera or a confusing visual explanation.

The React scene flow and controls live in `src/school/Stage3D.jsx` and `stage3d.css`. The world, board placement, map and student arrivals live in `three/scene.js`. The renderer and animation clock live in `three/engine.js`. The indoor exhibits use `plan.js`, `three/stations.js` and `three/exhibits.js`. `SchoolStage.jsx` selects the renderer and contains the 2D fallback.
