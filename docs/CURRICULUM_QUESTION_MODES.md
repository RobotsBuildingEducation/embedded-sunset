# Curriculum question modes

The course has 149 playable questions in English and Spanish. The question
type defines the learning task and answer format. Each task has a game
interface. The study guide at index 0 introduces the course.

## Tutorial contract

The tutorial is the interaction onboarding layer. It demonstrates every live
question type exactly once, from low-friction selection to applied work:

1. Multiple choice
2. Multiple answer
3. Match the pairs
4. Select order
5. Find the relevant line
6. Code tracing
7. Fill in the code blanks
8. Code completion
9. Parsons problem
10. Short answer
11. Open response
12. Code writing
13. Terminal practice
14. Choose the best implementation
15. Fix the bug
16. Refactoring challenge
17. Build Your App conversation

Tutorial examples teach the interaction before testing difficult material.

## Chapter balance

Chapter 0 contains 17 interaction-onboarding questions. The five numbered
chapters contain 21, 18, 50, 22, and 21 questions respectively. Chapter 3 is
intentionally larger because it contains an HTML/CSS phase followed by a React
phase. The overall distribution is balanced with a few deliberate exceptions
for extra diagnosis and application practice.

Current English chapter distribution:

| Type                           | Count |
| ------------------------------ | ----: |
| Multiple choice                |     8 |
| Multiple answer                |     8 |
| Select order                   |     8 |
| Code completion                |     8 |
| Code writing                   |     8 |
| Terminal practice              |     8 |
| Short answer                   |     8 |
| Open response                  |     8 |
| Code tracing                   |    10 |
| Fill in the code blanks        |    11 |
| Parsons problem                |     9 |
| Match the pairs                |     9 |
| Find the relevant line         |     9 |
| Choose the best implementation |    10 |
| Fix the bug                    |    11 |
| Refactoring challenge          |    10 |
| Build Your App conversation    |     6 |

Run `npm run validate:curriculum` after editing the curriculum. The validator
checks all 149 learner-facing questions, exact mode counts, tutorial coverage,
chapter lengths, question schemas, unfinished code-writing starters, and
English/Spanish order and mode parity.

## Content contracts

Each question keeps the standard `group`, `title`, `description`, and
`question.questionText` fields. The `is...` flag selects the answer format.

- Exact-response modes store `question.answer`.
- Parsons problems store `question.lines` and an ordered answer array.
- Matching stores `question.pairs`, choices, and a keyed answer object.
- Relevant-line questions store one-based line numbers as a number or array.
- Editing modes store `question.starterCode`.
- Code-writing starters provide scaffolding but never contain the completed
  reference answer.
- Fixing and refactoring modes store human-readable `question.tests`.
- Build Your App conversations are frictionless project-progress moments, not
  capstone assessments.

Fixed game pieces have exact checks. The classic editors retain rubric grading
for independently written solutions. The app builder keeps its existing
generation and chapter completion flow.

## Loot alignment

Course loot is generated from the live English and Spanish step arrays instead
of maintained as a second positional curriculum. Every entry records its step
index, chapter, question mode, and localized titles. Its detail text names the
question it rewards, so reordering or editing a question cannot silently attach
an unrelated legacy description.

The study guide remains at $0. Chapter 0's 17 interaction tutorials participate
in the loot conversation with smaller $25-scale changes before the numbered
chapters accelerate:

Each Chapter 0 reward describes the concept actually practiced—such as variable
declarations, execution order, tracing, terminal navigation, debugging, or
refactoring—instead of repeating a generic interaction-format message.

| Chapter | Start   | End      |
| ------: | ------: | -------: |
|       0 |     $50 |   $1,000 |
|       1 |  $1,250 |  $10,000 |
|       2 | $11,000 |  $25,000 |
|       3 | $27,000 |  $70,000 |
|       4 | $72,000 |  $95,000 |
|       5 | $97,000 | $120,000 |

Curriculum validation requires one aligned loot entry for all 150 authored
steps, matching English/Spanish titles and modes, a zero-value study guide,
visible increases after every question, and the exact chapter endpoints above.


## Playing the curriculum

Lessons play in the school by default; **Classic view** shows the plain
question page. Both use the same course indices, scoring and progress
handlers. Multiple choice, multiple answer, code completion, relevant line,
best implementation and code tracing are graded on the device by
`src/components/CourseActivity/activity.js`; the other modes go to the tutor.
There is no timer or automatic advance.

The six **Build Your App** checkpoints ask for an app idea and use the app
builder's **Create app**, **Update app** and **Complete chapter** actions.

Run `npm run validate:curriculum` to check coverage of all 149 levels in
both languages and `npm test` for the grading and progress regression tests.

All ten authored tracing questions carry a `traceKey`. The classic player shows
a bilingual walkthrough after the learner predicts an output. Frames in
`src/components/QuestionModes/traces.js` refer to one-based source lines. Check
both translations when editing a snippet, especially when JSX spans different
numbers of lines. The validator checks frame locations, mission order and the
answer mapping for every graded mission.
