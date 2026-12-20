# Signal Run in Robots Building Education

The landing page and course study guide open the optional adventure in a dialog. Closing the dialog returns the learner to their previous screen. The
independent `/signal-run` route is also available for practice without an account.

| Station | What the learner does | Course connection |
| --- | --- | --- |
| The last delivery | Change a loop limit and watch each shipment | Optional introduction beside the study guide |
| The locked gate | Find a counterexample and fix a comparison | Chapter 1 bug repair |
| Northern lights | Predict three doublings | Chapter 1 loop trace |
| Twin signals | Follow two references to one object | Chapter 2 object trace |
| Perfect landing | Move a crate with Flexbox | Chapter 3 alignment exercise |
| An echo from yesterday | Compare response orders and filter stale replies | Chapter 4 practice |
| Light the sky | Combine a loop and a conditional | Chapter 5 practice |

Practice remembers completed stations in this browser under `rbe.signal-run.v1`.
The list is local to the device and shared across account and language changes.
Practice plays and replays do not submit course work. In graded lessons,
**Check answer** validates the activity and sends a correct result straight
to the usual course feedback and **Next Question** button. The gate has a
diagnostic step before the learner repairs the comparison. The final frame
appears immediately. Learners can step back, play at 2.6 seconds per frame
or pause without changing the grade. **Use classic question** opens the
regular editor or controls before submission.

The simulations use a finite set of controls and authored execution frames.
They do not evaluate arbitrary learner JavaScript. The dock uses real CSS
layout. Sound starts off and motion follows the reduced-motion preference.
The bilingual station scripts live in `src/signal/story.js`, and the
simulation and answer mapping live in `src/signal/missions.js`.

Run `npm run validate:curriculum` for course alignment, `npm test` for
regression checks, and `npm run build` to produce the app.

## Artwork

The three background plates were generated with the built-in imagegen tool
and converted to WebP. The prompts below are recorded verbatim. The robot,
cargo, machinery, state indicators and motion are separate SVG and CSS
elements in the application.

### Dusk

Saved in `public/images/signal/dusk.webp`

> Ultra wide 2.5:1 panoramic BACKGROUND PLATE for an original stunningly beautiful 2D side-scrolling video game. The sky ocean of an archipelago of floating overgrown rocky islands above an endless sea of swirling fluffy clouds at sunset, warm luminous peach gold glowing sun with halo just above horizon at x=63%, y=48%. Sky goes from deep dark indigo violet with tiny stars at top to pink, tangerine and luminous yellow near horizon. Sweeping wisps and majestic towering sculptural cumulus clouds catching fiery golden rim light. Dreamy atmospheric perspective. One larger floating island barely within frame on far LEFT with a cozy beautiful little sci-fi radio observatory on top with lights, antenna spires, a satellite dish and dark pines. Another on far RIGHT with slim red white striped lighthouse, distant arched bridges, warm windows and waterfalls. Several tiny floating rocks behind them. Tiny flock of birds. Lower edge dark purple clouds. Middle 60% completely open luminous pastel sky, empty for gameplay elements to be added later. Side view. Elegant hand painted anime background art, refined graphic silhouettes, expressive brush marks, cinematic lighting, lavish production values, sophisticated color design. NOT pixel art, no UI, NO words, no borders, no characters, NO foreground platform, no foreground objects or cables. Full bleed single landscape.

### Night

Saved in `public/images/signal/night.webp`

> Ultra wide 2.5:1 panoramic BACKGROUND PLATE for an original stunningly beautiful 2D side-scrolling video game. The sky ocean of an archipelago of floating overgrown rocky islands above an endless sea of swirling fluffy clouds at deep starry midnight, shimmering luminous mint and turquoise aurora ribbons overhead, incredibly detailed glimmering Milky Way and a slender ivory crescent moon in the open sky at upper center right. Sky goes from deep marine blue with tiny stars at top to rich ultramarine, purple and icy lavender near horizon. Sweeping wisps and majestic towering sculptural cumulus clouds catching silver blue rim light. Dreamy atmospheric perspective. One larger floating island barely within frame on far LEFT with a cozy beautiful little sci-fi radio futuristic blue-domed snowbound telescope station on top with lights, antenna spires, a satellite dish and dark pines. Another on far RIGHT with slim skyport with docked zeppelin, distant arched bridges, warm windows and waterfalls. Several tiny floating rocks behind them. Tiny flock of birds. Lower edge dark purple clouds. Middle 60% completely open luminous blue sky, empty for gameplay elements to be added later. Side view. Elegant hand painted anime background art, refined graphic silhouettes, expressive brush marks, cinematic lighting, lavish production values, sophisticated color design. NOT pixel art, no UI, NO words, no borders, no characters, NO foreground platform, no foreground objects or cables. Full bleed single landscape.

### Day

Saved in `public/images/signal/day.webp`

> Ultra wide 2.5:1 panoramic BACKGROUND PLATE for an original stunningly beautiful 2D side-scrolling video game. The sky ocean of an archipelago of floating overgrown rocky islands above an endless sea of swirling fluffy clouds on a dazzling fresh morning with vivid green forests and a sweeping arc of a subtle rainbow. Sky goes from deep azure blue to turquoise and pale yellow near horizon. Sweeping wisps and majestic towering sculptural cumulus clouds catching warm ivory rim light. Dreamy atmospheric perspective. One larger floating island barely within frame on far LEFT with a cozy beautiful little sci-fi radio botanical garden with a huge glass greenhouse dome on top with lights, antenna spires, a satellite dish and dark pines. Another on far RIGHT with slim village with three lovely tall windmills, distant arched bridges, warm windows and waterfalls. Several tiny floating rocks behind them. Tiny flock of birds. Lower edge turquoise blue clouds. Middle 60% completely open luminous pastel sky, empty for gameplay elements to be added later. Side view. Elegant hand painted anime background art, refined graphic silhouettes, expressive brush marks, cinematic lighting, lavish production values, sophisticated color design. NOT pixel art, no UI, NO words, no borders, no characters, NO foreground platform, no foreground objects or cables. Full bleed single landscape.
