import { buildCourseLoot } from "./courseLoot.js";
export { tutorial_interface } from "./questionGeneration";
export const getObjectsByGroup = (groupNumber, arrayOfObjects) => {
  return arrayOfObjects.filter(obj => obj.group === groupNumber);
};
export const steps = {
  en: [{
    group: "introduction",
    title: "Introduction To Software Development",
    isStudyGuide: true,
    description: "Expose yourself to fundamentals to improve the quality of your learning before making progress.",
    question: {
      questionText: "Read about the fundamentals of software in the study guide before starting.",
      metaData: `### Advice
  I know this looks like ChatGPT content...

  but it's not -_-" It's me!

  It's important to remember this as a beginner:

1. Building things with software is mostly about organizing information rather than being good at math. Programming languages use logic and computation to express ideas instead of equations and algebra.

2. Like the English language, you can express things in many different ways.

3. When something challenges you, fail faster and break the problem into more understandable steps.


  ### Exposure
  The idea here is to expose you to concepts before you start to answer questions about it in the app so you aren't intimidated by it later. Don't worry about not understanding everything. In fact, try your best to make sense out of it at a glance or use AI to your advantage to create an understanding.

  ### Code

  Let's observe these lists. We can see that:
- \`my_custom_data && my_custom_list\` are equivalent.
- \`data_set && data_object\` are also fundamentally equivalent.


  \`\`\`js
  let my_custom_data = [1, 2, 3, 'a', 'b', 'c', null, false]
  const my_custom_list = new Array(1,2,3,'a','b','c', null, false)
  my_custom_data.push('new data')
  my_custom_list.push('new data')

  let data_set = {
    introduction: "Welcome",
    title: "Chapter 1",
    is_live: true
  }
  data_set.page = 4
  data_set['book'] = 'Coding Basics'

  let data_object = new Object()
  data_object.introduction = 'Welcome'
  data_object.title = 'Chapter 1'
  data_object.is_live = true
  data_object.page = 4
  data_object['book'] = 'Coding Basics'

  \`\`\`

  Additionally, in the example above, we're exposed to variable definitions, data types, arrays, functions and objects. A lot of the software that you likely operates on those concepts under the hood. This is way \`[]\` and \`new Array\` can create the same data - it translates the same way when it comes to turning your code into signals that can be sent across the internet.

  Now in the example below, we take a look at creating our own custom objects. We create our own custom object, along with an interface of functions. Generally when it comes to data, you're able to create, retrieve, update or delete it in some form or another.

  \`\`\`js
  class House {
    house_paint = null

    constructor(paint){
      this.house_paint = paint
    }

    getPaint(){
      return this.house_paint
    }

    setPaint(paint) = (paint) => {
      this.house_paint = paint
    }

    deletePaint = () => {
      this.house_paint = null
    }
  }

  let first_home = new House("pink")
  let next_home = new House("blue")

  let first_paint = first_house.getPaint() // returns the value "pink"
  let next_paint = new_home.house_paint // returns the value "blue"
  next_paint = new_home['house_paint'] // still returns the value 'blue'

  \`\`\`

  So that's creating data and working with data. You'll find that you can usually combine ideas depending on what you need to create. For example, the above component can also be written the following way:

  \`\`\`js
  function createHouse(paint = null) {
    return {
      house_paint: paint,

      getPaint() {
        return this.house_paint;
      },

      setPaint(paint) {
        this.house_paint = paint;
      },

      deletePaint() {
        this.house_paint = null;
      },
    };
  }

  //what is the value of the result by the end of the program?
  const myHouse = createHouse('blue');
  let paint = myHouse.house_paint;

  myHouse.house_paint = 'red';
  paint = myHouse.getPaint()

  myHouse.setPaint('green');
  paint = myHouse.house_paint

  myHouse.deletePaint();

  let result = myHouse['house_paint']
  \`\`\`


  Finally, we combine this to work with some code that renders the following screen
  \`\`\`jsx
  const CelebrationMessage = ({ name }) => {
    const styling_data = {
      textAlign: 'center'
    }

    return <div style={styling_data}>{name}</div>
  }

  const App = () => {
    return (
      <section style={{ border: '3px solid black' }}>
        <header>
          <h2>Good job!</h2>
        </header>

        <CelebrationMessage name="You created a small app!" />
      </section>
    )
  }
  \`\`\`


  And that's all! In the last example, we've used a library called React, which gives us access to special functions that are specialized for rendering elements on a screen. But it follows the same thought process as the stuff before it.

  ### Conclusion
  Remember that failing faster is in your best interest when learning new skills with software. This one pager document will be available inside of the app. There are also many other features to help your journey along the way, but I'll leave that to your exploration of the platform and everything it has to offer.

  Stay focused and best of luck with the rest!

          `
    }
  }, {
    group: "tutorial",
    lab: "type",
    title: "Multiple Choice",
    description: "Choose one answer.",
    isMultipleChoice: true,
    showPreview: true,
    question: {
      questionText: "Paver needs a tile count it can do math with. Which value is a JavaScript number?",
      previewCode: "function TypeInspectorPreview() {\n  const [selected, setSelected] = React.useState('42');\n  const types = [\n    { label: '42', type: 'number', color: '#3b82f6', desc: 'Numeric value used for math and calculations' },\n    { label: \"'42'\", type: 'string', color: '#f59e0b', desc: 'Text characters wrapped in quotes' },\n    { label: 'true', type: 'boolean', color: '#8b5cf6', desc: 'Logical true / false boolean flag' },\n    { label: 'null', type: 'object', color: '#64748b', desc: 'Intentional absence of any object value' }\n  ];\n  const cur = types.find(t => t.label === selected) || types[0];\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>typeof {selected}:</span>\n        <span style={{ background: cur.color, color: 'white', fontWeight: 800, padding: '2px 8px', borderRadius: 6, fontSize: 12 }}>\"{cur.type}\"</span>\n      </div>\n      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(68px, 1fr))', gap: 6, marginBottom: 8 }}>\n        {types.map(t => (\n          <button key={t.label} onClick={() => setSelected(t.label)} style={{ minHeight: 34, padding: '4px 8px', borderRadius: 6, border: '1.5px solid', borderColor: selected === t.label ? '#3b82f6' : '#cbd5e1', background: selected === t.label ? '#eff6ff' : 'white', color: selected === t.label ? '#1d4ed8' : '#334155', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>{t.label}</button>\n        ))}\n      </div>\n      <div style={{ fontSize: 11, color: '#64748b', background: 'white', padding: '6px 8px', borderRadius: 6, border: '1px solid #e2e8f0' }}>\n        {cur.desc}\n      </div>\n    </div>\n  );\n}",
      options: ["42", "'42'", "true", "null"],
      answer: "42"
    }
  }, {
    group: "tutorial",
    lab: "declare",
    title: "Multiple Answer",
    description: "Choose every correct answer.",
    isMultipleAnswerChoice: true,
    showPreview: true,
    question: {
      questionText: "The lifters store each wall section in a variable, like `walls = 2`. Which keywords can declare a JavaScript variable?",
      previewCode: "function VariableKeywordsPreview() {\n  const [selected, setSelected] = React.useState('let');\n  const items = [\n    { kw: 'let', valid: true, sample: 'let walls = 2;', desc: '✓ Valid: Declares a re-assignable variable' },\n    { kw: 'const', valid: true, sample: 'const height = 3;', desc: '✓ Valid: Declares a block-scoped constant' },\n    { kw: 'style', valid: false, sample: 'style wall = 30;', desc: '✗ Invalid: \"style\" is a CSS/property word, not a declaration keyword' },\n    { kw: 'return', valid: false, sample: 'return roof = 4;', desc: '✗ Invalid: \"return\" exits functions, does not declare variables' }\n  ];\n  const cur = items.find(i => i.kw === selected) || items[0];\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>Variable Keyword Tester</span>\n        <span style={{ background: cur.valid ? '#10b981' : '#ef4444', color: 'white', fontWeight: 800, padding: '2px 8px', borderRadius: 6, fontSize: 12 }}>{cur.valid ? '✓ Valid Keyword' : '✗ Invalid'}</span>\n      </div>\n      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(68px, 1fr))', gap: 6, marginBottom: 8 }}>\n        {items.map(it => (\n          <button key={it.kw} onClick={() => setSelected(it.kw)} style={{ minHeight: 34, padding: '4px 8px', borderRadius: 6, border: '1.5px solid', borderColor: selected === it.kw ? (it.valid ? '#10b981' : '#ef4444') : '#cbd5e1', background: selected === it.kw ? (it.valid ? '#dcfce7' : '#fee2e2') : 'white', color: selected === it.kw ? (it.valid ? '#15803d' : '#b91c1c') : '#334155', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>{it.kw}</button>\n        ))}\n      </div>\n      <div style={{ padding: '6px 8px', background: 'white', borderRadius: 6, border: '1px solid #e2e8f0', fontFamily: 'monospace', fontSize: 11.5, color: '#0f172a', marginBottom: 4 }}>\n        {cur.sample}\n      </div>\n      <div style={{ fontSize: 10.5, color: cur.valid ? '#15803d' : '#b91c1c', fontWeight: 600 }}>\n        {cur.desc}\n      </div>\n    </div>\n  );\n}",
      options: ["let", "const", "style", "return"],
      answer: ["let", "const"]
    }
  }, {
    group: "tutorial",
    title: "Match the Pairs",
    isMatchPairs: true,
    question: {
      questionText: "The wall press works like a function. Match parameter, return value, and function call with the description that defines each concept.",
      pairs: [{
        left: "Parameter",
        right: "A value a function receives, like a panel’s width"
      }, {
        left: "Return value",
        right: "The result a function sends back, like a finished panel"
      }, {
        left: "Function call",
        right: "An instruction that runs a function, like starting the wall press"
      }],
      choices: ["A value a function receives, like a panel’s width", "The result a function sends back, like a finished panel", "An instruction that runs a function, like starting the wall press"],
      answer: {
        Parameter: "A value a function receives, like a panel’s width",
        "Return value": "The result a function sends back, like a finished panel",
        "Function call": "An instruction that runs a function, like starting the wall press"
      }
    }
  }, {
    group: "tutorial",
    title: "Select Order",
    description: "Practice arranging visible program steps in execution order.",
    isSelectOrder: true,
    question: {
      questionText: "Arrange the statements so the program counts one wall panel, adds two more, and then displays the total.",
      options: ["let panels = 1;", "panels += 2;", "console.log(panels);"],
      answer: ["let panels = 1;", "panels += 2;", "console.log(panels);"]
    }
  }, {
    group: "tutorial",
    gameKey: "total",
    title: "Find the Relevant Line",
    isRelevantLine: true,
    question: {
      questionText: "Which line changes the `roofSheets` variable from 1 to 3?",
      code: "let roofSheets = 1;\nroofSheets += 2;\nconsole.log(roofSheets);",
      answer: [2]
    }
  }, {
    group: "tutorial",
    title: "Code Tracing",
    isCodeTracing: true,
    traceKey: "add",
    question: {
      questionText: "Trace the code and determine how many roof sections it prints.",
      code: "let sections = 1;\nsections += 2;\nconsole.log(sections);",
      options: ["1", "2", "3", "undefined"],
      answer: "3"
    }
  }, {
    group: "tutorial",
    gameKey: "constant",
    title: "Fill in the Code Blanks",
    isFillCodeBlanks: true,
    question: {
      questionText: "Declare `doorPlate` as a constant with a value of 25.",
      template: "{{keyword}} doorPlate = 25;",
      blanks: [{
        key: "keyword",
        hint: "A variable keyword"
      }],
      answer: {
        keyword: "const"
      }
    }
  }, {
    group: "tutorial",
    gameKey: "list",
    title: "Code Completion",
    description: "Choose a complete code solution.",
    isCodeCompletion: true,
    question: {
      questionText: "Which code declares a list of window panes?",
      options: ["const panes = ['left', 'center', 'right'];", "const panes = 'left, center, right';", "const panes = { left: true, center: true, right: true };"],
      answer: "const panes = ['left', 'center', 'right'];"
    }
  }, {
    group: "tutorial",
    title: "Parsons Problem",
    isParsonsProblem: true,
    question: {
      questionText: "Reorder the lines to build the chimney’s smoke function.",
      lines: ["function puffSmoke() {", "  console.log('Puff!');", "}"],
      answer: ["function puffSmoke() {", "  console.log('Puff!');", "}"]
    }
  }, {
    group: "tutorial",
    title: "Short Answer",
    description: "Enter a concise answer.",
    isSingleLineText: true,
    question: {
      questionText: "The workshop sign’s name never changes. Which keyword fills the blank to make `signName` a constant?",
      code: "____ signName = \"Workshop\";",
      placeholder: "Type your answer",
      answer: "const"
    }
  }, {
    group: "tutorial",
    gameKey: "variables",
    title: "Open Response",
    description: "Explain an idea in your own words.",
    isText: true,
    question: {
      questionText: "The crew’s cutting plan repeats the same plank length, 120, in ten places. Why are variables useful here, and in programs generally?",
      code: "cutPlank(120);\ncutPlank(120);\nmarkShelf(120 - 4);\nfitDoorFrame(120);\n// …and six more places"
    }
  }, {
    group: "tutorial",
    gameKey: "age",
    title: "Code Writing",
    description: "Create code from a requirement.",
    isCode: true,
    isTerminal: false,
    question: {
      questionText: "Declare a variable named `tools` for the toolbox with the value 12.",
      starterCode: "// Write your code below\n",
      answer: "let tools = 12;",
      tests: ["Declares tools with value 12"]
    }
  }, {
    group: "tutorial",
    gameKey: "enter",
    title: "Terminal Practice",
    description: "Practice a command in context.",
    isCode: true,
    isTerminal: true,
    question: {
      questionText: "Change into the `workshop` directory."
    }
  }, {
    group: "tutorial",
    gameKey: "print",
    title: "Choose the Best Implementation",
    isBestImplementation: true,
    question: {
      questionText: "You have an array named `boards` and a function named `cutBoard`. Which implementation cuts every board and continues to work if the array grows or shrinks?",
      options: ["boards.forEach(cutBoard);", "cutBoard(boards[0]);\ncutBoard(boards[1]);", "boards = cutBoard;"],
      answer: "boards.forEach(cutBoard);"
    }
  }, {
    group: "tutorial",
    gameKey: "score",
    title: "Fix the Bug",
    isFixBug: true,
    showPreview: true,
    question: {
      questionText: "Repair the bug so the crate count can grow, while preserving the intended behavior.",
      previewCode: "function ConstLetMutationPreview() {\n  const [useLet, setUseLet] = React.useState(false);\n  const [score, setScore] = React.useState(1);\n  const [error, setError] = React.useState(false);\n  const handleIncrement = () => {\n    if (!useLet) {\n      setError(true);\n    } else {\n      setScore(s => s + 1);\n      setError(false);\n    }\n  };\n  const handleToggle = (toLet) => {\n    setUseLet(toLet);\n    setError(false);\n    setScore(1);\n  };\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>Declaration Keyword:</span>\n        <div style={{ display: 'flex', gap: 4 }}>\n          <button onClick={() => handleToggle(false)} style={{ padding: '3px 8px', borderRadius: 5, border: '1px solid', borderColor: !useLet ? '#ef4444' : '#cbd5e1', background: !useLet ? '#fee2e2' : 'white', color: !useLet ? '#b91c1c' : '#64748b', fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>const (Bug)</button>\n          <button onClick={() => handleToggle(true)} style={{ padding: '3px 8px', borderRadius: 5, border: '1px solid', borderColor: useLet ? '#10b981' : '#cbd5e1', background: useLet ? '#dcfce7' : 'white', color: useLet ? '#15803d' : '#64748b', fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>let (Fix ✓)</button>\n        </div>\n      </div>\n      <div style={{ padding: '8px 10px', background: 'white', borderRadius: 6, border: '1px solid #e2e8f0', marginBottom: 8, fontFamily: 'monospace', fontSize: 11.5 }}>\n        <div>{useLet ? 'let' : 'const'} crates = 1;</div>\n        <div style={{ color: '#64748b' }}>crates += 1;</div>\n      </div>\n      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>\n        <button onClick={handleIncrement} style={{ minHeight: 34, padding: '4px 12px', borderRadius: 6, background: '#3b82f6', color: 'white', border: 0, fontWeight: 700, fontSize: 11.5, cursor: 'pointer' }}>Run crates += 1</button>\n        {error ? (\n          <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>✗ TypeError: Assignment to constant</span>\n        ) : (\n          <span style={{ background: '#dcfce7', color: '#15803d', padding: '3px 8px', borderRadius: 6, fontSize: 11.5, fontWeight: 800 }}>✓ crates = {score}</span>\n        )}\n      </div>\n    </div>\n  );\n}",
      starterCode: "const crates = 1;\ncrates += 1;",
      answer: "let crates = 1;\ncrates += 1;",
      tests: ["crates can be updated", "The final crates count is 2"]
    }
  }, {
    group: "tutorial",
    gameKey: "repeat",
    title: "Refactoring Challenge",
    isRefactoringChallenge: true,
    question: {
      questionText: "Improve the code that places the ladder rungs without changing its behavior.",
      starterCode: "placeRung(1);\nplaceRung(2);\nplaceRung(3);",
      tests: ["Still places rungs 1, 2, and 3", "Uses a loop"]
    }
  }, {
    group: "tutorial",
    title: "Build Your App",
    description: "Build an app with what you learned in this chapter.",
    isConversationReview: true,
    question: {
      questionText: "Choose and name a small app idea. We will help it grow as you progress!",
      range: [1, 16]
    }
  }, {
    group: "1",
    title: "Data Types in Programming",
    skill: "You matched numbers, strings, booleans and undefined to their JavaScript types.",
    description: "Match JavaScript literal values to their corresponding primitive data types.",
    isMatchPairs: true,
    question: {
      questionText: "Match each literal value to its correct primitive data type in JavaScript:",
      pairs: [{
        left: "`\"concrete\"`",
        right: "`string`"
      }, {
        left: "`42`",
        right: "`number`"
      }, {
        left: "`true`",
        right: "`boolean`"
      }, {
        left: "`undefined`",
        right: "`undefined`"
      }],
      choices: ["`string`", "`number`", "`boolean`", "`undefined`"],
      answer: {
        "`42`": "`number`",
        "`\"concrete\"`": "`string`",
        "`true`": "`boolean`",
        "`undefined`": "`undefined`"
      }
    }
  }, {
    group: "1",
    gameKey: "header",
    title: "Anatomy of a Function Declaration",
    skill: "You declared a height parameter so the same function can raise columns of different sizes.",
    description: "Select the correct function header and parameter syntax.",
    isCodeCompletion: true,
    question: {
      questionText: "Which function header completes this code so it can take a column’s height?",
      code: "_____ {\n  return 'Column height: ' + height;\n}",
      options: ["function raiseColumn(height)", "function raiseColumn()", "def raiseColumn(height)", "fun raiseColumn(height)"],
      answer: "function raiseColumn(height)"
    }
  }, {
    group: "1",
    gameKey: "returned",
    title: "Function Return Values vs Console Output",
    skill: "You used return to pass a measurement back to the caller. console.log only displays it.",
    description: "Understand the critical difference between return values and console.log.",
    isMultipleChoice: true,
    question: {
      questionText: "`measureColumn()` logs the column’s height, but the next column gets `NaN`. What is the primary difference between returning a value from a function and calling `console.log()`?",
      code: "function measureColumn() {\n  console.log(3);\n}\n\nconst nextHeight = measureColumn() + 1;\nconsole.log(nextHeight); // NaN",
      options: ["`return` sends data back to the caller for code to use, whereas `console.log` only displays a value for observation.", "`console.log` sends its displayed value back to the caller, whereas `return` only shows it in developer tools.", "`return` ends the entire JavaScript program, whereas `console.log` continues it.", "Both make the value available to later calculations in exactly the same way."],
      answer: "`return` sends data back to the caller for code to use, whereas `console.log` only displays a value for observation."
    }
  }, {
    group: "1",
    gameKey: "arrow",
    title: "Refactoring to Modern Arrow Functions",
    skill: "You wrote an arrow function that returns the sum of two heights in one expression.",
    description: "Refactor a classic function declaration into a concise ES6 arrow function.",
    isRefactoringChallenge: true,
    showPreview: true,
    question: {
      questionText: "Refactor the classic `addHeights` function, which stacks two column sections, into a one-line arrow function:",
      previewCode: "function ArrowFunctionPreview() {\n  const [a, setA] = React.useState(3);\n  const [b, setB] = React.useState(5);\n  const result = a + b;\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>Arrow Function: <span style={{ fontFamily: 'monospace' }}>const addHeights = (a, b) =&gt; a + b;</span></span>\n        <span style={{ background: '#3b82f6', color: 'white', fontWeight: 800, padding: '2px 8px', borderRadius: 6, fontSize: 12.5 }}>addHeights({a}, {b}) = {result}</span>\n      </div>\n      <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>\n        <div style={{ flex: '1 1 100px' }}>\n          <label style={{ fontSize: 10.5, color: '#64748b', fontWeight: 600, display: 'block', marginBottom: 2 }}>Param a: {a}</label>\n          <input type=\"range\" min=\"1\" max=\"20\" value={a} onChange={(e) => setA(Number(e.target.value))} style={{ width: '100%' }} />\n        </div>\n        <div style={{ flex: '1 1 100px' }}>\n          <label style={{ fontSize: 10.5, color: '#64748b', fontWeight: 600, display: 'block', marginBottom: 2 }}>Param b: {b}</label>\n          <input type=\"range\" min=\"1\" max=\"20\" value={b} onChange={(e) => setB(Number(e.target.value))} style={{ width: '100%' }} />\n        </div>\n      </div>\n      <div style={{ padding: '6px 8px', background: '#0f172a', borderRadius: 6, color: '#38bdf8', fontSize: 11, fontFamily: 'monospace', overflowX: 'auto', whiteSpace: 'nowrap' }}>\n        <span style={{ color: '#f472b6' }}>const</span> addHeights = ({a}, {b}) =&gt; {a} + {b} <span style={{ color: '#10b981', display: 'inline-block' }}>// returns {result}</span>\n      </div>\n    </div>\n  );\n}",
      starterCode: "function addHeights(a, b) {\n  return a + b;\n}",
      answer: "const addHeights = (a, b) => a + b;",
      tests: ["Returns 7 when passed (3, 4)", "Uses concise arrow function syntax"]
    }
  }, {
    group: "1",
    title: "Comparison & Logical Operators",
    skill: "You combined strict comparisons with logical operators to check the sensor readings.",
    description: "Match comparison and logical operators to their operational behavior.",
    isMatchPairs: true,
    question: {
      questionText: "Both alignment sensors must agree before the beam goes up: `left === right && gap >= 2`. Match each operator to its logical comparison role:",
      pairs: [{
        left: "`===`",
        right: "Strict equality (checks both value and data type)"
      }, {
        left: "`!==`",
        right: "Strict inequality (checks if value or type differs)"
      }, {
        left: "`>=`",
        right: "Greater than or equal to comparison"
      }, {
        left: "`&&`",
        right: "Logical AND (true only if both expressions are true)"
      }],
      choices: ["Strict equality (checks both value and data type)", "Strict inequality (checks if value or type differs)", "Greater than or equal to comparison", "Logical AND (true only if both expressions are true)"],
      answer: {
        "`===`": "Strict equality (checks both value and data type)",
        "`!==`": "Strict inequality (checks if value or type differs)",
        "`>=`": "Greater than or equal to comparison",
        "`&&`": "Logical AND (true only if both expressions are true)"
      }
    }
  }, {
    group: "1",
    title: "Constructing an If-Else Tree",
    skill: "You checked the highest grade first so each steel bar takes the first matching branch.",
    description: "Arrange lines into a clean cascading conditional that grades steel by its strength.",
    isParsonsProblem: true,
    showPreview: true,
    question: {
      questionText: "Grade each steel bar by its strength score, so only the best one goes into the last column. Arrange the lines into a structured `if` / `else if` / `else` chain:",
      previewCode: "function GradeBranchPreview() {\n  const [strength, setStrength] = React.useState(85);\n  const grade = strength >= 90 ? 'A' : strength >= 80 ? 'B' : 'C';\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Strength: {strength}</span>\n        <span style={{ background: grade === 'A' ? '#10b981' : grade === 'B' ? '#3b82f6' : '#f59e0b', color: 'white', fontWeight: 800, padding: '2px 8px', borderRadius: 6, fontSize: 13 }}>Grade: {grade}</span>\n      </div>\n      <input type=\"range\" min=\"50\" max=\"100\" value={strength} onChange={(e) => setStrength(Number(e.target.value))} style={{ width: '100%', marginBottom: 10 }} />\n      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11, fontFamily: 'monospace' }}>\n        <div style={{ padding: '4px 6px', borderRadius: 4, background: strength >= 90 ? '#dcfce7' : '#f1f5f9', color: strength >= 90 ? '#15803d' : '#94a3b8', borderLeft: strength >= 90 ? '3px solid #22c55e' : '3px solid transparent', overflowX: 'auto', whiteSpace: 'nowrap' }}>if (strength &gt;= 90) return \"A\" {strength >= 90 ? '✓ Active' : ''}</div>\n        <div style={{ padding: '4px 6px', borderRadius: 4, background: strength < 90 && strength >= 80 ? '#dbeafe' : '#f1f5f9', color: strength < 90 && strength >= 80 ? '#1d4ed8' : '#94a3b8', borderLeft: strength < 90 && strength >= 80 ? '3px solid #3b82f6' : '3px solid transparent', overflowX: 'auto', whiteSpace: 'nowrap' }}>else if (strength &gt;= 80) return \"B\" {strength < 90 && strength >= 80 ? '✓ Active' : ''}</div>\n        <div style={{ padding: '4px 6px', borderRadius: 4, background: strength < 80 ? '#fef3c7' : '#f1f5f9', color: strength < 80 ? '#b45309' : '#94a3b8', borderLeft: strength < 80 ? '3px solid #f59e0b' : '3px solid transparent', overflowX: 'auto', whiteSpace: 'nowrap' }}>else return \"C\" {strength < 80 ? '✓ Active' : ''}</div>\n      </div>\n    </div>\n  );\n}",
      lines: ["if (strength >= 90) {", "  return \"A\";", "} else if (strength >= 80) {", "  return \"B\";", "} else {", "  return \"C\";", "}"],
      answer: ["if (strength >= 90) {", "  return \"A\";", "} else if (strength >= 80) {", "  return \"B\";", "} else {", "  return \"C\";", "}"]
    }
  }, {
    group: "1",
    title: "Fixing an Off-By-One Comparison Bug",
    skill: "You included the boundary value with >= so a beam exactly 21 meters long passes.",
    description: "Correct the comparison so that a value exactly on the limit passes.",
    isFixBug: true,
    mission: "gate",
    question: {
      questionText: "Fix the condition below so that beams 21 meters or longer pass inspection:",
      previewCode: "function AgeBoundaryPreview() {\n  return <AgeBoundaryVisualization language=\"en\" />;\n}",
      starterCode: "function canSpan(length) {\n  if (length > 21) {\n    return true;\n  }\n  return false;\n}",
      answer: "function canSpan(length) {\n  if (length >= 21) {\n    return true;\n  }\n  return false;\n}",
      tests: ["canSpan(21) returns true", "canSpan(20) returns false"]
    }
  }, {
    group: "1",
    title: "Truthy and Falsy Values",
    skill: "You identified falsy values that make JavaScript skip an if block.",
    description: "Identify all values that evaluate to false when cast to a boolean in JavaScript.",
    isMultipleAnswerChoice: true,
    showPreview: true,
    question: {
      questionText: "The crane lowers the beam only when `if (reading)` passes. Select every reading that is falsy in JavaScript, so the check fails:",
      previewCode: "function TruthyFalsyPreview() {\n  const [selected, setSelected] = React.useState('0');\n  const values = [\n    { label: '0', val: 0 },\n    { label: '\"\"', val: '' },\n    { label: 'null', val: null },\n    { label: 'undefined', val: undefined },\n    { label: 'NaN', val: NaN },\n    { label: 'false', val: false },\n    { label: '\"0\"', val: '0' },\n    { label: '[]', val: [] },\n    { label: '{}', val: {} },\n  ];\n  const activeItem = values.find(v => v.label === selected);\n  const isTruthy = Boolean(activeItem ? activeItem.val : false);\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 10, border: '1px solid #cbd5e1' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>Boolean({selected}) evaluates to:</span>\n        <span style={{ background: isTruthy ? '#10b981' : '#ef4444', color: 'white', fontWeight: 800, padding: '4px 10px', borderRadius: 6, fontSize: 13 }}>{isTruthy ? '\u2713 Truthy' : '\u2717 Falsy'}</span>\n      </div>\n      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(64px, 1fr))', gap: 6 }}>\n        {values.map(v => (\n          <button key={v.label} onClick={() => setSelected(v.label)} style={{ minHeight: 38, padding: '6px 8px', borderRadius: 7, border: '1.5px solid', borderColor: selected === v.label ? '#2563eb' : '#cbd5e1', background: selected === v.label ? '#dbeafe' : 'white', color: selected === v.label ? '#1e40af' : '#1e293b', fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v.label}</button>\n        ))}\n      </div>\n    </div>\n  );\n}",
      options: ["0", '""', "null", "undefined", "NaN", "false", '"0"', "[]", "{}"],
      answer: ["0", '""', "null", "undefined", "NaN", "false"]
    }
  }, {
    group: "1",
    gameKey: "guard",
    title: "Guard Clauses and Early Returns",
    skill: "You used an early return to stop the crane when the weight is zero or negative.",
    description: "Complete the guard clause comparison to halt invalid execution.",
    isFillCodeBlanks: true,
    showPreview: true,
    question: {
      questionText: "Complete the guard clause condition so the crane returns early if the beam weight is less than or equal to zero:",
      previewCode: "function GuardClausePreview() {\n  const [weight, setAmount] = React.useState(50);\n  const isInvalid = weight <= 0;\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Beam weight: {weight} kg</span>\n        <span style={{ background: isInvalid ? '#ef4444' : '#10b981', color: 'white', fontWeight: 800, padding: '2px 8px', borderRadius: 6, fontSize: 12 }}>{isInvalid ? 'Early Return: Invalid' : 'Lifted: ' + weight + ' kg'}</span>\n      </div>\n      <input type=\"range\" min=\"-20\" max=\"100\" value={weight} onChange={(e) => setAmount(Number(e.target.value))} style={{ width: '100%', marginBottom: 10 }} />\n      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11, fontFamily: 'monospace' }}>\n        <div style={{ padding: '4px 6px', borderRadius: 4, background: isInvalid ? '#fee2e2' : '#f1f5f9', color: isInvalid ? '#b91c1c' : '#94a3b8', borderLeft: isInvalid ? '3px solid #ef4444' : '3px solid transparent', overflowX: 'auto', whiteSpace: 'nowrap' }}>if (weight &lt;= 0) return 'Invalid weight' {isInvalid ? '← Halts Here' : ''}</div>\n        <div style={{ padding: '4px 6px', borderRadius: 4, background: !isInvalid ? '#dcfce7' : '#f1f5f9', color: !isInvalid ? '#15803d' : '#94a3b8', borderLeft: !isInvalid ? '3px solid #22c55e' : '3px solid transparent', overflowX: 'auto', whiteSpace: 'nowrap' }}>return 'Lifted' {!isInvalid ? '← Processed' : '(Skipped)'}</div>\n      </div>\n    </div>\n  );\n}",
      template: "function liftBeam(weight) {\n  if (weight {{<=}} {{0}}) {\n    return 'Invalid weight';\n  }\n  return 'Lifted';\n}",
      blanks: [{
        key: "<=",
        hint: "Comparison operator that includes equality"
      }, {
        key: "0",
        hint: "The boundary value"
      }],
      answer: {
        "<=": "<=",
        0: "0"
      }
    }
  }, {
    group: "1",
    gameKey: "help",
    title: "Terminal Practice: Help Command",
    skill: "You used help to discover Bash’s built-in commands.",
    description: "Discover built-in shell assistance in a Bash terminal environment.",
    isCode: true,
    isTerminal: true,
    question: {
      questionText: "In a Bash terminal environment, enter the help command to discover basic commands."
    }
  }, {
    group: "1",
    title: "For Loop Termination with break",
    skill: "You used break to leave the loop as soon as the printer reached the cap.",
    description: "Identify the control flow keyword used to exit loops early.",
    isSingleLineText: true,
    question: {
      questionText: "The column printer has to stop as soon as it reaches the cap. Which keyword fills the blank to exit the loop immediately, before its condition becomes false?",
      code: "for (let ring = 1; ring <= 10; ring++) {\n  if (ring === cap) ____;\n  printRing(ring);\n}",
      answer: "break"
    }
  }, {
    group: "1",
    lab: "iteration",
    title: "Sequence of Loop Execution",
    skill: "You traced a for loop from setup through its condition, body and counter update.",
    description: "Order the lifecycle stages of a standard for loop during execution.",
    isSelectOrder: true,
    question: {
      questionText: "The column printer runs the loop below. Arrange the steps from loop setup through the end of its first pass:",
      code: "for (let ring = 0; ring < 3; ring++) {\n  printRing(ring);\n}",
      options: ["Initialize counter variable once", "Evaluate loop condition", "Execute loop body code block", "Increment counter expression"],
      answer: ["Initialize counter variable once", "Evaluate loop condition", "Execute loop body code block", "Increment counter expression"]
    }
  }, {
    group: "1",
    gameKey: "sumLoop",
    title: "Code Writing: Array Sum Accumulator",
    skill: "You accumulated the heights in an array and returned their sum.",
    description: "Write a function that iterates through an array to compute its total sum.",
    isCode: true,
    question: {
      questionText: "Write a function `sumHeights(heights)` that iterates through an array of column heights and returns their total:",
      starterCode: "function sumHeights(heights) {\n  // Start with a total, visit each height,\n  // and return the result.\n}",
      answer: "function sumHeights(heights) {\n  let total = 0;\n  for (let n of heights) {\n    total += n;\n  }\n  return total;\n}",
      tests: ["sumHeights returns a number", "sumHeights([1, 2, 3, 4]) returns 10"]
    }
  }, {
    group: "1",
    gameKey: "sumRoute",
    title: "Best Implementation: Summing Array Elements",
    skill: "You used reduce with a starting value of zero to add every section’s height.",
    description: "Select the cleanest and most idiomatic way to calculate the sum of numbers in JavaScript.",
    isBestImplementation: true,
    question: {
      questionText: "Which implementation provides the cleanest, most declarative approach to add up an array of column section heights?",
      options: ["const stackHeight = (sections) =>\n  sections.reduce((total, n) => total + n, 0);", "function stackHeight(sections) {\n  let total = 0;\n  for (let i = 0; i < sections.length; i++) {\n    total = total + sections[i];\n  }\n  return total;\n}", "const stackHeight = (sections) => {\n  let total = 0;\n  sections.forEach((n) => {\n    total += n;\n  });\n  return total;\n};", "function stackHeight(sections) {\n  return eval(sections.join('+'));\n}"],
      answer: "const stackHeight = (sections) =>\n  sections.reduce((total, n) => total + n, 0);"
    }
  }, {
    group: "1",
    title: "Code Tracing: Loop Counter Iteration",
    skill: "You traced three doublings from 1 ring to 2, then 4, then 8.",
    description: "Trace variable state through loop iterations.",
    isCodeTracing: true,
    traceKey: "charge",
    mission: "charge",
    question: {
      questionText: "Each pass doubles the stack of rings on the column. What will be printed to the console after executing this loop?",
      previewCode: "function LoopTracePreview() {\n  return <LoopTraceVisualization language=\"en\" />;\n}",
      code: "let rings = 1;\nfor (let i = 0; i < 3; i++) {\n  rings *= 2;\n}\nconsole.log(rings);",
      options: ["8", "6", "4", "16"],
      answer: "8"
    }
  }, {
    group: "1",
    lab: "counter",
    title: "Fixing an Infinite Loop Condition",
    skill: "You advanced the counter each pass so the loop stops after printing 0, 1 and 2.",
    description: "Fix the loop condition that causes an infinite loop.",
    isFixBug: true,
    question: {
      questionText: "The roof beam feeder keeps sending the same beam. Fix the loop counter update so it reaches the loop termination condition without freezing:",
      starterCode: "function feedRoofBeams() {\n  let i = 0;\n  while (i < 3) {\n    console.log(i);\n  }\n}",
      answer: "function feedRoofBeams() {\n  let i = 0;\n  while (i < 3) {\n    console.log(i);\n    i++;\n  }\n}",
      tests: ["Increments i by 1 each iteration", "Terminates after 3 iterations"]
    }
  }, {
    group: "1",
    gameKey: "greeting",
    title: "Refactoring String Concatenation to Template Literals",
    skill: "You inserted a name and role into a template literal with ${…}.",
    description: "Modernize string concatenation with backticks and interpolation.",
    isRefactoringChallenge: true,
    showPreview: true,
    question: {
      questionText: "Refactor the crew badge’s string concatenation below to use an ES6 template literal with backticks:",
      previewCode: "function TemplateLiteralPreview() {\n  const [name, setName] = React.useState('Mason');\n  const [role, setRole] = React.useState('Bricklayer');\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>\n        <input value={name} onChange={(e) => setName(e.target.value)} placeholder=\"Name\" style={{ flex: '1 1 90px', minHeight: 32, padding: '4px 8px', fontSize: 11.5, borderRadius: 5, border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />\n        <select value={role} onChange={(e) => setRole(e.target.value)} style={{ flex: '1 1 110px', minHeight: 32, padding: '4px 6px', fontSize: 11.5, borderRadius: 5, border: '1px solid #cbd5e1', background: 'white' }}>\n          <option value=\"Bricklayer\">Bricklayer</option>\n          <option value=\"Painter\">Painter</option>\n          <option value=\"Welder\">Welder</option>\n        </select>\n      </div>\n      <div style={{ padding: '8px 10px', background: '#0f172a', borderRadius: 6, color: '#f8fafc', fontSize: 11.5, fontFamily: 'monospace', overflowX: 'auto', whiteSpace: 'nowrap' }}>\n        <span style={{ color: '#38bdf8' }}>`Builder </span>\n        <span style={{ background: '#ec4899', color: 'white', padding: '1px 4px', borderRadius: 3 }}>${'{name}'}</span>\n        <span style={{ color: '#38bdf8' }}> is a </span>\n        <span style={{ background: '#8b5cf6', color: 'white', padding: '1px 4px', borderRadius: 3 }}>${'{role}'}</span>\n        <span style={{ color: '#38bdf8' }}>.`</span>\n      </div>\n      <div style={{ marginTop: 6, fontSize: 11.5, color: '#0f172a', fontWeight: 600 }}>\n        Result: <span style={{ color: '#16a34a' }}>\"Builder {name} is a {role}.\"</span>\n      </div>\n    </div>\n  );\n}",
      starterCode: "function createBadge(name, role) {\n  return \"Builder \" + name +\n    \" is a \" + role + \".\";\n}",
      answer: "function createBadge(name, role) {\n  return `Builder ${name} is a ${role}.`;\n}",
      tests: ["Returns \"Builder Mason is a Bricklayer.\"", "Uses template literal backticks"]
    }
  }, {
    group: "1",
    gameKey: "shift",
    title: "Locating Array Mutation Bug",
    skill: "You found where shift() removes the first item and changes the original array.",
    description: "Find the line where an unexpected mutation occurs.",
    isRelevantLine: true,
    showPreview: true,
    question: {
      questionText: "The crane lifts roof beams from the front of the queue. Select the line where the first element of the array is removed:",
      previewCode: "function ArrayMutationPreview() {\n  const [beams, setBeams] = React.useState(['beam A', 'beam B', 'beam C']);\n  const [log, setLog] = React.useState('Initial array with 3 beams.');\n  const handlePush = () => {\n    if (!beams.includes('beam D')) {\n      setBeams([...beams, 'beam D']);\n      setLog('beams.push(\"beam D\") appended to the end.');\n    }\n  };\n  const handleShift = () => {\n    if (beams.length > 0) {\n      const removed = beams[0];\n      setBeams(beams.slice(1));\n      setLog(`beams.shift() removed \"${removed}\" from index 0.`);\n    }\n  };\n  const handleReset = () => {\n    setBeams(['beam A', 'beam B', 'beam C']);\n    setLog('Reset array to initial state.');\n  };\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ fontSize: 11, color: '#64748b', marginBottom: 6, wordBreak: 'break-word' }}>{log}</div>\n      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8, minHeight: 32, alignItems: 'center' }}>\n        {beams.map((f, idx) => (\n          <span key={f + idx} style={{ padding: '3px 8px', borderRadius: 6, background: '#10b981', color: 'white', fontWeight: 700, fontSize: 11 }}>[{idx}] {f}</span>\n        ))}\n        {beams.length === 0 && <span style={{ color: '#94a3b8', fontSize: 11 }}>Array is empty []</span>}\n      </div>\n      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>\n        <button onClick={handlePush} style={{ flex: '1 1 80px', minHeight: 34, padding: '4px 6px', borderRadius: 5, background: '#3b82f6', color: 'white', border: 0, fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>.push('beam D')</button>\n        <button onClick={handleShift} style={{ flex: '1 1 80px', minHeight: 34, padding: '4px 6px', borderRadius: 5, background: '#f59e0b', color: 'white', border: 0, fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>.shift()</button>\n        <button onClick={handleReset} style={{ minHeight: 34, padding: '4px 10px', borderRadius: 5, background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', fontWeight: 600, fontSize: 11, cursor: 'pointer' }}>Reset</button>\n      </div>\n    </div>\n  );\n}",
      code: "let beams = ['beam A', 'beam B', 'beam C'];\nbeams.push('beam D');\nlet removed = beams.shift();\nconsole.log(beams);",
      answer: 3
    }
  }, {
    group: "1",
    gameKey: "mkdir",
    title: "Terminal Practice: Creating Directories",
    skill: "You created an app directory with mkdir in the current folder.",
    description: "Practice creating a project folder in a command-line environment.",
    isCode: true,
    isTerminal: true,
    question: {
      questionText: "In a bash terminal environment, create a directory called `app` using the make directory command"
    }
  }, {
    group: "1",
    gameKey: "index",
    title: "Open Response: For Loops vs For...Of",
    skill: "You explained when a loop needs the index and when for…of can use the values directly.",
    description: "Explain the architectural trade-offs between indexed and iterable loops.",
    isText: true,
    question: {
      questionText: "The crew checks every joint in the `joints` array. `for...of` gives them each joint, but the report has to say \"Joint 3 is loose\". Explain the difference between iterating over an array with an indexed `for` loop versus a `for...of` loop. When is an indexed loop required over `for...of`?"
    }
  }, {
    group: "1",
    title: "Build Your App",
    skill: "You connected decisions, loops and arrays to a feature in your app.",
    isConversationReview: true,
    description: "See your app gain its first logic with variables, functions, conditions, loops, and arrays.",
    question: {
      questionText: "Your app can now make decisions and work with collections. Let's add that progress to your idea!",
      range: [19, 38]
    }
  }, {
    group: "2",
    title: "Object Literals and Property Access",
    skill: "You matched each object key to its value and used dot notation to read a property.",
    description: "Match object syntax concepts to their definitions and access methods.",
    isMatchPairs: true,
    question: {
      questionText: "Room 101 is stored as `{ number: 101, teacher: \"Rivera\", subject: \"Math\" }`. Match each JavaScript object concept to its description:",
      pairs: [{
        left: "Object Key",
        right: "The named identifier for a property in an object"
      }, {
        left: "Object Value",
        right: "The data stored at a specific property key"
      }, {
        left: "`room.teacher`",
        right: "Dot notation for direct property access"
      }, {
        left: "`room[\"subject\"]`",
        right: "Bracket notation for dynamic or string-keyed access"
      }],
      choices: ["The named identifier for a property in an object", "The data stored at a specific property key", "Dot notation for direct property access", "Bracket notation for dynamic or string-keyed access"],
      answer: {
        "Object Key": "The named identifier for a property in an object",
        "Object Value": "The data stored at a specific property key",
        "`room.teacher`": "Dot notation for direct property access",
        "`room[\"subject\"]`": "Bracket notation for dynamic or string-keyed access"
      }
    }
  }, {
    group: "2",
    gameKey: "factory",
    title: "Code Writing: Object Factory Function",
    skill: "You wrote a factory function that returns a new desk object every time it is called.",
    description: "Write a function that builds and returns a structured object.",
    isCode: true,
    question: {
      questionText: "Every seat in room 101 needs its own desk. Write a function `createDesk(row, seat)` that returns an object containing `row`, `seat`, and an `isBuilt` property set to `true`:",
      starterCode: "function createDesk(row, seat) {\n  // Return an object with row, seat,\n  // and isBuilt.\n}",
      answer: "function createDesk(row, seat) {\n  return {\n    row,\n    seat,\n    isBuilt: true\n  };\n}",
      tests: ["createDesk returns an object", "createDesk(2, 3).isBuilt is true"]
    }
  }, {
    group: "2",
    gameKey: "extract",
    title: "Refactoring to Object Destructuring",
    skill: "You unpacked a room’s number and seat count in one destructuring assignment.",
    description: "Refactor verbose dot-notation property reads into clean object destructuring.",
    isRefactoringChallenge: true,
    showPreview: true,
    question: {
      questionText: "`describeRoom` reads the room’s `number` and `seats` one property at a time. Refactor those manual property assignments into a single destructuring assignment:",
      previewCode: "function ObjectDestructuringPreview() {\n  const room = { number: 102, seats: 24 };\n  const [unpacked, setUnpacked] = React.useState(true);\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>Source Object: room</span>\n        <button onClick={() => setUnpacked(u => !u)} style={{ padding: '3px 8px', minHeight: 30, borderRadius: 5, border: '1px solid #3b82f6', background: '#eff6ff', color: '#1d4ed8', fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>{unpacked ? 'Show Dot Notation' : 'Show Destructuring'}</button>\n      </div>\n      <div style={{ padding: '8px 10px', background: 'white', borderRadius: 6, border: '1px solid #e2e8f0', marginBottom: 8 }}>\n        <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{unpacked ? 'const { number, seats } = room;' : 'const number = room.number; const seats = room.seats;' }</div>\n        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>\n          <span style={{ padding: '3px 8px', borderRadius: 6, background: '#dbeafe', color: '#1d4ed8', fontWeight: 700, fontSize: 11 }}>number = {room.number}</span>\n          <span style={{ padding: '3px 8px', borderRadius: 6, background: '#dcfce7', color: '#15803d', fontWeight: 700, fontSize: 11 }}>seats = {room.seats}</span>\n        </div>\n      </div>\n      <div style={{ fontSize: 11.5, color: '#0f172a', fontWeight: 600 }}>\n        Formatted Output: <strong style={{ color: '#ec4899' }}>Room {room.number}: {room.seats} seats</strong>\n      </div>\n    </div>\n  );\n}",
      starterCode: "function describeRoom(room) {\n  const number = room.number;\n  const seats = room.seats;\n  return `Room ${number}: ${seats} seats`;\n}",
      answer: "function describeRoom(room) {\n  const { number, seats } = room;\n  return `Room ${number}: ${seats} seats`;\n}",
      tests: ["Returns 'Room 102: 24 seats'", "Uses object destructuring { number, seats }"]
    }
  }, {
    group: "2",
    gameKey: "spread",
    title: "The Object Spread Operator (Immutability)",
    skill: "You copied the room settings with spread and changed only the copy’s board.",
    description: "Clone and update object properties without mutating the original object.",
    isFillCodeBlanks: true,
    showPreview: true,
    question: {
      questionText: "Complete the object spread syntax to copy the room settings with the board switched to a chalkboard:",
      previewCode: "function ObjectSpreadPreview() {\n  const [board, setTheme] = React.useState('chalkboard');\n  const original = { room: 101, board: 'whiteboard', seats: 24 };\n  const updated = { ...original, board };\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>Immutable Object Spread</span>\n        <button onClick={() => setTheme(t => t === 'chalkboard' ? 'whiteboard' : 'chalkboard')} style={{ padding: '3px 8px', minHeight: 30, borderRadius: 5, border: '1px solid #8b5cf6', background: '#f5f3ff', color: '#6d28d9', fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>Toggle board: {board}</button>\n      </div>\n      <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>\n        <div style={{ flex: '1 1 120px', padding: '6px 8px', background: 'white', borderRadius: 6, border: '1px solid #cbd5e1', boxSizing: 'border-box' }}>\n          <div style={{ fontSize: 10, color: '#64748b', fontWeight: 700 }}>original (Untouched)</div>\n          <div style={{ fontSize: 11, fontFamily: 'monospace', color: '#334155' }}>board: \"{original.board}\"</div>\n        </div>\n        <div style={{ flex: '1 1 120px', padding: '6px 8px', background: '#f0fdf4', borderRadius: 6, border: '1px solid #86efac', boxSizing: 'border-box' }}>\n          <div style={{ fontSize: 10, color: '#15803d', fontWeight: 700 }}>updated = {'{ ...original, board }'}</div>\n          <div style={{ fontSize: 11, fontFamily: 'monospace', color: '#166534', fontWeight: 700 }}>board: \"{updated.board}\"</div>\n        </div>\n      </div>\n    </div>\n  );\n}",
      template: "const original = { room: 101, board: \"whiteboard\" };\nconst updated = { {{...original}}, board: {{\"chalkboard\"}} };",
      blanks: [{
        key: "...original",
        label: "Spread original object",
        hint: "...original"
      }, {
        key: "\"chalkboard\"",
        label: "Updated property value",
        hint: "\"chalkboard\""
      }],
      answer: {
        "...original": "...original",
        "\"chalkboard\"": "\"chalkboard\""
      }
    }
  }, {
    group: "2",
    gameKey: "instance",
    title: "Fixing Class Constructor Property Assignment",
    skill: "You used this to store the number and seat count on each new classroom.",
    description: "Correct the constructor property assignment to bind values to this.",
    isFixBug: true,
    question: {
      questionText: "Room 103 went up without a number or a seat count. Fix the `Classroom` constructor so that the `number` and `seats` arguments are saved to the instance:",
      starterCode: "class Classroom {\n  constructor(number, seats) {\n    number = number;\n    seats = seats;\n  }\n}",
      answer: "class Classroom {\n  constructor(number, seats) {\n    this.number = number;\n    this.seats = seats;\n  }\n}",
      tests: ["new Classroom(103, 6).number equals 103", "Uses this.number and this.seats"]
    }
  }, {
    group: "2",
    gameKey: "construct",
    title: "Class Instantiation with the new Keyword",
    skill: "You traced how new creates an instance and runs its constructor with that instance as this.",
    description: "Understand the lifecycle of creating an object instance from a class blueprint.",
    isMultipleChoice: true,
    showPreview: true,
    question: {
      questionText: "The desk plan is written, but room 103 is still empty. What happens when this line runs?",
      code: "const desk = new Desk(1, 4);",
      previewCode: "function ClassInstancePreview() {\n  const [desks, setDesks] = React.useState([{ row: 1, seat: 1 }]);\n  const build = () => {\n    const n = desks.length;\n    if (n < 6) setDesks([...desks, { row: Math.floor(n / 3) + 1, seat: (n % 3) + 1 }]);\n  };\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8, alignItems: 'center', justifyContent: 'space-between' }}>\n        <span style={{ fontSize: 11.5, color: '#334155', fontWeight: 700 }}>class Desk → {desks.length} {desks.length === 1 ? 'desk' : 'desks'}</span>\n        <button onClick={build} disabled={desks.length >= 6} style={{ minHeight: 34, padding: '4px 12px', background: '#ec4899', color: 'white', border: 0, borderRadius: 6, fontWeight: 700, fontSize: 11.5, cursor: 'pointer' }}>new Desk()</button>\n      </div>\n      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>\n        {desks.map((desk, i) => (\n          <div key={i} style={{ padding: '6px 8px', background: 'white', border: '1px solid #3b82f6', borderRadius: 6, fontSize: 11, color: '#1d4ed8', textAlign: 'center' }}>\n            row {desk.row}, seat {desk.seat}\n          </div>\n        ))}\n      </div>\n    </div>\n  );\n}",
      options: ["A new object instance is allocated in memory, its constructor executes with `this` bound to the new instance, and the instance is returned.", "The Desk class definition is deleted and replaced by a plain function.", "The code serializes the class into a static JSON string on disk.", "The class executes without allocating internal state."],
      answer: "A new object instance is allocated in memory, its constructor executes with `this` bound to the new instance, and the instance is returned."
    }
  }, {
    group: "2",
    title: "Class and Method Lifecycle Order",
    skill: "You put class definition, construction and the first method call in order.",
    description: "Sequence the execution milestones of defining and invoking class instances.",
    isSelectOrder: true,
    question: {
      questionText: "Room 104 goes up from a `Classroom` class with an `openDoor()` method. Arrange the phases of defining and using a class instance in chronological execution order:",
      options: ["Define the class template with `constructor` and methods", "Instantiate the object with the `new ClassName(args)` syntax", "The `constructor` method executes and initializes properties on `this`", "Invoke an instance method (e.g. `room.openDoor()`)"],
      answer: ["Define the class template with `constructor` and methods", "Instantiate the object with the `new ClassName(args)` syntax", "The `constructor` method executes and initializes properties on `this`", "Invoke an instance method (e.g. `room.openDoor()`)"]
    }
  }, {
    group: "2",
    gameKey: "detach",
    title: "Locating Detached Method Context Bug",
    skill: "You found why a detached method loses its desk as this when called on its own.",
    description: "Identify the line where this becomes undefined when decoupling a method.",
    isRelevantLine: true,
    showPreview: true,
    question: {
      questionText: "`detachedRaise(10)` should make the desk 10 cm taller, but it throws an error. Select the line where detaching the method from the instance causes lost `this` context:",
      previewCode: "function DetachedContextPreview() {\n  const [height, setHeight] = React.useState(60);\n  const [error, setError] = React.useState(null);\n  const handleMethodCall = () => {\n    setHeight(h => h + 10);\n    setError(null);\n  };\n  const handleDetachedCall = () => {\n    setError('TypeError: Cannot read properties of undefined (reading height)');\n  };\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>desk = new Desk(60)</span>\n        <span style={{ background: '#10b981', color: 'white', fontWeight: 800, padding: '2px 8px', borderRadius: 6, fontSize: 12 }}>height: {height} cm</span>\n      </div>\n      <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>\n        <button onClick={handleMethodCall} style={{ flex: '1 1 120px', minHeight: 34, padding: '4px 6px', borderRadius: 5, background: '#3b82f6', color: 'white', border: 0, fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>desk.raise(10) (this ✓)</button>\n        <button onClick={handleDetachedCall} style={{ flex: '1 1 120px', minHeight: 34, padding: '4px 6px', borderRadius: 5, background: '#ef4444', color: 'white', border: 0, fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>detachedRaise(10) (this ✗)</button>\n      </div>\n      {error && (\n        <div style={{ padding: '6px 8px', background: '#fee2e2', borderRadius: 6, color: '#b91c1c', fontSize: 11, fontFamily: 'monospace', overflowX: 'auto', whiteSpace: 'nowrap' }}>\n          ✗ {error}\n        </div>\n      )}\n    </div>\n  );\n}",
      code: "class Desk {\n  constructor(height) {\n    this.height = height;\n  }\n  raise(cm) {\n    this.height += cm;\n  }\n}\nconst desk = new Desk(60);\nconst detachedRaise = desk.raise;\ndetachedRaise(10);\nconsole.log(desk.height);",
      answer: 10
    }
  }, {
    group: "2",
    gameKey: "active",
    title: "Best Implementation: Array of Objects Transformation",
    skill: "You filtered the rooms by readiness, then mapped the finished ones to their numbers.",
    description: "Choose the cleanest way to extract an array of room numbers.",
    isBestImplementation: true,
    showPreview: true,
    question: {
      questionText: "Desks only go into finished rooms. Which method chain most cleanly filters the rooms that are ready and maps their numbers?",
      previewCode: "function ArrayTransformPreview() {\n  const [rooms, setRooms] = React.useState([\n    { id: 1, number: 101, isReady: true },\n    { id: 2, number: 102, isReady: false },\n    { id: 3, number: 103, isReady: true },\n  ]);\n  const readyRooms = rooms.filter(s => s.isReady).map(s => s.number);\n  const toggleRoom = (id) => {\n    setRooms(rooms.map(s => s.id === id ? { ...s, isReady: !s.isReady } : s));\n  };\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', marginBottom: 6 }}>Mark a room as ready:</div>\n      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>\n        {rooms.map(s => (\n          <button key={s.id} onClick={() => toggleRoom(s.id)} style={{ flex: '1 1 80px', minHeight: 34, padding: '5px 8px', borderRadius: 6, border: '1px solid', borderColor: s.isReady ? '#10b981' : '#cbd5e1', background: s.isReady ? '#dcfce7' : 'white', color: s.isReady ? '#15803d' : '#64748b', fontSize: 11.5, fontWeight: 700, cursor: 'pointer', textAlign: 'center' }}>{s.number}: {s.isReady ? 'Ready ✓' : 'Not yet'}</button>\n        ))}\n      </div>\n      <div style={{ padding: '6px 8px', background: '#0f172a', borderRadius: 6, color: '#f8fafc', fontSize: 11, fontFamily: 'monospace', overflowX: 'auto', whiteSpace: 'nowrap' }}>\n        <span style={{ color: '#38bdf8' }}>readyRooms</span> = [{readyRooms.join(', ')}]\n      </div>\n    </div>\n  );\n}",
      options: ["const numbers = rooms\n  .filter((r) => r.isReady)\n  .map((r) => r.number);", "const numbers = [];\nfor (let i = 0; i < rooms.length; i++) {\n  if (rooms[i].isReady) {\n    numbers.push(rooms[i].number);\n  }\n}", "const numbers = rooms\n  .map((r) => (r.isReady ? r.number : null))\n  .filter(Boolean);", "const numbers = rooms.reduce(\n  (acc, r) =>\n    r.isReady ? [...acc, r.number] : acc,\n  []\n);"],
      answer: "const numbers = rooms\n  .filter((r) => r.isReady)\n  .map((r) => r.number);"
    }
  }, {
    group: "2",
    title: "Short Answer: Array Filtering Method",
    skill: "You chose filter to make a new array containing only the desks that passed inspection.",
    description: "Identify the array method used to filter elements by a predicate callback.",
    isSingleLineText: true,
    question: {
      questionText: "The crew wants a new list with only the desks that pass inspection. Which array method fills the blank and returns a new array of the matching desks?",
      code: "const passed = desks.____(\n  (desk) => desk.passedInspection\n);",
      answer: "filter"
    }
  }, {
    group: "2",
    title: "Object Immutability and Property Rules",
    skill: "You identified when two variables share an object and see the same changes.",
    description: "Select all true characteristics of JavaScript objects.",
    isMultipleAnswerChoice: true,
    question: {
      questionText: "The crew added a window to `plan202`, and `plan201` changed too. Select all true statements regarding JavaScript objects and references:",
      code: "const plan201 = {\n  windows: 2,\n  lamp: { on: false },\n};\nconst plan202 = plan201;\nplan202.windows = 3;\n\nconsole.log(plan201.windows); // 3",
      options: ["Object variables hold a memory reference to the object, not the object data itself", "Mutating a nested property on a cloned object affects both if a shallow copy was made", "`const` prevents the variable identifier from being reassigned, but object properties can still be modified", "Objects can only store string values, never functions or arrays", "Object keys must be integer numbers starting at index 0"],
      answer: ["Object variables hold a memory reference to the object, not the object data itself", "Mutating a nested property on a cloned object affects both if a shallow copy was made", "`const` prevents the variable identifier from being reassigned, but object properties can still be modified"]
    }
  }, {
    group: "2",
    title: "Code Tracing: Object Reference Mutation",
    skill: "You traced a shared reference. Writing 25 through one variable changes the number read through both.",
    description: "Trace variable references pointing to the same underlying object in memory.",
    isCodeTracing: true,
    traceKey: "twins",
    mission: "twins",
    question: {
      questionText: "`deskA` and `deskB` are two names for the same desk. What will be printed for `deskA.number` after running this code?",
      code: "let deskA = { number: 10 };\nlet deskB = deskA;\ndeskB.number = 25;\nconsole.log(deskA.number);",
      options: ["25", "10", "undefined", "NaN"],
      answer: "25"
    }
  }, {
    group: "2",
    title: "Class Inheritance with extends and super",
    skill: "You extended a class and called super to set the inherited room number before adding the sinks.",
    description: "Organize class extension and parent constructor invocation.",
    isParsonsProblem: true,
    question: {
      questionText: "Room 203 is the art room. It works like any other classroom, plus sinks for washing brushes. Arrange the lines to create an `ArtRoom` class that inherits from `Classroom`:",
      lines: ["class ArtRoom extends Classroom {", "  constructor(number, sinks) {", "    super(number);", "    this.sinks = sinks;", "  }", "}"],
      answer: ["class ArtRoom extends Classroom {", "  constructor(number, sinks) {", "    super(number);", "    this.sinks = sinks;", "  }", "}"]
    }
  }, {
    group: "2",
    gameKey: "mutation",
    title: "Open Response: Immutability in JavaScript",
    skill: "You explained how copying the data you change protects everything else that shares the original.",
    description: "Explain why avoiding direct object mutation is critical in modern applications.",
    isText: true,
    question: {
      questionText: "The crew edits `desk.height = 80` directly, and every desk that shares that plan changes too. Why is immutability important when modifying objects or arrays in JavaScript applications? Explain what unexpected side effects direct mutation causes."
    }
  }, {
    group: "2",
    gameKey: "chain",
    title: "Optional Chaining for Safe Property Access",
    skill: "You used optional chaining so a room without a teacher yields undefined instead of throwing an error.",
    description: "Select the operator that safely reads deeply nested properties without crashing.",
    isCodeCompletion: true,
    showPreview: true,
    question: {
      questionText: "Room 204 doesn’t have a teacher yet. Which operator fills every blank so the code gives `undefined` instead of crashing?",
      previewCode: "function OptionalChainingPreview() {\n  const [hasTeacher, setHasTeacher] = React.useState(false);\n  const room = hasTeacher ? { schedule: { teacher: { name: 'Ms. Rivera' } } } : { schedule: null };\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>room.schedule state:</span>\n        <button onClick={() => setHasTeacher(a => !a)} style={{ padding: '4px 8px', minHeight: 30, borderRadius: 5, border: '1px solid #3b82f6', background: '#eff6ff', color: '#1d4ed8', fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>Toggle {hasTeacher ? 'Teacher: Ms. Rivera' : 'schedule: null'}</button>\n      </div>\n      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11, fontFamily: 'monospace' }}>\n        <div style={{ padding: '4px 6px', borderRadius: 4, background: hasTeacher ? '#dcfce7' : '#fee2e2', color: hasTeacher ? '#15803d' : '#b91c1c', overflowX: 'auto', whiteSpace: 'nowrap' }}>room.schedule.teacher.name → {hasTeacher ? '\"Ms. Rivera\"' : '✗ TypeError: Cannot read property' }</div>\n        <div style={{ padding: '4px 6px', borderRadius: 4, background: '#dcfce7', color: '#15803d', overflowX: 'auto', whiteSpace: 'nowrap' }}>room ___ schedule ___ teacher ___ name → {hasTeacher ? '\"Ms. Rivera\"' : 'undefined (✓ Safe)'}</div>\n      </div>\n    </div>\n  );\n}",
      code: "const teacher = room ___ schedule ___ teacher ___ name;",
      options: ["?.", "??", "||", "&&"],
      answer: "?."
    }
  }, {
    group: "2",
    title: "Code Tracing: Object Methods and State",
    skill: "You traced a method that adds 3 seats to the instance’s original 5, leaving 8.",
    description: "Trace class instantiation and method execution to compute internal instance state.",
    isCodeTracing: true,
    traceKey: "counter",
    question: {
      questionText: "Predict how many seats are logged after calling `addSeats(3)`:",
      code: "class SeatCounter {\n  constructor(start) {\n    this.seats = start;\n  }\n  addSeats(by = 1) {\n    this.seats += by;\n    return this.seats;\n  }\n}\n\nconst room = new SeatCounter(5);\nroom.addSeats(3);\nconsole.log(room.seats);",
      options: ["8", "5", "3", "undefined"],
      answer: "8"
    }
  }, {
    group: "2",
    gameKey: "echo",
    title: "Terminal Practice: Echo Command",
    skill: "You printed a message to the terminal with echo.",
    description: "Output string messages in the Bash terminal using echo.",
    isCode: true,
    isTerminal: true,
    question: {
      questionText: "In a Bash terminal environment, enter the echo command to print 'Rooms ready'"
    }
  }, {
    group: "2",
    title: "Build Your App",
    skill: "You modeled your app’s data with objects and collections.",
    isConversationReview: true,
    description: "See your app gain a structured data model with objects, classes, and collection methods.",
    question: {
      questionText: "Your app now has structured data. Let's connect objects and collections to your idea!",
      range: [40, 56]
    }
  }, {
    group: "3",
    title: "HTML & CSS Phase: Semantic HTML Elements",
    skill: "You matched header, main, section and footer to the roles they play on a page.",
    description: "Match semantic HTML elements to their appropriate layout and content roles.",
    isMatchPairs: true,
    showPreview: true,
    question: {
      questionText: "Give the school’s front page a clear structure: match each HTML5 element to its semantic role:",
      previewCode: "function SemanticLayoutPreview() {\n  const [activeTab, setActiveTab] = React.useState('Home');\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', fontSize: 12, border: '1px solid #cbd5e1', borderRadius: 8, overflow: 'hidden' }}>\n      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f172a', color: 'white', padding: '5px 10px' }}>\n        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>\n          <span style={{ background: '#ec4899', color: 'white', padding: '1px 5px', borderRadius: 4, fontSize: 9.5, fontWeight: 700 }}>&lt;header&gt;</span>\n          <strong style={{ fontSize: 12, color: '#f472b6' }}>RO.B.E School</strong>\n        </div>\n        <nav style={{ display: 'flex', gap: 4 }}>\n          {['Home', 'Classes'].map(t => (\n            <button key={t} onClick={() => setActiveTab(t)} style={{ border: 0, borderRadius: 4, padding: '2px 7px', background: activeTab === t ? '#ec4899' : '#334155', color: 'white', fontSize: 10.5, cursor: 'pointer', fontWeight: 600 }}>{t}</button>\n          ))}\n        </nav>\n      </header>\n\n      <main style={{ padding: '6px 8px', background: '#f8fafc' }}>\n        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>\n          <span style={{ background: '#3b82f6', color: 'white', padding: '1px 5px', borderRadius: 4, fontSize: 9.5, fontWeight: 700 }}>&lt;main&gt;</span>\n          <span style={{ fontSize: 10, color: '#64748b' }}>Primary Document Body</span>\n        </div>\n        <section style={{ background: 'white', border: '1.5px dashed #10b981', borderRadius: 6, padding: '6px 8px' }}>\n          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>\n            <span style={{ background: '#10b981', color: 'white', padding: '1px 5px', borderRadius: 4, fontSize: 9, fontWeight: 700 }}>&lt;section&gt;</span>\n            <span style={{ fontSize: 11, color: '#0f172a', fontWeight: 700 }}>{activeTab} Thematic Content</span>\n          </div>\n          <p style={{ margin: 0, fontSize: 10.5, color: '#64748b' }}>A standalone section grouped by topic.</p>\n        </section>\n      </main>\n\n      <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f172a', color: '#94a3b8', padding: '4px 10px', fontSize: 10 }}>\n        <span style={{ background: '#f59e0b', color: '#0f172a', padding: '1px 5px', borderRadius: 4, fontSize: 9, fontWeight: 700 }}>&lt;footer&gt;</span>\n        <span>© 2026 RO.B.E School</span>\n      </footer>\n    </div>\n  );\n}",
      pairs: [{
        left: "`<header>`",
        right: "Introductory content, site title, or top-level navigation"
      }, {
        left: "`<main>`",
        right: "The dominant, unique content of the document body"
      }, {
        left: "`<section>`",
        right: "A standalone thematic grouping of related content"
      }, {
        left: "`<footer>`",
        right: "Closing information, copyright notices, or author links"
      }],
      choices: ["Introductory content, site title, or top-level navigation", "The dominant, unique content of the document body", "A standalone thematic grouping of related content", "Closing information, copyright notices, or author links"],
      answer: {
        "`<header>`": "Introductory content, site title, or top-level navigation",
        "`<main>`": "The dominant, unique content of the document body",
        "`<section>`": "A standalone thematic grouping of related content",
        "`<footer>`": "Closing information, copyright notices, or author links"
      }
    }
  }, {
    group: "3",
    gameKey: "email",
    title: "HTML Attributes and Inputs",
    skill: "You set the email input type and added a hint for families filling out the form.",
    description: "Complete an input element with the correct type and placeholder.",
    isFillCodeBlanks: true,
    showPreview: true,
    question: {
      questionText: "Complete the enrollment form’s `input` tag to accept email addresses with a helpful placeholder:",
      previewCode: "function EmailInputPreview() {\n  const [email, setEmail] = React.useState('');\n  const isReady = email.includes('@') && email.includes('.');\n  return (\n    <div style={{ padding: '6px 4px', fontFamily: 'system-ui, sans-serif' }}>\n      <label htmlFor=\"preview-email\" style={{ display: 'block', marginBottom: 4, fontSize: 11.5, fontWeight: 700, color: '#334155' }}>Email address</label>\n      <input id=\"preview-email\" type=\"email\" value={email} onChange={(e) => setEmail(e.target.value)} placeholder=\"student@school.edu\" required style={{ width: '100%', boxSizing: 'border-box', padding: '7px 10px', fontSize: 13, borderRadius: 7, border: `1.5px solid ${isReady ? '#10b981' : '#cbd5e1'}`, outline: 'none', background: '#f8fafc' }} />\n      <p style={{ margin: '5px 0 0', color: isReady ? '#047857' : '#64748b', fontSize: 11, fontWeight: 500 }}>{isReady ? '✓ Ready to submit' : 'Enter a complete email with @ and domain'}</p>\n    </div>\n  );\n}",
      template: "<input\n  type=\"{{email}}\"\n  placeholder=\"{{Enter your school email}}\"\n  required\n/>",
      blanks: [{
        key: "email",
        label: "Input type",
        hint: "email"
      }, {
        key: "Enter your school email",
        label: "Placeholder text",
        hint: "Enter your school email"
      }],
      answer: {
        email: "email",
        "Enter your school email": "Enter your school email"
      }
    }
  }, {
    group: "3",
    gameKey: "button",
    title: "Best Implementation: Accessible Clickable Elements",
    skill: "You chose a native button that supports keyboard activation and screen readers.",
    description: "Select the accessible element for triggering interactive actions.",
    isBestImplementation: true,
    showPreview: true,
    question: {
      questionText: "A button opens the canopy over the front door. Which implementation provides native keyboard accessibility and screen reader support?",
      previewCode: "function AccessibleButtonPreview() {\n  const [open, setOpen] = React.useState(false);\n  return (\n    <div style={{ padding: '8px 4px', fontFamily: 'system-ui, sans-serif', textAlign: 'center' }}>\n      <div style={{ height: 34, marginBottom: 8, display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>\n        <div style={{ width: 150, height: open ? 28 : 8, transition: 'height .35s ease', borderRadius: '4px 4px 10px 10px', background: 'repeating-linear-gradient(90deg, #ec4899 0 18px, #fce7f3 18px 36px)' }} />\n      </div>\n      <button\n        type=\"button\"\n        onClick={() => setOpen(o => !o)}\n        style={{ background: '#ec4899', color: 'white', border: 0, padding: '7px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 13, boxShadow: '0 2px 8px rgba(236,72,153,.25)' }}\n      >\n        {open ? 'Close canopy' : 'Open canopy'}\n      </button>\n      <p aria-live=\"polite\" style={{ margin: '6px 0 0', color: '#475569', fontSize: 11.5 }}>\n        {open ? 'The canopy is open.' : 'Try it with Tab and Enter.'}\n      </p>\n    </div>\n  );\n}",
      options: ["<button\n  type=\"button\"\n  onClick={openCanopy}\n>\n  Open canopy\n</button>", "<div onClick={openCanopy}>\n  Open canopy\n</div>", "<span onClick={openCanopy}>\n  Open canopy\n</span>", "<a\n  href=\"#\"\n  onClick={openCanopy}\n>\n  Open canopy\n</a>"],
      answer: "<button\n  type=\"button\"\n  onClick={openCanopy}\n>\n  Open canopy\n</button>"
    }
  }, {
    group: "3",
    gameKey: "alt",
    title: "Fixing Missing Image Alternative Text",
    skill: "You added alt text so a screen reader can describe the classroom photo.",
    description: "Add meaningful alternative text so an HTML image is accessible.",
    isFixBug: true,
    question: {
      questionText: "Room 101 is the first photo on the school’s website. Fix it so a screen reader can communicate what it represents:",
      starterCode: "<img src=\"classroom.jpg\">",
      answer: "<img src=\"classroom.jpg\" alt=\"Classroom 101 with two rows of desks\">",
      tests: ["Includes a meaningful alt attribute", "Keeps the original image source"]
    }
  }, {
    group: "3",
    gameKey: "article",
    title: "Assembling a Semantic HTML Card",
    skill: "You gave the class card a heading and a button with native HTML semantics.",
    description: "Fill in the missing semantic HTML tags to complete an interactive product card.",
    isFillCodeBlanks: true,
    showPreview: true,
    question: {
      questionText: "Fill in the missing semantic HTML elements to complete the class card:",
      previewCode: "function ProductCardPreview() {\n  const [purchased, setPurchased] = React.useState(false);\n  return (\n    <article style={{ padding: '8px 12px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 8, fontFamily: 'system-ui, sans-serif', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>\n      <div>\n        <h2 style={{ margin: '0 0 2px', fontSize: 14, color: '#0f172a', fontWeight: 700 }}>Art Class</h2>\n        <p style={{ margin: 0, color: '#64748b', fontSize: 11.5 }}>Room 102 · Mondays</p>\n      </div>\n      <button\n        type=\"button\"\n        onClick={() => setPurchased(!purchased)}\n        style={{ border: 0, borderRadius: 7, padding: '7px 14px', cursor: 'pointer', background: purchased ? '#10b981' : '#ec4899', color: 'white', fontWeight: 700, fontSize: 12, flexShrink: 0 }}\n      >\n        {purchased ? 'Joined ✓' : 'Join Class'}\n      </button>\n    </article>\n  );\n}",
      template: "<article class=\"card\">\n  <{{h2}}>Art Class</{{h2}}>\n  <p>Room 102 · Mondays</p>\n  <{{button}}>Join Class</{{button}}>\n</article>",
      blanks: [{
        key: "h2",
        hint: "A second-level heading"
      }, {
        key: "button",
        hint: "The native interactive control"
      }],
      answer: {
        h2: "h2",
        button: "button"
      }
    }
  }, {
    showPreview: true,
    group: "3",
    lab: "layers",
    title: "The CSS Box Model Layers",
    skill: "You ordered the CSS box layers from content through padding and border to margin.",
    description: "Order the concentric layers of the CSS Box Model from innermost to outermost.",
    isSelectOrder: true,
    question: {
      previewCode: "function CSSBoxModelExplorer() {\n  const [activeLayer, setActiveLayer] = React.useState('padding');\n  const layers = {\n    margin: { color: '#fb923c', desc: 'Margin: Outermost transparent space around element' },\n    border: { color: '#fbbf24', desc: 'Border: Visible stroke surrounding padding & content' },\n    padding: { color: '#34d399', desc: 'Padding: Clear space between content and border' },\n    content: { color: '#60a5fa', desc: 'Content: The actual text, image, or child element' }\n  };\n  return (\n    <div style={{ padding: '6px 4px', fontFamily: 'system-ui, sans-serif' }}>\n      <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>\n        {Object.keys(layers).map(k => (\n          <button key={k} onClick={() => setActiveLayer(k)} style={{ flex: 1, border: 0, borderRadius: 5, padding: '3px 6px', fontSize: 10.5, fontWeight: 700, textTransform: 'capitalize', cursor: 'pointer', background: activeLayer === k ? layers[k].color : '#e2e8f0', color: activeLayer === k ? '#0f172a' : '#475569' }}>{k}</button>\n        ))}\n      </div>\n      <div style={{ background: '#f8fafc', border: `2px solid ${layers[activeLayer].color}`, borderRadius: 8, padding: '6px 10px', textAlign: 'center' }}>\n        <span style={{ fontSize: 11, fontWeight: 700, color: '#0f172a' }}>{activeLayer.toUpperCase()} LAYER</span>\n        <p style={{ margin: 0, fontSize: 10.5, color: '#64748b' }}>{layers[activeLayer].desc}</p>\n      </div>\n    </div>\n  );\n}",
      questionText: "The crew glazes each classroom window as a CSS box. Arrange its box model layers from the inside out:",
      code: ".classroom-window {\n  margin: 12px;\n  border: 4px solid teal;\n  width: 120px;\n  padding: 8px;\n}",
      options: ["Content area (text/image dimensions)", "Padding (space around content inside border)", "Border (line surrounding padding)", "Margin (space outside the border between elements)"],
      answer: ["Content area (text/image dimensions)", "Padding (space around content inside border)", "Border (line surrounding padding)", "Margin (space outside the border between elements)"]
    }
  }, {
    group: "3",
    title: "Box Sizing and Spacing Properties",
    skill: "You matched CSS sizing and spacing rules to the layout changes they produce.",
    description: "Match CSS spacing properties to their dimensional impact.",
    isMatchPairs: true,
    question: {
      questionText: "The crew styles each classroom window with these four declarations. Match each CSS layout property to its effect on the element:",
      pairs: [{
        left: "`box-sizing: border-box`",
        right: "Includes padding and border inside declared width"
      }, {
        left: "`margin: 0 auto`",
        right: "Horizontally centers a block element with defined width"
      }, {
        left: "`gap: 16px`",
        right: "Sets spacing between flex/grid child elements"
      }, {
        left: "`overflow: hidden`",
        right: "Clips child content that exceeds container boundary"
      }],
      choices: ["Includes padding and border inside declared width", "Horizontally centers a block element with defined width", "Sets spacing between flex/grid child elements", "Clips child content that exceeds container boundary"],
      answer: {
        "`box-sizing: border-box`": "Includes padding and border inside declared width",
        "`margin: 0 auto`": "Horizontally centers a block element with defined width",
        "`gap: 16px`": "Sets spacing between flex/grid child elements",
        "`overflow: hidden`": "Clips child content that exceeds container boundary"
      }
    }
  }, {
    group: "3",
    title: "Short Answer: CSS Fluid Sizing Function",
    skill: "You used clamp() to let a width scale with the viewport between two limits.",
    description: "Identify the CSS math function used for responsive fluid typography and sizing.",
    isSingleLineText: true,
    question: {
      questionText: "The classroom window should be 40vw wide, but never narrower than 200px or wider than 480px. Which CSS function fills the blank?",
      code: ".classroom-window {\n  width: ____(200px, 40vw, 480px);\n}",
      answer: "clamp()"
    }
  }, {
    group: "3",
    gameKey: "overflow",
    title: "CSS Layout Overflow and Sizing Rules",
    skill: "You chose flexible widths and max-width so photos fit on small screens.",
    description: "Select all valid techniques for preventing unwanted horizontal page scrolling.",
    isMultipleAnswerChoice: true,
    question: {
      questionText: "On phones, the school’s page scrolls sideways because a 900px-wide classroom photo spills out of its frame. Which techniques help prevent unexpected horizontal overflow and page scrollbars on mobile viewports?",
      options: ["Use `box-sizing: border-box` globally across all elements", "Use `max-width: 100%` on images and media containers", "Avoid fixed wide pixel widths on layout wrappers (use percentages, `flex`, or `rem`)", "Set `min-width: 2000px` on all container elements"],
      answer: ["Use `box-sizing: border-box` globally across all elements", "Use `max-width: 100%` on images and media containers", "Avoid fixed wide pixel widths on layout wrappers (use percentages, `flex`, or `rem`)"]
    }
  }, {
    group: "3",
    lab: "navbar",
    title: "Flexbox Navbar Alignment",
    skill: "You used Flexbox to spread navigation links across a row and center them vertically.",
    description: "Arrange CSS flexbox properties to space out a navigation bar with centered items.",
    isParsonsProblem: true,
    showPreview: true,
    question: {
      questionText: "Arrange the CSS flexbox rules to create a `space-between` horizontal navbar for the school site:",
      previewCode: "function FlexNavbarPreview() {\n  const [active, setActive] = React.useState('Classes');\n  return (\n    <nav\n      style={{\n        display: 'flex',\n        justifyContent: 'space-between',\n        alignItems: 'center',\n        padding: '12px 24px',\n        background: '#0f172a',\n        borderRadius: 8,\n        color: 'white',\n        fontFamily: 'system-ui, sans-serif'\n      }}\n    >\n      <strong style={{ color: '#f472b6', fontSize: 14, fontWeight: 700 }}>RO.B.E</strong>\n      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>\n        {['Classes', 'Schedule', 'Contact'].map((item) => (\n          <button\n            key={item}\n            type=\"button\"\n            onClick={() => setActive(item)}\n            style={{\n              border: 0,\n              borderRadius: 6,\n              padding: '6px 12px',\n              cursor: 'pointer',\n              background: active === item ? '#ec4899' : '#1e293b',\n              color: 'white',\n              fontSize: 12,\n              fontWeight: 600,\n              transition: 'background 0.15s ease'\n            }}\n          >\n            {item}\n          </button>\n        ))}\n      </div>\n    </nav>\n  );\n}",
      lines: [".navbar {", "  display: flex;", "  justify-content: space-between;", "  align-items: center;", "  padding: 12px 24px;", "}"],
      answer: [".navbar {", "  display: flex;", "  justify-content: space-between;", "  align-items: center;", "  padding: 12px 24px;", "}"]
    }
  }, {
    group: "3",
    gameKey: "search",
    title: "Code Writing: Controlled Range Input",
    skill: "You connected the slider’s value and onChange handler to React state.",
    description: "Write a React functional component that renders a controlled range input.",
    isCode: true,
    showPreview: true,
    question: {
      questionText: "The last window can be any width, so the crew sets it with a slider. Write a React component `WidthSlider({ width, setWidth })` that binds `value` and `onChange` to control the window’s width:",
      previewCode: "function ControlledSliderPreview() {\n  const [width, setWidth] = React.useState(120);\n  return (\n    <div style={{ padding: '6px 4px', fontFamily: 'system-ui, sans-serif', textAlign: 'center' }}>\n      <div style={{ height: 62, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>\n        <div style={{ width, height: 54, border: '4px solid #0f766e', borderRadius: 5, background: 'linear-gradient(120deg, #bae6fd 0 42%, #e0f2fe 42% 54%, #bae6fd 54%)', boxSizing: 'border-box' }} />\n      </div>\n      <input type=\"range\" min=\"60\" max=\"180\" value={width} onChange={(e) => setWidth(Number(e.target.value))} aria-label=\"Window width\" style={{ width: '100%', maxWidth: 220 }} />\n      <p style={{ margin: 0, color: '#475569', fontSize: 11.5, fontFamily: 'monospace' }}>width = {width}</p>\n    </div>\n  );\n}",
      starterCode: "function WidthSlider({ width, setWidth }) {\n  // Return a controlled range input.\n}",
      answer: "function WidthSlider({ width, setWidth }) {\n  return (\n    <input\n      type=\"range\"\n      min=\"60\"\n      max=\"180\"\n      value={width}\n      onChange={(e) => setWidth(Number(e.target.value))}\n    />\n  );\n}",
      tests: ["Renders an input element", "Binds value to width and updates it via onChange"]
    }
  }, {
    group: "3",
    gameKey: "filter",
    title: "Live Search Filter Function",
    skill: "You lowercased both strings so the course filter matches regardless of capitalization.",
    description: "Complete the array filter to match search queries case-insensitively.",
    isFillCodeBlanks: true,
    question: {
      questionText: "Complete the filter expression to search courses by name:",
      template: "const results = courses.{{filter}}((c) =>\n  c.name\n    .{{toLowerCase}}()\n    .includes(query.toLowerCase())\n);",
      blanks: [{
        key: "filter",
        label: "Filter method",
        hint: "filter"
      }, {
        key: "toLowerCase",
        label: "String lowercase conversion",
        hint: "toLowerCase"
      }],
      answer: {
        filter: "filter",
        toLowerCase: "toLowerCase"
      }
    }
  }, {
    group: "3",
    gameKey: "controlled",
    title: "Refactoring to Controlled Component",
    skill: "You made React state the source of the form value as the student types.",
    description: "Refactor unmanaged DOM input reads to controlled React useState binding.",
    isRefactoringChallenge: true,
    question: {
      questionText: "Refactor the enrollment form’s imperative `document.getElementById` read into a controlled React input with `useState`:",
      starterCode: "function EnrollForm() {\n  const handleSubmit = () => {\n    const text = document\n      .getElementById('name').value;\n    alert(text);\n  };\n  return <input id='name' />;\n}",
      answer: "function EnrollForm() {\n  const [name, setName] = useState('');\n  const handleSubmit = () => { alert(name); };\n  return <input value={name} onChange={e => setName(e.target.value)} />;\n}",
      tests: ["Uses useState('') for name", "Binds value and onChange to input"]
    }
  }, {
    group: "3",
    gameKey: "field",
    title: "Code Writing: Immutable Field Updater",
    skill: "You copied the trim and used a computed key to update one field without mutating the original.",
    description: "Write a helper function that immutably updates one field of an object in state.",
    isCode: true,
    question: {
      questionText: "All the roof trim shares one plan, but this section needs a different color. Write a function `updateTrim(trim, fieldName, value)` that returns a new object with the specified field updated immutably:",
      starterCode: "function updateTrim(trim, fieldName, value) {\n  // Return a new object with the\n  // requested field updated.\n}",
      answer: "function updateTrim(trim, fieldName, value) {\n  return {\n    ...trim,\n    [fieldName]: value\n  };\n}",
      tests: ["Returns a new object without mutating original", "Updates the dynamic field key correctly"]
    }
  }, {
    group: "3",
    gameKey: "clear",
    title: "Resetting Input State After Submission",
    skill: "You found the state update that clears the input after saving the assignment.",
    description: "Locate the line that clears the text input back to an empty string.",
    isRelevantLine: true,
    question: {
      questionText: "Select the line that resets the homework input state to an empty string after saving:",
      code: "const handleAddHomework = (e) => {\n  e.preventDefault();\n  if (!text.trim()) return;\n  setHomework(prev => [...prev, text]);\n  setText('');\n};",
      answer: 5
    }
  }, {
    group: "3",
    gameKey: "login",
    title: "Ternary Conditional Rendering",
    skill: "You used a ternary to choose the dashboard or the login view based on sign-in state.",
    description: "Render alternative components based on a boolean authentication flag.",
    isCodeCompletion: true,
    showPreview: true,
    question: {
      questionText: "Signed-in students see their class dashboard. Which ternary JSX expression renders `Dashboard` when `isLoggedIn` is `true` and `LoginView` otherwise?",
      previewCode: "function TernaryPreview() {\n  const [isLoggedIn, setIsLoggedIn] = React.useState(false);\n  return (\n    <div style={{ padding: '8px 4px', textAlign: 'center', fontFamily: 'system-ui, sans-serif', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>\n      <div style={{ textAlign: 'left' }}>\n        <strong style={{ color: isLoggedIn ? '#047857' : '#334155', fontSize: 13 }}>{isLoggedIn ? '👋 Dashboard Unlocked' : '🔒 Log In to Continue'}</strong>\n        <p style={{ margin: 0, color: '#64748b', fontSize: 11 }}>{isLoggedIn ? 'Welcome back, student!' : 'Ternary evaluates the condition.'}</p>\n      </div>\n      <button onClick={() => setIsLoggedIn(!isLoggedIn)} style={{ border: 0, borderRadius: 7, padding: '6px 12px', background: '#ec4899', color: 'white', cursor: 'pointer', fontWeight: 600, fontSize: 12, flexShrink: 0 }}>{isLoggedIn ? 'Log out' : 'Log in'}</button>\n    </div>\n  );\n}",
      options: ["{isLoggedIn ? (\n  <Dashboard />\n) : (\n  <LoginView />\n)}", "{if (isLoggedIn) (\n  <Dashboard />\n) else (\n  <LoginView />\n)}", "{isLoggedIn && (\n  <Dashboard />\n) || (\n  <LoginView />\n)}", "{isLoggedIn ? (\n  <Dashboard />\n), (\n  <LoginView />\n)}"],
      answer: "{isLoggedIn ? (\n  <Dashboard />\n) : (\n  <LoginView />\n)}"
    }
  }, {
    group: "3",
    title: "JSX Syntax Rules and Constraints",
    skill: "You recognized JSX rules for closing tags, grouping siblings and naming attributes.",
    description: "Select all mandatory syntax rules when writing JSX in React.",
    isMultipleAnswerChoice: true,
    question: {
      questionText: "The crew paints the facade mural with the `Mural` component below. Select all valid syntax rules required when writing JSX:",
      code: "function Mural({ artist }) {\n  return (\n    <>\n      <img src=\"mural.png\" alt=\"School mural\" />\n      <p className=\"caption\">{artist}</p>\n    </>\n  );\n}",
      options: ["Every tag must be explicitly closed (e.g. `<img />` or `<br />`)", "Components must return a single root element or Fragment (`<>...</>`)", "Use camelCase attributes like `className` and `htmlFor` instead of `class` and `for`", "JavaScript expressions inside JSX must be enclosed in curly braces `{}`", "HTML class names must always be written in all-caps"],
      answer: ["Every tag must be explicitly closed (e.g. `<img />` or `<br />`)", "Components must return a single root element or Fragment (`<>...</>`)", "Use camelCase attributes like `className` and `htmlFor` instead of `class` and `for`", "JavaScript expressions inside JSX must be enclosed in curly braces `{}`"]
    }
  }, {
    group: "3",
    title: "Loading State Hierarchy",
    skill: "You checked loading and error states before rendering the class list.",
    description: "Arrange lines to handle loading, error, and content branches in order.",
    isParsonsProblem: true,
    question: {
      questionText: "Arrange the conditional return hierarchy for the class schedule, which loads asynchronously:",
      lines: ["if (isLoading) return <Spinner />;", "if (error) return <ErrorMessage msg={error} />;", "return <ClassList classes={data} />;"],
      answer: ["if (isLoading) return <Spinner />;", "if (error) return <ErrorMessage msg={error} />;", "return <ClassList classes={data} />;"]
    }
  }, {
    group: "3",
    title: "Code Tracing: Empty State Evaluation",
    skill: "You traced the early return that shows an empty message when nobody is enrolled.",
    description: "Predict which element renders when the students list is empty.",
    isCodeTracing: true,
    traceKey: "empty",
    question: {
      questionText: "Predict what will be rendered when `students = []`:",
      code: "function Roster({ students }) {\n  if (students.length === 0) {\n    return <p>No students enrolled yet.</p>;\n  }\n  return (\n    <ul>\n      {students.map((s) => (\n        <li key={s}>{s}</li>\n      ))}\n    </ul>\n  );\n}",
      options: ["<p>No students enrolled yet.</p>", "<ul></ul>", "null", "Error: Cannot read empty array"],
      answer: "<p>No students enrolled yet.</p>"
    }
  }, {
    group: "3",
    gameKey: "tabs",
    title: "Best Implementation: Conditional Tab Switching",
    skill: "You used the active tab in state to choose which mural React renders.",
    description: "Select the most declarative tab switching implementation.",
    isBestImplementation: true,
    showPreview: true,
    question: {
      questionText: "There are two designs for this mural, one for day and one for night. Which React tab implementation cleanly renders them based on active tab state?",
      previewCode: "function TabSwitcherPreview() {\n  const [tab, setTab] = React.useState('day');\n  const tabs = { day: ['Day mural', 'Sun, hills and open flowers'], night: ['Night mural', 'Moon, stars and lit windows'] };\n  return (\n    <div style={{ padding: '6px 4px', fontFamily: 'system-ui, sans-serif' }}>\n      <nav style={{ display: 'flex', gap: 6, marginBottom: 6 }}>\n        {Object.keys(tabs).map(name => (\n          <button key={name} onClick={() => setTab(name)} style={{ flex: 1, border: 0, borderRadius: 6, padding: '5px 8px', cursor: 'pointer', textTransform: 'capitalize', background: tab === name ? '#ec4899' : '#e2e8f0', color: tab === name ? 'white' : '#334155', fontWeight: 700, fontSize: 11.5 }}>{name}</button>\n        ))}\n      </nav>\n      <div style={{ padding: '6px 10px', background: '#f8fafc', borderRadius: 7, border: '1px solid #e2e8f0' }}>\n        <strong style={{ color: '#0f172a', fontSize: 12 }}>{tabs[tab][0]}</strong>\n        <p style={{ margin: 0, color: '#64748b', fontSize: 11 }}>{tabs[tab][1]}</p>\n      </div>\n    </div>\n  );\n}",
      options: ["<div>\n  <nav>\n    <button onClick={() => setTab('day')}>\n      Day\n    </button>\n    <button onClick={() => setTab('night')}>\n      Night\n    </button>\n  </nav>\n  {tab === 'day' ? (\n    <DayMural />\n  ) : (\n    <NightMural />\n  )}\n</div>", "<div>\n  <button onclick=\"tab='day'\">\n    Day\n  </button>\n  <script>render()</script>\n</div>", "<div>\n  {setTab('day')}\n  <DayMural />\n</div>", "<div>\n  <iframe src={tab} />\n</div>"],
      answer: "<div>\n  <nav>\n    <button onClick={() => setTab('day')}>\n      Day\n    </button>\n    <button onClick={() => setTab('night')}>\n      Night\n    </button>\n  </nav>\n  {tab === 'day' ? (\n    <DayMural />\n  ) : (\n    <NightMural />\n  )}\n</div>"
    }
  }, {
    group: "3",
    gameKey: "render",
    title: "Functional Components",
    skill: "You identified how a function component takes props and returns JSX.",
    description: "Begin the React phase by connecting JavaScript functions, props, and rendered JSX.",
    isMultipleChoice: true,
    question: {
      questionText: "The crew prints a row of emblems on the facade with the `Emblem` component. What is a functional React component in modern web development?",
      code: "function Emblem({ color }) {\n  return <div className={`emblem ${color}`} />;\n}\n\nconst row = (\n  <>\n    <Emblem color=\"teal\" />\n    <Emblem color=\"gold\" />\n  </>\n);",
      options: ["A JavaScript function that accepts props and returns JSX describing what should appear on screen.", "A custom hook that can only return state values and never JSX.", "An event handler that directly replaces the page DOM whenever state changes.", "A JavaScript class used only to store data and never render an interface."],
      answer: "A JavaScript function that accepts props and returns JSX describing what should appear on screen."
    }
  }, {
    group: "3",
    gameKey: "reconcile",
    title: "Open Response: Virtual DOM and Reconciliation",
    skill: "You explained how React compares renders and updates only the DOM elements that changed.",
    description: "The crew touches up only the part of a mural that changed. Explain how React optimizes rendering using the Virtual DOM.",
    isText: true,
    question: {
      questionText: "When the mural’s caption changes, the crew repaints only the caption, not the whole wall. Explain how React's Virtual DOM and reconciliation algorithm do the same for the real browser DOM. Why is this more efficient than direct DOM manipulation?"
    }
  }, {
    group: "3",
    title: "Code Tracing: Component Re-rendering Count",
    skill: "You counted three renders in production, one at mount and one for each click.",
    description: "Trace component re-execution when state is updated.",
    isCodeTracing: true,
    traceKey: "renders",
    question: {
      questionText: "Every time `Mural` renders, the printer stamps the wall and logs a line. In a production build without a `StrictMode` wrapper, how many times will `'Render mural'` log if the button is clicked twice?",
      code: "function Mural() {\n  const [count, setCount] = React.useState(0);\n  console.log('Render mural');\n  return (\n    <button onClick={() => setCount((c) => c + 1)}>\n      Stamps: {count}\n    </button>\n  );\n}",
      options: ["3 times (1 initial mount render + 2 click re-renders)", "2 times (only clicks re-render)", "1 time (components render once)", "0 times (functions don't run console logs)"],
      answer: "3 times (1 initial mount render + 2 click re-renders)"
    }
  }, {
    group: "3",
    gameKey: "increment",
    title: "Fixing Direct State Mutation in Handler",
    skill: "You called the state setter so React renders the new sunshade angle.",
    description: "Fix the click handler to update tilt immutably using the state setter function.",
    isFixBug: true,
    question: {
      questionText: "Fix the increment handler below so it calls `setTilt` instead of mutating `tilt` directly:",
      starterCode: "function Sunshade() {\n  let [tilt, setTilt] = useState(0);\n  const handleIncrement = () => {\n    tilt = tilt + 1;\n  };\n  return (\n    <button onClick={handleIncrement}>\n      {tilt}\n    </button>\n  );\n}",
      answer: "function Sunshade() {\n  const [tilt, setTilt] = useState(0);\n  const handleIncrement = () => {\n    setTilt(t => t + 1);\n  };\n  return <button onClick={handleIncrement}>{tilt}</button>;\n}",
      tests: ["Uses setTilt(t => t + 1) or setTilt(tilt + 1)", "Triggers component re-render on click"]
    }
  }, {
    group: "3",
    gameKey: "event",
    title: "Event Handlers: Passing vs Calling a Function",
    skill: "You passed a function to onClick instead of calling it while the component renders.",
    description: "Tell the difference between handing React a function and running it during render.",
    isMultipleChoice: true,
    question: {
      questionText: "This sunshade tilts by itself as soon as the page loads, and clicking the switch does nothing. What went wrong with the click event?",
      code: "function SunshadeSwitch() {\n  return (\n    <button onClick={tiltSunshade()}>\n      Tilt\n    </button>\n  );\n}",
      options: ["`tiltSunshade()` runs while the component renders, and `onClick` only gets its return value. Pass the function itself: `onClick={tiltSunshade}`.", "React event handlers must be arrow functions, so a named function never runs.", "`onClick` must be written in lowercase, or React ignores the click.", "A button needs `type=\"submit\"` before it can run a function."],
      answer: "`tiltSunshade()` runs while the component renders, and `onClick` only gets its return value. Pass the function itself: `onClick={tiltSunshade}`."
    }
  }, {
    group: "3",
    title: "Short Answer: React State Hook",
    skill: "You used useState to remember the shade’s tilt between renders.",
    description: "Identify the primary hook used for state management in functional components.",
    isSingleLineText: true,
    question: {
      questionText: "The `Sunshade` component has to remember its tilt between renders. Which React hook fills the blank?",
      code: "function Sunshade() {\n  const [tilt, setTilt] = ____(0);\n  return <Shade tilt={tilt} onTilt={setTilt} />;\n}",
      answer: "useState"
    }
  }, {
    group: "3",
    gameKey: "props",
    title: "Open Response: Props vs State in React",
    skill: "You distinguished the color passed down in props from the tilt each slat keeps in state.",
    description: "Explain the difference between props and state in component architecture.",
    isText: true,
    question: {
      questionText: "The `Sunshade` passes each `Slat` its paint color, but each `Slat` keeps its own tilt. Explain the fundamental differences between props and state in React. How does data flow between parent and child components?",
      code: "function Sunshade() {\n  return <Slat color=\"teal\" />;\n}\n\nfunction Slat({ color }) {\n  const [tilt, setTilt] = useState(0);\n  return <Blade color={color} tilt={tilt} />;\n}"
    }
  }, {
    group: "3",
    gameKey: "key",
    title: "Identifying Missing Keys in List Rendering",
    skill: "You found the list item missing a stable key, so React can tell two identical dots apart.",
    description: "Locate the list mapping item that lacks a unique key prop.",
    isRelevantLine: true,
    question: {
      questionText: "The sign spells RO.B.E, so two of its pieces are the same dot. React needs a way to tell them apart. Select the line where the mapped element is missing a unique `key` prop:",
      code: "function Sign({ letters }) {\n  return (\n    <div>\n      {letters.map((letter) => (\n        <Bulb color={letter.color}>{letter.text}</Bulb>\n      ))}\n    </div>\n  );\n}",
      answer: 5
    }
  }, {
    group: "3",
    title: "Code Tracing: Props Down, Events Up",
    skill: "You traced a child’s click to the parent’s state update and back down as a height of 15.",
    description: "Trace data flowing from a parent state into a child presentation component.",
    isCodeTracing: true,
    traceKey: "props",
    question: {
      questionText: "`Winch` keeps the letter’s height, and its button only reports clicks. Predict what text the button will display after one click:",
      code: "function Winch() {\n  const [height, setHeight] = React.useState(10);\n  return (\n    <LiftButton\n      current={height}\n      onLift={() => setHeight((h) => h + 5)}\n    />\n  );\n}\n\nfunction LiftButton({ current, onLift }) {\n  return (\n    <button onClick={onLift}>\n      Height: {current}\n    </button>\n  );\n}",
      options: ["Height: 15", "Height: 10", "Height: 5", "Height: undefined"],
      answer: "Height: 15"
    }
  }, {
    group: "3",
    gameKey: "ls",
    title: "Terminal Practice: Listing Files",
    skill: "You listed the files in the current directory with ls.",
    description: "List directory contents in a Bash terminal.",
    isCode: true,
    isTerminal: true,
    question: {
      questionText: "In a Bash terminal environment, enter the command to list files in the current directory"
    }
  }, {
    group: "3",
    title: "Styling Paradigms in React",
    skill: "You recognized four ways to style a React component from their syntax.",
    description: "Match React styling approaches to their syntax and scope.",
    isMatchPairs: true,
    question: {
      questionText: "The crew can paint the letter B on the marquee four ways. Match each styling technique to its implementation style:",
      pairs: [{
        left: "Inline Style Object",
        right: "`style={{ backgroundColor: \"#3b82f6\", padding: 12 }}`"
      }, {
        left: "CSS Modules",
        right: "`import styles from \"./Letter.module.css\"` `className={styles.letter}`"
      }, {
        left: "Tailwind / Utility CSS",
        right: "`className=\"bg-blue-500 p-3 rounded-lg text-white\"`"
      }, {
        left: "Vanilla Global CSS",
        right: "`className=\"marquee-letter\"` with global style sheet"
      }],
      choices: ["`style={{ backgroundColor: \"#3b82f6\", padding: 12 }}`", "`import styles from \"./Letter.module.css\"` `className={styles.letter}`", "`className=\"bg-blue-500 p-3 rounded-lg text-white\"`", "`className=\"marquee-letter\"` with global style sheet"],
      answer: {
        "Inline Style Object": "`style={{ backgroundColor: \"#3b82f6\", padding: 12 }}`",
        "CSS Modules": "`import styles from \"./Letter.module.css\"` `className={styles.letter}`",
        "Tailwind / Utility CSS": "`className=\"bg-blue-500 p-3 rounded-lg text-white\"`",
        "Vanilla Global CSS": "`className=\"marquee-letter\"` with global style sheet"
      }
    }
  }, {
    group: "3",
    title: "Building Flexbox Card Layout",
    skill: "You centered an item on both Flexbox axes with justify-content and align-items.",
    description: "Use Flexbox to center the dot on both axes of its tile.",
    mission: "dock",
    isFillCodeBlanks: true,
    question: {
      filename: "sign.css",
      questionText: "The second dot goes in the middle of its tile on the sign. Use Flexbox to center it on both axes:",
      template: ".tile {\n  display: flex;\n  flex-direction: column;\n  align-items: {{align}};\n  justify-content: {{justify}};\n}",
      blanks: [{ key: "align", hint: "align-items" }, { key: "justify", hint: "justify-content" }],
      answer: { align: "center", justify: "center" }
    }
  }, {
    group: "3",
    gameKey: "lift",
    title: "Refactoring State to Common Ancestor (Lifting State)",
    skill: "You moved state to the common parent so the search field and results share one query.",
    description: "Lift state from child into parent so multiple sibling components share state.",
    isRefactoringChallenge: true,
    question: {
      questionText: "The class search results must update as someone types. Refactor the isolated state inside `SearchInput` up into the parent `SearchPage`:",
      starterCode: "function SearchPage() {\n  return (\n    <div>\n      <SearchInput />\n      <SearchResults />\n    </div>\n  );\n}\n\nfunction SearchInput() {\n  const [query, setQuery] = useState('');\n  return (\n    <input\n      value={query}\n      onChange={(e) => setQuery(e.target.value)}\n    />\n  );\n}",
      answer: "function SearchPage() {\n  const [query, setQuery] = useState('');\n  return (\n    <div>\n      <SearchInput\n        query={query}\n        setQuery={setQuery}\n      />\n      <SearchResults query={query} />\n    </div>\n  );\n}\n\nfunction SearchInput({ query, setQuery }) {\n  return (\n    <input\n      value={query}\n      onChange={(e) => setQuery(e.target.value)}\n    />\n  );\n}",
      tests: ["Defines const [query, setQuery] in SearchPage", "Passes query to SearchResults"]
    }
  }, {
    group: "3",
    gameKey: "effect",
    title: "Open Response: Side Effects and Lifecycle",
    skill: "You explained why fetching data and starting timers belong in effects after rendering.",
    description: "Explain what constitutes a side effect and why useEffect is required.",
    isText: true,
    question: {
      questionText: "When the `Classroom` component appears, it fetches the day’s schedule and starts the wall clock’s timer. What is a side effect in React, and why should operations like data fetching, event subscriptions, and DOM timers be placed inside `useEffect`?"
    }
  }, {
    group: "3",
    title: "React Component Lifecycle Order",
    skill: "You traced effect setup after mount and cleanup when the component leaves the screen.",
    description: "Order the chronological phases of a component from initial mount to unmount.",
    isSelectOrder: true,
    question: {
      questionText: "The `ClassroomLamp` component starts blinking when it appears and stops when it is removed. Arrange the chronological phases of its React component lifecycle:",
      code: "function ClassroomLamp({ room }) {\n  useEffect(() => {\n    const id = setInterval(blink, 1000);\n    return () => clearInterval(id);\n  }, [room]);\n  return <Lamp room={room} />;\n}",
      options: ["Initial component render (Mount)", "Execute `useEffect` setup functions", "State or prop update triggers re-render", "Component unmounts and executes `useEffect` cleanup"],
      answer: ["Initial component render (Mount)", "Execute `useEffect` setup functions", "State or prop update triggers re-render", "Component unmounts and executes `useEffect` cleanup"]
    }
  }, {
    group: "3",
    title: "Asynchronous Data Fetching Sequence in useEffect",
    skill: "You sequenced a fetch from loading through JSON parsing, state updates and error handling.",
    description: "Order the stages of fetching data and managing loading/error states in an effect.",
    isSelectOrder: true,
    question: {
      questionText: "The `Schedule` component loads opening week’s classes inside `useEffect`. Arrange the steps to fetch that data safely:",
      options: ["Set loading state to true", "Execute `await fetch(endpoint)`", "Parse response JSON and set data state", "Catch potential errors and set loading to false"],
      answer: ["Set loading state to true", "Execute `await fetch(endpoint)`", "Parse response JSON and set data state", "Catch potential errors and set loading to false"]
    }
  }, {
    group: "3",
    gameKey: "prepend",
    title: "Best Implementation: Immutable Array Appends",
    skill: "You added a notice at the front of a new array while preserving the previous notices.",
    description: "Select the clean React state update that appends a new item immutably.",
    isBestImplementation: true,
    question: {
      questionText: "Which state setter implementation correctly adds a new notice to the top of the notice board?",
      options: ["setNotices((prev) => [\n  newNotice,\n  ...prev\n]);", "notices.unshift(newNotice);\nsetNotices(notices);", "setNotices(notices + newNotice);", "setNotices(newNotice);"],
      answer: "setNotices((prev) => [\n  newNotice,\n  ...prev\n]);"
    }
  }, {
    group: "3",
    lab: "batch",
    title: "Avoiding Stale State in Queued Updates",
    skill: "You used functional updates so the second increment receives the first increment’s result.",
    description: "Choose the reliable state update form when the next value depends on the previous one.",
    isMultipleChoice: true,
    question: {
      questionText: "One click turns on two lamps, queuing two updates to the lamp count. Why is `setCount((current) => current + 1)` safer than `setCount(count + 1)` when several updates may be queued?",
      code: "function turnOnTwoLamps() {\n  setCount(count + 1);\n  setCount(count + 1);\n}\n// count goes from 0 to 1, not 2",
      options: ["React gives each updater the latest queued state, avoiding calculations from a stale render value.", "The updater directly mutates `count` without rendering.", "React state setters only accept functions, never values.", "The updater prevents the component from rendering again."],
      answer: "React gives each updater the latest queued state, avoiding calculations from a stale render value."
    }
  }, {
    group: "3",
    gameKey: "hook",
    title: "Refactoring State to Custom Hooks",
    skill: "You extracted a custom hook so two classrooms can share the same fetching logic.",
    description: "Extract reusable fetch state logic into a useFetch custom hook.",
    isRefactoringChallenge: true,
    question: {
      questionText: "Two classrooms load their schedules the same way. Extract the data fetching logic into a reusable `useFetch` custom hook:",
      starterCode: "function RoomSchedule({ url }) {\n  const [data, setData] = useState(null);\n  useEffect(() => {\n    fetch(url)\n      .then((r) => r.json())\n      .then(setData);\n  }, [url]);\n  return <div>{data?.teacher}</div>;\n}",
      answer: "function useFetch(url) {\n  const [data, setData] = useState(null);\n  useEffect(() => {\n    fetch(url)\n      .then((r) => r.json())\n      .then(setData);\n  }, [url]);\n  return data;\n}",
      tests: ["Defines function useFetch(url)", "Returns fetched data state"]
    }
  }, {
    group: "3",
    gameKey: "once",
    title: "useEffect Dependency Array Configuration",
    skill: "You used an empty dependency array to run the effect on mount and skip ordinary re-renders.",
    description: "Fill in the missing dependency array to prevent infinite re-render loops.",
    isFillCodeBlanks: true,
    question: {
      questionText: "These lamps need one self-test when they’re first switched on, not one every time the room changes. Fill in the empty dependency array so the effect runs only once, when the component mounts:",
      template: "useEffect(() => {\n  testLamps();\n}, {{[]}});",
      blanks: [{
        key: "[]",
        hint: "An empty dependency array"
      }],
      answer: {
        "[]": "[]"
      }
    }
  }, {
    group: "3",
    title: "Rules of Key Props in React Lists",
    skill: "You chose stable keys so React can track each class when the list changes order.",
    description: "Select all valid criteria and reasons for using key props in React.",
    isMultipleAnswerChoice: true,
    question: {
      questionText: "The class list changes order as families sort and filter it. Select all true statements about the `key` props React uses to track each `ClassCard`:",
      code: "{classes.map((c) => (\n  <ClassCard key={c.id} name={c.name} />\n))}",
      options: ["Keys allow React to identify which items have changed, added, or removed", "Keys should be unique and stable identifiers (e.g. `item.id`) rather than array indices", "Using `Math.random()` as a `key` forces unnecessary remounting of elements on every render", "Keys are automatically passed into child components as regular props accessible via `props.key`", "Key props are only required if the list has more than 1000 items"],
      answer: ["Keys allow React to identify which items have changed, added, or removed", "Keys should be unique and stable identifiers (e.g. `item.id`) rather than array indices", "Using `Math.random()` as a `key` forces unnecessary remounting of elements on every render"]
    }
  }, {
    group: "3",
    title: "Lifting State with Callback Handlers",
    skill: "You passed a callback to the child so a click updates the parent’s flower list.",
    description: "Arrange lines to pass a callback from parent to child to update parent state.",
    isParsonsProblem: true,
    question: {
      questionText: "Arrange the lines of a parent component that opens each flower through a child toggle:",
      lines: ["function FlowerBox() {", "  const [flowers, setFlowers] = useState([]);", "  const toggle = (id) => {", "    setFlowers(f => update(f, id));", "  };", "  return <FlowerList items={flowers} onToggle={toggle} />;", "}"],
      answer: ["function FlowerBox() {", "  const [flowers, setFlowers] = useState([]);", "  const toggle = (id) => {", "    setFlowers(f => update(f, id));", "  };", "  return <FlowerList items={flowers} onToggle={toggle} />;", "}"]
    }
  }, {
    group: "3",
    gameKey: "dependency",
    title: "Preventing Infinite Render Loops in useEffect",
    skill: "You spotted the missing dependency array that makes an effect run after every render.",
    description: "Locate the missing dependency array that triggers an infinite render cycle.",
    isRelevantLine: true,
    question: {
      questionText: "The `Planter` component keeps watering itself and never stops. Select the line where the missing dependency array causes the effect to run on every re-render:",
      code: "function Planter() {\n  const [water, setWater] = useState(0);\n  useEffect(() => {\n    setWater(w => w + 1);\n  });\n  return <div>{water}</div>;\n}",
      answer: 5
    }
  }, {
    group: "3",
    title: "Short Answer: Custom Hook Naming Rule",
    skill: "You identified the use prefix that marks a custom React hook.",
    description: "Identify the required naming prefix for React custom hooks.",
    isSingleLineText: true,
    question: {
      questionText: "The Planter’s watering logic is moving into the custom hook below. What three-letter prefix must every custom React hook name start with by convention?",
      code: "function ___Watering(plant) {\n  const [water, setWater] = useState(0);\n  // …\n  return water;\n}",
      answer: "use"
    }
  }, {
    group: "3",
    title: "Code Tracing: Derived State vs Redundant State",
    skill: "You derived the count of two open flowers by filtering the list and reading its length.",
    description: "Trace computed values derived directly during render without extra setState calls.",
    isCodeTracing: true,
    traceKey: "filter",
    question: {
      questionText: "Some flowers in the box have opened. Predict what will be printed for `openCount` during render:",
      code: "const flowers = [\n  { id: 1, open: true },\n  { id: 2, open: false },\n  { id: 3, open: true }\n];\n\nconst openCount = flowers\n  .filter((f) => f.open)\n  .length;\n\nconsole.log(openCount);",
      options: ["2", "3", "1", "undefined"],
      answer: "2"
    }
  }, {
    showPreview: true,
    group: "3",
    gameKey: "modal",
    title: "Component Composition with props.children",
    skill: "You used children so one modal can wrap many kinds of content.",
    description: "Wrap arbitrary JSX components inside a reusable Modal layout.",
    isCodeCompletion: true,
    question: {
      previewCode: "function ModalCompositionPreview() {\n  const [childType, setChildType] = React.useState('user');\n  const title = childType === 'user' ? 'Student Card' : 'Confirm Enrollment';\n\n  return (\n    <div style={{ padding: '4px 2px', fontFamily: 'system-ui, sans-serif' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>\n        <span style={{ fontSize: 10.5, color: '#475569', fontWeight: 700 }}>Pass JSX to &lt;Modal&gt;&#123;children&#125;&lt;/Modal&gt;:</span>\n        <div style={{ display: 'flex', gap: 4 }}>\n          <button onClick={() => setChildType('user')} style={{ border: 0, borderRadius: 5, padding: '2px 8px', fontSize: 10.5, cursor: 'pointer', background: childType === 'user' ? '#ec4899' : '#e2e8f0', color: childType === 'user' ? 'white' : '#334155', fontWeight: 600 }}>&lt;StudentCard /&gt;</button>\n          <button onClick={() => setChildType('order')} style={{ border: 0, borderRadius: 5, padding: '2px 8px', fontSize: 10.5, cursor: 'pointer', background: childType === 'order' ? '#ec4899' : '#e2e8f0', color: childType === 'order' ? 'white' : '#334155', fontWeight: 600 }}>&lt;EnrollmentSummary /&gt;</button>\n        </div>\n      </div>\n      <div style={{ background: '#ffffff', border: '1.5px solid #cbd5e1', borderRadius: 8, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}>\n        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f172a', color: 'white', padding: '5px 10px' }}>\n          <h2 style={{ margin: 0, fontSize: 12, fontWeight: 700 }}>{title}</h2>\n          <span style={{ fontSize: 11, color: '#94a3b8' }}>✕</span>\n        </div>\n        <div style={{ padding: '8px 10px', background: '#f8fafc' }}>\n          <div style={{ fontSize: 9.5, color: '#64748b', marginBottom: 4, fontWeight: 600 }}>&#123;children&#125; body container:</div>\n          {childType === 'user' ? (\n            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'white', border: '1px solid #e2e8f0', padding: '6px 8px', borderRadius: 6 }}>\n              <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#ec4899', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>A</div>\n              <div>\n                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#0f172a' }}>Maya Lopez</div>\n                <div style={{ fontSize: 10, color: '#64748b' }}>maya@school.edu • Grade 3</div>\n              </div>\n            </div>\n          ) : (\n            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '6px 8px', borderRadius: 6 }}>\n              <span style={{ fontSize: 11, color: '#166534', fontWeight: 600 }}>🎨 Art Class · Room 102</span>\n              <span style={{ fontSize: 11.5, fontWeight: 700, color: '#15803d' }}>Mondays 9:00</span>\n            </div>\n          )}\n        </div>\n      </div>\n    </div>\n  );\n}",
      questionText: "The school app’s `Modal` has to wrap anything: a sign-in form, a class list or a photo. Which component wrapper cleanly renders arbitrary child content inside a modal container?",
      options: ['function Modal({ title, children }) {\n  return (\n    <div className="modal-backdrop">\n      <h2>{title}</h2>\n      <div className="modal-body">\n        {children}\n      </div>\n    </div>\n  );\n}', "function Modal({ title }) {\n  return <h2>{title}</h2>;\n}", "function Modal(children) {\n  return (\n    <div>\n      {children()}\n    </div>\n  );\n}", "const Modal = (content) => (\n  <div body={content} />\n);"],
      answer: 'function Modal({ title, children }) {\n  return (\n    <div className="modal-backdrop">\n      <h2>{title}</h2>\n      <div className="modal-body">\n        {children}\n      </div>\n    </div>\n  );\n}'
    }
  }, {
    group: "3",
    gameKey: "abort",
    title: "Canceling a Request When a Component Unmounts",
    skill: "You used AbortController to cancel an unfinished fetch when the component unmounts.",
    description: "Use AbortController to stop an in-flight request during effect cleanup.",
    isFixBug: true,
    question: {
      questionText: "Fix the effect so its fetch request is aborted if the component unmounts before the response arrives:",
      starterCode: "useEffect(() => {\n  fetch('/api/schedule')\n    .then((response) => response.json())\n    .then(setData);\n}, []);",
      answer: "useEffect(() => {\n  const controller = new AbortController();\n  fetch('/api/schedule', { signal: controller.signal })\n    .then((response) => response.json())\n    .then(setData)\n    .catch((error) => {\n      if (error.name !== 'AbortError') throw error;\n    });\n  return () => controller.abort();\n}, []);",
      tests: ["Creates an AbortController", "Passes controller.signal to fetch", "Calls controller.abort during cleanup"]
    }
  }, {
    group: "3",
    gameKey: "names",
    title: "Code Writing: Filtering and Mapping Pipeline",
    skill: "You filtered for unfinished jobs and mapped those records to their names.",
    description: "Write a utility that filters unfinished jobs and maps their names.",
    isCode: true,
    question: {
      questionText: "The front of the school is almost done. Write a function `getRemainingJobs(jobs)` that filters jobs where `isDone` is `false` and returns an array of their `name` strings:",
      starterCode: "function getRemainingJobs(jobs) {\n  // Filter unfinished jobs,\n  // then return their names.\n}",
      answer: "function getRemainingJobs(jobs) {\n  return jobs\n    .filter((job) => !job.isDone)\n    .map((job) => job.name);\n}",
      tests: ["Filters out finished jobs", "Returns an array of string names"]
    }
  }, {
    group: "3",
    gameKey: "timer",
    title: "Interval Timers and useEffect Cleanup",
    skill: "You paired setInterval with clearInterval so the timer stops when the component unmounts.",
    description: "Understand how returning a cleanup function from useEffect clears active timers and prevents memory leaks.",
    showPreview: true,
    isCodeCompletion: true,
    question: {
      questionText: "Which `useEffect` implementation correctly starts an interval timer and clears it in the cleanup function?",
      previewCode: "function TimerWidget() {\n  const [seconds, setSeconds] = React.useState(0);\n  const [isActive, setIsActive] = React.useState(true);\n\n  React.useEffect(() => {\n    if (!isActive) return;\n    const interval = setInterval(() => {\n      setSeconds(s => s + 1);\n    }, 1000);\n    return () => clearInterval(interval);\n  }, [isActive]);\n\n  return (\n    <div style={{ padding: '8px 12px', textAlign: 'center', background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>\n      <div style={{ textAlign: 'left' }}>\n        <span style={{ fontSize: 18, fontWeight: 800, color: '#0f172a' }}>{seconds}s</span>\n        <p style={{ margin: 0, color: '#64748b', fontSize: 11 }}>Cleaned up on unmount</p>\n      </div>\n      <button\n        onClick={() => setIsActive(!isActive)}\n        style={{ padding: '6px 14px', background: isActive ? '#ef4444' : '#10b981', color: 'white', border: 'none', borderRadius: 7, cursor: 'pointer', fontWeight: 700, fontSize: 12, flexShrink: 0 }}\n      >\n        {isActive ? 'Pause' : 'Resume'}\n      </button>\n    </div>\n  );\n}",
      options: ["useEffect(() => {\n  const timer = setInterval(() => {\n    setSeconds(s => s + 1);\n  }, 1000);\n  return () => clearInterval(timer);\n}, []);", "useEffect(() => {\n  setInterval(() => {\n    setSeconds(s => s + 1);\n  }, 1000);\n}, []);", "useEffect(() => {\n  const timer = setInterval(() => {\n    setSeconds(s => s + 1);\n  }, 1000);\n  clearInterval(timer);\n}, []);", "useEffect(() => {\n  return setInterval(() => {\n    setSeconds(s => s + 1);\n  }, 1000);\n}, []);"],
      answer: "useEffect(() => {\n  const timer = setInterval(() => {\n    setSeconds(s => s + 1);\n  }, 1000);\n  return () => clearInterval(timer);\n}, []);"
    }
  }, {
    group: "3",
    title: "Build Your App",
    skill: "You connected layout, events and state to build an interactive interface for your app.",
    isConversationReview: true,
    description: "See your app evolve from semantic HTML and responsive CSS into an interactive React interface.",
    question: {
      questionText: "Your app now has a responsive, interactive interface. Let's celebrate what changed!",
      range: [58, 106]
    }
  }, {
    showPreview: true,
    group: "4",
    lab: "http",
    title: "HTTP Methods and RESTful Actions",
    skill: "You matched HTTP methods to reading, placing, changing and canceling supply orders.",
    description: "Match core HTTP verbs to standard CRUD database operations.",
    isMatchPairs: true,
    question: {
      previewCode: "function RestApiMethodsClient() {\n  const [method, setMethod] = React.useState('GET');\n  const responses = {\n    GET: { status: '200 OK', body: '[{ id: 1, name: \"Concrete\" }]' },\n    POST: { status: '201 Created', body: '{ success: true, id: 2 }' },\n    DELETE: { status: '204 No Content', body: '(Resource deleted)' }\n  };\n  return (\n    <div style={{ padding: '6px 4px', fontFamily: 'system-ui, sans-serif' }}>\n      <div style={{ display: 'flex', gap: 5, marginBottom: 6 }}>\n        {['GET', 'POST', 'DELETE'].map(m => (\n          <button key={m} onClick={() => setMethod(m)} style={{ flex: 1, border: 0, borderRadius: 5, padding: '4px', fontSize: 11, fontWeight: 700, cursor: 'pointer', background: method === m ? '#0f172a' : '#e2e8f0', color: method === m ? '#38bdf8' : '#334155' }}>{m} /api/orders</button>\n        ))}\n      </div>\n      <div style={{ background: '#0f172a', color: '#f8fafc', padding: '6px 10px', borderRadius: 7, fontFamily: 'monospace', fontSize: 11, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>\n        <span>{responses[method].body}</span>\n        <span style={{ color: '#10b981', fontWeight: 700 }}>{responses[method].status}</span>\n      </div>\n    </div>\n  );\n}",
      questionText: "The crew orders materials for the office through the supplier’s API. It can list orders, place one, change one or cancel one. Match each HTTP request method to its primary API role:",
      pairs: [{
        left: "`GET`",
        right: "Retrieve data or read resources from the server"
      }, {
        left: "`POST`",
        right: "Create a new resource with a request payload"
      }, {
        left: "`PUT` / `PATCH`",
        right: "Update or modify an existing resource"
      }, {
        left: "`DELETE`",
        right: "Remove a specified resource from the database"
      }],
      choices: ["Retrieve data or read resources from the server", "Create a new resource with a request payload", "Update or modify an existing resource", "Remove a specified resource from the database"],
      answer: {
        "`GET`": "Retrieve data or read resources from the server",
        "`POST`": "Create a new resource with a request payload",
        "`PUT` / `PATCH`": "Update or modify an existing resource",
        "`DELETE`": "Remove a specified resource from the database"
      }
    }
  }, {
    group: "4",
    lab: "status",
    title: "Short Answer: Not Found HTTP Status",
    skill: "You chose HTTP 404 to tell the client that the requested classroom doesn’t exist.",
    description: "Identify the standard HTTP status code for missing resources.",
    isSingleLineText: true,
    question: {
      questionText: "`GET /api/classrooms/999` asks the school office for a classroom that does not exist. What standard 3-digit HTTP status code indicates that the requested resource could not be found?",
      answer: "404"
    }
  }, {
    group: "4",
    gameKey: "asyncIO",
    title: "Asynchronous JavaScript and the Event Loop",
    skill: "You explained how Node.js can keep working while it waits for the network or a database.",
    description: "Understand non-blocking I/O and how promises resolve in JavaScript.",
    isMultipleChoice: true,
    question: {
      questionText: "While Helo flies off for the next wall, Mason keeps fitting the one that’s here. Node.js waits in a similar way. Why does it use non-blocking asynchronous I/O for network and database operations?",
      options: ["It lets JavaScript continue handling work while the runtime waits for I/O and later queues the callback or promise continuation.", "It makes every database operation finish at the same time and in any order.", "It guarantees that network requests cannot fail or time out.", "It moves every JavaScript function into its own operating-system process."],
      answer: "It lets JavaScript continue handling work while the runtime waits for I/O and later queues the callback or promise continuation."
    }
  }, {
    group: "4",
    title: "Async / Await Promise Consumption",
    skill: "You checked the response status before parsing and returning the part’s data.",
    description: "Arrange lines to asynchronously fetch and parse JSON data from an endpoint.",
    isParsonsProblem: true,
    question: {
      questionText: "The office roof comes from the supplier, one part at a time. Arrange the lines into a complete async function that fetches a part:",
      lines: ["async function getPart(id) {", "  const res = await fetch(`/parts/${id}`);", "  if (!res.ok) throw new Error('Error');", "  const data = await res.json();", "  return data;", "}"],
      answer: ["async function getPart(id) {", "  const res = await fetch(`/parts/${id}`);", "  if (!res.ok) throw new Error('Error');", "  const data = await res.json();", "  return data;", "}"]
    }
  }, {
    group: "4",
    gameKey: "health",
    title: "Code Writing: Health Check API Route",
    skill: "You built a health endpoint that returns HTTP 200 and a JSON status for the monitor.",
    description: "Write an Express GET route returning a status JSON response.",
    isCode: true,
    question: {
      questionText: "The school’s uptime monitor checks `/api/health` every minute to see whether the server is up. Write a function `registerHealthRoute(app)` that registers a GET route on `/api/health` returning a status 200 JSON object `{ status: 'healthy' }`:",
      starterCode: "function registerHealthRoute(app) {\n  // Register GET /api/health and\n  // return the required response.\n}",
      answer: "function registerHealthRoute(app) {\n  app.get('/api/health', (req, res) => {\n    res.status(200).json({\n      status: 'healthy'\n    });\n  });\n}",
      tests: ["Registers GET /api/health", "Responds with 200 status and healthy JSON"]
    }
  }, {
    group: "4",
    gameKey: "body",
    title: "Handling Request Bodies and JSON Payloads",
    skill: "You read the enrollment from req.body and returned HTTP 201 for the new record.",
    description: "Extract incoming body data and return a 201 Created response.",
    isFillCodeBlanks: true,
    question: {
      questionText: "Complete the POST handler that enrolls a student: parse `req.body` and respond with status 201:",
      template: "app.post(\"/api/students\", (req, res) => {\n  const data = req.{{body}};\n  res.status({{201}}).json({\n    success: true,\n    student: data\n  });\n});",
      blanks: [{
        key: "body",
        label: "Request payload property",
        hint: "body"
      }, {
        key: "201",
        label: "Created status code",
        hint: "201"
      }],
      answer: {
        body: "body",
        201: "201"
      }
    }
  }, {
    group: "4",
    gameKey: "resolve",
    title: "Fixing Unhandled Promise Rejection",
    skill: "You waited for the database promise to resolve before sending the student list as JSON.",
    description: "Add missing await to prevent sending unresolved promises in API response.",
    isFixBug: true,
    question: {
      questionText: "Fix the async handler below so it awaits the database query before sending the student list as JSON:",
      starterCode: "app.get('/api/students', async (req, res) => {\n  const students = db.getStudents();\n  res.json(students);\n});",
      answer: "app.get('/api/students', async (req, res) => {\n  const students = await db.getStudents();\n  res.json(students);\n});",
      tests: ["Awaits db.getStudents() before sending response", "Sends resolved student records"]
    }
  }, {
    group: "4",
    gameKey: "async",
    title: "Refactoring Nested Callbacks to Async/Await",
    skill: "You replaced nested callbacks with await and returned the window from an async function.",
    description: "Refactor deeply nested error-first callbacks into clean async/await.",
    isRefactoringChallenge: true,
    question: {
      questionText: "The crew needs the office window from the parts catalog. Refactor the callback-based lookup into a modern `async`/`await` function:",
      starterCode: "function getWindow(id, callback) {\n  parts.find(id, (err, part) => {\n    if (err) return callback(err);\n    callback(null, part);\n  });\n}",
      answer: "async function getWindow(id) {\n  const part = await parts.find(id);\n  return part;\n}",
      tests: ["Uses async/await syntax", "Returns the resolved part directly"]
    }
  }, {
    group: "4",
    gameKey: "schema",
    title: "Open Response: SQL vs NoSQL Architecture",
    skill: "You compared relational tables for grades with flexible documents for changing club forms.",
    description: "Compare relational tables and document stores for modern applications.",
    isText: true,
    question: {
      questionText: "The school keeps grades in a fixed table, but club sign-up forms change every term. Compare relational (SQL) databases with document (NoSQL) databases like Firestore. In what scenarios is a flexible NoSQL schema preferable over a strict SQL schema?"
    }
  }, {
    showPreview: true,
    group: "4",
    gameKey: "sql",
    title: "Best Implementation: Safe Database Queries",
    skill: "You bound the email as a query parameter so the database treats it as data.",
    description: "Select the parameterized query implementation that prevents SQL injection.",
    isBestImplementation: true,
    question: {
      previewCode: "function LiveQuerySimulator() {\n  const [club, setRole] = React.useState('art');\n  const students = [\n    { id: 1, name: 'Maya', club: 'art' },\n    { id: 2, name: 'Sam', club: 'music' },\n    { id: 3, name: 'Lena', club: 'art' }\n  ];\n  const results = students.filter(u => u.club === club);\n\n  return (\n    <div style={{ padding: '6px 8px', fontFamily: 'system-ui, sans-serif' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>Parameterized Club Query:</span>\n        <div style={{ display: 'flex', gap: 4 }}>\n          {['art', 'music'].map(r => (\n            <button key={r} onClick={() => setRole(r)} style={{ border: 0, borderRadius: 5, padding: '3px 8px', background: club === r ? '#ec4899' : '#e2e8f0', color: club === r ? 'white' : '#334155', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>{r}</button>\n          ))}\n        </div>\n      </div>\n      <div style={{ padding: '5px 8px', background: '#0f172a', color: '#38bdf8', borderRadius: 6, fontFamily: 'monospace', fontSize: 11, display: 'flex', justifyContent: 'space-between' }}>\n        <span>WHERE club = $1 [{club}]</span>\n        <span style={{ color: '#10b981' }}>{results.length} matched</span>\n      </div>\n    </div>\n  );\n}",
      questionText: "The office looks up a student by the email typed into a search form. Which database query implementation safely uses parameterized inputs to prevent SQL injection attacks?",
      options: ["const result = await db.query(\n  'SELECT * FROM students WHERE email = $1',\n  [email]\n);", "const result = await db.query(\n  `SELECT * FROM students WHERE email = '${email}'`\n);", "const result = await db.query(\n  'SELECT * FROM students WHERE email = ' + email\n);", "const result = await db.query(\n  eval(`SELECT * FROM students WHERE email = ${email}`)\n);"],
      answer: "const result = await db.query(\n  'SELECT * FROM students WHERE email = $1',\n  [email]\n);"
    }
  }, {
    group: "4",
    lab: "token",
    title: "JSON Web Token (JWT) Authentication Flow",
    skill: "You traced a sign-in from credential checks through a signed JWT to a Bearer request.",
    description: "Order the standard lifecycle steps of token-based API authentication.",
    isSelectOrder: true,
    question: {
      questionText: "A student signs in to the school app, then loads their schedule. Arrange the chronological steps in this token-based authentication flow:",
      options: ["Client sends login credentials to `/auth/login`", "Server validates credentials and signs a JWT", "Client stores token in memory or secure storage", "Client sends token in Authorization Bearer header for API requests"],
      answer: ["Client sends login credentials to `/auth/login`", "Server validates credentials and signs a JWT", "Client stores token in memory or secure storage", "Client sends token in Authorization Bearer header for API requests"]
    }
  }, {
    showPreview: true,
    group: "4",
    gameKey: "relation",
    title: "Modeling Database Relationships",
    skill: "You linked each enrollment to a student using a foreign key.",
    description: "Identify how parent-child records are linked in a relational model.",
    isCodeCompletion: true,
    question: {
      previewCode: "function DatabaseRelationshipInspector() {\n  const [userId, setUserId] = React.useState(1);\n  const enrollments = [\n    { id: 101, student_id: 1, text: 'Art · Room 102' },\n    { id: 102, student_id: 2, text: 'Music · Room 201' },\n    { id: 103, student_id: 1, text: 'Science · Room 104' }\n  ];\n  const userComments = enrollments.filter(c => c.student_id === userId);\n  return (\n    <div style={{ padding: '6px 4px', fontFamily: 'system-ui, sans-serif' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>\n        <span style={{ fontSize: 11, fontWeight: 700, color: '#334155' }}>Foreign Key Relationship (students.id = enrollments.student_id):</span>\n        <div style={{ display: 'flex', gap: 4 }}>\n          {[1, 2].map(id => (\n            <button key={id} onClick={() => setUserId(id)} style={{ border: 0, borderRadius: 5, padding: '3px 8px', fontSize: 10.5, cursor: 'pointer', background: userId === id ? '#ec4899' : '#e2e8f0', color: userId === id ? 'white' : '#334155', fontWeight: 600 }}>Student #{id}</button>\n          ))}\n        </div>\n      </div>\n      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>\n        {userComments.map(c => (\n          <div key={c.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '4px 8px', borderRadius: 6, fontSize: 11, display: 'flex', justifyContent: 'space-between', color: '#0f172a' }}>\n            <span>📚 \"{c.text}\"</span>\n            <span style={{ fontFamily: 'monospace', color: '#ec4899', fontSize: 10 }}>student_id: {c.student_id}</span>\n          </div>\n        ))}\n      </div>\n    </div>\n  );\n}",
      questionText: "Which schema definition correctly links an `enrollments` table to a student in the `students` table?",
      options: ["CREATE TABLE enrollments (\n  id SERIAL PRIMARY KEY,\n  course TEXT,\n  student_id INT REFERENCES students(id)\n);", "CREATE TABLE enrollments (\n  id SERIAL PRIMARY KEY,\n  course TEXT,\n  student_name TEXT\n);", "CREATE TABLE enrollments (\n  students JSON\n);", "CREATE TABLE enrollments (\n  link TABLE students\n);"],
      answer: "CREATE TABLE enrollments (\n  id SERIAL PRIMARY KEY,\n  course TEXT,\n  student_id INT REFERENCES students(id)\n);"
    }
  }, {
    group: "4",
    gameKey: "missing",
    title: "Fixing Broken Status Code in Error Response",
    skill: "You returned 404 for a missing student so the client can distinguish a failed lookup from success.",
    description: "Correct the HTTP status code sent when a requested resource is not found.",
    isFixBug: true,
    question: {
      questionText: "Fix the status code below so that a missing student returns `404` instead of `200`:",
      starterCode: "app.get('/api/students/:id', async (req, res) => {\n  const student = await db.find(req.params.id);\n  if (!student) {\n    return res.status(200).json({\n      error: 'Student not found'\n    });\n  }\n  res.json(student);\n});",
      answer: "app.get('/api/students/:id', async (req, res) => {\n  const student = await db.find(req.params.id);\n  if (!student) {\n    return res.status(404).json({\n      error: 'Student not found'\n    });\n  }\n  res.json(student);\n});",
      tests: ["Returns status 404 when student is null", "Returns error message payload"]
    }
  }, {
    group: "4",
    gameKey: "secret",
    title: "Environment Variables in JWT Signing",
    skill: "You loaded the JWT signing key from the server environment and kept it out of the source code.",
    description: "Fill in the environment variable reference for JWT secret signing.",
    isFillCodeBlanks: true,
    question: {
      questionText: "`generateToken` signs each student’s pass with a secret key. Fill in the `process.env` reference to load the secret key dynamically without hardcoding:",
      template: "function generateToken(student) {\n  return jwt.sign(\n    student,\n    {{process.env.JWT_SECRET}}\n  );\n}",
      blanks: [{
        key: "process.env.JWT_SECRET",
        hint: "Read JWT_SECRET from the server environment"
      }],
      answer: {
        "process.env.JWT_SECRET": "process.env.JWT_SECRET"
      }
    }
  }, {
    group: "4",
    gameKey: "verify",
    title: "Best Implementation: Authentication Middleware",
    skill: "You verified the Bearer token before passing a request to the protected route.",
    description: "Select the most robust Express authentication guard middleware.",
    isBestImplementation: true,
    question: {
      questionText: "Only students with a valid token may open the records API. Which middleware correctly validates Bearer tokens from authorization headers?",
      options: ["const authGuard = (req, res, next) => {\n  const token =\n    req.headers.authorization?.split(' ')[1];\n  if (!token) {\n    return res.status(401).json({\n      error: 'Unauthorized'\n    });\n  }\n  try {\n    req.user = jwt.verify(\n      token,\n      process.env.JWT_SECRET\n    );\n    next();\n  } catch (err) {\n    res.status(403).json({\n      error: 'Invalid token'\n    });\n  }\n};", "const authGuard = (req, res, next) => {\n  next();\n};", "const authGuard = (req, res, next) => {\n  if (req.url) next();\n};", "const authGuard = (req, res, next) => {\n  res.send(req.token);\n};"],
      answer: "const authGuard = (req, res, next) => {\n  const token =\n    req.headers.authorization?.split(' ')[1];\n  if (!token) {\n    return res.status(401).json({\n      error: 'Unauthorized'\n    });\n  }\n  try {\n    req.user = jwt.verify(\n      token,\n      process.env.JWT_SECRET\n    );\n    next();\n  } catch (err) {\n    res.status(403).json({\n      error: 'Invalid token'\n    });\n  }\n};"
    }
  }, {
    group: "4",
    title: "Express Middleware Pipeline",
    skill: "You registered the JSON parser before the routes so handlers can read the request body.",
    description: "Arrange lines to configure Express middleware and protected route handlers.",
    isParsonsProblem: true,
    question: {
      questionText: "The school server has to parse JSON bodies before its routes run. Arrange the lines to configure JSON parsing middleware before the API route:",
      lines: ["const app = express();", "app.use(express.json());", 'app.get("/api/health", (req, res) => {', '  res.json({ status: "healthy" });', "});", "app.listen(3000);"],
      answer: ["const app = express();", "app.use(express.json());", 'app.get("/api/health", (req, res) => {', '  res.json({ status: "healthy" });', "});", "app.listen(3000);"]
    }
  }, {
    group: "4",
    title: "API Security and Rate Limiting Best Practices",
    skill: "You chose input validation, rate limits, salted password hashing and HTTPS to protect the API.",
    description: "Select all critical security measures for production API servers.",
    isMultipleAnswerChoice: true,
    question: {
      questionText: "The school office API holds student passwords and grades. Select all essential security best practices for backend API servers:",
      options: ["Sanitize and validate all incoming user input", "Implement rate limiting to prevent brute-force attacks", "Store passwords using salted cryptographic hashes (e.g. bcrypt)", "Use HTTPS / TLS to encrypt all traffic in transit", "Expose database credentials directly in client-side bundles", "Disable CORS checks for all domains with wildcard `*`"],
      answer: ["Sanitize and validate all incoming user input", "Implement rate limiting to prevent brute-force attacks", "Store passwords using salted cryptographic hashes (e.g. bcrypt)", "Use HTTPS / TLS to encrypt all traffic in transit"]
    }
  }, {
    group: "4",
    gameKey: "catch",
    title: "Error Handling in Async Route Handlers",
    skill: "You traced how catch turns a database failure into an HTTP 500 response.",
    description: "Identify the line where error handling catches rejected promises.",
    isRelevantLine: true,
    question: {
      questionText: "If the database fails, `/api/students` must answer with an error instead of crashing the school server. Select the line where the catch block intercepts database errors to prevent server crashes:",
      code: "app.get('/api/students', async (req, res) => {\n  try {\n    const students = await db.query(\n      'SELECT * FROM students'\n    );\n    res.json(students);\n  } catch (error) {\n    res.status(500).json({\n      error: 'Database failed'\n    });\n  }\n});",
      answer: 7
    }
  }, {
    group: "4",
    title: "Code Tracing: Async / Await Execution Order",
    skill: "You traced the synchronous calls first, then the promise microtask, then the timer. The panels close 1, 4, 3, 2.",
    description: "Trace asynchronous microtasks vs synchronous calls in Node.js.",
    isCodeTracing: true,
    traceKey: "queue",
    question: {
      questionText: "The gate has four panels, and `closePanel` shuts one at a time. Predict the order in which they close:",
      code: "closePanel(1);\n\nsetTimeout(() => {\n  closePanel(2);\n}, 0);\n\nPromise.resolve().then(() => {\n  closePanel(3);\n});\n\nclosePanel(4);",
      options: ["1, 4, 3, 2", "1, 2, 3, 4", "1, 3, 4, 2", "4, 3, 2, 1"],
      answer: "1, 4, 3, 2"
    }
  }, {
    group: "4",
    gameKey: "curl",
    title: "Terminal Practice: Testing API Endpoints with Curl",
    skill: "You used curl to test the school’s health endpoint with a GET request.",
    description: "Execute a command to test a backend endpoint from the terminal.",
    isCode: true,
    isTerminal: true,
    question: {
      questionText: "In a Bash terminal, use curl to perform a GET request to `https://school.example.com/api/health`"
    }
  }, {
    group: "4",
    gameKey: "origin",
    title: "Locating the CORS Origin Configuration",
    skill: "You found the CORS setting that lets the school’s website read the response in a browser.",
    description: "Locate the line that grants a specific frontend origin permission through CORS.",
    isRelevantLine: true,
    question: {
      questionText: "The school website needs to read the office API’s responses in the browser. Which line configures the allowed CORS origin?",
      code: "const app = express();\nconst cors = require('cors');\napp.use(cors({ origin: 'https://school.example.com' }));\napp.listen(8080);",
      answer: 3
    }
  }, {
    group: "4",
    title: "Build Your App",
    skill: "You connected your app to a backend and chose how to protect its data.",
    isConversationReview: true,
    description: "See your app gain backend routes, persistent data, error handling, and authentication.",
    question: {
      questionText: "Your app can now communicate with a backend and protect data. Let's add that progress to your project!",
      range: [108, 128]
    }
  }, {
    group: "5",
    gameKey: "platform",
    title: "Managed Serverless Platforms and Infrastructure Trade-offs",
    skill: "You weighed the upkeep a managed platform handles against its pricing and platform limits.",
    description: "Compare managed backend platforms with infrastructure you provision yourself.",
    isMultipleChoice: true,
    question: {
      questionText: "The school app needs a home on the internet. Which trade-off most accurately distinguishes a managed platform such as Firebase or Supabase from running your own VPS?",
      options: ["The provider handles much of the provisioning, scaling, and patching, while your app accepts more platform-specific constraints and pricing.", "Your team receives full operating-system control but must configure capacity and security patches manually.", "The platform can host static files but cannot provide authentication or database services.", "The platform is guaranteed to cost less than a VPS at every traffic level."],
      answer: "The provider handles much of the provisioning, scaling, and patching, while your app accepts more platform-specific constraints and pricing."
    }
  }, {
    group: "5",
    gameKey: "config",
    title: "Code Writing: Environment Variable Loader",
    skill: "You read database settings from the environment, supplied defaults and converted the port to a number.",
    description: "Write a helper function to safely extract configuration from process.env.",
    isCode: true,
    question: {
      questionText: "Connect the school records database. Write a function `getDatabaseConfig()` that extracts `DB_HOST` and `DB_PORT` from `process.env` with default fallbacks (`'localhost'` and `5432`):",
      starterCode: "function getDatabaseConfig() {\n  // Read DB_HOST and DB_PORT\n  // and provide both fallbacks.\n}",
      answer: "function getDatabaseConfig() {\n  return {\n    host: process.env.DB_HOST || 'localhost',\n    port: Number(process.env.DB_PORT) || 5432\n  };\n}",
      tests: ["Returns host and port keys", "Applies default fallbacks when env vars are missing"]
    }
  }, {
    group: "5",
    title: "Short Answer: Git Snapshot Recording",
    skill: "You saved the staged changes as a local snapshot with git commit.",
    description: "Identify the Git command used to commit staged files to history.",
    isSingleLineText: true,
    question: {
      questionText: "You staged the solar panel code with `git add solar.js`. Which Git command records that snapshot in the repository history with an inline commit message (e.g. using the `-m` flag)?",
      answer: "git commit"
    }
  }, {
    group: "5",
    lab: "git",
    title: "Git Daily Development Lifecycle",
    skill: "You checked the changes, staged them, committed a snapshot and pushed it to the remote repository.",
    description: "Arrange lines to create a clean commit and sync it with GitHub.",
    isParsonsProblem: true,
    question: {
      questionText: "Solar panel four goes live when its code reaches GitHub. Arrange the chronological Git workflow commands to stage, commit, and push:",
      lines: ["git status", "git add .", "git commit -m \"feat: connect solar panel 4\"", "git push origin main"],
      answer: ["git status", "git add .", "git commit -m \"feat: connect solar panel 4\"", "git push origin main"]
    }
  }, {
    group: "5",
    gameKey: "clone",
    title: "Terminal Practice: Cloning a GitHub Repository",
    skill: "You used git clone to make a local copy of a remote repository and its history.",
    description: "Clone a remote repository to your local computer in the terminal.",
    isCode: true,
    isTerminal: true,
    question: {
      questionText: "In a Bash terminal environment, enter the command to clone `https://github.com/example/school-app.git`"
    }
  }, {
    group: "5",
    gameKey: "project",
    title: "Fixing Missing Firebase Configuration Properties",
    skill: "You added projectId so Firebase can identify the school’s project.",
    description: "Correct the Firebase config object so that the projectId property is passed correctly.",
    isFixBug: true,
    question: {
      questionText: "Fix the school app’s Firebase initialization config so that `projectId` is included:",
      starterCode: "const firebaseConfig = {\n  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,\n  authDomain: 'robe-school.firebaseapp.com'\n};\nconst app = initializeApp(firebaseConfig);",
      answer: "const firebaseConfig = {\n  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,\n  authDomain: 'robe-school.firebaseapp.com',\n  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID\n};\nconst app = initializeApp(firebaseConfig);",
      tests: ["Includes projectId from import.meta.env", "Passes valid Vite client configuration to initializeApp"]
    }
  }, {
    group: "5",
    gameKey: "modular",
    title: "Refactoring to Modular Firebase v9 SDK",
    skill: "You updated the bell’s document with doc and updateDoc from Firebase’s modular API.",
    description: "Refactor legacy v8 namespaced Firebase calls into tree-shakeable modular functions.",
    isRefactoringChallenge: true,
    question: {
      questionText: "The bell rings whenever its Firestore document changes, but it still uses the old Firebase syntax. Refactor the legacy `firebase.firestore()` call to the modular v9 syntax:",
      starterCode: "function ringBell() {\n  return firebase\n    .firestore()\n    .doc('school/bell')\n    .update({ ringing: true });\n}",
      answer: "function ringBell() {\n  return updateDoc(doc(db, 'school/bell'), {\n    ringing: true\n  });\n}",
      tests: ["Uses updateDoc(doc(db, 'school/bell'), ...)", "Removes legacy namespaced syntax"]
    }
  }, {
    group: "5",
    lab: "auth",
    title: "Subscribing to Auth State (onAuthStateChanged)",
    skill: "You subscribed to auth changes so React shows the current student after sign-in or sign-out.",
    description: "Keep client state in sync with login/logout status across page reloads.",
    isFillCodeBlanks: true,
    question: {
      questionText: "Complete the auth observer so the school app shows who is signed in and clears the student’s name on sign-out.",
      template: "const unsubscribe = {{onAuthStateChanged}}(\n  auth,\n  (currentStudent) => {\n    {{setStudent}}(currentStudent);\n  }\n);",
      blanks: [{
        key: "onAuthStateChanged",
        label: "Auth listener function",
        hint: "onAuthStateChanged"
      }, {
        key: "setStudent",
        label: "React state setter",
        hint: "setStudent"
      }],
      answer: {
        onAuthStateChanged: "onAuthStateChanged",
        setStudent: "setStudent"
      }
    }
  }, {
    group: "5",
    lab: "stream",
    title: "Best Implementation: Real-Time Firestore Subscription",
    skill: "You subscribed to live announcements with onSnapshot and disconnected the listener on unmount.",
    description: "Select the implementation that properly subscribes to real-time updates and unmounts cleanly.",
    isBestImplementation: true,
    question: {
      questionText: "Keep the school’s announcements live. Which React `useEffect` pattern subscribes to Firestore real-time snapshots and cleans up on unmount?",
      options: ["useEffect(() => {\n  const q = query(\n    collection(db, 'announcements'),\n    orderBy('createdAt')\n  );\n\n  const unsubscribe = onSnapshot(\n    q,\n    (snapshot) => {\n      setAnnouncements(\n        snapshot.docs.map((d) => ({\n          id: d.id,\n          ...d.data()\n        }))\n      );\n    }\n  );\n\n  return () => unsubscribe();\n}, []);", "useEffect(() => {\n  onSnapshot(\n    collection(db, 'announcements'),\n    (s) => setAnnouncements(s.docs)\n  );\n}, []);", "useEffect(() => {\n  const data = getDocs(\n    collection(db, 'announcements')\n  );\n  setAnnouncements(data);\n});", "useEffect(() => {\n  setInterval(\n    () => onSnapshot(db, setAnnouncements),\n    1000\n  );\n}, []);"],
      answer: "useEffect(() => {\n  const q = query(\n    collection(db, 'announcements'),\n    orderBy('createdAt')\n  );\n\n  const unsubscribe = onSnapshot(\n    q,\n    (snapshot) => {\n      setAnnouncements(\n        snapshot.docs.map((d) => ({\n          id: d.id,\n          ...d.data()\n        }))\n      );\n    }\n  );\n\n  return () => unsubscribe();\n}, []);"
    }
  }, {
    group: "5",
    lab: "rules",
    title: "Firestore Security Rules Configuration",
    skill: "You checked for a signed-in user and matched their UID to the student record ID before allowing reads or writes.",
    description: "Enforce that users can only read and write their own documents.",
    isCodeCompletion: true,
    question: {
      questionText: "Which Firestore security rule ensures that signed-in students can only read and write their own student record?",
      options: ["match /students/{studentId} {\n  allow read, write:\n    if request.auth != null &&\n       request.auth.uid == studentId;\n}", "match /students/{studentId} {\n  allow read, write: if true;\n}", "match /students/{studentId} {\n  allow read, write:\n    if request.time > 0;\n}", "match /students/{studentId} {\n  allow read: if false;\n  allow write: if false;\n}"],
      answer: "match /students/{studentId} {\n  allow read, write:\n    if request.auth != null &&\n       request.auth.uid == studentId;\n}"
    }
  }, {
    group: "5",
    gameKey: "private",
    title: "Open Response: Frontend Security and Secrets",
    skill: "You explained why anyone can inspect a client bundle and why private keys belong on the server.",
    description: "Explain why server secrets must never be embedded in client-side bundles.",
    isText: true,
    question: {
      questionText: "The school app is public, but its private keys must stay hidden. Why is it dangerous to embed private API keys, database credentials, or secret signing tokens inside client-side frontend code or environment variables?"
    }
  }, {
    group: "5",
    gameKey: "vite",
    title: "Best Implementation: Client Environment Variables",
    skill: "You read public config from import.meta.env. Vite exposes VITE_ values in the client bundle.",
    description: "Read public Firebase client configuration correctly in a Vite application.",
    isBestImplementation: true,
    question: {
      questionText: "Which snippet correctly reads public Firebase client configuration in Vite, where `VITE_*` values are bundled and visible to users?",
      options: ["const firebaseConfig = {\n  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,\n  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID\n};", "const firebaseConfig = {\n  apiKey: process.env.SECRET_PRIVATE_KEY\n};", "const firebaseConfig = window.env;", "const firebaseConfig = {\n  apiKey: document.cookie\n};"],
      answer: "const firebaseConfig = {\n  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,\n  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID\n};"
    }
  }, {
    group: "5",
    gameKey: "popup",
    title: "Locating Unhandled Auth Popup Error",
    skill: "You located the catch block’s warning that records a failed sign-in when the popup closes.",
    description: "Identify the line where a popup error is logged when the user closes the login window.",
    isRelevantLine: true,
    question: {
      questionText: "Select the line that logs the popup error inside the catch block:",
      code: "const handleLogin = async () => {\n  try {\n    await signInWithPopup(auth, provider);\n  } catch (error) {\n    console.warn('Login failed:', error.message);\n  }\n};",
      answer: 5
    }
  }, {
    group: "5",
    title: "Git Branching and Collaboration Actions",
    skill: "You matched Git commands to creating, merging, deleting and syncing branches.",
    description: "Match Git branch management commands with their specific development actions.",
    isMatchPairs: true,
    question: {
      questionText: "Build the notice board on its own branch: match each Git branch workflow command to its exact operation:",
      pairs: [{
        left: "`git checkout -b notice-board`",
        right: "Creates and switches to a new feature branch"
      }, {
        left: "`git merge notice-board`",
        right: "Combines feature branch commits into the current branch"
      }, {
        left: "`git branch -d notice-board`",
        right: "Deletes a local branch that is already merged"
      }, {
        left: "`git pull origin main`",
        right: "Fetches and merges latest remote commits"
      }],
      answer: {
        "`git checkout -b notice-board`": "Creates and switches to a new feature branch",
        "`git merge notice-board`": "Combines feature branch commits into the current branch",
        "`git branch -d notice-board`": "Deletes a local branch that is already merged",
        "`git pull origin main`": "Fetches and merges latest remote commits"
      }
    }
  }, {
    group: "5",
    lab: "cleanup",
    title: "Fixing Memory Leak in Firebase Auth Listener",
    skill: "You returned the unsubscribe function so React disconnects the auth listener on unmount.",
    description: "Return the unsubscribe callback from useEffect to stop listening on unmount.",
    isFixBug: true,
    question: {
      questionText: "Fix the `useEffect` hook below so it cleans up the auth state listener when the component unmounts:",
      starterCode: "useEffect(() => {\n  const unsubscribe = onAuthStateChanged(\n    auth,\n    setStudent\n  );\n}, []);",
      answer: "useEffect(() => {\n  const unsubscribe = onAuthStateChanged(auth, setStudent);\n  return () => unsubscribe();\n}, []);",
      tests: ["Returns cleanup function () => unsubscribe()", "Prevents memory leak on unmount"]
    }
  }, {
    group: "5",
    gameKey: "dev",
    title: "Terminal Practice: Starting Local Dev Server",
    skill: "You used npm run dev to start the school app locally and preview changes.",
    description: "Start the local development server using npm run dev.",
    isCode: true,
    isTerminal: true,
    question: {
      questionText: "In a Bash terminal, enter the command to start your local project dev server using npm"
    }
  }, {
    group: "5",
    lab: "deploy",
    title: "CI/CD Deployment Pipeline Stages",
    skill: "You ordered the release pipeline so tests pass before the app is built and deployed.",
    description: "Order the standard automated stages of Continuous Integration and Deployment.",
    isSelectOrder: true,
    question: {
      questionText: "Arrange the chronological order of automated CI/CD pipeline steps:",
      options: ["Developer pushes commit to GitHub", "CI pipeline runs automated test suite", "Build tool compiles optimized production bundle", "CD pipeline deploys artifacts to global CDN hosting edge"],
      answer: ["Developer pushes commit to GitHub", "CI pipeline runs automated test suite", "Build tool compiles optimized production bundle", "CD pipeline deploys artifacts to global CDN hosting edge"]
    }
  }, {
    group: "5",
    gameKey: "service",
    title: "Refactoring Firebase Calls to Dedicated Service Layer",
    skill: "You moved Firestore writes into addNotice so every screen can reuse the same service.",
    description: "Extract inline database operations into an isolated reusable service function.",
    isRefactoringChallenge: true,
    question: {
      questionText: "Gather every write onto the class notice board. Refactor the inline Firestore write into an isolated `addNotice` service function:",
      starterCode: "function handleSave(text) {\n  addDoc(\n    collection(db, 'notices'),\n    { text, date: Date.now() }\n  );\n}",
      answer: "export const addNotice = (text) => {\n  return addDoc(\n    collection(db, 'notices'),\n    { text, date: Date.now() }\n  );\n};",
      tests: ["Exports standalone addNotice function", "Returns promise from addDoc"]
    }
  }, {
    group: "5",
    title: "Production Monitoring and Crash Reporting",
    skill: "You combined JavaScript errors, API latency, Web Vitals and database metrics to spot crashes and slow pages.",
    description: "Select key operational metrics to monitor after deploying a web app.",
    isMultipleAnswerChoice: true,
    question: {
      questionText: "The school app goes live on opening day, and you want a warning before anyone runs into crashes or slow pages. Select all vital metrics and tools used to monitor live web applications:",
      options: ["Real-time client-side JavaScript error tracking (e.g. Sentry)", "API latency and response time percentiles (p95 / p99)", "Core Web Vitals and Largest Contentful Paint (LCP)", "Database read/write quotas and query execution times", "Physical temperature of the user's laptop screen"],
      answer: ["Real-time client-side JavaScript error tracking (e.g. Sentry)", "API latency and response time percentiles (p95 / p99)", "Core Web Vitals and Largest Contentful Paint (LCP)", "Database read/write quotas and query execution times"]
    }
  }, {
    group: "5",
    title: "Code Tracing: Full-Stack Auth and Query Sequence",
    skill: "You traced all three checks. The teacher is signed in, verified and owns the gradebook, so editing is allowed.",
    description: "Trace client authentication checking before querying protected documents.",
    isCodeTracing: true,
    traceKey: "owner",
    question: {
      questionText: "Can this teacher edit the gradebook? Predict the authorization result after checking authentication, verification, and gradebook ownership:",
      code: "const teacher = { uid: 't1', verified: true };\nconst gradebookOwnerId = 't1';\nconst canEdit = Boolean(\n  teacher &&\n  teacher.verified &&\n  teacher.uid === gradebookOwnerId\n);\nconsole.log(\n  canEdit ? 'Edit allowed' : 'Edit blocked'\n);",
      options: ["Edit allowed", "Edit blocked", "Guest - false", "undefined"],
      answer: "Edit allowed"
    }
  }, {
    group: "5",
    title: "Build Your App",
    skill: "You brought the interface, data, access checks and deployment plan together for your app’s release.",
    isConversationReview: true,
    description: "Celebrate how your app grew from an idea into a connected, release-ready full-stack project.",
    question: {
      questionText: "Your project has reached its release-ready milestone. Let's celebrate the full journey!",
      range: [130, 149]
    }
  }],
  es: [{
    group: "introducción",
    title: "Introducción al Desarrollo de Software",
    isStudyGuide: true,
    description: "Familiarízate con los fundamentos para mejorar la calidad de tu aprendizaje antes de avanzar.",
    question: {
      questionText: "Lee sobre los fundamentos del software en la guía de estudio antes de comenzar.",
      metaData: `### Consejos
Sé que esto parece contenido de ChatGPT...

pero no lo es -_-"!

Es importante recordar esto como principiante:

1. Construir cosas con software se trata principalmente de organizar información en lugar de ser bueno en matemáticas. Los lenguajes de programación usan lógica y computación para expresar ideas en lugar de ecuaciones y álgebra.

2. Al igual que el idioma inglés, puedes expresar las cosas de muchas maneras diferentes.

3. Cuando algo te desafíe, falla más rápido y divide el problema en pasos más comprensibles.

### Exposición
La idea aquí es exponerte a conceptos antes de que empieces a responder preguntas al respecto en la aplicación para que no te intimide más tarde. No te preocupes por no entender todo. De hecho, haz tu mejor esfuerzo para darle sentido de un vistazo o usa la IA a tu favor para crear una comprensión.

### Código

Observemos estas listas. Podemos ver que:
- \`mis_datos_personalizados && mi_lista_personalizada\` son equivalentes.
- \`conjunto_de_datos && objeto_de_datos\` también son fundamentalmente equivalentes.

\`\`\`js
let mis_datos_personalizados = [1, 2, 3, 'a', 'b', 'c', null, false]
const mi_lista_personalizada = new Array(1, 2, 3, 'a', 'b', 'c', null, false)
mis_datos_personalizados.push('nuevos datos')
mi_lista_personalizada.push('nuevos datos')

let conjunto_de_datos = {
introduccion: "Bienvenido",
titulo: "Capítulo 1",
esta_en_vivo: true
}
conjunto_de_datos.pagina = 4
conjunto_de_datos['libro'] = 'Conceptos Básicos de Programación'

let objeto_de_datos = new Object()
objeto_de_datos.introduccion = 'Bienvenido'
objeto_de_datos.titulo = 'Capítulo 1'
objeto_de_datos.esta_en_vivo = true
objeto_de_datos.pagina = 4
objeto_de_datos['libro'] = 'Conceptos Básicos de Programación'

\`\`\`

Además, en el ejemplo anterior, estamos expuestos a definiciones de variables, tipos de datos, arrays, funciones y objetos. Gran parte del software que probablemente utilizas opera con esos conceptos bajo el capó. Es por eso que \`[]\` y \`new Array\` pueden crear los mismos datos: se traduce de la misma manera cuando se trata de convertir tu código en señales que pueden enviarse a través de Internet.

Ahora, en el ejemplo a continuación, echamos un vistazo a crear nuestros propios objetos personalizados. Creamos nuestro propio objeto personalizado, junto con una interfaz de funciones. Generalmente, cuando se trata de datos, puedes crearlos, recuperarlos, actualizarlos o eliminarlos de una forma u otra.

\`\`\`js
class Casa {
pintura_casa = null

constructor(pintura){
  this.pintura_casa = pintura
}

obtenerPintura(){
  return this.pintura_casa
}

establecerPintura(pintura){
  this.pintura_casa = pintura
}

eliminarPintura(){
  this.pintura_casa = null
}
}

let primera_casa = new Casa("rosa")
let siguiente_casa = new Casa("azul")

let primera_pintura = primera_casa.obtenerPintura() // devuelve el valor "rosa"
let siguiente_pintura = siguiente_casa.pintura_casa // devuelve el valor "azul"
siguiente_pintura = siguiente_casa['pintura_casa'] // aún devuelve el valor 'azul'

\`\`\`

Entonces, eso es crear datos y trabajar con datos. Descubrirás que generalmente puedes combinar ideas dependiendo de lo que necesites crear. Por ejemplo, el componente anterior también puede escribirse de la siguiente manera:

\`\`\`js
function crearCasa(pintura = null) {
return {
  pintura_casa: pintura,

  obtenerPintura() {
    return this.pintura_casa;
  },

  establecerPintura(pintura) {
    this.pintura_casa = pintura;
  },

  eliminarPintura() {
    this.pintura_casa = null;
  },
};
}

//¿cuál es el valor del resultado al final del programa?
const miCasa = crearCasa('azul');
let pintura = miCasa.pintura_casa;

miCasa.pintura_casa = 'rojo';
pintura = miCasa.obtenerPintura();

miCasa.establecerPintura('verde');
pintura = miCasa.pintura_casa;

miCasa.eliminarPintura();

let resultado = miCasa['pintura_casa'];
\`\`\`

Finalmente, combinamos esto para trabajar con algún código que renderiza la siguiente pantalla:

\`\`\`jsx
const MensajeDeCelebracion = ({ nombre }) => {
const datos_de_estilo = {
  textAlign: 'center'
}

return <div style={datos_de_estilo}>{nombre}</div>
}

const Aplicacion = () => {
return (
  <section style={{ border: '3px solid black' }}>
    <header>
      <h2>¡Buen trabajo!</h2>
    </header>

    <MensajeDeCelebracion nombre="¡Creaste una pequeña aplicación!" />
    </section>
)
}
\`\`\`

And that's it. In the last example, we have used a library called React, which gives us access to special functions specialized for rendering elements on a screen. But it follows the same thought process as above.

### Conclusion
Remember that failing faster is in your best interest when learning new software skills. This one-page document will be available within the application. There are also many other features to help on your journey, but I will leave that to your exploration of the platform and everything it has to offer.

Stay focused and good luck with the rest!

                `
    }
  }, {
    group: "tutorial",
    lab: "type",
    title: "Opción Múltiple",
    description: "Elige una respuesta.",
    isMultipleChoice: true,
    showPreview: true,
    question: {
      questionText: "Paver necesita un número de baldosas con el que pueda hacer cálculos. ¿Qué valor es un número de JavaScript?",
      previewCode: "function TypeInspectorPreview() {\n  const [seleccionado, setSeleccionado] = React.useState('42');\n  const tipos = [\n    { etiqueta: '42', tipo: 'number', color: '#3b82f6', desc: 'Valor num\xE9rico utilizado para operaciones matem\xE1ticas' },\n    { etiqueta: \"'42'\", tipo: 'string', color: '#f59e0b', desc: 'Texto entre comillas' },\n    { etiqueta: 'true', tipo: 'boolean', color: '#8b5cf6', desc: 'Bandera l\xF3gica verdadero / falso' },\n    { etiqueta: 'null', tipo: 'object', color: '#64748b', desc: 'Ausencia intencional de valor' }\n  ];\n  const actual = tipos.find(t => t.etiqueta === seleccionado) || tipos[0];\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>typeof {seleccionado}:</span>\n        <span style={{ background: actual.color, color: 'white', fontWeight: 800, padding: '2px 8px', borderRadius: 6, fontSize: 12 }}>\"{actual.tipo}\"</span>\n      </div>\n      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(68px, 1fr))', gap: 6, marginBottom: 8 }}>\n        {tipos.map(t => (\n          <button key={t.etiqueta} onClick={() => setSeleccionado(t.etiqueta)} style={{ minHeight: 34, padding: '4px 8px', borderRadius: 6, border: '1.5px solid', borderColor: seleccionado === t.etiqueta ? '#3b82f6' : '#cbd5e1', background: seleccionado === t.etiqueta ? '#eff6ff' : 'white', color: seleccionado === t.etiqueta ? '#1d4ed8' : '#334155', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>{t.etiqueta}</button>\n        ))}\n      </div>\n      <div style={{ fontSize: 11, color: '#64748b', background: 'white', padding: '6px 8px', borderRadius: 6, border: '1px solid #e2e8f0' }}>\n        {actual.desc}\n      </div>\n    </div>\n  );\n}",
      options: ["42", "'42'", "true", "null"],
      answer: "42"
    }
  }, {
    group: "tutorial",
    lab: "declare",
    title: "Respuesta Múltiple",
    description: "Elige todas las respuestas correctas.",
    isMultipleAnswerChoice: true,
    showPreview: true,
    question: {
      questionText: "Las grúas guardan cada sección de pared en una variable, como `walls = 2`. ¿Qué palabras clave pueden declarar una variable de JavaScript?",
      previewCode: "function VariableKeywordsPreview() {\n  const [seleccionado, setSeleccionado] = React.useState('let');\n  const items = [\n    { kw: 'let', valido: true, ejemplo: 'let walls = 2;', desc: '✓ Válido: Declara una variable reasignable' },\n    { kw: 'const', valido: true, ejemplo: 'const height = 3;', desc: '✓ Válido: Declara una constante de bloque' },\n    { kw: 'style', valido: false, ejemplo: 'style wall = 30;', desc: '✗ Inválido: \"style\" es una propiedad de estilos, no una palabra clave de declaración' },\n    { kw: 'return', valido: false, ejemplo: 'return roof = 4;', desc: '✗ Inválido: \"return\" devuelve valores desde funciones, no declara variables' }\n  ];\n  const actual = items.find(i => i.kw === seleccionado) || items[0];\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>Validador de Palabras Clave</span>\n        <span style={{ background: actual.valido ? '#10b981' : '#ef4444', color: 'white', fontWeight: 800, padding: '2px 8px', borderRadius: 6, fontSize: 12 }}>{actual.valido ? '✓ Palabra Válida' : '✗ Inválida'}</span>\n      </div>\n      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(68px, 1fr))', gap: 6, marginBottom: 8 }}>\n        {items.map(it => (\n          <button key={it.kw} onClick={() => setSeleccionado(it.kw)} style={{ minHeight: 34, padding: '4px 8px', borderRadius: 6, border: '1.5px solid', borderColor: seleccionado === it.kw ? (it.valido ? '#10b981' : '#ef4444') : '#cbd5e1', background: seleccionado === it.kw ? (it.valido ? '#dcfce7' : '#fee2e2') : 'white', color: seleccionado === it.kw ? (it.valido ? '#15803d' : '#b91c1c') : '#334155', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>{it.kw}</button>\n        ))}\n      </div>\n      <div style={{ padding: '6px 8px', background: 'white', borderRadius: 6, border: '1px solid #e2e8f0', fontFamily: 'monospace', fontSize: 11.5, color: '#0f172a', marginBottom: 4 }}>\n        {actual.ejemplo}\n      </div>\n      <div style={{ fontSize: 10.5, color: actual.valido ? '#15803d' : '#b91c1c', fontWeight: 600 }}>\n        {actual.desc}\n      </div>\n    </div>\n  );\n}",
      options: ["let", "const", "style", "return"],
      answer: ["let", "const"]
    }
  }, {
    group: "tutorial",
    title: "Relacionar Pares",
    isMatchPairs: true,
    question: {
      questionText: "La prensa de paredes funciona como una función. Relaciona parámetro, valor de retorno y llamada de función con la definición de cada concepto.",
      pairs: [{
        left: "Parámetro",
        right: "Valor que recibe una función, como el ancho de un panel"
      }, {
        left: "Valor de retorno",
        right: "Resultado que devuelve una función, como un panel terminado"
      }, {
        left: "Llamada",
        right: "Instrucción que ejecuta una función, como encender la prensa de paredes"
      }],
      choices: ["Valor que recibe una función, como el ancho de un panel", "Resultado que devuelve una función, como un panel terminado", "Instrucción que ejecuta una función, como encender la prensa de paredes"],
      answer: {
        Parámetro: "Valor que recibe una función, como el ancho de un panel",
        "Valor de retorno": "Resultado que devuelve una función, como un panel terminado",
        Llamada: "Instrucción que ejecuta una función, como encender la prensa de paredes"
      }
    }
  }, {
    group: "tutorial",
    title: "Ordenar Pasos",
    description: "Practica cómo ordenar pasos visibles según su orden de ejecución.",
    isSelectOrder: true,
    question: {
      questionText: "Ordena las instrucciones para que el programa cuente un panel de pared, sume dos más y después muestre el total.",
      options: ["let panels = 1;", "panels += 2;", "console.log(panels);"],
      answer: ["let panels = 1;", "panels += 2;", "console.log(panels);"]
    }
  }, {
    group: "tutorial",
    gameKey: "total",
    title: "Encontrar la Línea Relevante",
    isRelevantLine: true,
    question: {
      questionText: "¿Qué línea cambia la variable `roofSheets` de 1 a 3?",
      code: "let roofSheets = 1;\nroofSheets += 2;\nconsole.log(roofSheets);",
      answer: [2]
    }
  }, {
    group: "tutorial",
    title: "Seguimiento de Código",
    isCodeTracing: true,
    traceKey: "add",
    question: {
      questionText: "Sigue la ejecución del código y determina cuántas secciones del techo imprime.",
      code: "let sections = 1;\nsections += 2;\nconsole.log(sections);",
      options: ["1", "2", "3", "undefined"],
      answer: "3"
    }
  }, {
    group: "tutorial",
    gameKey: "constant",
    title: "Completar el Código",
    isFillCodeBlanks: true,
    question: {
      questionText: "Declara `doorPlate` como una constante con valor de 25.",
      template: "{{keyword}} doorPlate = 25;",
      blanks: [{
        key: "keyword",
        hint: "Una palabra para declarar variables"
      }],
      answer: {
        keyword: "const"
      }
    }
  }, {
    group: "tutorial",
    gameKey: "list",
    title: "Finalización de Código",
    description: "Elige una solución de código completa.",
    isCodeCompletion: true,
    question: {
      questionText: "¿Qué código declara una lista de cristales para la ventana?",
      options: ["const panes = ['left', 'center', 'right'];", "const panes = 'left, center, right';", "const panes = { left: true, center: true, right: true };"],
      answer: "const panes = ['left', 'center', 'right'];"
    }
  }, {
    group: "tutorial",
    title: "Problema Parsons",
    isParsonsProblem: true,
    question: {
      questionText: "Ordena las líneas para armar la función de humo de la chimenea.",
      lines: ["function puffSmoke() {", "  console.log('Puff!');", "}"],
      answer: ["function puffSmoke() {", "  console.log('Puff!');", "}"]
    }
  }, {
    group: "tutorial",
    title: "Respuesta Corta",
    description: "Escribe una respuesta breve.",
    isSingleLineText: true,
    question: {
      questionText: "El nombre del letrero del taller nunca cambia. ¿Qué palabra clave completa el espacio para que `nombreLetrero` sea una constante?",
      code: "____ nombreLetrero = \"Taller\";",
      placeholder: "Escribe tu respuesta",
      answer: "const"
    }
  }, {
    group: "tutorial",
    gameKey: "variables",
    title: "Respuesta Abierta",
    description: "Explica una idea con tus propias palabras.",
    isText: true,
    question: {
      questionText: "El plan de corte del equipo repite la misma longitud de tabla, 120, en diez lugares. ¿Por qué son útiles las variables aquí y en los programas en general?",
      code: "cortarTabla(120);\ncortarTabla(120);\nmarcarEstante(120 - 4);\najustarMarco(120);\n// …y seis lugares más"
    }
  }, {
    group: "tutorial",
    gameKey: "age",
    title: "Escritura de Código",
    description: "Crea código a partir de un requisito.",
    isCode: true,
    isTerminal: false,
    question: {
      questionText: "Declara una variable llamada `tools` para la caja de herramientas con el valor 12.",
      starterCode: "// Escribe tu c\xF3digo aqu\xED\n",
      answer: "let tools = 12;",
      tests: ["Declara la variable tools con el valor 12"]
    }
  }, {
    group: "tutorial",
    gameKey: "enter",
    title: "Práctica de Terminal",
    description: "Practica un comando en contexto.",
    isCode: true,
    isTerminal: true,
    question: {
      questionText: "Cambia al directorio `workshop`."
    }
  }, {
    group: "tutorial",
    gameKey: "print",
    title: "Elegir la Mejor Implementación",
    isBestImplementation: true,
    question: {
      questionText: "Tienes un arreglo llamado `boards` y una función llamada `cutBoard`. ¿Qué implementación corta cada tabla y sigue funcionando si el arreglo crece o se reduce?",
      options: ["boards.forEach(cutBoard);", "cutBoard(boards[0]);\ncutBoard(boards[1]);", "boards = cutBoard;"],
      answer: "boards.forEach(cutBoard);"
    }
  }, {
    group: "tutorial",
    gameKey: "score",
    title: "Corregir el Error",
    isFixBug: true,
    showPreview: true,
    question: {
      questionText: "Corrige el error para que el conteo de cajas pueda crecer, sin cambiar el comportamiento esperado.",
      previewCode: "function ConstLetMutationPreview() {\n  const [useLet, setUseLet] = React.useState(false);\n  const [score, setScore] = React.useState(1);\n  const [error, setError] = React.useState(false);\n  const handleIncrement = () => {\n    if (!useLet) {\n      setError(true);\n    } else {\n      setScore(s => s + 1);\n      setError(false);\n    }\n  };\n  const handleToggle = (toLet) => {\n    setUseLet(toLet);\n    setError(false);\n    setScore(1);\n  };\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>Palabra de declaración:</span>\n        <div style={{ display: 'flex', gap: 4 }}>\n          <button onClick={() => handleToggle(false)} style={{ padding: '3px 8px', borderRadius: 5, border: '1px solid', borderColor: !useLet ? '#ef4444' : '#cbd5e1', background: !useLet ? '#fee2e2' : 'white', color: !useLet ? '#b91c1c' : '#64748b', fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>const (Error)</button>\n          <button onClick={() => handleToggle(true)} style={{ padding: '3px 8px', borderRadius: 5, border: '1px solid', borderColor: useLet ? '#10b981' : '#cbd5e1', background: useLet ? '#dcfce7' : 'white', color: useLet ? '#15803d' : '#64748b', fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>let (Solución ✓)</button>\n        </div>\n      </div>\n      <div style={{ padding: '8px 10px', background: 'white', borderRadius: 6, border: '1px solid #e2e8f0', marginBottom: 8, fontFamily: 'monospace', fontSize: 11.5 }}>\n        <div>{useLet ? 'let' : 'const'} crates = 1;</div>\n        <div style={{ color: '#64748b' }}>crates += 1;</div>\n      </div>\n      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>\n        <button onClick={handleIncrement} style={{ minHeight: 34, padding: '4px 12px', borderRadius: 6, background: '#3b82f6', color: 'white', border: 0, fontWeight: 700, fontSize: 11.5, cursor: 'pointer' }}>Ejecutar crates += 1</button>\n        {error ? (\n          <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>✗ TypeError: Asignación a constante</span>\n        ) : (\n          <span style={{ background: '#dcfce7', color: '#15803d', padding: '3px 8px', borderRadius: 6, fontSize: 11.5, fontWeight: 800 }}>✓ crates = {score}</span>\n        )}\n      </div>\n    </div>\n  );\n}",
      starterCode: "const crates = 1;\ncrates += 1;",
      answer: "let crates = 1;\ncrates += 1;",
      tests: ["crates se puede actualizar", "El valor final de crates es 2"]
    }
  }, {
    group: "tutorial",
    gameKey: "repeat",
    title: "Reto de Refactorización",
    isRefactoringChallenge: true,
    question: {
      questionText: "Mejora el código que coloca los peldaños de la escalera sin cambiar su comportamiento.",
      starterCode: "placeRung(1);\nplaceRung(2);\nplaceRung(3);",
      tests: ["Aún coloca los peldaños 1, 2 y 3", "Usa un ciclo"]
    }
  }, {
    group: "tutorial",
    title: "Construye tu Aplicación",
    description: "Construye una aplicación con lo aprendido en este capítulo.",
    isConversationReview: true,
    question: {
      questionText: "Elige y nombra una pequeña idea de aplicación. ¡La ayudaremos a crecer mientras avanzas!",
      range: [1, 16]
    }
  }, {
    group: "1",
    title: "Tipos de Datos en Programación",
    skill: "Relacionaste números, cadenas, booleanos y undefined con sus tipos en JavaScript.",
    description: "Relaciona los valores literales de JavaScript con sus tipos de datos primitivos.",
    isMatchPairs: true,
    question: {
      questionText: "Relaciona cada valor literal con su tipo de dato primitivo correcto en JavaScript:",
      pairs: [{
        left: "`\"concreto\"`",
        right: "`string`"
      }, {
        left: "`42`",
        right: "`number`"
      }, {
        left: "`true`",
        right: "`boolean`"
      }, {
        left: "`undefined`",
        right: "`undefined`"
      }],
      choices: ["`string`", "`number`", "`boolean`", "`undefined`"],
      answer: {
        "`42`": "`number`",
        "`\"concreto\"`": "`string`",
        "`true`": "`boolean`",
        "`undefined`": "`undefined`"
      }
    }
  }, {
    group: "1",
    gameKey: "header",
    title: "Anatom\xEDa de una Declaraci\xF3n de Funci\xF3n",
    skill: "Declaraste un parámetro de altura para levantar columnas de distintos tamaños con la misma función.",
    description: "Selecciona la sintaxis correcta para declarar una funci\xF3n con par\xE1metros.",
    isCodeCompletion: true,
    question: {
      questionText: "¿Qué encabezado de función completa este código para que reciba la altura de una columna?",
      code: "_____ {\n  return 'Altura de la columna: ' + altura;\n}",
      options: ["function levantarColumna(altura)", "function levantarColumna()", "def levantarColumna(altura)", "fun levantarColumna(altura)"],
      answer: "function levantarColumna(altura)"
    }
  }, {
    group: "1",
    gameKey: "returned",
    title: "Retorno de Función vs Salida de Consola",
    skill: "Con return devolviste la medida al código que llamó a la función. console.log solo la muestra.",
    description: "Comprende la diferencia fundamental entre los valores de retorno y console.log.",
    isMultipleChoice: true,
    question: {
      questionText: "`medirColumna()` muestra la altura de la columna, pero la siguiente columna recibe `NaN`. ¿Cuál es la diferencia principal entre retornar un valor desde una función y llamar a `console.log()`?",
      code: "function medirColumna() {\n  console.log(3);\n}\n\nconst siguienteAltura = medirColumna() + 1;\nconsole.log(siguienteAltura); // NaN",
      options: ["`return` devuelve datos al invocador para usarlos en el código, mientras `console.log` solo muestra un valor para observarlo.", "`console.log` devuelve el valor mostrado al invocador, mientras `return` solo lo enseña en las herramientas de desarrollo.", "`return` termina todo el programa de JavaScript, mientras `console.log` permite continuarlo.", "Ambos dejan el valor disponible para cálculos posteriores exactamente de la misma manera."],
      answer: "`return` devuelve datos al invocador para usarlos en el código, mientras `console.log` solo muestra un valor para observarlo."
    }
  }, {
    group: "1",
    gameKey: "arrow",
    title: "Refactorización a Funciones Flecha Modernas",
    skill: "Escribiste una función flecha que devuelve la suma de dos alturas en una expresión.",
    description: "Refactoriza una declaración de función clásica a una función flecha concisa de ES6.",
    isRefactoringChallenge: true,
    showPreview: true,
    question: {
      questionText: "Refactoriza la función clásica `sumarAlturas`, que apila dos secciones de columna, a una función flecha concisa en una sola línea:",
      previewCode: "function ArrowFunctionPreview() {\n  const [a, setA] = React.useState(3);\n  const [b, setB] = React.useState(5);\n  const resultado = a + b;\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>Función Flecha: <span style={{ fontFamily: 'monospace' }}>const sumarAlturas = (a, b) =&gt; a + b;</span></span>\n        <span style={{ background: '#3b82f6', color: 'white', fontWeight: 800, padding: '2px 8px', borderRadius: 6, fontSize: 12.5 }}>sumarAlturas({a}, {b}) = {resultado}</span>\n      </div>\n      <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>\n        <div style={{ flex: '1 1 100px' }}>\n          <label style={{ fontSize: 10.5, color: '#64748b', fontWeight: 600, display: 'block', marginBottom: 2 }}>Parámetro a: {a}</label>\n          <input type=\"range\" min=\"1\" max=\"20\" value={a} onChange={(e) => setA(Number(e.target.value))} style={{ width: '100%' }} />\n        </div>\n        <div style={{ flex: '1 1 100px' }}>\n          <label style={{ fontSize: 10.5, color: '#64748b', fontWeight: 600, display: 'block', marginBottom: 2 }}>Parámetro b: {b}</label>\n          <input type=\"range\" min=\"1\" max=\"20\" value={b} onChange={(e) => setB(Number(e.target.value))} style={{ width: '100%' }} />\n        </div>\n      </div>\n      <div style={{ padding: '6px 8px', background: '#0f172a', borderRadius: 6, color: '#38bdf8', fontSize: 11, fontFamily: 'monospace', overflowX: 'auto', whiteSpace: 'nowrap' }}>\n        <span style={{ color: '#f472b6' }}>const</span> sumarAlturas = ({a}, {b}) =&gt; {a} + {b} <span style={{ color: '#10b981', display: 'inline-block' }}>// retorna {resultado}</span>\n      </div>\n    </div>\n  );\n}",
      starterCode: "function sumarAlturas(a, b) {\n  return a + b;\n}",
      answer: "const sumarAlturas = (a, b) => a + b;",
      tests: ["Devuelve 7 al pasar (3, 4)", "Utiliza la sintaxis concisa de función flecha"]
    }
  }, {
    group: "1",
    title: "Operadores de Comparación y Lógicos",
    skill: "Combinaste comparaciones estrictas y operadores lógicos para comprobar las lecturas de los sensores.",
    description: "Relaciona los operadores de comparación y lógicos con su comportamiento.",
    isMatchPairs: true,
    question: {
      questionText: "Los dos sensores de alineación deben coincidir antes de subir la viga: `izquierda === derecha && hueco >= 2`. Relaciona cada operador con su función de comparación lógica:",
      pairs: [{
        left: "`===`",
        right: "Igualdad estricta (comprueba valor y tipo de dato)"
      }, {
        left: "`!==`",
        right: "Desigualdad estricta (comprueba si el valor o tipo difiere)"
      }, {
        left: "`>=`",
        right: "Comparación mayor o igual que"
      }, {
        left: "`&&`",
        right: "AND lógico (verdadero solo si ambas expresiones son verdaderas)"
      }],
      choices: ["Igualdad estricta (comprueba valor y tipo de dato)", "Desigualdad estricta (comprueba si el valor o tipo difiere)", "Comparación mayor o igual que", "AND lógico (verdadero solo si ambas expresiones son verdaderas)"],
      answer: {
        "`===`": "Igualdad estricta (comprueba valor y tipo de dato)",
        "`!==`": "Desigualdad estricta (comprueba si el valor o tipo difiere)",
        "`>=`": "Comparación mayor o igual que",
        "`&&`": "AND lógico (verdadero solo si ambas expresiones son verdaderas)"
      }
    }
  }, {
    group: "1",
    title: "Construyendo un Árbol If-Else",
    skill: "Comprobaste primero el grado más alto para que cada barra de acero tome la primera rama que le corresponda.",
    description: "Ordena las líneas para crear una estructura condicional en cascada que clasifique el acero según su resistencia.",
    isParsonsProblem: true,
    showPreview: true,
    question: {
      questionText: "Clasifica cada barra de acero por su resistencia, para que solo la mejor vaya en la última columna. Ordena las líneas en una cadena condicional estructurada `if` / `else if` / `else`:",
      previewCode: "function GradeBranchPreview() {\n  const [resistencia, setResistencia] = React.useState(85);\n  const grado = resistencia >= 90 ? 'A' : resistencia >= 80 ? 'B' : 'C';\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Resistencia: {resistencia}</span>\n        <span style={{ background: grado === 'A' ? '#10b981' : grado === 'B' ? '#3b82f6' : '#f59e0b', color: 'white', fontWeight: 800, padding: '2px 8px', borderRadius: 6, fontSize: 13 }}>Grado: {grado}</span>\n      </div>\n      <input type=\"range\" min=\"50\" max=\"100\" value={resistencia} onChange={(e) => setResistencia(Number(e.target.value))} style={{ width: '100%', marginBottom: 10 }} />\n      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11, fontFamily: 'monospace' }}>\n        <div style={{ padding: '4px 6px', borderRadius: 4, background: resistencia >= 90 ? '#dcfce7' : '#f1f5f9', color: resistencia >= 90 ? '#15803d' : '#94a3b8', borderLeft: resistencia >= 90 ? '3px solid #22c55e' : '3px solid transparent', overflowX: 'auto', whiteSpace: 'nowrap' }}>if (resistencia &gt;= 90) return \"A\" {resistencia >= 90 ? '✓ Activo' : ''}</div>\n        <div style={{ padding: '4px 6px', borderRadius: 4, background: resistencia < 90 && resistencia >= 80 ? '#dbeafe' : '#f1f5f9', color: resistencia < 90 && resistencia >= 80 ? '#1d4ed8' : '#94a3b8', borderLeft: resistencia < 90 && resistencia >= 80 ? '3px solid #3b82f6' : '3px solid transparent', overflowX: 'auto', whiteSpace: 'nowrap' }}>else if (resistencia &gt;= 80) return \"B\" {resistencia < 90 && resistencia >= 80 ? '✓ Activo' : ''}</div>\n        <div style={{ padding: '4px 6px', borderRadius: 4, background: resistencia < 80 ? '#fef3c7' : '#f1f5f9', color: resistencia < 80 ? '#b45309' : '#94a3b8', borderLeft: resistencia < 80 ? '3px solid #f59e0b' : '3px solid transparent', overflowX: 'auto', whiteSpace: 'nowrap' }}>else return \"C\" {resistencia < 80 ? '✓ Activo' : ''}</div>\n      </div>\n    </div>\n  );\n}",
      lines: ["if (resistencia >= 90) {", "  return \"A\";", "} else if (resistencia >= 80) {", "  return \"B\";", "} else {", "  return \"C\";", "}"],
      answer: ["if (resistencia >= 90) {", "  return \"A\";", "} else if (resistencia >= 80) {", "  return \"B\";", "} else {", "  return \"C\";", "}"]
    }
  }, {
    group: "1",
    title: "Corrigiendo un Error de Límite en Comparación",
    skill: "Incluiste el límite con >= para que pase una viga de exactamente 21 metros.",
    description: "Corrige la comparación para que pase un valor justo en el límite.",
    isFixBug: true,
    mission: "gate",
    question: {
      questionText: "Corrige la condición abajo para que las vigas de 21 metros o más pasen la inspección:",
      previewCode: "function AgeBoundaryPreview() {\n  return <AgeBoundaryVisualization language=\"es\" />;\n}",
      starterCode: "function puedeCubrir(largo) {\n  if (largo > 21) {\n    return true;\n  }\n  return false;\n}",
      answer: "function puedeCubrir(largo) {\n  if (largo >= 21) {\n    return true;\n  }\n  return false;\n}",
      tests: ["puedeCubrir(21) devuelve true", "puedeCubrir(20) devuelve false"]
    }
  }, {
    group: "1",
    title: "Valores Truthy y Falsy",
    skill: "Identificaste los valores falsos que hacen que JavaScript omita un bloque if.",
    description: "Identifica todos los valores que se evalúan como falsos al convertirse a booleano en JavaScript.",
    isMultipleAnswerChoice: true,
    showPreview: true,
    question: {
      questionText: "La grúa solo baja la viga cuando pasa `if (lectura)`. Selecciona cada lectura que es falsy en JavaScript, de modo que la condición falla:",
      previewCode: "function TruthyFalsyPreview() {\n  const [selected, setSelected] = React.useState('0');\n  const values = [\n    { label: '0', val: 0 },\n    { label: '\"\"', val: '' },\n    { label: 'null', val: null },\n    { label: 'undefined', val: undefined },\n    { label: 'NaN', val: NaN },\n    { label: 'false', val: false },\n    { label: '\"0\"', val: '0' },\n    { label: '[]', val: [] },\n    { label: '{}', val: {} },\n  ];\n  const activeItem = values.find(v => v.label === selected);\n  const isTruthy = Boolean(activeItem ? activeItem.val : false);\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 10, border: '1px solid #cbd5e1' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>Boolean({selected}) se evalúa como:</span>\n        <span style={{ background: isTruthy ? '#10b981' : '#ef4444', color: 'white', fontWeight: 800, padding: '4px 10px', borderRadius: 6, fontSize: 13 }}>{isTruthy ? '\u2713 Truthy (Verdadero)' : '\u2717 Falsy (Falso)'}</span>\n      </div>\n      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(64px, 1fr))', gap: 6 }}>\n        {values.map(v => (\n          <button key={v.label} onClick={() => setSelected(v.label)} style={{ minHeight: 38, padding: '6px 8px', borderRadius: 7, border: '1.5px solid', borderColor: selected === v.label ? '#2563eb' : '#cbd5e1', background: selected === v.label ? '#dbeafe' : 'white', color: selected === v.label ? '#1e40af' : '#1e293b', fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v.label}</button>\n        ))}\n      </div>\n    </div>\n  );\n}",
      options: ["0", '""', "null", "undefined", "NaN", "false", '"0"', "[]", "{}"],
      answer: ["0", '""', "null", "undefined", "NaN", "false"]
    }
  }, {
    group: "1",
    gameKey: "guard",
    title: "Cláusulas de Guarda y Retornos Tempranos",
    skill: "Usaste un retorno anticipado para detener la grúa si el peso es cero o negativo.",
    description: "Completa la condición de la cláusula de guarda para detener entradas inválidas.",
    isFillCodeBlanks: true,
    showPreview: true,
    question: {
      questionText: "Completa la cláusula de guarda para que la grúa retorne temprano si el peso de la viga es menor o igual a cero:",
      previewCode: "function GuardClausePreview() {\n  const [peso, setMonto] = React.useState(50);\n  const esInvalido = peso <= 0;\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Peso de la viga: {peso} kg</span>\n        <span style={{ background: esInvalido ? '#ef4444' : '#10b981', color: 'white', fontWeight: 800, padding: '2px 8px', borderRadius: 6, fontSize: 12 }}>{esInvalido ? 'Retorno Temprano: Inválido' : 'Levantada: ' + peso + ' kg'}</span>\n      </div>\n      <input type=\"range\" min=\"-20\" max=\"100\" value={peso} onChange={(e) => setMonto(Number(e.target.value))} style={{ width: '100%', marginBottom: 10 }} />\n      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11, fontFamily: 'monospace' }}>\n        <div style={{ padding: '4px 6px', borderRadius: 4, background: esInvalido ? '#fee2e2' : '#f1f5f9', color: esInvalido ? '#b91c1c' : '#94a3b8', borderLeft: esInvalido ? '3px solid #ef4444' : '3px solid transparent', overflowX: 'auto', whiteSpace: 'nowrap' }}>if (peso &lt;= 0) return 'Peso inválido' {esInvalido ? '← Se detiene aquí' : ''}</div>\n        <div style={{ padding: '4px 6px', borderRadius: 4, background: !esInvalido ? '#dcfce7' : '#f1f5f9', color: !esInvalido ? '#15803d' : '#94a3b8', borderLeft: !esInvalido ? '3px solid #22c55e' : '3px solid transparent', overflowX: 'auto', whiteSpace: 'nowrap' }}>return 'Levantada' {!esInvalido ? '← Procesado' : '(Omitido)'}</div>\n      </div>\n    </div>\n  );\n}",
      template: "function levantarViga(peso) {\n  if (peso {{<=}} {{0}}) {\n    return 'Peso inválido';\n  }\n  return 'Levantada';\n}",
      blanks: [{
        key: "<=",
        hint: "Operador de comparación que incluye igualdad"
      }, {
        key: "0",
        hint: "El valor límite"
      }],
      answer: {
        "<=": "<=",
        0: "0"
      }
    }
  }, {
    group: "1",
    gameKey: "help",
    title: "Práctica de Terminal: Comando Help",
    skill: "Usaste help para consultar los comandos internos de Bash.",
    description: "Descubre la ayuda integrada en un entorno de terminal Bash.",
    isCode: true,
    isTerminal: true,
    question: {
      questionText: "En un entorno de terminal Bash, ingresa el comando help para descubrir comandos básicos."
    }
  }, {
    group: "1",
    title: "Terminaci\xF3n de Ciclos con break",
    skill: "Usaste break para salir del bucle en cuanto la impresora llegó al tope.",
    description: "Identifica la palabra clave de control de flujo para salir temprano de ciclos.",
    isSingleLineText: true,
    question: {
      questionText: "La impresora de columnas debe detenerse en cuanto llegue a la tapa. ¿Qué palabra clave completa el espacio para salir del ciclo de inmediato, antes de que su condición sea falsa?",
      code: "for (let anillo = 1; anillo <= 10; anillo++) {\n  if (anillo === tapa) ____;\n  imprimirAnillo(anillo);\n}",
      answer: "break"
    }
  }, {
    group: "1",
    lab: "iteration",
    title: "Secuencia de Ejecución de Bucles",
    skill: "Seguiste un bucle for desde la inicialización hasta la condición, el cuerpo y la actualización del contador.",
    description: "Ordena las fases del ciclo de vida de un bucle for durante la ejecución.",
    isSelectOrder: true,
    question: {
      questionText: "La impresora de columnas ejecuta el bucle de abajo. Ordena los pasos desde la configuración del bucle hasta el final de su primera pasada:",
      code: "for (let anillo = 0; anillo < 3; anillo++) {\n  imprimirAnillo(anillo);\n}",
      options: ["Inicializar la variable contador una sola vez", "Evaluar la condición del bucle", "Ejecutar el bloque de código del cuerpo", "Incrementar la expresión del contador"],
      answer: ["Inicializar la variable contador una sola vez", "Evaluar la condición del bucle", "Ejecutar el bloque de código del cuerpo", "Incrementar la expresión del contador"]
    }
  }, {
    group: "1",
    gameKey: "sumLoop",
    title: "Escritura de C\xF3digo: Acumulador de Suma",
    skill: "Acumulaste las alturas de un arreglo y devolviste la suma.",
    description: "Escribe una funci\xF3n que recorra un arreglo para calcular su suma total.",
    isCode: true,
    question: {
      questionText: "Escribe una función `sumarAlturas(alturas)` que recorra un arreglo de alturas de columna y devuelva la altura total:",
      starterCode: "function sumarAlturas(alturas) {\n  // Inicia un total, recorre cada altura\n  // y devuelve el resultado.\n}",
      answer: "function sumarAlturas(alturas) {\n  let total = 0;\n  for (let n of alturas) {\n    total += n;\n  }\n  return total;\n}",
      tests: ["sumarAlturas devuelve un número", "sumarAlturas([1, 2, 3, 4]) es igual a 10"]
    }
  }, {
    group: "1",
    gameKey: "sumRoute",
    title: "Mejor Implementación: Sumar Elementos de un Arreglo",
    skill: "Usaste reduce con un valor inicial de cero para sumar las alturas de todas las secciones.",
    description: "Selecciona la forma más limpia y declarativa de sumar números en JavaScript.",
    isBestImplementation: true,
    question: {
      questionText: "¿Qué implementación proporciona el enfoque más limpio y declarativo para sumar un arreglo con las alturas de las secciones de columna?",
      options: ["const alturaTotal = (secciones) =>\n  secciones.reduce((total, n) => total + n, 0);", "function alturaTotal(secciones) {\n  let total = 0;\n  for (let i = 0; i < secciones.length; i++) {\n    total = total + secciones[i];\n  }\n  return total;\n}", "const alturaTotal = (secciones) => {\n  let total = 0;\n  secciones.forEach((n) => {\n    total += n;\n  });\n  return total;\n};", "function alturaTotal(secciones) {\n  return eval(secciones.join('+'));\n}"],
      answer: "const alturaTotal = (secciones) =>\n  secciones.reduce((total, n) => total + n, 0);"
    }
  }, {
    group: "1",
    title: "Seguimiento de Código: Contador en Bucles",
    skill: "Seguiste tres duplicaciones de la pila de anillos de 1 a 2, luego a 4 y después a 8.",
    description: "Rastrea el valor de la variable a través de las iteraciones.",
    isCodeTracing: true,
    traceKey: "charge",
    mission: "charge",
    question: {
      questionText: "Cada pasada duplica la pila de anillos de la columna. ¿Qué valor se imprimirá en la consola tras ejecutar este bucle?",
      previewCode: "function LoopTracePreview() {\n  return <LoopTraceVisualization language=\"es\" />;\n}",
      code: "let anillos = 1;\nfor (let i = 0; i < 3; i++) {\n  anillos *= 2;\n}\nconsole.log(anillos);",
      options: ["8", "6", "4", "16"],
      answer: "8"
    }
  }, {
    group: "1",
    lab: "counter",
    title: "Corrigiendo un Bucle Infinito",
    skill: "Avanzaste el contador en cada vuelta para que el bucle termine tras imprimir 0, 1 y 2.",
    description: "Corrige el avance del contador para que el bucle termine adecuadamente.",
    isFixBug: true,
    question: {
      questionText: "El alimentador de vigas del techo repite la misma viga. Corrige la actualización del contador para que el bucle while no se congele indefinidamente:",
      starterCode: "function alimentarVigas() {\n  let i = 0;\n  while (i < 3) {\n    console.log(i);\n  }\n}",
      answer: "function alimentarVigas() {\n  let i = 0;\n  while (i < 3) {\n    console.log(i);\n    i++;\n  }\n}",
      tests: ["Incrementa i en 1 en cada iteración", "Termina tras 3 iteraciones"]
    }
  }, {
    group: "1",
    gameKey: "greeting",
    title: "Refactorizando Concatenación a Plantillas Literales",
    skill: "Insertaste un nombre y un cargo en una plantilla literal con ${…}.",
    description: "Moderniza la unión de cadenas con comillas invertidas e interpolación.",
    isRefactoringChallenge: true,
    showPreview: true,
    question: {
      questionText: "Refactoriza la concatenación de la insignia del equipo para usar una plantilla literal de ES6 con comillas invertidas:",
      previewCode: "function TemplateLiteralPreview() {\n  const [nombre, setNombre] = React.useState('Mason');\n  const [rol, setRol] = React.useState('Albañil');\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>\n        <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder=\"Nombre\" style={{ flex: '1 1 90px', minHeight: 32, padding: '4px 8px', fontSize: 11.5, borderRadius: 5, border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />\n        <select value={rol} onChange={(e) => setRol(e.target.value)} style={{ flex: '1 1 120px', minHeight: 32, padding: '4px 6px', fontSize: 11.5, borderRadius: 5, border: '1px solid #cbd5e1', background: 'white' }}>\n          <option value=\"Albañil\">Albañil</option>\n          <option value=\"Pintor\">Pintor</option>\n          <option value=\"Soldador\">Soldador</option>\n        </select>\n      </div>\n      <div style={{ padding: '8px 10px', background: '#0f172a', borderRadius: 6, color: '#f8fafc', fontSize: 11.5, fontFamily: 'monospace', overflowX: 'auto', whiteSpace: 'nowrap' }}>\n        <span style={{ color: '#38bdf8' }}>`Constructor </span>\n        <span style={{ background: '#ec4899', color: 'white', padding: '1px 4px', borderRadius: 3 }}>${'{nombre}'}</span>\n        <span style={{ color: '#38bdf8' }}> es un </span>\n        <span style={{ background: '#8b5cf6', color: 'white', padding: '1px 4px', borderRadius: 3 }}>${'{rol}'}</span>\n        <span style={{ color: '#38bdf8' }}>.`</span>\n      </div>\n      <div style={{ marginTop: 6, fontSize: 11.5, color: '#0f172a', fontWeight: 600 }}>\n        Resultado: <span style={{ color: '#16a34a' }}>\"Constructor {nombre} es un {rol}.\"</span>\n      </div>\n    </div>\n  );\n}",
      starterCode: "function crearInsignia(nombre, rol) {\n  return \"Constructor \" + nombre +\n    \" es un \" + rol + \".\";\n}",
      answer: "function crearInsignia(nombre, rol) {\n  return `Constructor ${nombre} es un ${rol}.`;\n}",
      tests: ["Devuelve \"Constructor Mason es un Albañil.\"", "Utiliza comillas invertidas de plantilla literal"]
    }
  }, {
    group: "1",
    gameKey: "shift",
    title: "Localizando Mutación de Arreglo",
    skill: "Ubicaste dónde shift() quita el primer elemento y modifica el arreglo original.",
    description: "Encuentra la línea donde ocurre la mutación no deseada.",
    isRelevantLine: true,
    showPreview: true,
    question: {
      questionText: "La grúa levanta las vigas del techo desde el frente de la fila. Selecciona la línea donde se elimina el primer elemento del arreglo:",
      previewCode: "function ArrayMutationPreview() {\n  const [vigas, setVigas] = React.useState(['viga A', 'viga B', 'viga C']);\n  const [log, setLog] = React.useState('Arreglo inicial con 3 vigas.');\n  const handlePush = () => {\n    if (!vigas.includes('viga D')) {\n      setVigas([...vigas, 'viga D']);\n      setLog('vigas.push(\"viga D\") agregó al final.');\n    }\n  };\n  const handleShift = () => {\n    if (vigas.length > 0) {\n      const eliminado = vigas[0];\n      setVigas(vigas.slice(1));\n      setLog(`vigas.shift() eliminó \\\"${eliminado}\\\" del índice 0.`);\n    }\n  };\n  const handleReset = () => {\n    setVigas(['viga A', 'viga B', 'viga C']);\n    setLog('Arreglo restablecido al estado inicial.');\n  };\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ fontSize: 11, color: '#64748b', marginBottom: 6, wordBreak: 'break-word' }}>{log}</div>\n      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8, minHeight: 32, alignItems: 'center' }}>\n        {vigas.map((f, idx) => (\n          <span key={f + idx} style={{ padding: '3px 8px', borderRadius: 6, background: '#10b981', color: 'white', fontWeight: 700, fontSize: 11 }}>[{idx}] {f}</span>\n        ))}\n        {vigas.length === 0 && <span style={{ color: '#94a3b8', fontSize: 11 }}>Arreglo vacío []</span>}\n      </div>\n      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>\n        <button onClick={handlePush} style={{ flex: '1 1 80px', minHeight: 34, padding: '4px 6px', borderRadius: 5, background: '#3b82f6', color: 'white', border: 0, fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>.push('viga D')</button>\n        <button onClick={handleShift} style={{ flex: '1 1 80px', minHeight: 34, padding: '4px 6px', borderRadius: 5, background: '#f59e0b', color: 'white', border: 0, fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>.shift()</button>\n        <button onClick={handleReset} style={{ minHeight: 34, padding: '4px 10px', borderRadius: 5, background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', fontWeight: 600, fontSize: 11, cursor: 'pointer' }}>Reiniciar</button>\n      </div>\n    </div>\n  );\n}",
      code: "let vigas = ['viga A', 'viga B', 'viga C'];\nvigas.push('viga D');\nlet eliminado = vigas.shift();\nconsole.log(vigas);",
      answer: 3
    }
  }, {
    group: "1",
    gameKey: "mkdir",
    title: "Práctica de Terminal: Creación de Directorios",
    skill: "Creaste el directorio app en la carpeta actual con mkdir.",
    description: "Practica la creación de una carpeta de proyecto en un entorno de línea de comandos.",
    isCode: true,
    isTerminal: true,
    question: {
      questionText: "En un entorno de terminal bash, crea un directorio llamado `app` usando el comando make directory."
    }
  }, {
    group: "1",
    gameKey: "index",
    title: "Respuesta Abierta: Ciclo For vs For...Of",
    skill: "Explicaste cuándo hace falta el índice y cuándo for…of puede recorrer los valores directamente.",
    description: "Explica las diferencias arquitect\xF3nicas entre ciclos con \xEDndice e iterables.",
    isText: true,
    question: {
      questionText: "El equipo revisa cada unión del arreglo `uniones`. `for...of` le da cada unión, pero el reporte debe decir \"La unión 3 está floja\". Explica la diferencia entre iterar un arreglo usando un ciclo `for` tradicional con índice vs un ciclo `for...of`. ¿Cuándo se necesita el ciclo con índice?"
    }
  }, {
    group: "1",
    title: "Construye tu Aplicación",
    skill: "Aplicaste decisiones, bucles y arreglos a una función de tu app.",
    isConversationReview: true,
    description: "Observa cómo tu app obtiene su primera lógica con variables, funciones, condiciones, bucles y arreglos.",
    question: {
      questionText: "Tu app ya puede tomar decisiones y trabajar con colecciones. ¡Agreguemos ese progreso a tu idea!",
      range: [19, 38]
    }
  }, {
    group: "2",
    title: "Literales de Objetos y Acceso a Propiedades",
    skill: "Relacionaste las claves del objeto con sus valores y leíste una propiedad con la notación de punto.",
    description: "Relaciona los conceptos de objetos con sus definiciones y formas de acceso.",
    isMatchPairs: true,
    question: {
      questionText: "El aula 101 se guarda como `{ numero: 101, docente: \"Rivera\", materia: \"Matemáticas\" }`. Relaciona cada concepto de objetos en JavaScript con su descripción:",
      pairs: [{
        left: "Clave del Objeto",
        right: "El identificador con nombre para una propiedad en un objeto"
      }, {
        left: "Valor del Objeto",
        right: "Los datos almacenados en una clave de propiedad específica"
      }, {
        left: "`aula.docente`",
        right: "Notación de punto para acceso directo a propiedades"
      }, {
        left: "`aula[\"materia\"]`",
        right: "Notación de corchetes para acceso dinámico o con cadenas"
      }],
      choices: ["El identificador con nombre para una propiedad en un objeto", "Los datos almacenados en una clave de propiedad específica", "Notación de punto para acceso directo a propiedades", "Notación de corchetes para acceso dinámico o con cadenas"],
      answer: {
        "Clave del Objeto": "El identificador con nombre para una propiedad en un objeto",
        "Valor del Objeto": "Los datos almacenados en una clave de propiedad específica",
        "`aula.docente`": "Notación de punto para acceso directo a propiedades",
        "`aula[\"materia\"]`": "Notación de corchetes para acceso dinámico o con cadenas"
      }
    }
  }, {
    group: "2",
    gameKey: "factory",
    title: "Escritura de C\xF3digo: F\xE1brica de Objetos",
    skill: "Escribiste una función que devuelve un objeto de pupitre nuevo cada vez que se llama.",
    description: "Escribe una función que construya y devuelva un objeto estructurado.",
    isCode: true,
    question: {
      questionText: "Cada lugar del aula 101 necesita su propio pupitre. Escribe una función `crearPupitre(fila, asiento)` que devuelva un objeto con `fila`, `asiento` y la propiedad `estaListo` en `true`:",
      starterCode: "function crearPupitre(fila, asiento) {\n  // Devuelve un objeto con fila,\n  // asiento y estaListo.\n}",
      answer: "function crearPupitre(fila, asiento) {\n  return {\n    fila,\n    asiento,\n    estaListo: true\n  };\n}",
      tests: ["crearPupitre devuelve un objeto", "crearPupitre(2, 3).estaListo es true"]
    }
  }, {
    group: "2",
    gameKey: "extract",
    title: "Refactorización a Desestructuración de Objetos",
    skill: "Extrajiste el número de aula y la cantidad de asientos con una sola desestructuración.",
    description: "Refactoriza lecturas con notación de punto a desestructuración limpia de objetos.",
    isRefactoringChallenge: true,
    showPreview: true,
    question: {
      questionText: "`describirAula` lee el número y los asientos del aula una propiedad a la vez. Refactoriza esas asignaciones manuales en una sola instrucción de desestructuración:",
      previewCode: "function ObjectDestructuringPreview() {\n  const aula = { numero: 102, asientos: 24 };\n  const [desestructurado, setDesestructurado] = React.useState(true);\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>Objeto Origen: aula</span>\n        <button onClick={() => setDesestructurado(d => !d)} style={{ padding: '3px 8px', minHeight: 30, borderRadius: 5, border: '1px solid #3b82f6', background: '#eff6ff', color: '#1d4ed8', fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>{desestructurado ? 'Mostrar Notación Punto' : 'Mostrar Desestructuración'}</button>\n      </div>\n      <div style={{ padding: '8px 10px', background: 'white', borderRadius: 6, border: '1px solid #e2e8f0', marginBottom: 8 }}>\n        <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{desestructurado ? 'const { numero, asientos } = aula;' : 'const numero = aula.numero; const asientos = aula.asientos;' }</div>\n        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>\n          <span style={{ padding: '3px 8px', borderRadius: 6, background: '#dbeafe', color: '#1d4ed8', fontWeight: 700, fontSize: 11 }}>numero = {aula.numero}</span>\n          <span style={{ padding: '3px 8px', borderRadius: 6, background: '#dcfce7', color: '#15803d', fontWeight: 700, fontSize: 11 }}>asientos = {aula.asientos}</span>\n        </div>\n      </div>\n      <div style={{ fontSize: 11.5, color: '#0f172a', fontWeight: 600 }}>\n        Salida Formateada: <strong style={{ color: '#ec4899' }}>Aula {aula.numero}: {aula.asientos} asientos</strong>\n      </div>\n    </div>\n  );\n}",
      starterCode: "function describirAula(aula) {\n  const numero = aula.numero;\n  const asientos = aula.asientos;\n  return `Aula ${numero}: ${asientos} asientos`;\n}",
      answer: "function describirAula(aula) {\n  const { numero, asientos } = aula;\n  return `Aula ${numero}: ${asientos} asientos`;\n}",
      tests: ["Devuelve 'Aula 102: 24 asientos'", "Utiliza la desestructuración de objetos { numero, asientos }"]
    }
  }, {
    group: "2",
    gameKey: "spread",
    title: "El Operador Spread en Objetos (Inmutabilidad)",
    skill: "Copiaste los ajustes del aula con spread y cambiaste solo el pizarrón de la copia.",
    description: "Clona y actualiza propiedades sin mutar el objeto original.",
    isFillCodeBlanks: true,
    showPreview: true,
    question: {
      questionText: "Completa la sintaxis spread para copiar la configuración del aula con el pizarrón cambiado a verde:",
      previewCode: "function ObjectSpreadPreview() {\n  const [pizarron, setTema] = React.useState('verde');\n  const original = { aula: 101, pizarron: 'blanco', asientos: 24 };\n  const actualizado = { ...original, pizarron };\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>Propagación Inmutable (Spread)</span>\n        <button onClick={() => setTema(t => t === 'verde' ? 'blanco' : 'verde')} style={{ padding: '3px 8px', minHeight: 30, borderRadius: 5, border: '1px solid #8b5cf6', background: '#f5f3ff', color: '#6d28d9', fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>Alternar pizarrón: {pizarron}</button>\n      </div>\n      <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>\n        <div style={{ flex: '1 1 120px', padding: '6px 8px', background: 'white', borderRadius: 6, border: '1px solid #cbd5e1', boxSizing: 'border-box' }}>\n          <div style={{ fontSize: 10, color: '#64748b', fontWeight: 700 }}>original (Sin Modificar)</div>\n          <div style={{ fontSize: 11, fontFamily: 'monospace', color: '#334155' }}>pizarron: \"{original.pizarron}\"</div>\n        </div>\n        <div style={{ flex: '1 1 120px', padding: '6px 8px', background: '#f0fdf4', borderRadius: 6, border: '1px solid #86efac', boxSizing: 'border-box' }}>\n          <div style={{ fontSize: 10, color: '#15803d', fontWeight: 700 }}>actualizado = {'{ ...original, pizarron }'}</div>\n          <div style={{ fontSize: 11, fontFamily: 'monospace', color: '#166534', fontWeight: 700 }}>pizarron: \"{actualizado.pizarron}\"</div>\n        </div>\n      </div>\n    </div>\n  );\n}",
      template: "const original = { aula: 101, pizarron: \"blanco\" };\nconst actualizado = { {{...original}}, pizarron: {{\"verde\"}} };",
      blanks: [{
        key: "...original",
        label: "Propagar objeto original",
        hint: "...original"
      }, {
        key: "\"verde\"",
        label: "Valor actualizado",
        hint: "\"verde\""
      }],
      answer: {
        "...original": "...original",
        "\"verde\"": "\"verde\""
      }
    }
  }, {
    group: "2",
    gameKey: "instance",
    title: "Corrigiendo Asignación en el Constructor",
    skill: "Usaste this para guardar el número y los asientos en cada aula nueva.",
    description: "Corrige la asignación en el constructor para vincular los valores a this.",
    isFixBug: true,
    question: {
      questionText: "El aula 103 quedó sin número y sin cantidad de asientos. Corrige el constructor de la clase `Aula` para que los argumentos `numero` y `asientos` se guarden en la instancia:",
      starterCode: "class Aula {\n  constructor(numero, asientos) {\n    numero = numero;\n    asientos = asientos;\n  }\n}",
      answer: "class Aula {\n  constructor(numero, asientos) {\n    this.numero = numero;\n    this.asientos = asientos;\n  }\n}",
      tests: ["new Aula(103, 6).numero es igual a 103", "Utiliza this.numero y this.asientos"]
    }
  }, {
    group: "2",
    gameKey: "construct",
    title: "Instanciación de Clases con new",
    skill: "Seguiste cómo new crea una instancia y ejecuta su constructor con esa instancia como this.",
    description: "Comprende el ciclo de vida de crear una instancia a partir de una clase.",
    isMultipleChoice: true,
    showPreview: true,
    question: {
      questionText: "El plano del pupitre está escrito, pero el aula 103 sigue vacía. ¿Qué sucede al ejecutar esta línea?",
      code: "const pupitre = new Pupitre(1, 4);",
      previewCode: "function ClassInstancePreview() {\n  const [pupitres, setPupitres] = React.useState([{ fila: 1, asiento: 1 }]);\n  const construir = () => {\n    const n = pupitres.length;\n    if (n < 6) setPupitres([...pupitres, { fila: Math.floor(n / 3) + 1, asiento: (n % 3) + 1 }]);\n  };\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8, alignItems: 'center', justifyContent: 'space-between' }}>\n        <span style={{ fontSize: 11.5, color: '#334155', fontWeight: 700 }}>class Pupitre → {pupitres.length} {pupitres.length === 1 ? 'pupitre' : 'pupitres'}</span>\n        <button onClick={construir} disabled={pupitres.length >= 6} style={{ minHeight: 34, padding: '4px 12px', background: '#ec4899', color: 'white', border: 0, borderRadius: 6, fontWeight: 700, fontSize: 11.5, cursor: 'pointer' }}>new Pupitre()</button>\n      </div>\n      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>\n        {pupitres.map((pupitre, i) => (\n          <div key={i} style={{ padding: '6px 8px', background: 'white', border: '1px solid #3b82f6', borderRadius: 6, fontSize: 11, color: '#1d4ed8', textAlign: 'center' }}>\n            fila {pupitre.fila}, asiento {pupitre.asiento}\n          </div>\n        ))}\n      </div>\n    </div>\n  );\n}",
      options: ["Se crea un nuevo objeto en memoria, se ejecuta su constructor con `this` vinculado a la instancia y se devuelve el objeto.", "La clase Pupitre se elimina y se reemplaza por una función básica.", "El código compila la clase a una cadena JSON estática en disco.", "Se invoca la clase sin asignar propiedades internas."],
      answer: "Se crea un nuevo objeto en memoria, se ejecuta su constructor con `this` vinculado a la instancia y se devuelve el objeto."
    }
  }, {
    group: "2",
    title: "Ciclo de Ejecuci\xF3n de Clases y M\xE9todos",
    skill: "Ordenaste la definición de la clase, la construcción y la primera llamada a un método.",
    description: "Ordena las fases cronol\xF3gicas para definir y usar instancias de clases.",
    isSelectOrder: true,
    question: {
      questionText: "El aula 104 se construye con una clase `Aula` que tiene un método `abrirPuerta()`. Ordena las fases para definir y usar una instancia de clase en orden cronológico de ejecución:",
      options: ["Definir el modelo de la clase con `constructor` y métodos", "Instanciar el objeto usando `new NombreClase(args)`", "El `constructor` inicializa las propiedades en `this`", "Invocar el método de la instancia (ej. `aula.abrirPuerta()`)"],
      answer: ["Definir el modelo de la clase con `constructor` y métodos", "Instanciar el objeto usando `new NombreClase(args)`", "El `constructor` inicializa las propiedades en `this`", "Invocar el método de la instancia (ej. `aula.abrirPuerta()`)"]
    }
  }, {
    group: "2",
    gameKey: "detach",
    title: "Localizando Pérdida de Contexto en Métodos",
    skill: "Identificaste por qué un método separado del pupitre pierde su referencia a this al llamarlo por sí solo.",
    description: "Identifica la línea donde this se convierte en undefined al desacoplar el método.",
    isRelevantLine: true,
    showPreview: true,
    question: {
      questionText: "`subirDesacoplado(10)` debería subir el pupitre 10 cm, pero lanza un error. Selecciona la línea donde desacoplar el método de la instancia provoca la pérdida del contexto `this`:",
      previewCode: "function DetachedContextPreview() {\n  const [altura, setAltura] = React.useState(60);\n  const [error, setError] = React.useState(null);\n  const handleMethodCall = () => {\n    setAltura(a => a + 10);\n    setError(null);\n  };\n  const handleDetachedCall = () => {\n    setError('TypeError: Cannot read properties of undefined (reading altura)');\n  };\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>pupitre = new Pupitre(60)</span>\n        <span style={{ background: '#10b981', color: 'white', fontWeight: 800, padding: '2px 8px', borderRadius: 6, fontSize: 12 }}>altura: {altura} cm</span>\n      </div>\n      <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>\n        <button onClick={handleMethodCall} style={{ flex: '1 1 120px', minHeight: 34, padding: '4px 6px', borderRadius: 5, background: '#3b82f6', color: 'white', border: 0, fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>pupitre.subir(10) (this ✓)</button>\n        <button onClick={handleDetachedCall} style={{ flex: '1 1 120px', minHeight: 34, padding: '4px 6px', borderRadius: 5, background: '#ef4444', color: 'white', border: 0, fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>subirDesacoplado(10) (this ✗)</button>\n      </div>\n      {error && (\n        <div style={{ padding: '6px 8px', background: '#fee2e2', borderRadius: 6, color: '#b91c1c', fontSize: 11, fontFamily: 'monospace', overflowX: 'auto', whiteSpace: 'nowrap' }}>\n          ✗ {error}\n        </div>\n      )}\n    </div>\n  );\n}",
      code: "class Pupitre {\n  constructor(altura) {\n    this.altura = altura;\n  }\n  subir(cm) {\n    this.altura += cm;\n  }\n}\nconst pupitre = new Pupitre(60);\nconst subirDesacoplado = pupitre.subir;\nsubirDesacoplado(10);\nconsole.log(pupitre.altura);",
      answer: 10
    }
  }, {
    group: "2",
    gameKey: "active",
    title: "Mejor Implementación: Transformación de Arreglos de Objetos",
    skill: "Filtraste las aulas terminadas y luego usaste map para extraer sus números.",
    description: "Elige la forma más limpia de extraer un arreglo con los números de las aulas.",
    isBestImplementation: true,
    showPreview: true,
    question: {
      questionText: "Los pupitres solo entran en aulas terminadas. ¿Qué encadenamiento de métodos filtra más limpiamente las aulas listas y extrae sus números?",
      previewCode: "function ArrayTransformPreview() {\n  const [aulas, setAulas] = React.useState([\n    { id: 1, numero: 101, estaLista: true },\n    { id: 2, numero: 102, estaLista: false },\n    { id: 3, numero: 103, estaLista: true },\n  ]);\n  const aulasListas = aulas.filter(e => e.estaLista).map(e => e.numero);\n  const alternarAula = (id) => {\n    setAulas(aulas.map(e => e.id === id ? { ...e, estaLista: !e.estaLista } : e));\n  };\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', marginBottom: 6 }}>Marca un aula como lista:</div>\n      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>\n        {aulas.map(e => (\n          <button key={e.id} onClick={() => alternarAula(e.id)} style={{ flex: '1 1 80px', minHeight: 34, padding: '5px 8px', borderRadius: 6, border: '1px solid', borderColor: e.estaLista ? '#10b981' : '#cbd5e1', background: e.estaLista ? '#dcfce7' : 'white', color: e.estaLista ? '#15803d' : '#64748b', fontSize: 11.5, fontWeight: 700, cursor: 'pointer', textAlign: 'center' }}>{e.numero}: {e.estaLista ? 'Lista ✓' : 'Aún no'}</button>\n        ))}\n      </div>\n      <div style={{ padding: '6px 8px', background: '#0f172a', borderRadius: 6, color: '#f8fafc', fontSize: 11, fontFamily: 'monospace', overflowX: 'auto', whiteSpace: 'nowrap' }}>\n        <span style={{ color: '#38bdf8' }}>aulasListas</span> = [{aulasListas.join(', ')}]\n      </div>\n    </div>\n  );\n}",
      options: ["const numeros = aulas\n  .filter((a) => a.estaLista)\n  .map((a) => a.numero);", "const numeros = [];\nfor (let i = 0; i < aulas.length; i++) {\n  if (aulas[i].estaLista) {\n    numeros.push(aulas[i].numero);\n  }\n}", "const numeros = aulas\n  .map((a) => (a.estaLista ? a.numero : null))\n  .filter(Boolean);", "const numeros = aulas.reduce(\n  (acc, a) =>\n    a.estaLista ? [...acc, a.numero] : acc,\n  []\n);"],
      answer: "const numeros = aulas\n  .filter((a) => a.estaLista)\n  .map((a) => a.numero);"
    }
  }, {
    group: "2",
    title: "Respuesta Corta: M\xE9todo de Filtrado en Arreglos",
    skill: "Elegiste filter para crear un arreglo con los pupitres que pasaron la inspección.",
    description: "Identifica el m\xE9todo de arreglos para filtrar elementos con un predicado.",
    isSingleLineText: true,
    question: {
      questionText: "El equipo quiere una nueva lista solo con los pupitres que pasan la inspección. ¿Qué método de arreglos completa el espacio y devuelve un nuevo arreglo con los pupitres que cumplen?",
      code: "const aprobados = pupitres.____(\n  (pupitre) => pupitre.pasoInspeccion\n);",
      answer: "filter"
    }
  }, {
    group: "2",
    title: "Inmutabilidad de Objetos y Reglas de Propiedades",
    skill: "Identificaste cuándo dos variables comparten un objeto y reflejan los mismos cambios.",
    description: "Selecciona todas las características verdaderas de los objetos en JavaScript.",
    isMultipleAnswerChoice: true,
    question: {
      questionText: "El equipo añadió una ventana a `plano202` y `plano201` también cambió. Selecciona todas las afirmaciones verdaderas sobre objetos y referencias en JavaScript:",
      code: "const plano201 = {\n  ventanas: 2,\n  lampara: { encendida: false },\n};\nconst plano202 = plano201;\nplano202.ventanas = 3;\n\nconsole.log(plano201.ventanas); // 3",
      options: ["Las variables de objetos guardan una referencia de memoria hacia el objeto, no los datos en sí", "Modificar una propiedad anidada en un objeto clonado superficialmente afecta a ambos", "`const` evita que la variable sea reasignada, pero las propiedades del objeto aún pueden modificarse", "Los objetos solo pueden almacenar valores de cadena, nunca funciones ni arreglos", "Las claves de objeto deben ser números enteros comenzando en el índice 0"],
      answer: ["Las variables de objetos guardan una referencia de memoria hacia el objeto, no los datos en sí", "Modificar una propiedad anidada en un objeto clonado superficialmente afecta a ambos", "`const` evita que la variable sea reasignada, pero las propiedades del objeto aún pueden modificarse"]
    }
  }, {
    group: "2",
    title: "Seguimiento de Código: Mutación por Referencia de Objetos",
    skill: "Seguiste una referencia compartida. Al guardar 25 con una variable, ambas muestran el mismo número.",
    description: "Rastrea las referencias que apuntan al mismo objeto en memoria.",
    isCodeTracing: true,
    traceKey: "twins",
    mission: "twins",
    question: {
      questionText: "`pupitreA` y `pupitreB` son dos nombres del mismo pupitre. ¿Qué se imprimirá para `pupitreA.numero` tras ejecutar este código?",
      code: "let pupitreA = { numero: 10 };\nlet pupitreB = pupitreA;\npupitreB.numero = 25;\nconsole.log(pupitreA.numero);",
      options: ["25", "10", "undefined", "NaN"],
      answer: "25"
    }
  }, {
    group: "2",
    title: "Herencia de Clases con extends y super",
    skill: "Extendiste una clase y llamaste a super para inicializar el número heredado antes de añadir los lavabos.",
    description: "Organiza la extensión de clases y la llamada al constructor padre.",
    isParsonsProblem: true,
    question: {
      questionText: "El aula 203 es la de arte. Funciona como cualquier otra, pero con lavabos para los pinceles. Ordena las líneas para crear una clase `AulaDeArte` que herede de `Aula`:",
      lines: ["class AulaDeArte extends Aula {", "  constructor(numero, lavabos) {", "    super(numero);", "    this.lavabos = lavabos;", "  }", "}"],
      answer: ["class AulaDeArte extends Aula {", "  constructor(numero, lavabos) {", "    super(numero);", "    this.lavabos = lavabos;", "  }", "}"]
    }
  }, {
    group: "2",
    gameKey: "mutation",
    title: "Respuesta Abierta: Inmutabilidad en JavaScript",
    skill: "Explicaste cómo copiar los datos que cambias protege todo lo demás que comparte el original.",
    description: "Explica por qu\xE9 evitar la mutaci\xF3n directa de objetos es cr\xEDtico.",
    isText: true,
    question: {
      questionText: "El equipo edita `pupitre.altura = 80` directamente y cambian todos los pupitres que comparten ese plano. ¿Por qué es importante la inmutabilidad al modificar objetos o arreglos en aplicaciones de JavaScript? Explica qué efectos secundarios inesperados causa la mutación directa."
    }
  }, {
    group: "2",
    gameKey: "chain",
    title: "Encadenamiento Opcional para Acceso Seguro a Propiedades",
    skill: "Usaste el encadenamiento opcional para obtener undefined sin causar un error si el aula aún no tiene docente.",
    description: "Selecciona el operador que lee propiedades anidadas de forma segura.",
    isCodeCompletion: true,
    showPreview: true,
    question: {
      questionText: "El aula 204 todavía no tiene docente. ¿Qué operador va en cada espacio para que el código devuelva `undefined` en vez de fallar?",
      previewCode: "function OptionalChainingPreview() {\n  const [tieneDocente, setTieneDocente] = React.useState(false);\n  const aula = tieneDocente ? { horario: { docente: { nombre: 'Sra. Rivera' } } } : { horario: null };\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1', maxWidth: '100%', boxSizing: 'border-box' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>Estado de aula.horario:</span>\n        <button onClick={() => setTieneDocente(a => !a)} style={{ padding: '4px 8px', minHeight: 30, borderRadius: 5, border: '1px solid #3b82f6', background: '#eff6ff', color: '#1d4ed8', fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>Alternar {tieneDocente ? 'Docente: Sra. Rivera' : 'horario: null'}</button>\n      </div>\n      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11, fontFamily: 'monospace' }}>\n        <div style={{ padding: '4px 6px', borderRadius: 4, background: tieneDocente ? '#dcfce7' : '#fee2e2', color: tieneDocente ? '#15803d' : '#b91c1c', overflowX: 'auto', whiteSpace: 'nowrap' }}>aula.horario.docente.nombre → {tieneDocente ? '\"Sra. Rivera\"' : '✗ TypeError: No se puede leer propiedad' }</div>\n        <div style={{ padding: '4px 6px', borderRadius: 4, background: '#dcfce7', color: '#15803d', overflowX: 'auto', whiteSpace: 'nowrap' }}>aula ___ horario ___ docente ___ nombre → {tieneDocente ? '\"Sra. Rivera\"' : 'undefined (✓ Seguro)'}</div>\n      </div>\n    </div>\n  );\n}",
      code: "const docente = aula ___ horario ___ docente ___ nombre;",
      options: ["?.", "??", "||", "&&"],
      answer: "?."
    }
  }, {
    group: "2",
    title: "Seguimiento de Código: Métodos de Objeto y Estado",
    skill: "Seguiste un método que suma 3 asientos a los 5 de la instancia y deja 8.",
    description: "Rastrea la instanciación de clases y métodos para calcular el estado interno.",
    isCodeTracing: true,
    traceKey: "counter",
    question: {
      questionText: "Predice cuántos asientos se imprimen tras llamar a `agregarAsientos(3)`:",
      code: "class ContadorDeAsientos {\n  constructor(inicio) {\n    this.asientos = inicio;\n  }\n  agregarAsientos(en = 1) {\n    this.asientos += en;\n    return this.asientos;\n  }\n}\n\nconst aula = new ContadorDeAsientos(5);\naula.agregarAsientos(3);\nconsole.log(aula.asientos);",
      options: ["8", "5", "3", "undefined"],
      answer: "8"
    }
  }, {
    group: "2",
    gameKey: "echo",
    title: "Práctica de Terminal: Comando Echo",
    skill: "Mostraste un mensaje en la terminal con echo.",
    description: "Emite mensajes en el terminal Bash usando el comando echo.",
    isCode: true,
    isTerminal: true,
    question: {
      questionText: "En un entorno de terminal Bash, ingresa el comando echo para imprimir 'Rooms ready'"
    }
  }, {
    group: "2",
    title: "Construye tu Aplicación",
    skill: "Modelaste los datos de tu app con objetos y colecciones.",
    isConversationReview: true,
    description: "Observa cómo tu app obtiene un modelo de datos estructurado con objetos, clases y colecciones.",
    question: {
      questionText: "Tu app ya tiene datos estructurados. ¡Conectemos objetos y colecciones con tu idea!",
      range: [40, 56]
    }
  }, {
    group: "3",
    title: "Fase HTML y CSS: Elementos Semánticos",
    skill: "Relacionaste header, main, section y footer con su función en una página.",
    description: "Relaciona los elementos HTML semánticos con sus funciones de diseño y contenido.",
    isMatchPairs: true,
    showPreview: true,
    question: {
      questionText: "Dale una estructura clara a la portada de la escuela: relaciona cada elemento HTML5 con su función semántica:",
      previewCode: "function VistaPreviaDisenoSemantico() {\n  const [pestanaActiva, setPestanaActiva] = React.useState('Inicio');\n  return (\n    <div style={{ fontFamily: 'system-ui, sans-serif', fontSize: 12, border: '1px solid #cbd5e1', borderRadius: 8, overflow: 'hidden' }}>\n      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f172a', color: 'white', padding: '5px 10px' }}>\n        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>\n          <span style={{ background: '#ec4899', color: 'white', padding: '1px 5px', borderRadius: 4, fontSize: 9.5, fontWeight: 700 }}>&lt;header&gt;</span>\n          <strong style={{ fontSize: 12, color: '#f472b6' }}>Escuela RO.B.E</strong>\n        </div>\n        <nav style={{ display: 'flex', gap: 4 }}>\n          {['Inicio', 'Clases'].map(t => (\n            <button key={t} onClick={() => setPestanaActiva(t)} style={{ border: 0, borderRadius: 4, padding: '2px 7px', background: pestanaActiva === t ? '#ec4899' : '#334155', color: 'white', fontSize: 10.5, cursor: 'pointer', fontWeight: 600 }}>{t}</button>\n          ))}\n        </nav>\n      </header>\n\n      <main style={{ padding: '6px 8px', background: '#f8fafc' }}>\n        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>\n          <span style={{ background: '#3b82f6', color: 'white', padding: '1px 5px', borderRadius: 4, fontSize: 9.5, fontWeight: 700 }}>&lt;main&gt;</span>\n          <span style={{ fontSize: 10, color: '#64748b' }}>Cuerpo Principal del Documento</span>\n        </div>\n        <section style={{ background: 'white', border: '1.5px dashed #10b981', borderRadius: 6, padding: '6px 8px' }}>\n          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>\n            <span style={{ background: '#10b981', color: 'white', padding: '1px 5px', borderRadius: 4, fontSize: 9, fontWeight: 700 }}>&lt;section&gt;</span>\n            <span style={{ fontSize: 11, color: '#0f172a', fontWeight: 700 }}>Contenido Temático de {pestanaActiva}</span>\n          </div>\n          <p style={{ margin: 0, fontSize: 10.5, color: '#64748b' }}>Una sección temática agrupada por tema.</p>\n        </section>\n      </main>\n\n      <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f172a', color: '#94a3b8', padding: '4px 10px', fontSize: 10 }}>\n        <span style={{ background: '#f59e0b', color: '#0f172a', padding: '1px 5px', borderRadius: 4, fontSize: 9, fontWeight: 700 }}>&lt;footer&gt;</span>\n        <span>© 2026 Escuela RO.B.E</span>\n      </footer>\n    </div>\n  );\n}",
      pairs: [{
        left: "`<header>`",
        right: "Contenido introductorio, título del sitio o navegación superior"
      }, {
        left: "`<main>`",
        right: "El contenido principal y único del cuerpo del documento"
      }, {
        left: "`<section>`",
        right: "Una agrupación temática independiente de contenido relacionado"
      }, {
        left: "`<footer>`",
        right: "Información de cierre, avisos de copyright o enlaces del autor"
      }],
      choices: ["Contenido introductorio, título del sitio o navegación superior", "El contenido principal y único del cuerpo del documento", "Una agrupación temática independiente de contenido relacionado", "Información de cierre, avisos de copyright o enlaces del autor"],
      answer: {
        "`<header>`": "Contenido introductorio, título del sitio o navegación superior",
        "`<main>`": "El contenido principal y único del cuerpo del documento",
        "`<section>`": "Una agrupación temática independiente de contenido relacionado",
        "`<footer>`": "Información de cierre, avisos de copyright o enlaces del autor"
      }
    }
  }, {
    group: "3",
    gameKey: "email",
    title: "Atributos y Entradas en HTML",
    skill: "Configuraste el campo de correo y añadiste una pista para quienes llenan el formulario.",
    description: "Completa un elemento input con el tipo y texto de marcador de posición correctos.",
    isFillCodeBlanks: true,
    showPreview: true,
    question: {
      questionText: "Completa la etiqueta `input` del formulario de inscripción para aceptar correos electrónicos con un texto de ayuda:",
      previewCode: "function VistaPreviaEntradaCorreo() {\n  const [correo, setCorreo] = React.useState('');\n  const estaListo = correo.includes('@') && correo.includes('.');\n  return (\n    <div style={{ padding: '6px 4px', fontFamily: 'system-ui, sans-serif' }}>\n      <label htmlFor=\"preview-email\" style={{ display: 'block', marginBottom: 4, fontSize: 11.5, fontWeight: 700, color: '#334155' }}>Correo electrónico</label>\n      <input id=\"preview-email\" type=\"email\" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder=\"estudiante@school.edu\" required style={{ width: '100%', boxSizing: 'border-box', padding: '7px 10px', fontSize: 13, borderRadius: 7, border: `1.5px solid ${estaListo ? '#10b981' : '#cbd5e1'}`, outline: 'none', background: '#f8fafc' }} />\n      <p style={{ margin: '5px 0 0', color: estaListo ? '#047857' : '#64748b', fontSize: 11, fontWeight: 500 }}>{estaListo ? '✓ Listo para enviar' : 'Ingresa un correo con @ y dominio'}</p>\n    </div>\n  );\n}",
      template: "<input\n  type=\"{{email}}\"\n  placeholder=\"{{Ingresa tu correo escolar}}\"\n  required\n/>",
      blanks: [{
        key: "email",
        label: "Tipo de entrada",
        hint: "email"
      }, {
        key: "Ingresa tu correo escolar",
        label: "Texto de marcador de posición",
        hint: "Ingresa tu correo escolar"
      }],
      answer: {
        email: "email",
        "Ingresa tu correo escolar": "Ingresa tu correo escolar"
      }
    }
  }, {
    group: "3",
    gameKey: "button",
    title: "Mejor Implementación: Elementos Interactivos Accesibles",
    skill: "Elegiste un botón nativo compatible con el teclado y los lectores de pantalla.",
    description: "Selecciona el elemento accesible para activar acciones interactivas.",
    isBestImplementation: true,
    showPreview: true,
    question: {
      questionText: "Un botón abre la marquesina de la puerta principal. ¿Qué implementación ofrece soporte nativo para el teclado y los lectores de pantalla?",
      previewCode: "function AccessibleButtonPreview() {\n  const [abierta, setAbierta] = React.useState(false);\n  return (\n    <div style={{ padding: '8px 4px', fontFamily: 'system-ui, sans-serif', textAlign: 'center' }}>\n      <div style={{ height: 34, marginBottom: 8, display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>\n        <div style={{ width: 150, height: abierta ? 28 : 8, transition: 'height .35s ease', borderRadius: '4px 4px 10px 10px', background: 'repeating-linear-gradient(90deg, #ec4899 0 18px, #fce7f3 18px 36px)' }} />\n      </div>\n      <button\n        type=\"button\"\n        onClick={() => setAbierta(a => !a)}\n        style={{ background: '#ec4899', color: 'white', border: 0, padding: '7px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 13, boxShadow: '0 2px 8px rgba(236,72,153,.25)' }}\n      >\n        {abierta ? 'Cerrar marquesina' : 'Abrir marquesina'}\n      </button>\n      <p aria-live=\"polite\" style={{ margin: '6px 0 0', color: '#475569', fontSize: 11.5 }}>\n        {abierta ? 'La marquesina está abierta.' : 'Pruébalo con Tab y Enter.'}\n      </p>\n    </div>\n  );\n}",
      options: ["<button\n  type=\"button\"\n  onClick={abrirMarquesina}\n>\n  Abrir marquesina\n</button>", "<div onClick={abrirMarquesina}>\n  Abrir marquesina\n</div>", "<span onClick={abrirMarquesina}>\n  Abrir marquesina\n</span>", "<a\n  href=\"#\"\n  onClick={abrirMarquesina}\n>\n  Abrir marquesina\n</a>"],
      answer: "<button\n  type=\"button\"\n  onClick={abrirMarquesina}\n>\n  Abrir marquesina\n</button>"
    }
  }, {
    group: "3",
    gameKey: "alt",
    title: "Corrigiendo Texto Alternativo Faltante",
    skill: "Añadiste texto alternativo para que un lector de pantalla pueda describir la foto del aula.",
    description: "Agrega texto alternativo significativo para que una imagen HTML sea accesible.",
    isFixBug: true,
    question: {
      questionText: "El aula 101 es la primera foto del sitio web de la escuela. Corrígela para que un lector de pantalla pueda comunicar lo que representa:",
      starterCode: "<img src=\"aula.jpg\">",
      answer: "<img src=\"aula.jpg\" alt=\"Aula 101 con dos filas de pupitres\">",
      tests: ["Incluye un atributo alt significativo", "Conserva la fuente original de la imagen"]
    }
  }, {
    group: "3",
    gameKey: "article",
    title: "Estructura de una Tarjeta HTML Semántica",
    skill: "Le diste a la tarjeta de la clase un encabezado y un botón con elementos HTML semánticos.",
    description: "Completa las etiquetas sem\xE1nticas de HTML para crear una tarjeta de producto interactiva.",
    isFillCodeBlanks: true,
    showPreview: true,
    question: {
      questionText: "Completa los elementos semánticos de HTML para armar la tarjeta de la clase:",
      previewCode: "function VistaPreviaTarjetaProducto() {\n  const [comprado, setComprado] = React.useState(false);\n  return (\n    <article style={{ padding: '8px 12px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 8, fontFamily: 'system-ui, sans-serif', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>\n      <div>\n        <h2 style={{ margin: '0 0 2px', fontSize: 14, color: '#0f172a', fontWeight: 700 }}>Clase de Arte</h2>\n        <p style={{ margin: 0, color: '#64748b', fontSize: 11.5 }}>Aula 102 · Lunes</p>\n      </div>\n      <button\n        type=\"button\"\n        onClick={() => setComprado(!comprado)}\n        style={{ border: 0, borderRadius: 7, padding: '7px 14px', cursor: 'pointer', background: comprado ? '#10b981' : '#ec4899', color: 'white', fontWeight: 700, fontSize: 12, flexShrink: 0 }}\n      >\n        {comprado ? 'Inscrito ✓' : 'Unirme'}\n      </button>\n    </article>\n  );\n}",
      template: "<article class=\"tarjeta\">\n  <{{h2}}>Clase de Arte</{{h2}}>\n  <p>Aula 102 · Lunes</p>\n  <{{button}}>Unirme</{{button}}>\n</article>",
      blanks: [{
        key: "h2",
        hint: "Un encabezado de segundo nivel"
      }, {
        key: "button",
        hint: "El control interactivo nativo"
      }],
      answer: {
        h2: "h2",
        button: "button"
      }
    }
  }, {
    showPreview: true,
    group: "3",
    lab: "layers",
    title: "Capas del Modelo de Caja en CSS",
    skill: "Ordenaste las capas de la caja CSS desde el contenido hasta el relleno, el borde y el margen.",
    description: "Ordena las capas concéntricas del modelo de caja desde el interior hacia el exterior.",
    isSelectOrder: true,
    question: {
      previewCode: "function ExploradorModeloCajaCSS() {\n  const [capaActiva, setCapaActiva] = React.useState('padding');\n  const capas = {\n    margin: { color: '#fb923c', desc: 'Margin: Espacio exterior transparente alrededor del elemento' },\n    border: { color: '#fbbf24', desc: 'Border: Borde visible que rodea el relleno y contenido' },\n    padding: { color: '#34d399', desc: 'Padding: Espacio interior entre el contenido y el borde' },\n    content: { color: '#60a5fa', desc: 'Content: El texto, imagen o elemento hijo real' }\n  };\n  return (\n    <div style={{ padding: '6px 4px', fontFamily: 'system-ui, sans-serif' }}>\n      <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>\n        {Object.keys(capas).map(k => (\n          <button key={k} onClick={() => setCapaActiva(k)} style={{ flex: 1, border: 0, borderRadius: 5, padding: '3px 6px', fontSize: 10.5, fontWeight: 700, textTransform: 'capitalize', cursor: 'pointer', background: capaActiva === k ? capas[k].color : '#e2e8f0', color: capaActiva === k ? '#0f172a' : '#475569' }}>{k}</button>\n        ))}\n      </div>\n      <div style={{ background: '#f8fafc', border: `2px solid ${capas[capaActiva].color}`, borderRadius: 8, padding: '6px 10px', textAlign: 'center' }}>\n        <span style={{ fontSize: 11, fontWeight: 700, color: '#0f172a' }}>CAPA {capaActiva.toUpperCase()}</span>\n        <p style={{ margin: 0, fontSize: 10.5, color: '#64748b' }}>{capas[capaActiva].desc}</p>\n      </div>\n    </div>\n  );\n}",
      questionText: "El equipo coloca cada ventana del aula como una caja de CSS. Ordena las capas de su modelo de caja de adentro hacia afuera:",
      code: ".ventana-aula {\n  margin: 12px;\n  border: 4px solid teal;\n  width: 120px;\n  padding: 8px;\n}",
      options: ["Área de contenido (dimensiones de texto o imagen)", "Padding (espacio alrededor del contenido dentro del borde)", "Border (línea que rodea el padding)", "Margin (espacio exterior fuera del borde entre elementos)"],
      answer: ["Área de contenido (dimensiones de texto o imagen)", "Padding (espacio alrededor del contenido dentro del borde)", "Border (línea que rodea el padding)", "Margin (espacio exterior fuera del borde entre elementos)"]
    }
  }, {
    group: "3",
    title: "Propiedades de Tamaño y Espaciado en CSS",
    skill: "Relacionaste las reglas CSS de tamaño y espaciado con sus efectos en el diseño.",
    description: "Relaciona las propiedades de espaciado en CSS con su impacto dimensional.",
    isMatchPairs: true,
    question: {
      questionText: "El equipo da estilo a cada ventana del aula con estas cuatro declaraciones. Relaciona cada propiedad de diseño en CSS con su efecto en el elemento:",
      pairs: [{
        left: "`box-sizing: border-box`",
        right: "Incluye padding y borde dentro del ancho declarado"
      }, {
        left: "`margin: 0 auto`",
        right: "Centra horizontalmente un elemento de bloque con ancho definido"
      }, {
        left: "`gap: 16px`",
        right: "Define el espacio entre elementos hijos dentro de flex o grid"
      }, {
        left: "`overflow: hidden`",
        right: "Recorta el contenido hijo que exceda los límites del contenedor"
      }],
      choices: ["Incluye padding y borde dentro del ancho declarado", "Centra horizontalmente un elemento de bloque con ancho definido", "Define el espacio entre elementos hijos dentro de flex o grid", "Recorta el contenido hijo que exceda los límites del contenedor"],
      answer: {
        "`box-sizing: border-box`": "Incluye padding y borde dentro del ancho declarado",
        "`margin: 0 auto`": "Centra horizontalmente un elemento de bloque con ancho definido",
        "`gap: 16px`": "Define el espacio entre elementos hijos dentro de flex o grid",
        "`overflow: hidden`": "Recorta el contenido hijo que exceda los límites del contenedor"
      }
    }
  }, {
    group: "3",
    title: "Respuesta Corta: Funci\xF3n de Dimensionamiento Fluido en CSS",
    skill: "Usaste clamp() para adaptar el ancho a la pantalla sin salir de dos límites.",
    description: "Identifica la funci\xF3n matem\xE1tica de CSS para dise\xF1o responsivo fluido.",
    isSingleLineText: true,
    question: {
      questionText: "La ventana del aula debe medir 40vw, pero nunca menos de 200px ni más de 480px. ¿Qué función de CSS completa el espacio?",
      code: ".ventana-aula {\n  width: ____(200px, 40vw, 480px);\n}",
      answer: "clamp()"
    }
  }, {
    group: "3",
    gameKey: "overflow",
    title: "Reglas de Desbordamiento y Tama\xF1o en CSS",
    skill: "Elegiste anchos flexibles y max-width para que las fotos quepan en pantallas pequeñas.",
    description: "Selecciona todas las t\xE9cnicas v\xE1lidas para evitar desbordamientos horizontales.",
    isMultipleAnswerChoice: true,
    question: {
      questionText: "En los teléfonos, la página de la escuela se desplaza hacia los lados porque una foto del aula de 900px se sale de su marco. ¿Qué técnicas ayudan a prevenir desbordamientos horizontales no deseados en pantallas móviles?",
      options: ["Usar `box-sizing: border-box` globalmente en todos los elementos", "Usar `max-width: 100%` en imágenes y contenedores multimedia", "Evitar anchos fijos grandes en píxeles (usar porcentajes, `flex` o `rem`)", "Colocar `min-width: 2000px` en todos los contenedores"],
      answer: ["Usar `box-sizing: border-box` globalmente en todos los elementos", "Usar `max-width: 100%` en imágenes y contenedores multimedia", "Evitar anchos fijos grandes en píxeles (usar porcentajes, `flex` o `rem`)"]
    }
  }, {
    group: "3",
    lab: "navbar",
    title: "Alineación de Barra de Navegación con Flexbox",
    skill: "Usaste Flexbox para distribuir enlaces en una fila y centrarlos verticalmente.",
    description: "Ordena las reglas de flexbox para crear una barra de navegación horizontal espaciada.",
    isParsonsProblem: true,
    showPreview: true,
    question: {
      questionText: "Ordena las reglas de CSS flexbox para crear la barra de navegación del sitio de la escuela con espacio entre elementos:",
      previewCode: "function VistaPreviaNavbarFlex() {\n  const [activo, setActivo] = React.useState('Clases');\n  return (\n    <nav\n      style={{\n        display: 'flex',\n        justifyContent: 'space-between',\n        alignItems: 'center',\n        padding: '12px 24px',\n        background: '#0f172a',\n        borderRadius: 8,\n        color: 'white',\n        fontFamily: 'system-ui, sans-serif'\n      }}\n    >\n      <strong style={{ color: '#f472b6', fontSize: 14, fontWeight: 700 }}>RO.B.E</strong>\n      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>\n        {['Clases', 'Horario', 'Contacto'].map((item) => (\n          <button\n            key={item}\n            type=\"button\"\n            onClick={() => setActivo(item)}\n            style={{\n              border: 0,\n              borderRadius: 6,\n              padding: '6px 12px',\n              cursor: 'pointer',\n              background: activo === item ? '#ec4899' : '#1e293b',\n              color: 'white',\n              fontSize: 12,\n              fontWeight: 600,\n              transition: 'background 0.15s ease'\n            }}\n          >\n            {item}\n          </button>\n        ))}\n      </div>\n    </nav>\n  );\n}",
      lines: [".navbar {", "  display: flex;", "  justify-content: space-between;", "  align-items: center;", "  padding: 12px 24px;", "}"],
      answer: [".navbar {", "  display: flex;", "  justify-content: space-between;", "  align-items: center;", "  padding: 12px 24px;", "}"]
    }
  }, {
    group: "3",
    gameKey: "search",
    title: "Escritura de C\xF3digo: Input Controlado en React",
    skill: "Conectaste el valor del control deslizante y su evento onChange al estado de React.",
    description: "Escribe un componente funcional de React que renderice un control deslizante controlado.",
    isCode: true,
    showPreview: true,
    question: {
      questionText: "La última ventana puede tener cualquier ancho, así que el equipo lo ajusta con un control deslizante. Escribe un componente `ControlAncho({ ancho, setAncho })` que enlace `value` y `onChange` para controlar el ancho de la ventana:",
      previewCode: "function ControlledSliderPreview() {\n  const [ancho, setAncho] = React.useState(120);\n  return (\n    <div style={{ padding: '6px 4px', fontFamily: 'system-ui, sans-serif', textAlign: 'center' }}>\n      <div style={{ height: 62, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>\n        <div style={{ width: ancho, height: 54, border: '4px solid #0f766e', borderRadius: 5, background: 'linear-gradient(120deg, #bae6fd 0 42%, #e0f2fe 42% 54%, #bae6fd 54%)', boxSizing: 'border-box' }} />\n      </div>\n      <input type=\"range\" min=\"60\" max=\"180\" value={ancho} onChange={(e) => setAncho(Number(e.target.value))} aria-label=\"Ancho de la ventana\" style={{ width: '100%', maxWidth: 220 }} />\n      <p style={{ margin: 0, color: '#475569', fontSize: 11.5, fontFamily: 'monospace' }}>ancho = {ancho}</p>\n    </div>\n  );\n}",
      starterCode: "function ControlAncho({ ancho, setAncho }) {\n  // Devuelve un control deslizante controlado.\n}",
      answer: "function ControlAncho({ ancho, setAncho }) {\n  return (\n    <input\n      type=\"range\"\n      min=\"60\"\n      max=\"180\"\n      value={ancho}\n      onChange={(e) => setAncho(Number(e.target.value))}\n    />\n  );\n}",
      tests: ["Renderiza un elemento input", "Enlaza value a ancho y lo actualiza mediante onChange"]
    }
  }, {
    group: "3",
    gameKey: "filter",
    title: "Función de Búsqueda en Vivo",
    skill: "Convertiste ambos textos a minúsculas para filtrar cursos sin distinguir mayúsculas.",
    description: "Completa el filtro para buscar productos por título sin distinción de mayúsculas.",
    isFillCodeBlanks: true,
    question: {
      questionText: "Completa el filtro para buscar cursos por nombre:",
      template: "const resultados = cursos.{{filter}}((c) =>\n  c.nombre\n    .{{toLowerCase}}()\n    .includes(query.toLowerCase())\n);",
      blanks: [{
        key: "filter",
        label: "Método de filtrado",
        hint: "filter"
      }, {
        key: "toLowerCase",
        label: "Conversión a minúsculas",
        hint: "toLowerCase"
      }],
      answer: {
        filter: "filter",
        toLowerCase: "toLowerCase"
      }
    }
  }, {
    group: "3",
    gameKey: "controlled",
    title: "Refactorizando a Componente Controlado",
    skill: "Hiciste que el estado de React guarde el valor del formulario mientras el estudiante escribe.",
    description: "Refactoriza lecturas directas del DOM a vinculación controlada con useState.",
    isRefactoringChallenge: true,
    question: {
      questionText: "Refactoriza la lectura imperativa del formulario de inscripción con `document.getElementById` a un input controlado con `useState`:",
      starterCode: "function FormularioInscripcion() {\n  const handleSubmit = () => {\n    const texto = document\n      .getElementById('nombre').value;\n    alert(texto);\n  };\n  return <input id='nombre' />;\n}",
      answer: "function FormularioInscripcion() {\n  const [nombre, setNombre] = useState('');\n  const handleSubmit = () => { alert(nombre); };\n  return <input value={nombre} onChange={e => setNombre(e.target.value)} />;\n}",
      tests: ["Utiliza useState('') para el nombre", "Vincula value y onChange al input"]
    }
  }, {
    group: "3",
    gameKey: "field",
    title: "Escritura de C\xF3digo: Actualizador Inmutable de Estado",
    skill: "Copiaste la cornisa y usaste una clave calculada para cambiar un campo sin modificar el original.",
    description: "Escribe una función auxiliar para actualizar un campo de un objeto de forma inmutable.",
    isCode: true,
    question: {
      questionText: "Toda la cornisa comparte un plano, pero este tramo lleva otro color. Escribe una función `actualizarCornisa(cornisa, campo, valor)` que devuelva un nuevo objeto con el campo actualizado de forma inmutable:",
      starterCode: "function actualizarCornisa(cornisa, campo, valor) {\n  // Devuelve un objeto nuevo con el\n  // campo solicitado actualizado.\n}",
      answer: "function actualizarCornisa(cornisa, campo, valor) {\n  return {\n    ...cornisa,\n    [campo]: valor\n  };\n}",
      tests: ["Devuelve un nuevo objeto sin mutar el original", "Actualiza la clave din\xE1mica correctamente"]
    }
  }, {
    group: "3",
    gameKey: "clear",
    title: "Restablecimiento del Estado del Input tras el Envío",
    skill: "Ubicaste la actualización de estado que vacía el campo tras guardar la tarea.",
    description: "Localiza la línea que limpia el campo de texto a una cadena vacía.",
    isRelevantLine: true,
    question: {
      questionText: "Selecciona la línea que restablece el campo de tareas escolares a una cadena vacía tras guardar:",
      code: "const handleAddHomework = (e) => {\n  e.preventDefault();\n  if (!text.trim()) return;\n  setHomework(prev => [...prev, text]);\n  setText('');\n};",
      answer: 5
    }
  }, {
    group: "3",
    gameKey: "login",
    title: "Renderizado Condicional Ternario",
    skill: "Usaste un ternario para mostrar el panel o el inicio de sesión según el estado de la cuenta.",
    description: "Renderiza componentes alternativos según una bandera booleana de autenticación.",
    isCodeCompletion: true,
    showPreview: true,
    question: {
      questionText: "Los estudiantes que inician sesión ven su panel de clases. ¿Qué expresión ternaria JSX renderiza `Dashboard` cuando `estaConectado` es verdadero y `LoginView` en caso contrario?",
      previewCode: "function TernaryPreview() {\n  const [estaConectado, setEstaConectado] = React.useState(false);\n  return (\n    <div style={{ padding: '8px 4px', textAlign: 'center', fontFamily: 'system-ui, sans-serif', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>\n      <div style={{ textAlign: 'left' }}>\n        <strong style={{ color: estaConectado ? '#047857' : '#334155', fontSize: 13 }}>{estaConectado ? '👋 Panel Desbloqueado' : '🔒 Inicia Sesión'}</strong>\n        <p style={{ margin: 0, color: '#64748b', fontSize: 11 }}>{estaConectado ? '¡Bienvenido de nuevo a clase!' : 'El ternario evalúa la condición.'}</p>\n      </div>\n      <button onClick={() => setEstaConectado(!estaConectado)} style={{ border: 0, borderRadius: 7, padding: '6px 12px', background: '#ec4899', color: 'white', cursor: 'pointer', fontWeight: 600, fontSize: 12, flexShrink: 0 }}>{estaConectado ? 'Salir' : 'Entrar'}</button>\n    </div>\n  );\n}",
      options: ["{estaConectado ? (\n  <Dashboard />\n) : (\n  <LoginView />\n)}", "{if (estaConectado) (\n  <Dashboard />\n) else (\n  <LoginView />\n)}", "{estaConectado && (\n  <Dashboard />\n) || (\n  <LoginView />\n)}", "{estaConectado ? (\n  <Dashboard />\n), (\n  <LoginView />\n)}"],
      answer: "{estaConectado ? (\n  <Dashboard />\n) : (\n  <LoginView />\n)}"
    }
  }, {
    group: "3",
    title: "Reglas de Sintaxis en JSX",
    skill: "Reconociste las reglas de JSX para cerrar etiquetas, agrupar elementos y nombrar atributos.",
    description: "Identifica las reglas sintácticas obligatorias al escribir JSX en React.",
    isMultipleAnswerChoice: true,
    question: {
      questionText: "El equipo pinta el mural de la fachada con el componente `Mural` de abajo. Selecciona todas las reglas de sintaxis válidas requeridas al escribir JSX:",
      code: "function Mural({ artista }) {\n  return (\n    <>\n      <img src=\"mural.png\" alt=\"Mural de la escuela\" />\n      <p className=\"pie\">{artista}</p>\n    </>\n  );\n}",
      options: ["Todas las etiquetas deben cerrarse explícitamente (p. ej. `<img />` o `<br />`)", "Los componentes deben devolver un único elemento raíz o Fragment (`<>...</>`)", "Usar atributos en camelCase como `className` y `htmlFor` en lugar de `class` y `for`", "Las expresiones JavaScript en JSX deben encerrarse entre llaves `{}`", "Los nombres de clase en HTML deben escribirse siempre en mayúsculas"],
      answer: ["Todas las etiquetas deben cerrarse explícitamente (p. ej. `<img />` o `<br />`)", "Los componentes deben devolver un único elemento raíz o Fragment (`<>...</>`)", "Usar atributos en camelCase como `className` y `htmlFor` en lugar de `class` y `for`", "Las expresiones JavaScript en JSX deben encerrarse entre llaves `{}`"]
    }
  }, {
    group: "3",
    title: "Jerarquía de Estados de Carga",
    skill: "Comprobaste los estados de carga y error antes de mostrar la lista de clases.",
    description: "Ordena las líneas para gestionar carga, error y contenido.",
    isParsonsProblem: true,
    question: {
      questionText: "Ordena la jerarquía de retornos condicionales para el horario de clases, que carga de forma asíncrona:",
      lines: ["if (cargando) return <Spinner />;", "if (error) return <MensajeError msg={error} />;", "return <ListaClases clases={datos} />;"],
      answer: ["if (cargando) return <Spinner />;", "if (error) return <MensajeError msg={error} />;", "return <ListaClases clases={datos} />;"]
    }
  }, {
    group: "3",
    title: "Seguimiento de Código: Evaluación de Estado Vacío",
    skill: "Seguiste el retorno anticipado que muestra un mensaje cuando no hay estudiantes inscritos.",
    description: "Predice qué elemento se renderiza cuando la lista de elementos está vacía.",
    isCodeTracing: true,
    traceKey: "empty",
    question: {
      questionText: "Predice qué se mostrará cuando `estudiantes = []`:",
      code: "function ListaClase({ estudiantes }) {\n  if (estudiantes.length === 0) {\n    return <p>Aún no hay estudiantes inscritos.</p>;\n  }\n  return (\n    <ul>\n      {estudiantes.map((e) => (\n        <li key={e}>{e}</li>\n      ))}\n    </ul>\n  );\n}",
      options: ["<p>Aún no hay estudiantes inscritos.</p>", "<ul></ul>", "null", "Error: Cannot read empty array"],
      answer: "<p>Aún no hay estudiantes inscritos.</p>"
    }
  }, {
    group: "3",
    gameKey: "tabs",
    title: "Mejor Implementación: Cambio Declarativo de Pestañas",
    skill: "Usaste la pestaña activa del estado para decidir qué mural muestra React.",
    description: "Selecciona la implementación más declarativa para alternar vistas.",
    isBestImplementation: true,
    showPreview: true,
    question: {
      questionText: "Hay dos diseños para este mural, uno de día y otro de noche. ¿Qué implementación de pestañas los renderiza limpiamente según el estado activo?",
      previewCode: "function TabSwitcherPreview() {\n  const [pestana, setPestana] = React.useState('dia');\n  const pestanas = { dia: ['Mural de día', 'Sol, colinas y flores abiertas'], noche: ['Mural de noche', 'Luna, estrellas y ventanas encendidas'] };\n  return (\n    <div style={{ padding: '6px 4px', fontFamily: 'system-ui, sans-serif' }}>\n      <nav style={{ display: 'flex', gap: 6, marginBottom: 6 }}>\n        {Object.keys(pestanas).map(nombre => (\n          <button key={nombre} onClick={() => setPestana(nombre)} style={{ flex: 1, border: 0, borderRadius: 6, padding: '5px 8px', cursor: 'pointer', textTransform: 'capitalize', background: pestana === nombre ? '#ec4899' : '#e2e8f0', color: pestana === nombre ? 'white' : '#334155', fontWeight: 700, fontSize: 11.5 }}>{nombre === 'dia' ? 'Día' : 'Noche'}</button>\n        ))}\n      </nav>\n      <div style={{ padding: '6px 10px', background: '#f8fafc', borderRadius: 7, border: '1px solid #e2e8f0' }}>\n        <strong style={{ color: '#0f172a', fontSize: 12 }}>{pestanas[pestana][0]}</strong>\n        <p style={{ margin: 0, color: '#64748b', fontSize: 11 }}>{pestanas[pestana][1]}</p>\n      </div>\n    </div>\n  );\n}",
      options: ["<div>\n  <nav>\n    <button onClick={() => setTab('dia')}>\n      Día\n    </button>\n    <button onClick={() => setTab('noche')}>\n      Noche\n    </button>\n  </nav>\n  {tab === 'dia' ? (\n    <MuralDia />\n  ) : (\n    <MuralNoche />\n  )}\n</div>", "<div>\n  <button onclick=\"tab='dia'\">\n    Día\n  </button>\n  <script>render()</script>\n</div>", "<div>\n  {setTab('dia')}\n  <MuralDia />\n</div>", "<div>\n  <iframe src={tab} />\n</div>"],
      answer: "<div>\n  <nav>\n    <button onClick={() => setTab('dia')}>\n      Día\n    </button>\n    <button onClick={() => setTab('noche')}>\n      Noche\n    </button>\n  </nav>\n  {tab === 'dia' ? (\n    <MuralDia />\n  ) : (\n    <MuralNoche />\n  )}\n</div>"
    }
  }, {
    group: "3",
    gameKey: "render",
    title: "Inicio de la Fase React: Componentes Funcionales",
    skill: "Identificaste cómo un componente de función recibe props y devuelve JSX.",
    description: "Inicia la fase de React conectando funciones de JavaScript, props y JSX renderizado.",
    isMultipleChoice: true,
    question: {
      questionText: "El equipo imprime una fila de emblemas en la fachada con el componente `Emblema`. ¿Qué es un componente funcional de React en el desarrollo web moderno?",
      code: "function Emblema({ color }) {\n  return <div className={`emblema ${color}`} />;\n}\n\nconst fila = (\n  <>\n    <Emblema color=\"teal\" />\n    <Emblema color=\"gold\" />\n  </>\n);",
      options: ["Una función JavaScript que acepta props y devuelve JSX describiendo lo que debe aparecer en pantalla.", "Un custom hook que solo devuelve estado y nunca puede devolver JSX.", "Un controlador de eventos que reemplaza directamente el DOM cada vez que cambia el estado.", "Una clase de JavaScript utilizada únicamente para almacenar datos y nunca renderizar una interfaz."],
      answer: "Una función JavaScript que acepta props y devuelve JSX describiendo lo que debe aparecer en pantalla."
    }
  }, {
    group: "3",
    gameKey: "reconcile",
    title: "Respuesta Abierta: Virtual DOM y Reconciliaci\xF3n",
    skill: "Explicaste cómo React compara las vistas y actualiza solo los elementos del DOM que cambiaron.",
    description: "Explica c\xF3mo React optimiza el renderizado usando el Virtual DOM.",
    isText: true,
    question: {
      questionText: "Cuando cambia el texto del mural, el equipo repinta solo ese texto, no toda la pared. Explica cómo el Virtual DOM y el algoritmo de reconciliación de React hacen lo mismo con el DOM real. ¿Por qué es más eficiente que manipular el DOM directamente?"
    }
  }, {
    group: "3",
    title: "Seguimiento de Código: Re-renderizado de Componentes",
    skill: "Contaste tres renderizados en producción, uno al montar y uno por cada clic.",
    description: "Rastrea la reejecución de un componente cuando se actualiza el estado.",
    isCodeTracing: true,
    traceKey: "renders",
    question: {
      questionText: "Cada vez que `Mural` se renderiza, la impresora estampa la pared e imprime una línea. En una compilación de producción sin un contenedor `StrictMode`, ¿cuántas veces se imprimirá `'Render mural'` si el botón se presiona dos veces?",
      code: "function Mural() {\n  const [count, setCount] = React.useState(0);\n  console.log('Render mural');\n  return (\n    <button onClick={() => setCount((c) => c + 1)}>\n      Sellos: {count}\n    </button>\n  );\n}",
      options: ["3 veces (1 renderizado inicial de montaje + 2 re-renderizados por clic)", "2 veces (solo los clics re-renderizan)", "1 vez (los componentes se ejecutan una sola vez)", "0 veces (las funciones no ejecutan registros de consola)"],
      answer: "3 veces (1 renderizado inicial de montaje + 2 re-renderizados por clic)"
    }
  }, {
    group: "3",
    gameKey: "increment",
    title: "Corrigiendo Mutación Directa de Estado en Controlador",
    skill: "Llamaste a la función de actualización de estado para que React muestre el nuevo ángulo del toldo.",
    description: "Corrige el controlador para actualizar el contador de forma inmutable usando setInclinacion.",
    isFixBug: true,
    question: {
      questionText: "Corrige el controlador para llamar a `setInclinacion` en lugar de reasignar `inclinacion` directamente:",
      starterCode: "function Parasol() {\n  let [inclinacion, setInclinacion] = useState(0);\n  const handleIncrement = () => {\n    inclinacion = inclinacion + 1;\n  };\n  return (\n    <button onClick={handleIncrement}>\n      {inclinacion}\n    </button>\n  );\n}",
      answer: "function Parasol() {\n  const [inclinacion, setInclinacion] = useState(0);\n  const handleIncrement = () => {\n    setInclinacion(i => i + 1);\n  };\n  return <button onClick={handleIncrement}>{inclinacion}</button>;\n}",
      tests: ["Utiliza setInclinacion(i => i + 1) o setInclinacion(inclinacion + 1)", "Provoca el re-renderizado del componente al hacer clic"]
    }
  }, {
    group: "3",
    gameKey: "event",
    title: "Manejadores de Eventos: Pasar o Llamar una Función",
    skill: "Pasaste una función a onClick en lugar de llamarla mientras se renderiza el componente.",
    description: "Distingue entre entregar una función a React y ejecutarla durante el renderizado.",
    isMultipleChoice: true,
    question: {
      questionText: "Este parasol se inclina solo en cuanto carga la página, y al hacer clic en el interruptor no pasa nada. ¿Qué falló con el evento de clic?",
      code: "function InterruptorParasol() {\n  return (\n    <button onClick={inclinarParasol()}>\n      Inclinar\n    </button>\n  );\n}",
      options: ["`inclinarParasol()` se ejecuta mientras el componente se renderiza y `onClick` solo recibe su valor de retorno. Pasa la función: `onClick={inclinarParasol}`.", "Los manejadores de eventos de React deben ser funciones flecha, así que una función con nombre nunca se ejecuta.", "`onClick` debe escribirse en minúsculas o React ignora el clic.", "Un botón necesita `type=\"submit\"` para poder ejecutar una función."],
      answer: "`inclinarParasol()` se ejecuta mientras el componente se renderiza y `onClick` solo recibe su valor de retorno. Pasa la función: `onClick={inclinarParasol}`."
    }
  }, {
    group: "3",
    title: "Respuesta Corta: Hook de Estado en React",
    skill: "Usaste useState para conservar la inclinación del toldo entre renderizados.",
    description: "Identifica el hook principal para manejo de estado en componentes funcionales.",
    isSingleLineText: true,
    question: {
      questionText: "El componente `Parasol` debe recordar su inclinación entre renderizados. ¿Qué hook de React completa el espacio?",
      code: "function Parasol() {\n  const [inclinacion, setInclinacion] = ____(0);\n  return <Lona inclinacion={inclinacion} />;\n}",
      answer: "useState"
    }
  }, {
    group: "3",
    gameKey: "props",
    title: "Respuesta Abierta: Props vs Estado en React",
    skill: "Distinguiste el color recibido por props de la inclinación que cada lámina guarda en su estado.",
    description: "Explica la diferencia entre props y estado en la arquitectura de componentes.",
    isText: true,
    question: {
      questionText: "El `Parasol` pasa a cada `Lamina` su color de pintura, pero cada `Lamina` guarda su propia inclinación. Explica las diferencias fundamentales entre props y state en React. ¿Cómo fluyen los datos entre componentes padre e hijo?",
      code: "function Parasol() {\n  return <Lamina color=\"teal\" />;\n}\n\nfunction Lamina({ color }) {\n  const [inclinacion, setInclinacion] = useState(0);\n  return <Aspa color={color} inclinacion={inclinacion} />;\n}"
    }
  }, {
    group: "3",
    gameKey: "key",
    title: "Identificando Claves Faltantes en Listas",
    skill: "Ubicaste el elemento al que le falta una clave estable para que React distinga dos puntos idénticos.",
    description: "Localiza el elemento mapeado que carece de la propiedad única key.",
    isRelevantLine: true,
    question: {
      questionText: "El letrero dice RO.B.E, así que dos de sus piezas son el mismo punto. React necesita una forma de distinguirlas. Selecciona la línea donde el elemento mapeado carece de la propiedad única `key`:",
      code: "function Letrero({ letras }) {\n  return (\n    <div>\n      {letras.map((letra) => (\n        <Foco color={letra.color}>{letra.texto}</Foco>\n      ))}\n    </div>\n  );\n}",
      answer: 5
    }
  }, {
    group: "3",
    title: "Seguimiento de Código: Props Hacia Abajo, Eventos Hacia Arriba",
    skill: "Seguiste el clic del hijo hasta la actualización del padre y el regreso de la altura 15 como prop.",
    description: "Rastrea el flujo de datos desde el estado del padre hacia un componente hijo.",
    isCodeTracing: true,
    traceKey: "props",
    question: {
      questionText: "`Cabrestante` guarda la altura de la letra y su botón solo avisa de los clics. Predice qué texto mostrará el botón tras un clic:",
      code: "function Cabrestante() {\n  const [altura, setAltura] = React.useState(10);\n  return (\n    <BotonSubir\n      actual={altura}\n      onSubir={() => setAltura((a) => a + 5)}\n    />\n  );\n}\n\nfunction BotonSubir({ actual, onSubir }) {\n  return (\n    <button onClick={onSubir}>\n      Altura: {actual}\n    </button>\n  );\n}",
      options: ["Altura: 15", "Altura: 10", "Altura: 5", "Altura: undefined"],
      answer: "Altura: 15"
    }
  }, {
    group: "3",
    gameKey: "ls",
    title: "Práctica de Terminal: Listar Archivos",
    skill: "Usaste ls para listar los archivos del directorio actual.",
    description: "Lista el contenido del directorio en un terminal Bash.",
    isCode: true,
    isTerminal: true,
    question: {
      questionText: "En un entorno de terminal Bash, ingresa el comando para listar los archivos del directorio actual"
    }
  }, {
    group: "3",
    title: "Paradigmas de Estilo en React",
    skill: "Reconociste cuatro formas de aplicar estilos a un componente de React por su sintaxis.",
    description: "Relaciona las técnicas de estilo en React con su sintaxis.",
    isMatchPairs: true,
    question: {
      questionText: "El equipo puede pintar la letra B de la marquesina de cuatro maneras. Relaciona cada técnica de estilo con su sintaxis de implementación:",
      pairs: [{
        left: "Objeto de Estilo en Línea",
        right: "`style={{ backgroundColor: \"#3b82f6\", padding: 12 }}`"
      }, {
        left: "Módulos CSS",
        right: "`import styles from \"./Letra.module.css\"` `className={styles.letra}`"
      }, {
        left: "Tailwind / CSS Utilitario",
        right: "`className=\"bg-blue-500 p-3 rounded-lg text-white\"`"
      }, {
        left: "CSS Global Vainilla",
        right: "`className=\"letra-marquesina\"` con hoja de estilos global"
      }],
      choices: ["`style={{ backgroundColor: \"#3b82f6\", padding: 12 }}`", "`import styles from \"./Letra.module.css\"` `className={styles.letra}`", "`className=\"bg-blue-500 p-3 rounded-lg text-white\"`", "`className=\"letra-marquesina\"` con hoja de estilos global"],
      answer: {
        "Objeto de Estilo en Línea": "`style={{ backgroundColor: \"#3b82f6\", padding: 12 }}`",
        "Módulos CSS": "`import styles from \"./Letra.module.css\"` `className={styles.letra}`",
        "Tailwind / CSS Utilitario": "`className=\"bg-blue-500 p-3 rounded-lg text-white\"`",
        "CSS Global Vainilla": "`className=\"letra-marquesina\"` con hoja de estilos global"
      }
    }
  }, {
    group: "3",
    title: "Construyendo Diseños con Flexbox",
    skill: "Centraste un elemento en ambos ejes de Flexbox con justify-content y align-items.",
    description: "Centra el punto en ambos ejes de su placa con Flexbox.",
    mission: "dock",
    isFillCodeBlanks: true,
    question: {
      filename: "sign.css",
      questionText: "El segundo punto va justo en medio de su placa en el letrero. Usa Flexbox para centrarlo en ambos ejes:",
      template: ".tile {\n  display: flex;\n  flex-direction: column;\n  align-items: {{align}};\n  justify-content: {{justify}};\n}",
      blanks: [{ key: "align", hint: "align-items" }, { key: "justify", hint: "justify-content" }],
      answer: { align: "center", justify: "center" }
    }
  }, {
    group: "3",
    gameKey: "lift",
    title: "Elevando Estado al Ancestro Común",
    skill: "Subiste el estado al padre común para que el buscador y los resultados compartan la consulta.",
    description: "Eleva el estado del hijo al padre para que múltiples componentes compartan datos.",
    isRefactoringChallenge: true,
    question: {
      questionText: "Los resultados del buscador de clases deben actualizarse mientras alguien escribe. Refactoriza el estado dentro de `InputBusqueda` hacia el componente padre `PaginaBusqueda`:",
      starterCode: "function PaginaBusqueda() {\n  return (\n    <div>\n      <InputBusqueda />\n      <ResultadosBusqueda />\n    </div>\n  );\n}\n\nfunction InputBusqueda() {\n  const [consulta, setConsulta] = useState('');\n  return (\n    <input\n      value={consulta}\n      onChange={(e) => setConsulta(e.target.value)}\n    />\n  );\n}",
      answer: "function PaginaBusqueda() {\n  const [consulta, setConsulta] = useState('');\n  return (\n    <div>\n      <InputBusqueda\n        consulta={consulta}\n        setConsulta={setConsulta}\n      />\n      <ResultadosBusqueda consulta={consulta} />\n    </div>\n  );\n}\n\nfunction InputBusqueda({ consulta, setConsulta }) {\n  return (\n    <input\n      value={consulta}\n      onChange={(e) => setConsulta(e.target.value)}\n    />\n  );\n}",
      tests: ["Define const [consulta, setConsulta] en PaginaBusqueda", "Pasa la consulta a ResultadosBusqueda"]
    }
  }, {
    group: "3",
    gameKey: "effect",
    title: "Respuesta Abierta: Efectos Secundarios y useEffect",
    skill: "Explicaste por qué las peticiones de datos y los temporizadores van en efectos tras renderizar.",
    description: "Explica qu\xE9 es un efecto secundario y por qu\xE9 se requiere useEffect.",
    isText: true,
    question: {
      questionText: "Cuando aparece el componente `Aula`, carga el horario del día e inicia el temporizador del reloj de pared. ¿Qué es un efecto secundario en React y por qué operaciones como peticiones a APIs, suscripciones o temporizadores deben ir dentro de `useEffect`?"
    }
  }, {
    group: "3",
    title: "Ciclo de Vida de Componentes en React",
    skill: "Seguiste la activación del efecto tras el montaje y su limpieza al retirar el componente.",
    description: "Ordena las fases cronológicas desde el montaje inicial hasta el desmontaje.",
    isSelectOrder: true,
    question: {
      questionText: "El componente `LamparaAula` empieza a parpadear al aparecer y se detiene al quitarse. Ordena cronológicamente las fases de su ciclo de vida en React:",
      code: "function LamparaAula({ aula }) {\n  useEffect(() => {\n    const id = setInterval(parpadear, 1000);\n    return () => clearInterval(id);\n  }, [aula]);\n  return <Lampara aula={aula} />;\n}",
      options: ["Renderizado inicial del componente (Montaje)", "Ejecución de funciones de configuración en `useEffect`", "Actualización de estado o prop provoca re-renderizado", "El componente se desmonta y ejecuta la limpieza de `useEffect`"],
      answer: ["Renderizado inicial del componente (Montaje)", "Ejecución de funciones de configuración en `useEffect`", "Actualización de estado o prop provoca re-renderizado", "El componente se desmonta y ejecuta la limpieza de `useEffect`"]
    }
  }, {
    group: "3",
    title: "Secuencia de Obtención de Datos en useEffect",
    skill: "Ordenaste la carga, la lectura del JSON, la actualización del estado y el manejo de errores.",
    description: "Ordena las etapas para obtener datos de forma asíncrona y gestionar estados de carga.",
    isSelectOrder: true,
    question: {
      questionText: "El componente `Horario` carga las clases de la primera semana dentro de `useEffect`. Ordena los pasos para obtener esos datos de forma segura:",
      options: ["Establecer el estado de carga en verdadero", "Ejecutar `await fetch(endpoint)`", "Parsear el JSON de respuesta y actualizar el estado de datos", "Capturar posibles errores y establecer la carga en falso"],
      answer: ["Establecer el estado de carga en verdadero", "Ejecutar `await fetch(endpoint)`", "Parsear el JSON de respuesta y actualizar el estado de datos", "Capturar posibles errores y establecer la carga en falso"]
    }
  }, {
    group: "3",
    gameKey: "prepend",
    title: "Mejor Implementación: Inserciones Inmutables en Arreglos",
    skill: "Añadiste un aviso al inicio de un nuevo arreglo y conservaste los avisos anteriores.",
    description: "Selecciona la actualización de estado que añade un nuevo elemento sin mutar.",
    isBestImplementation: true,
    question: {
      questionText: "¿Qué implementación de setter añade correctamente un aviso al inicio del tablero de avisos?",
      options: ["setNotices((prev) => [\n  newNotice,\n  ...prev\n]);", "notices.unshift(newNotice);\nsetNotices(notices);", "setNotices(notices + newNotice);", "setNotices(newNotice);"],
      answer: "setNotices((prev) => [\n  newNotice,\n  ...prev\n]);"
    }
  }, {
    group: "3",
    lab: "batch",
    title: "Evitar Estado Obsoleto en Actualizaciones en Cola",
    skill: "Usaste funciones de actualización para que el segundo incremento reciba el resultado del primero.",
    description: "Elige la forma confiable de actualizar estado cuando el siguiente valor depende del anterior.",
    isMultipleChoice: true,
    question: {
      questionText: "Un clic enciende dos lámparas y deja dos actualizaciones del conteo en cola. ¿Por qué `setCount((actual) => actual + 1)` es más seguro que `setCount(count + 1)` cuando pueden acumularse varias actualizaciones?",
      code: "function encenderDosLamparas() {\n  setCount(count + 1);\n  setCount(count + 1);\n}\n// count pasa de 0 a 1, no a 2",
      options: ["React entrega a cada actualizador el estado más reciente de la cola y evita calcular desde un valor obsoleto.", "El actualizador modifica `count` directamente sin renderizar.", "Los setters de React solo aceptan funciones y nunca valores.", "El actualizador impide que el componente vuelva a renderizarse."],
      answer: "React entrega a cada actualizador el estado más reciente de la cola y evita calcular desde un valor obsoleto."
    }
  }, {
    group: "3",
    gameKey: "hook",
    title: "Refactorizando Estado a Custom Hooks",
    skill: "Extrajiste un hook personalizado para que dos aulas compartan la lógica de carga.",
    description: "Extrae la lógica de obtención de datos a un hook personalizado useFetch.",
    isRefactoringChallenge: true,
    question: {
      questionText: "Dos aulas cargan su horario de la misma manera. Extrae la lógica de obtención de datos a un custom hook `useFetch` reutilizable:",
      starterCode: "function HorarioAula({ url }) {\n  const [data, setData] = useState(null);\n  useEffect(() => {\n    fetch(url)\n      .then((r) => r.json())\n      .then(setData);\n  }, [url]);\n  return <div>{data?.docente}</div>;\n}",
      answer: "function useFetch(url) {\n  const [data, setData] = useState(null);\n  useEffect(() => {\n    fetch(url)\n      .then((r) => r.json())\n      .then(setData);\n  }, [url]);\n  return data;\n}",
      tests: ["Define la función useFetch(url)", "Devuelve el estado de datos obtenidos"]
    }
  }, {
    group: "3",
    gameKey: "once",
    title: "Configuraci\xF3n del Arreglo de Dependencias en useEffect",
    skill: "Usaste un arreglo de dependencias vacío para ejecutar el efecto al montar y omitirlo en actualizaciones normales.",
    description: "Completa el arreglo de dependencias para evitar ciclos infinitos de re-renderizado.",
    isFillCodeBlanks: true,
    question: {
      questionText: "Estas lámparas necesitan una sola prueba al encenderse por primera vez, no una cada vez que cambia el aula. Completa el arreglo de dependencias vacío para que el efecto se ejecute solo una vez, al montar el componente:",
      template: "useEffect(() => {\n  probarLamparas();\n}, {{[]}});",
      blanks: [{
        key: "[]",
        hint: "Un arreglo de dependencias vacío"
      }],
      answer: {
        "[]": "[]"
      }
    }
  }, {
    group: "3",
    title: "Reglas de la Propiedad Key en Listas",
    skill: "Elegiste claves estables para que React siga cada clase cuando la lista cambia de orden.",
    description: "Selecciona todos los criterios válidos para el uso de la propiedad key en React.",
    isMultipleAnswerChoice: true,
    question: {
      questionText: "La lista de clases cambia de orden según lo que elija cada familia. Selecciona todas las afirmaciones verdaderas sobre la propiedad `key` que React usa para rastrear cada `TarjetaClase`:",
      code: "{clases.map((c) => (\n  <TarjetaClase key={c.id} nombre={c.nombre} />\n))}",
      options: ["Las keys permiten a React identificar qué elementos han cambiado, agregado o eliminado", "Las keys deben ser identificadores únicos y estables (p. ej. `item.id`) en lugar de índices", "Usar `Math.random()` como `key` fuerza el re-montaje innecesario de elementos en cada render", "Las keys se pasan automáticamente a componentes hijos como props regulares accesibles por `props.key`", "Las keys solo se requieren si la lista supera los 1000 elementos"],
      answer: ["Las keys permiten a React identificar qué elementos han cambiado, agregado o eliminado", "Las keys deben ser identificadores únicos y estables (p. ej. `item.id`) en lugar de índices", "Usar `Math.random()` como `key` fuerza el re-montaje innecesario de elementos en cada render"]
    }
  }, {
    group: "3",
    title: "Elevando Estado con Controladores Callback",
    skill: "Pasaste una función al hijo para que un clic actualice la lista de flores del padre.",
    description: "Ordena las líneas para pasar un callback desde el padre al hijo para actualizar el estado.",
    isParsonsProblem: true,
    question: {
      questionText: "Ordena las líneas de un componente padre que abre cada flor mediante un toggle del hijo:",
      lines: ["function Jardinera() {", "  const [flores, setFlores] = useState([]);", "  const toggle = (id) => {", "    setFlores(f => update(f, id));", "  };", "  return <ListaFlores items={flores} onToggle={toggle} />;", "}"],
      answer: ["function Jardinera() {", "  const [flores, setFlores] = useState([]);", "  const toggle = (id) => {", "    setFlores(f => update(f, id));", "  };", "  return <ListaFlores items={flores} onToggle={toggle} />;", "}"]
    }
  }, {
    group: "3",
    gameKey: "dependency",
    title: "Previniendo Bucles Infinitos de Renderizado en useEffect",
    skill: "Detectaste que sin el arreglo de dependencias el efecto se ejecuta tras cada renderizado.",
    description: "Localiza la falta de arreglo de dependencias que desencadena un bucle infinito.",
    isRelevantLine: true,
    question: {
      questionText: "El componente `Jardinera` se riega sin parar. Selecciona la línea donde la falta del arreglo de dependencias causa que el efecto se ejecute en cada re-render:",
      code: "function Jardinera() {\n  const [agua, setAgua] = useState(0);\n  useEffect(() => {\n    setAgua(a => a + 1);\n  });\n  return <div>{agua}</div>;\n}",
      answer: 5
    }
  }, {
    group: "3",
    title: "Respuesta Corta: Convenci\xF3n de Nombre para Hooks Personalizados",
    skill: "Identificaste el prefijo use que distingue a un hook personalizado de React.",
    description: "Identifica el prefijo obligatorio para hooks personalizados en React.",
    isSingleLineText: true,
    question: {
      questionText: "La lógica de riego de la Jardinera pasará al hook personalizado de abajo. ¿Con qué prefijo de tres letras debe comenzar el nombre de cualquier hook personalizado en React por convención?",
      code: "function ___Riego(planta) {\n  const [agua, setAgua] = useState(0);\n  // …\n  return agua;\n}",
      answer: "use"
    }
  }, {
    group: "3",
    title: "Seguimiento de Código: Estado Derivado vs Redundante",
    skill: "Calculaste las dos flores abiertas al filtrar la lista y consultar su longitud.",
    description: "Rastrea valores computados directamente durante el render sin llamadas adicionales a setState.",
    isCodeTracing: true,
    traceKey: "filter",
    question: {
      questionText: "Algunas flores de la jardinera ya abrieron. Predice qué se imprimirá para `totalAbiertas` durante el renderizado:",
      code: "const flores = [\n  { id: 1, abierta: true },\n  { id: 2, abierta: false },\n  { id: 3, abierta: true }\n];\n\nconst totalAbiertas = flores\n  .filter((f) => f.abierta)\n  .length;\n\nconsole.log(totalAbiertas);",
      options: ["2", "3", "1", "undefined"],
      answer: "2"
    }
  }, {
    showPreview: true,
    group: "3",
    gameKey: "modal",
    title: "Composición de Componentes con props.children",
    skill: "Usaste children para que una misma ventana modal pueda mostrar distintos contenidos.",
    description: "Envuelve componentes JSX arbitrarios dentro de un diseño Modal reutilizable.",
    isCodeCompletion: true,
    question: {
      previewCode: "function VistaPreviaComposicionModal() {\n  const [tipoHijo, setTipoHijo] = React.useState('usuario');\n  const titulo = tipoHijo === 'usuario' ? 'Tarjeta del Estudiante' : 'Confirmar Inscripción';\n\n  return (\n    <div style={{ padding: '4px 2px', fontFamily: 'system-ui, sans-serif' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>\n        <span style={{ fontSize: 10.5, color: '#475569', fontWeight: 700 }}>Pasar JSX a &lt;Modal&gt;&#123;children&#125;&lt;/Modal&gt;:</span>\n        <div style={{ display: 'flex', gap: 4 }}>\n          <button onClick={() => setTipoHijo('usuario')} style={{ border: 0, borderRadius: 5, padding: '2px 8px', fontSize: 10.5, cursor: 'pointer', background: tipoHijo === 'usuario' ? '#ec4899' : '#e2e8f0', color: tipoHijo === 'usuario' ? 'white' : '#334155', fontWeight: 600 }}>&lt;TarjetaEstudiante /&gt;</button>\n          <button onClick={() => setTipoHijo('orden')} style={{ border: 0, borderRadius: 5, padding: '2px 8px', fontSize: 10.5, cursor: 'pointer', background: tipoHijo === 'orden' ? '#ec4899' : '#e2e8f0', color: tipoHijo === 'orden' ? 'white' : '#334155', fontWeight: 600 }}>&lt;ResumenInscripcion /&gt;</button>\n        </div>\n      </div>\n      <div style={{ background: '#ffffff', border: '1.5px solid #cbd5e1', borderRadius: 8, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}>\n        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f172a', color: 'white', padding: '5px 10px' }}>\n          <h2 style={{ margin: 0, fontSize: 12, fontWeight: 700 }}>{titulo}</h2>\n          <span style={{ fontSize: 11, color: '#94a3b8' }}>✕</span>\n        </div>\n        <div style={{ padding: '8px 10px', background: '#f8fafc' }}>\n          <div style={{ fontSize: 9.5, color: '#64748b', marginBottom: 4, fontWeight: 600 }}>Contenedor de cuerpo &#123;children&#125;:</div>\n          {tipoHijo === 'usuario' ? (\n            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'white', border: '1px solid #e2e8f0', padding: '6px 8px', borderRadius: 6 }}>\n              <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#ec4899', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>A</div>\n              <div>\n                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#0f172a' }}>Maya López</div>\n                <div style={{ fontSize: 10, color: '#64748b' }}>maya@school.edu • Grado 3</div>\n              </div>\n            </div>\n          ) : (\n            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '6px 8px', borderRadius: 6 }}>\n              <span style={{ fontSize: 11, color: '#166534', fontWeight: 600 }}>🎨 Clase de Arte · Aula 102</span>\n              <span style={{ fontSize: 11.5, fontWeight: 700, color: '#15803d' }}>Lunes 9:00</span>\n            </div>\n          )}\n        </div>\n      </div>\n    </div>\n  );\n}",
      questionText: "El `Modal` de la app de la escuela debe envolver cualquier cosa: un formulario de inicio de sesión, una lista de clases o una foto. ¿Qué componente modal renderiza limpiamente contenido hijo dentro de su contenedor?",
      options: ['function Modal({ title, children }) {\n  return (\n    <div className="modal-backdrop">\n      <h2>{title}</h2>\n      <div className="modal-body">\n        {children}\n      </div>\n    </div>\n  );\n}', "function Modal({ title }) {\n  return <h2>{title}</h2>;\n}", "function Modal(children) {\n  return (\n    <div>\n      {children()}\n    </div>\n  );\n}", "const Modal = (content) => (\n  <div body={content} />\n);"],
      answer: 'function Modal({ title, children }) {\n  return (\n    <div className="modal-backdrop">\n      <h2>{title}</h2>\n      <div className="modal-body">\n        {children}\n      </div>\n    </div>\n  );\n}'
    }
  }, {
    group: "3",
    gameKey: "abort",
    title: "Cancelar una Solicitud al Desmontar el Componente",
    skill: "Usaste AbortController para cancelar una petición pendiente al desmontar el componente.",
    description: "Usa AbortController para detener una solicitud en curso durante la limpieza del efecto.",
    isFixBug: true,
    question: {
      questionText: "Corrige el efecto para cancelar la solicitud fetch si el componente se desmonta antes de recibir la respuesta:",
      starterCode: "useEffect(() => {\n  fetch('/api/horario')\n    .then((respuesta) => respuesta.json())\n    .then(setDatos);\n}, []);",
      answer: "useEffect(() => {\n  const controller = new AbortController();\n  fetch('/api/horario', { signal: controller.signal })\n    .then((respuesta) => respuesta.json())\n    .then(setDatos)\n    .catch((error) => {\n      if (error.name !== 'AbortError') throw error;\n    });\n  return () => controller.abort();\n}, []);",
      tests: ["Crea un AbortController", "Pasa controller.signal a fetch", "Llama controller.abort durante la limpieza"]
    }
  }, {
    group: "3",
    gameKey: "names",
    title: "Escritura de C\xF3digo: Filtrado y Transformaci\xF3n de Datos",
    skill: "Filtraste las tareas pendientes y usaste map para obtener sus nombres.",
    description: "Escribe una función que filtre las tareas pendientes y obtenga sus nombres.",
    isCode: true,
    question: {
      questionText: "La fachada está casi lista. Escribe una función `obtenerPendientes(tareas)` que filtre las tareas donde `estaLista` sea `false` y devuelva un arreglo con sus nombres:",
      starterCode: "function obtenerPendientes(tareas) {\n  // Filtra las tareas pendientes\n  // y después devuelve sus nombres.\n}",
      answer: "function obtenerPendientes(tareas) {\n  return tareas\n    .filter((tarea) => !tarea.estaLista)\n    .map((tarea) => tarea.nombre);\n}",
      tests: ["Excluye las tareas terminadas", "Devuelve un arreglo con los nombres"]
    }
  }, {
    group: "3",
    gameKey: "timer",
    title: "Temporizadores de Intervalo y Limpieza en useEffect",
    skill: "Combinaste setInterval con clearInterval para detener el temporizador al desmontar el componente.",
    description: "Comprende cómo devolver una función de limpieza desde useEffect para cancelar temporizadores y evitar fugas de memoria.",
    showPreview: true,
    isCodeCompletion: true,
    question: {
      questionText: "¿Qué implementación de `useEffect` inicia correctamente un temporizador de intervalo y lo limpia en la función de retorno?",
      previewCode: "function TimerWidget() {\n  const [segundos, setSegundos] = React.useState(0);\n  const [estaActivo, setEstaActivo] = React.useState(true);\n\n  React.useEffect(() => {\n    if (!estaActivo) return;\n    const intervalo = setInterval(() => {\n      setSegundos(s => s + 1);\n    }, 1000);\n    return () => clearInterval(intervalo);\n  }, [estaActivo]);\n\n  return (\n    <div style={{ padding: '8px 12px', textAlign: 'center', background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>\n      <div style={{ textAlign: 'left' }}>\n        <span style={{ fontSize: 18, fontWeight: 800, color: '#0f172a' }}>{segundos}s</span>\n        <p style={{ margin: 0, color: '#64748b', fontSize: 11 }}>Limpieza al desmontar</p>\n      </div>\n      <button\n        onClick={() => setEstaActivo(!estaActivo)}\n        style={{ padding: '6px 14px', background: estaActivo ? '#ef4444' : '#10b981', color: 'white', border: 'none', borderRadius: 7, cursor: 'pointer', fontWeight: 700, fontSize: 12, flexShrink: 0 }}\n      >\n        {estaActivo ? 'Pausar' : 'Reanudar'}\n      </button>\n    </div>\n  );\n}",
      options: ["useEffect(() => {\n  const timer = setInterval(() => {\n    setSegundos(s => s + 1);\n  }, 1000);\n  return () => clearInterval(timer);\n}, []);", "useEffect(() => {\n  setInterval(() => {\n    setSegundos(s => s + 1);\n  }, 1000);\n}, []);", "useEffect(() => {\n  const timer = setInterval(() => {\n    setSegundos(s => s + 1);\n  }, 1000);\n  clearInterval(timer);\n}, []);", "useEffect(() => {\n  return setInterval(() => {\n    setSegundos(s => s + 1);\n  }, 1000);\n}, []);"],
      answer: "useEffect(() => {\n  const timer = setInterval(() => {\n    setSegundos(s => s + 1);\n  }, 1000);\n  return () => clearInterval(timer);\n}, []);"
    }
  }, {
    group: "3",
    title: "Construye tu Aplicación",
    skill: "Combinaste diseño, eventos y estado para crear una interfaz interactiva en tu app.",
    isConversationReview: true,
    description: "Observa cómo tu app evoluciona de HTML semántico y CSS responsivo a una interfaz interactiva en React.",
    question: {
      questionText: "Tu app ya tiene una interfaz responsiva e interactiva. ¡Celebremos lo que cambió!",
      range: [58, 106]
    }
  }, {
    showPreview: true,
    group: "4",
    lab: "http",
    title: "Métodos HTTP y Acciones REST",
    skill: "Relacionaste los métodos HTTP con consultar, hacer, cambiar y cancelar pedidos de materiales.",
    description: "Relaciona los verbos HTTP principales con las operaciones CRUD de base de datos.",
    isMatchPairs: true,
    question: {
      previewCode: "function ClienteMetodosApiRest() {\n  const [metodo, setMetodo] = React.useState('GET');\n  const respuestas = {\n    GET: { estado: '200 OK', cuerpo: '[{ id: 1, nombre: \"Concreto\" }]' },\n    POST: { estado: '201 Created', cuerpo: '{ exito: true, id: 2 }' },\n    DELETE: { estado: '204 No Content', cuerpo: '(Recurso eliminado)' }\n  };\n  return (\n    <div style={{ padding: '6px 4px', fontFamily: 'system-ui, sans-serif' }}>\n      <div style={{ display: 'flex', gap: 5, marginBottom: 6 }}>\n        {['GET', 'POST', 'DELETE'].map(m => (\n          <button key={m} onClick={() => setMetodo(m)} style={{ flex: 1, border: 0, borderRadius: 5, padding: '4px', fontSize: 11, fontWeight: 700, cursor: 'pointer', background: metodo === m ? '#0f172a' : '#e2e8f0', color: metodo === m ? '#38bdf8' : '#334155' }}>{m} /api/pedidos</button>\n        ))}\n      </div>\n      <div style={{ background: '#0f172a', color: '#f8fafc', padding: '6px 10px', borderRadius: 7, fontFamily: 'monospace', fontSize: 11, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>\n        <span>{respuestas[metodo].cuerpo}</span>\n        <span style={{ color: '#10b981', fontWeight: 700 }}>{respuestas[metodo].estado}</span>\n      </div>\n    </div>\n  );\n}",
      questionText: "El equipo pide los materiales de la oficina con la API del proveedor. Puede consultar pedidos, hacer uno, cambiarlo o cancelarlo. Relaciona cada método de solicitud HTTP con su función principal en la API:",
      pairs: [{
        left: "`GET`",
        right: "Recuperar datos o leer recursos desde el servidor"
      }, {
        left: "`POST`",
        right: "Crear un nuevo recurso con un cuerpo de solicitud"
      }, {
        left: "`PUT` / `PATCH`",
        right: "Actualizar o modificar un recurso existente"
      }, {
        left: "`DELETE`",
        right: "Eliminar un recurso especificado de la base de datos"
      }],
      choices: ["Recuperar datos o leer recursos desde el servidor", "Crear un nuevo recurso con un cuerpo de solicitud", "Actualizar o modificar un recurso existente", "Eliminar un recurso especificado de la base de datos"],
      answer: {
        "`GET`": "Recuperar datos o leer recursos desde el servidor",
        "`POST`": "Crear un nuevo recurso con un cuerpo de solicitud",
        "`PUT` / `PATCH`": "Actualizar o modificar un recurso existente",
        "`DELETE`": "Eliminar un recurso especificado de la base de datos"
      }
    }
  }, {
    group: "4",
    lab: "status",
    title: "Respuesta Corta: C\xF3digo de Estado HTTP No Encontrado",
    skill: "Elegiste HTTP 404 para indicar al cliente que el aula solicitada no existe.",
    description: "Identifica el c\xF3digo de estado HTTP est\xE1ndar para recursos no encontrados.",
    isSingleLineText: true,
    question: {
      questionText: "`GET /api/aulas/999` pide a la oficina de la escuela un aula que no existe. ¿Qué código de estado HTTP de 3 dígitos indica que el recurso solicitado no fue encontrado en el servidor?",
      answer: "404"
    }
  }, {
    group: "4",
    gameKey: "asyncIO",
    title: "JavaScript Asíncrono y el Event Loop",
    skill: "Explicaste cómo Node.js sigue trabajando mientras espera a la red o a una base de datos.",
    description: "Comprende la E/S sin bloqueo y cómo se resuelven las promesas en JavaScript.",
    isMultipleChoice: true,
    question: {
      questionText: "Mientras Helo vuela por la siguiente pared, Mason sigue colocando la que ya está aquí. Node.js espera de una forma parecida. ¿Por qué utiliza E/S asíncrona y sin bloqueo para operaciones de red y base de datos?",
      options: ["Permite que JavaScript continúe trabajando mientras el entorno espera la E/S y después encola el callback o la continuación de la promesa.", "Hace que todas las operaciones de base de datos terminen al mismo tiempo y en cualquier orden.", "Garantiza que las solicitudes de red nunca fallen ni agoten su tiempo.", "Mueve cada función de JavaScript a su propio proceso del sistema operativo."],
      answer: "Permite que JavaScript continúe trabajando mientras el entorno espera la E/S y después encola el callback o la continuación de la promesa."
    }
  }, {
    group: "4",
    title: "Consumo de Promesas con Async / Await",
    skill: "Comprobaste el estado de la respuesta antes de leer y devolver los datos de la pieza.",
    description: "Ordena las líneas para obtener y parsear datos JSON de un endpoint de forma asíncrona.",
    isParsonsProblem: true,
    question: {
      questionText: "El techo de la oficina llega del proveedor, pieza por pieza. Ordena las líneas en una función asíncrona completa que obtiene una pieza:",
      lines: ["async function getPieza(id) {", "  const res = await fetch(`/piezas/${id}`);", "  if (!res.ok) throw new Error('Error');", "  const data = await res.json();", "  return data;", "}"],
      answer: ["async function getPieza(id) {", "  const res = await fetch(`/piezas/${id}`);", "  if (!res.ok) throw new Error('Error');", "  const data = await res.json();", "  return data;", "}"]
    }
  }, {
    group: "4",
    gameKey: "health",
    title: "Escritura de C\xF3digo: Ruta API de Verificaci\xF3n de Estado",
    skill: "Creaste una ruta de salud que devuelve HTTP 200 y un estado en JSON al monitor.",
    description: "Escribe una ruta GET en Express que responda con JSON de estado.",
    isCode: true,
    question: {
      questionText: "El monitor de disponibilidad de la escuela consulta `/api/health` cada minuto para saber si el servidor está activo. Escribe una función `registrarRutaSalud(app)` que registre una ruta GET en `/api/health` respondiendo con status 200 y JSON `{ status: 'healthy' }`:",
      starterCode: "function registrarRutaSalud(app) {\n  // Registra GET /api/health y\n  // devuelve la respuesta solicitada.\n}",
      answer: "function registrarRutaSalud(app) {\n  app.get('/api/health', (req, res) => {\n    res.status(200).json({\n      status: 'healthy'\n    });\n  });\n}",
      tests: ["Registra GET /api/health", "Responde con status 200 y JSON correcto"]
    }
  }, {
    group: "4",
    gameKey: "body",
    title: "Manejo del Cuerpo de Solicitudes y Cargas JSON",
    skill: "Leíste la inscripción en req.body y devolviste HTTP 201 al crear el registro.",
    description: "Extrae los datos entrantes y responde con el estado 201 Created.",
    isFillCodeBlanks: true,
    question: {
      questionText: "Completa el controlador POST que inscribe a un estudiante: parsea `req.body` y responde con estado 201:",
      template: "app.post(\"/api/estudiantes\", (req, res) => {\n  const datos = req.{{body}};\n  res.status({{201}}).json({\n    exito: true,\n    estudiante: datos\n  });\n});",
      blanks: [{
        key: "body",
        label: "Propiedad del cuerpo de solicitud",
        hint: "body"
      }, {
        key: "201",
        label: "Código de estado Creado",
        hint: "201"
      }],
      answer: {
        body: "body",
        201: "201"
      }
    }
  }, {
    group: "4",
    gameKey: "resolve",
    title: "Corrigiendo Promesa No Esperada en Ruta Asíncrona",
    skill: "Esperaste a que se resolviera la promesa de la base de datos antes de enviar la lista en JSON.",
    description: "Agrega el await faltante para no enviar promesas sin resolver en la respuesta.",
    isFixBug: true,
    question: {
      questionText: "Corrige el controlador asíncrono para esperar la consulta antes de enviar la lista de estudiantes en JSON:",
      starterCode: "app.get('/api/estudiantes', async (req, res) => {\n  const estudiantes = db.getEstudiantes();\n  res.json(estudiantes);\n});",
      answer: "app.get('/api/estudiantes', async (req, res) => {\n  const estudiantes = await db.getEstudiantes();\n  res.json(estudiantes);\n});",
      tests: ["Espera a db.getEstudiantes() antes de responder", "Envía los registros resueltos de estudiantes"]
    }
  }, {
    group: "4",
    gameKey: "async",
    title: "Refactorizando Callbacks Anidados a Async/Await",
    skill: "Sustituiste las funciones anidadas por await y devolviste la ventana desde una función asíncrona.",
    description: "Refactoriza callbacks a una función asíncrona moderna con async/await.",
    isRefactoringChallenge: true,
    question: {
      questionText: "El equipo necesita la ventana de la oficina del catálogo de piezas. Refactoriza la búsqueda basada en callbacks a una función moderna con `async`/`await`:",
      starterCode: "function obtenerVentana(id, callback) {\n  piezas.find(id, (err, pieza) => {\n    if (err) return callback(err);\n    callback(null, pieza);\n  });\n}",
      answer: "async function obtenerVentana(id) {\n  const pieza = await piezas.find(id);\n  return pieza;\n}",
      tests: ["Utiliza la sintaxis async/await", "Devuelve directamente la pieza resuelta"]
    }
  }, {
    group: "4",
    gameKey: "schema",
    title: "Respuesta Abierta: Arquitectura SQL vs NoSQL",
    skill: "Comparaste las tablas relacionales para las notas con los documentos flexibles para formularios de clubes.",
    description: "Compara tablas relacionales y bases de datos documentales.",
    isText: true,
    question: {
      questionText: "La escuela guarda las calificaciones en una tabla fija, pero los formularios de inscripción a clubes cambian cada periodo. Compara bases de datos relacionales (SQL) con bases de datos documentales (NoSQL) como Firestore. ¿En qué escenarios es preferible un esquema NoSQL flexible?"
    }
  }, {
    showPreview: true,
    group: "4",
    gameKey: "sql",
    title: "Mejor Implementación: Consultas Seguras a Base de Datos",
    skill: "Pasaste el correo como parámetro de la consulta para que la base de datos lo trate como dato.",
    description: "Selecciona la consulta parametrizada que previene inyecciones SQL.",
    isBestImplementation: true,
    question: {
      previewCode: "function SimuladorConsultasEnVivo() {\n  const [club, setRol] = React.useState('arte');\n  const estudiantes = [\n    { id: 1, nombre: 'Maya', club: 'arte' },\n    { id: 2, nombre: 'Sam', club: 'musica' },\n    { id: 3, nombre: 'Lena', club: 'arte' }\n  ];\n  const resultados = estudiantes.filter(u => u.club === club);\n\n  return (\n    <div style={{ padding: '6px 8px', fontFamily: 'system-ui, sans-serif' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>\n        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155' }}>Consulta Parametrizada por Club:</span>\n        <div style={{ display: 'flex', gap: 4 }}>\n          {['arte', 'musica'].map(r => (\n            <button key={r} onClick={() => setRol(r)} style={{ border: 0, borderRadius: 5, padding: '3px 8px', background: club === r ? '#ec4899' : '#e2e8f0', color: club === r ? 'white' : '#334155', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>{r}</button>\n          ))}\n        </div>\n      </div>\n      <div style={{ padding: '5px 8px', background: '#0f172a', color: '#38bdf8', borderRadius: 6, fontFamily: 'monospace', fontSize: 11, display: 'flex', justifyContent: 'space-between' }}>\n        <span>WHERE club = $1 [{club}]</span>\n        <span style={{ color: '#10b981' }}>{resultados.length} encontrados</span>\n      </div>\n    </div>\n  );\n}",
      questionText: "La oficina busca a un estudiante por el correo escrito en un formulario. ¿Qué implementación utiliza parámetros seguros para prevenir ataques de inyección SQL?",
      options: ["const resultado = await db.query(\n  'SELECT * FROM estudiantes WHERE correo = $1',\n  [correo]\n);", "const resultado = await db.query(\n  `SELECT * FROM estudiantes WHERE correo = '${correo}'`\n);", "const resultado = await db.query(\n  'SELECT * FROM estudiantes WHERE correo = ' + correo\n);", "const resultado = await db.query(\n  eval(`SELECT * FROM estudiantes WHERE correo = ${correo}`)\n);"],
      answer: "const resultado = await db.query(\n  'SELECT * FROM estudiantes WHERE correo = $1',\n  [correo]\n);"
    }
  }, {
    group: "4",
    lab: "token",
    title: "Flujo de Autenticación con JSON Web Tokens (JWT)",
    skill: "Seguiste el inicio de sesión desde la validación y la firma del JWT hasta la solicitud con Bearer.",
    description: "Ordena los pasos del ciclo de vida de autenticación basada en tokens.",
    isSelectOrder: true,
    question: {
      questionText: "Un estudiante inicia sesión en la app de la escuela y luego consulta su horario. Ordena los pasos cronológicos de este flujo de autenticación basado en tokens:",
      options: ["El cliente envía las credenciales a `/auth/login`", "El servidor valida las credenciales y firma un JWT", "El cliente almacena el token en memoria o almacenamiento seguro", "El cliente envía el token en el encabezado Authorization Bearer en las solicitudes API"],
      answer: ["El cliente envía las credenciales a `/auth/login`", "El servidor valida las credenciales y firma un JWT", "El cliente almacena el token en memoria o almacenamiento seguro", "El cliente envía el token en el encabezado Authorization Bearer en las solicitudes API"]
    }
  }, {
    showPreview: true,
    group: "4",
    gameKey: "relation",
    title: "Modelado de Relaciones en Bases de Datos",
    skill: "Vinculaste cada inscripción con un estudiante mediante una clave foránea.",
    description: "Identifica cómo se vinculan los registros padre e hijo en un modelo relacional.",
    isCodeCompletion: true,
    question: {
      previewCode: "function InspectorRelacionesBasesDatos() {\n  const [usuarioId, setUsuarioId] = React.useState(1);\n  const inscripciones = [\n    { id: 101, estudiante_id: 1, texto: 'Arte · Aula 102' },\n    { id: 102, estudiante_id: 2, texto: 'Música · Aula 201' },\n    { id: 103, estudiante_id: 1, texto: 'Ciencias · Aula 104' }\n  ];\n  const inscripcionesUsuario = inscripciones.filter(c => c.estudiante_id === usuarioId);\n  return (\n    <div style={{ padding: '6px 4px', fontFamily: 'system-ui, sans-serif' }}>\n      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>\n        <span style={{ fontSize: 11, fontWeight: 700, color: '#334155' }}>Clave Foránea (estudiantes.id = inscripciones.estudiante_id):</span>\n        <div style={{ display: 'flex', gap: 4 }}>\n          {[1, 2].map(id => (\n            <button key={id} onClick={() => setUsuarioId(id)} style={{ border: 0, borderRadius: 5, padding: '3px 8px', fontSize: 10.5, cursor: 'pointer', background: usuarioId === id ? '#ec4899' : '#e2e8f0', color: usuarioId === id ? 'white' : '#334155', fontWeight: 600 }}>Estudiante #{id}</button>\n          ))}\n        </div>\n      </div>\n      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>\n        {inscripcionesUsuario.map(c => (\n          <div key={c.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '4px 8px', borderRadius: 6, fontSize: 11, display: 'flex', justifyContent: 'space-between', color: '#0f172a' }}>\n            <span>📚 \"{c.texto}\"</span>\n            <span style={{ fontFamily: 'monospace', color: '#ec4899', fontSize: 10 }}>estudiante_id: {c.estudiante_id}</span>\n          </div>\n        ))}\n      </div>\n    </div>\n  );\n}",
      questionText: "¿Qué esquema vincula correctamente la tabla `inscripciones` con un estudiante en la tabla `estudiantes`?",
      options: ["CREATE TABLE inscripciones (\n  id SERIAL PRIMARY KEY,\n  curso TEXT,\n  estudiante_id INT REFERENCES estudiantes(id)\n);", "CREATE TABLE inscripciones (\n  id SERIAL PRIMARY KEY,\n  curso TEXT,\n  nombre_estudiante TEXT\n);", "CREATE TABLE inscripciones (\n  estudiantes JSON\n);", "CREATE TABLE inscripciones (\n  link TABLE estudiantes\n);"],
      answer: "CREATE TABLE inscripciones (\n  id SERIAL PRIMARY KEY,\n  curso TEXT,\n  estudiante_id INT REFERENCES estudiantes(id)\n);"
    }
  }, {
    group: "4",
    gameKey: "missing",
    title: "Corrigiendo Código de Estado en Respuesta de Error",
    skill: "Devolviste 404 cuando faltó el estudiante para que el cliente pueda distinguirlo de una búsqueda exitosa.",
    description: "Corrige el código HTTP para devolver 404 cuando un estudiante no existe.",
    isFixBug: true,
    question: {
      questionText: "Corrige el código de estado para devolver `404` cuando no se encuentre el estudiante:",
      starterCode: "app.get('/api/estudiantes/:id', async (req, res) => {\n  const estudiante = await db.find(req.params.id);\n  if (!estudiante) {\n    return res.status(200).json({\n      error: 'Estudiante no encontrado'\n    });\n  }\n  res.json(estudiante);\n});",
      answer: "app.get('/api/estudiantes/:id', async (req, res) => {\n  const estudiante = await db.find(req.params.id);\n  if (!estudiante) {\n    return res.status(404).json({\n      error: 'Estudiante no encontrado'\n    });\n  }\n  res.json(estudiante);\n});",
      tests: ["Devuelve estado 404 cuando estudiante es null", "Envía el mensaje de error correspondiente"]
    }
  }, {
    group: "4",
    gameKey: "secret",
    title: "Variables de Entorno en la Firma de JWT",
    skill: "Cargaste la clave de firma del JWT desde el entorno del servidor y la dejaste fuera del código fuente.",
    description: "Completa la referencia a la variable de entorno para firmar el token JWT.",
    isFillCodeBlanks: true,
    question: {
      questionText: "`generarToken` firma el pase de cada estudiante con una clave secreta. Completa la referencia a `process.env` para cargar la clave secreta dinámicamente sin dejarla en texto plano:",
      template: "function generarToken(estudiante) {\n  return jwt.sign(\n    estudiante,\n    {{process.env.JWT_SECRET}}\n  );\n}",
      blanks: [{
        key: "process.env.JWT_SECRET",
        hint: "Lee JWT_SECRET del entorno del servidor"
      }],
      answer: {
        "process.env.JWT_SECRET": "process.env.JWT_SECRET"
      }
    }
  }, {
    group: "4",
    gameKey: "verify",
    title: "Mejor Implementación: Middleware de Autenticación",
    skill: "Verificaste el token Bearer antes de pasar la solicitud a la ruta protegida.",
    description: "Selecciona el middleware de verificación de tokens más robusto en Express.",
    isBestImplementation: true,
    question: {
      questionText: "Solo los estudiantes con un token válido pueden abrir la API de registros. ¿Qué middleware valida correctamente los tokens Bearer del encabezado de autorización?",
      options: ["const authGuard = (req, res, next) => {\n  const token =\n    req.headers.authorization?.split(' ')[1];\n  if (!token) {\n    return res.status(401).json({\n      error: 'Unauthorized'\n    });\n  }\n  try {\n    req.user = jwt.verify(\n      token,\n      process.env.JWT_SECRET\n    );\n    next();\n  } catch (err) {\n    res.status(403).json({\n      error: 'Invalid token'\n    });\n  }\n};", "const authGuard = (req, res, next) => {\n  next();\n};", "const authGuard = (req, res, next) => {\n  if (req.url) next();\n};", "const authGuard = (req, res, next) => {\n  res.send(req.token);\n};"],
      answer: "const authGuard = (req, res, next) => {\n  const token =\n    req.headers.authorization?.split(' ')[1];\n  if (!token) {\n    return res.status(401).json({\n      error: 'Unauthorized'\n    });\n  }\n  try {\n    req.user = jwt.verify(\n      token,\n      process.env.JWT_SECRET\n    );\n    next();\n  } catch (err) {\n    res.status(403).json({\n      error: 'Invalid token'\n    });\n  }\n};"
    }
  }, {
    group: "4",
    title: "Canalización de Middleware en Express",
    skill: "Registraste el analizador JSON antes de las rutas para que puedan leer el cuerpo de la solicitud.",
    description: "Ordena las líneas para configurar middleware y rutas en Express.",
    isParsonsProblem: true,
    question: {
      questionText: "El servidor de la escuela debe interpretar el JSON de las solicitudes antes de ejecutar sus rutas. Ordena las líneas para configurar el middleware express.json antes de la ruta de la API:",
      lines: ["const app = express();", "app.use(express.json());", 'app.get("/api/salud", (req, res) => {', '  res.json({ estado: "saludable" });', "});", "app.listen(3000);"],
      answer: ["const app = express();", "app.use(express.json());", 'app.get("/api/salud", (req, res) => {', '  res.json({ estado: "saludable" });', "});", "app.listen(3000);"]
    }
  }, {
    group: "4",
    title: "Seguridad de APIs y Limitación de Tasa",
    skill: "Elegiste validación, límites de solicitudes, contraseñas con hash y sal, y HTTPS para proteger la API.",
    description: "Selecciona todas las medidas de seguridad críticas para servidores de producción.",
    isMultipleAnswerChoice: true,
    question: {
      questionText: "La API de la oficina de la escuela guarda contraseñas y calificaciones de estudiantes. Selecciona todas las mejores prácticas de seguridad para servidores API:",
      options: ["Sanitizar y validar toda la entrada entrante del usuario", "Implementar limitación de tasa para prevenir ataques de fuerza bruta", "Almacenar contraseñas usando hashes criptográficos con sal (p. ej. bcrypt)", "Usar HTTPS / TLS para cifrar todo el tráfico en tránsito", "Exponer credenciales de base de datos directamente en paquetes del cliente", "Deshabilitar comprobaciones CORS para todos los dominios con comodín `*`"],
      answer: ["Sanitizar y validar toda la entrada entrante del usuario", "Implementar limitación de tasa para prevenir ataques de fuerza bruta", "Almacenar contraseñas usando hashes criptográficos con sal (p. ej. bcrypt)", "Usar HTTPS / TLS para cifrar todo el tráfico en tránsito"]
    }
  }, {
    group: "4",
    gameKey: "catch",
    title: "Manejo de Errores en Rutas Asíncronas",
    skill: "Seguiste cómo catch convierte un fallo de la base de datos en una respuesta HTTP 500.",
    description: "Identifica la línea donde el bloque catch intercepta errores de base de datos.",
    isRelevantLine: true,
    question: {
      questionText: "Si la base de datos falla, `/api/estudiantes` debe responder con un error en lugar de tumbar el servidor de la escuela. Selecciona la línea donde el bloque catch intercepta errores para evitar caídas del servidor:",
      code: "app.get('/api/estudiantes', async (req, res) => {\n  try {\n    const estudiantes = await db.query(\n      'SELECT * FROM estudiantes'\n    );\n    res.json(estudiantes);\n  } catch (error) {\n    res.status(500).json({\n      error: 'Error en la base de datos'\n    });\n  }\n});",
      answer: 7
    }
  }, {
    group: "4",
    title: "Seguimiento de Código: Orden de Ejecución Asíncrona",
    skill: "Seguiste las llamadas síncronas, la microtarea de la promesa y el temporizador. Los paneles se cierran en el orden 1, 4, 3, 2.",
    description: "Rastrea microtareas asíncronas y llamadas síncronas en Node.js.",
    isCodeTracing: true,
    traceKey: "queue",
    question: {
      questionText: "La puerta tiene cuatro paneles y `cerrarPanel` cierra uno a la vez. Predice en qué orden se cierran:",
      code: "cerrarPanel(1);\n\nsetTimeout(() => {\n  cerrarPanel(2);\n}, 0);\n\nPromise.resolve().then(() => {\n  cerrarPanel(3);\n});\n\ncerrarPanel(4);",
      options: ["1, 4, 3, 2", "1, 2, 3, 4", "1, 3, 4, 2", "4, 3, 2, 1"],
      answer: "1, 4, 3, 2"
    }
  }, {
    group: "4",
    gameKey: "curl",
    title: "Práctica de Terminal: Pruebas de Endpoints con Curl",
    skill: "Usaste curl para probar la ruta de salud de la escuela con una solicitud GET.",
    description: "Ejecuta un comando para probar un endpoint desde la terminal.",
    isCode: true,
    isTerminal: true,
    question: {
      questionText: "En un terminal Bash, usa curl para realizar una solicitud GET a `https://school.example.com/api/health`"
    }
  }, {
    group: "4",
    gameKey: "origin",
    title: "Localizando Configuración de CORS",
    skill: "Ubicaste el ajuste CORS que permite al sitio de la escuela leer la respuesta en el navegador.",
    description: "Localiza la línea donde se configura el permiso de origen en CORS.",
    isRelevantLine: true,
    question: {
      questionText: "El sitio de la escuela debe poder leer las respuestas de la API de la oficina en el navegador. ¿Qué línea configura el origen permitido por CORS?",
      code: "const app = express();\nconst cors = require('cors');\napp.use(cors({ origin: 'https://school.example.com' }));\napp.listen(8080);",
      answer: 3
    }
  }, {
    group: "4",
    title: "Construye tu Aplicación",
    skill: "Conectaste tu app a un servidor y elegiste cómo proteger sus datos.",
    isConversationReview: true,
    description: "Observa cómo tu app obtiene rutas backend, datos persistentes, manejo de errores y autenticación.",
    question: {
      questionText: "Tu app ya puede comunicarse con un backend y proteger datos. ¡Agreguemos ese progreso al proyecto!",
      range: [108, 128]
    }
  }, {
    group: "5",
    gameKey: "platform",
    title: "Plataformas Serverless Gestionadas y sus Compromisos",
    skill: "Comparaste el mantenimiento que asume una plataforma administrada con sus precios y límites.",
    description: "Compara plataformas backend gestionadas con infraestructura aprovisionada por tu equipo.",
    isMultipleChoice: true,
    question: {
      questionText: "La app de la escuela necesita un hogar en internet. ¿Qué compromiso distingue mejor a una plataforma gestionada como Firebase o Supabase de operar tu propio VPS?",
      options: ["El proveedor gestiona gran parte del aprovisionamiento, escalado y parches, mientras la app acepta restricciones y precios específicos de la plataforma.", "Tu equipo obtiene control total del sistema operativo, pero debe configurar capacidad y parches manualmente.", "La plataforma puede alojar archivos estáticos, pero no ofrece autenticación ni bases de datos.", "La plataforma siempre cuesta menos que un VPS sin importar el nivel de tráfico."],
      answer: "El proveedor gestiona gran parte del aprovisionamiento, escalado y parches, mientras la app acepta restricciones y precios específicos de la plataforma."
    }
  }, {
    group: "5",
    gameKey: "config",
    title: "Escritura de C\xF3digo: Cargador de Variables de Entorno",
    skill: "Leíste los ajustes del entorno, definiste valores por defecto y convertiste el puerto en un número.",
    description: "Escribe una funci\xF3n auxiliar para extraer configuraci\xF3n de process.env con valores por defecto.",
    isCode: true,
    question: {
      questionText: "Conecta la base de datos de registros de la escuela. Escribe una función `obtenerConfigBD()` que extraiga `DB_HOST` y `DB_PORT` de `process.env` con valores por defecto (`'localhost'` y `5432`):",
      starterCode: "function obtenerConfigBD() {\n  // Lee DB_HOST y DB_PORT e incluye\n  // ambos valores por defecto.\n}",
      answer: "function obtenerConfigBD() {\n  return {\n    host: process.env.DB_HOST || 'localhost',\n    port: Number(process.env.DB_PORT) || 5432\n  };\n}",
      tests: ["Devuelve claves host y port", "Aplica valores por defecto si no existen las variables"]
    }
  }, {
    group: "5",
    title: "Respuesta Corta: Registro de Cambios en Git",
    skill: "Guardaste los cambios preparados en una versión local con git commit.",
    description: "Identifica el comando de Git para guardar una versi\xF3n en el historial.",
    isSingleLineText: true,
    question: {
      questionText: "Preparaste el código de los paneles solares con `git add solar.js`. ¿Qué comando de Git registra esa instantánea en el historial del repositorio con un mensaje descriptivo (ej. con la opción `-m`)?",
      answer: "git commit"
    }
  }, {
    group: "5",
    lab: "git",
    title: "Ciclo Diario de Desarrollo con Git",
    skill: "Revisaste y preparaste los cambios, creaste un commit y lo enviaste al repositorio remoto.",
    description: "Ordena las líneas para crear un commit y sincronizarlo con GitHub.",
    isParsonsProblem: true,
    question: {
      questionText: "El panel solar cuatro se activa cuando su código llega a GitHub. Ordena los comandos cronológicos de Git para preparar, confirmar y subir cambios:",
      lines: ["git status", "git add .", "git commit -m \"feat: conectar panel solar 4\"", "git push origin main"],
      answer: ["git status", "git add .", "git commit -m \"feat: conectar panel solar 4\"", "git push origin main"]
    }
  }, {
    group: "5",
    gameKey: "clone",
    title: "Práctica de Terminal: Clonar un Repositorio de GitHub",
    skill: "Usaste git clone para copiar un repositorio remoto y su historial a tu equipo.",
    description: "Clona un repositorio remoto en tu computadora desde la terminal.",
    isCode: true,
    isTerminal: true,
    question: {
      questionText: "En un entorno de terminal Bash, ingresa el comando para clonar `https://github.com/example/school-app.git`"
    }
  }, {
    group: "5",
    gameKey: "project",
    title: "Corrigiendo Configuración de Firebase Incompleta",
    skill: "Añadiste projectId para que Firebase identifique el proyecto de la escuela.",
    description: "Corrige el objeto de configuración de Firebase para incluir projectId.",
    isFixBug: true,
    question: {
      questionText: "Corrige la configuración de Firebase de la app escolar para incluir `projectId`:",
      starterCode: "const firebaseConfig = {\n  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,\n  authDomain: 'robe-school.firebaseapp.com'\n};\nconst app = initializeApp(firebaseConfig);",
      answer: "const firebaseConfig = {\n  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,\n  authDomain: 'robe-school.firebaseapp.com',\n  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID\n};\nconst app = initializeApp(firebaseConfig);",
      tests: ["Incluye projectId desde import.meta.env", "Pasa una configuración de cliente válida de Vite a initializeApp"]
    }
  }, {
    group: "5",
    gameKey: "modular",
    title: "Refactorizando a SDK Modular de Firebase v9",
    skill: "Actualizaste el documento de la campana con doc y updateDoc de la API modular de Firebase.",
    description: "Refactoriza llamadas heredadas de Firebase v8 a funciones modulares de v9.",
    isRefactoringChallenge: true,
    question: {
      questionText: "La campana suena cuando cambia su documento de Firestore, pero todavía usa la sintaxis antigua de Firebase. Refactoriza la llamada heredada a `firebase.firestore()` a la sintaxis modular v9:",
      starterCode: "function tocarCampana() {\n  return firebase\n    .firestore()\n    .doc('escuela/campana')\n    .update({ sonando: true });\n}",
      answer: "function tocarCampana() {\n  return updateDoc(doc(db, 'escuela/campana'), {\n    sonando: true\n  });\n}",
      tests: ["Utiliza updateDoc(doc(db, 'escuela/campana'), ...)", "Elimina la sintaxis de espacio de nombres heredada"]
    }
  }, {
    group: "5",
    lab: "auth",
    title: "Suscripción al Estado de Autenticación (onAuthStateChanged)",
    skill: "Usaste onAuthStateChanged para actualizar la pantalla cuando el estudiante inicia o cierra sesión.",
    description: "Mantén el estado del cliente sincronizado con el inicio/cierre de sesión.",
    isFillCodeBlanks: true,
    question: {
      questionText: "Completa el observador de sesión para que la app muestre quién inició sesión y borre el nombre al salir.",
      template: "const cancelar = {{onAuthStateChanged}}(\n  auth,\n  (estudianteActual) => {\n    {{setEstudiante}}(estudianteActual);\n  }\n);",
      blanks: [{
        key: "onAuthStateChanged",
        label: "Función observadora de Auth",
        hint: "onAuthStateChanged"
      }, {
        key: "setEstudiante",
        label: "Setter de estado en React",
        hint: "setEstudiante"
      }],
      answer: {
        onAuthStateChanged: "onAuthStateChanged",
        setEstudiante: "setEstudiante"
      }
    }
  }, {
    group: "5",
    lab: "stream",
    title: "Mejor Implementación: Suscripción en Tiempo Real a Firestore",
    skill: "Usaste onSnapshot para recibir avisos en vivo y desconectaste la escucha al desmontar el componente.",
    description: "Selecciona la implementación que se suscribe a Firestore y se limpia en el desmontaje.",
    isBestImplementation: true,
    question: {
      questionText: "Mantén en vivo los anuncios de la escuela. ¿Qué patrón de `useEffect` se suscribe a Firestore en tiempo real y cancela la suscripción al desmontar?",
      options: ["useEffect(() => {\n  const q = query(\n    collection(db, 'announcements'),\n    orderBy('createdAt')\n  );\n\n  const unsubscribe = onSnapshot(\n    q,\n    (snapshot) => {\n      setAnnouncements(\n        snapshot.docs.map((d) => ({\n          id: d.id,\n          ...d.data()\n        }))\n      );\n    }\n  );\n\n  return () => unsubscribe();\n}, []);", "useEffect(() => {\n  onSnapshot(\n    collection(db, 'announcements'),\n    (s) => setAnnouncements(s.docs)\n  );\n}, []);", "useEffect(() => {\n  const data = getDocs(\n    collection(db, 'announcements')\n  );\n  setAnnouncements(data);\n});", "useEffect(() => {\n  setInterval(\n    () => onSnapshot(db, setAnnouncements),\n    1000\n  );\n}, []);"],
      answer: "useEffect(() => {\n  const q = query(\n    collection(db, 'announcements'),\n    orderBy('createdAt')\n  );\n\n  const unsubscribe = onSnapshot(\n    q,\n    (snapshot) => {\n      setAnnouncements(\n        snapshot.docs.map((d) => ({\n          id: d.id,\n          ...d.data()\n        }))\n      );\n    }\n  );\n\n  return () => unsubscribe();\n}, []);"
    }
  }, {
    group: "5",
    lab: "rules",
    title: "Reglas de Seguridad en Cloud Firestore",
    skill: "Comprobaste la sesión y que el UID coincida con el ID del registro antes de permitir la lectura o escritura.",
    description: "Garantiza que los usuarios autenticados solo puedan leer y escribir su propio perfil.",
    isCodeCompletion: true,
    question: {
      questionText: "¿Qué regla de seguridad garantiza que los estudiantes con sesión iniciada solo lean y escriban su propio registro?",
      options: ["match /estudiantes/{estudianteId} {\n  allow read, write:\n    if request.auth != null &&\n       request.auth.uid == estudianteId;\n}", "match /estudiantes/{estudianteId} {\n  allow read, write: if true;\n}", "match /estudiantes/{estudianteId} {\n  allow read, write:\n    if request.time > 0;\n}", "match /estudiantes/{estudianteId} {\n  allow read: if false;\n  allow write: if false;\n}"],
      answer: "match /estudiantes/{estudianteId} {\n  allow read, write:\n    if request.auth != null &&\n       request.auth.uid == estudianteId;\n}"
    }
  }, {
    group: "5",
    gameKey: "private",
    title: "Respuesta Abierta: Seguridad de Secretos en el Frontend",
    skill: "Explicaste por qué cualquiera puede inspeccionar el código del cliente y por qué las claves privadas van en el servidor.",
    description: "Explica por qu\xE9 los secretos del servidor nunca deben incluirse en el c\xF3digo cliente.",
    isText: true,
    question: {
      questionText: "La app de la escuela es pública, pero sus claves privadas deben quedar ocultas. ¿Por qué es peligroso incluir claves privadas de API, credenciales de base de datos o tokens secretos dentro del código frontend o variables de entorno del cliente?"
    }
  }, {
    group: "5",
    gameKey: "vite",
    title: "Mejor Implementación: Variables de Entorno en el Cliente",
    skill: "Leíste la configuración pública con import.meta.env. Vite incluye los valores VITE_ en el código del cliente.",
    description: "Lee correctamente la configuración pública de Firebase en una aplicación Vite.",
    isBestImplementation: true,
    question: {
      questionText: "¿Qué fragmento lee correctamente la configuración pública de Firebase en Vite, donde los valores `VITE_*` se incluyen en el bundle y son visibles?",
      options: ["const firebaseConfig = {\n  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,\n  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID\n};", "const firebaseConfig = {\n  apiKey: process.env.SECRET_PRIVATE_KEY\n};", "const firebaseConfig = window.env;", "const firebaseConfig = {\n  apiKey: document.cookie\n};"],
      answer: "const firebaseConfig = {\n  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,\n  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID\n};"
    }
  }, {
    group: "5",
    gameKey: "popup",
    title: "Localizando Error de Cancelación de Inicio de Sesión",
    skill: "Ubicaste el aviso de catch que registra el fallo de inicio de sesión al cerrar la ventana.",
    description: "Identifica la línea donde el bloque catch intercepta cuando el usuario cierra la ventana de login.",
    isRelevantLine: true,
    question: {
      questionText: "Selecciona la línea que registra el error de la ventana emergente dentro del bloque catch.",
      code: "const handleLogin = async () => {\n  try {\n    await signInWithPopup(auth, provider);\n  } catch (error) {\n    console.warn('Inicio de sesión cancelado:', error.message);\n  }\n};",
      answer: 5
    }
  }, {
    group: "5",
    title: "Acciones de Ramas y Colaboraci\xF3n en Git",
    skill: "Relacionaste los comandos de Git con crear, fusionar, borrar y sincronizar ramas.",
    description: "Relaciona comandos de gesti\xF3n de ramas en Git con sus operaciones.",
    isMatchPairs: true,
    question: {
      questionText: "Construye el tablero de avisos en su propia rama: relaciona cada comando de flujo de ramas en Git con su operación exacta:",
      pairs: [{
        left: "`git checkout -b tablero-avisos`",
        right: "Crea y cambia a una nueva rama de funcionalidad"
      }, {
        left: "`git merge tablero-avisos`",
        right: "Combina los commits de la rama en la rama actual"
      }, {
        left: "`git branch -d tablero-avisos`",
        right: "Elimina una rama local que ya fue fusionada"
      }, {
        left: "`git pull origin main`",
        right: "Descarga y combina los \xFAltimos cambios remotos"
      }],
      answer: {
        "`git checkout -b tablero-avisos`": "Crea y cambia a una nueva rama de funcionalidad",
        "`git merge tablero-avisos`": "Combina los commits de la rama en la rama actual",
        "`git branch -d tablero-avisos`": "Elimina una rama local que ya fue fusionada",
        "`git pull origin main`": "Descarga y combina los \xFAltimos cambios remotos"
      }
    }
  }, {
    group: "5",
    lab: "cleanup",
    title: "Corrigiendo Fuga de Memoria en Escuchador de Auth",
    skill: "Devolviste la función de limpieza para que React desconecte la escucha de sesión al desmontar el componente.",
    description: "Devuelve la función de limpieza desde useEffect para detener el listener al desmontar.",
    isFixBug: true,
    question: {
      questionText: "Corrige el hook `useEffect` para limpiar el escuchador de auth al desmontar:",
      starterCode: "useEffect(() => {\n  const unsubscribe = onAuthStateChanged(\n    auth,\n    setEstudiante\n  );\n}, []);",
      answer: "useEffect(() => {\n  const unsubscribe = onAuthStateChanged(auth, setEstudiante);\n  return () => unsubscribe();\n}, []);",
      tests: ["Devuelve función de limpieza () => unsubscribe()", "Evita fugas de memoria al desmontar"]
    }
  }, {
    group: "5",
    gameKey: "dev",
    title: "Práctica de Terminal: Iniciar Servidor de Desarrollo Local",
    skill: "Usaste npm run dev para iniciar la app de la escuela en tu equipo y probar cambios.",
    description: "Inicia el servidor local de desarrollo utilizando npm run dev.",
    isCode: true,
    isTerminal: true,
    question: {
      questionText: "En un terminal Bash, ingresa el comando para iniciar el servidor de desarrollo local usando npm"
    }
  }, {
    group: "5",
    lab: "deploy",
    title: "Fases del Pipeline de Despliegue CI/CD",
    skill: "Ordenaste las etapas para que las pruebas pasen antes de compilar y publicar la app.",
    description: "Ordena las fases automatizadas estándar de Integración y Despliegue Continuos.",
    isSelectOrder: true,
    question: {
      questionText: "Ordena cronológicamente las fases de un pipeline CI/CD automatizado:",
      options: ["El desarrollador sube un commit a GitHub", "El pipeline de CI ejecuta la suite de pruebas automatizadas", "La herramienta de compilación genera el paquete optimizado de producción", "El pipeline de CD despliega los artefactos en el CDN global"],
      answer: ["El desarrollador sube un commit a GitHub", "El pipeline de CI ejecuta la suite de pruebas automatizadas", "La herramienta de compilación genera el paquete optimizado de producción", "El pipeline de CD despliega los artefactos en el CDN global"]
    }
  }, {
    group: "5",
    gameKey: "service",
    title: "Refactorizando Llamadas de Firebase a Capa de Servicios",
    skill: "Moviste las escrituras de Firestore a crearAviso para que cada pantalla pueda reutilizar el servicio.",
    description: "Extrae operaciones de base de datos en una función de servicio reutilizable.",
    isRefactoringChallenge: true,
    question: {
      questionText: "Reúne todas las escrituras en el tablero de avisos de la clase. Refactoriza la escritura en Firestore en una función de servicio `crearAviso` aislada:",
      starterCode: "function handleGuardar(texto) {\n  addDoc(\n    collection(db, 'avisos'),\n    { texto, fecha: Date.now() }\n  );\n}",
      answer: "export const crearAviso = (texto) => {\n  return addDoc(\n    collection(db, 'avisos'),\n    { texto, fecha: Date.now() }\n  );\n};",
      tests: ["Exporta la función independiente crearAviso", "Devuelve la promesa de addDoc"]
    }
  }, {
    group: "5",
    title: "Monitoreo en Producción y Reporte de Errores",
    skill: "Combinaste errores de JavaScript, latencia de la API, Web Vitals y métricas de la base de datos para detectar fallos y páginas lentas.",
    description: "Selecciona las métricas clave para supervisar aplicaciones web en vivo.",
    isMultipleAnswerChoice: true,
    question: {
      questionText: "La app de la escuela se publica el día de apertura y quieres una alerta antes de que alguien encuentre errores o páginas lentas. Selecciona todas las métricas y herramientas vitales para monitorear aplicaciones web en producción:",
      options: ["Rastreo de errores en tiempo real en el cliente JS (p. ej. Sentry)", "Latencia de API y percentiles de tiempo de respuesta (p95 / p99)", "Core Web Vitals y Largest Contentful Paint (LCP)", "Cuotas de lectura/escritura en base de datos y tiempos de consulta", "Temperatura física de la pantalla del usuario"],
      answer: ["Rastreo de errores en tiempo real en el cliente JS (p. ej. Sentry)", "Latencia de API y percentiles de tiempo de respuesta (p95 / p99)", "Core Web Vitals y Largest Contentful Paint (LCP)", "Cuotas de lectura/escritura en base de datos y tiempos de consulta"]
    }
  }, {
    group: "5",
    title: "Seguimiento de Código: Flujo Completo de Auth y Consultas",
    skill: "Seguiste las tres comprobaciones. La sesión está activa, el docente está verificado y es dueño del registro, así que puede editarlo.",
    description: "Rastrea la verificación de sesión antes de consultar documentos protegidos.",
    isCodeTracing: true,
    traceKey: "owner",
    question: {
      questionText: "¿Puede este docente editar las calificaciones? Predice el resultado de autorización después de comprobar autenticación, verificación y propiedad de las calificaciones:",
      code: "const docente = { uid: 't1', verificado: true };\nconst propietarioCalificaciones = 't1';\nconst puedeEditar = Boolean(\n  docente &&\n  docente.verificado &&\n  docente.uid === propietarioCalificaciones\n);\nconsole.log(\n  puedeEditar ? 'Edición permitida' : 'Edición bloqueada'\n);",
      options: ["Edición permitida", "Edición bloqueada", "Invitado - false", "undefined"],
      answer: "Edición permitida"
    }
  }, {
    group: "5",
    title: "Construye tu Aplicación",
    skill: "Integraste la interfaz, los datos, los permisos y el plan de despliegue para publicar tu app.",
    isConversationReview: true,
    description: "Celebra cómo tu app creció desde una idea hasta convertirse en un proyecto full-stack conectado y listo para publicar.",
    question: {
      questionText: "Tu proyecto alcanzó su hito de publicación. ¡Celebremos todo el recorrido!",
      range: [130, 149]
    }
  }]
};
export const loot = buildCourseLoot(steps);

// Tutorial-only loot meter for the Python track
export const pythonLoot = [{},
// 0 – Introduction placeholder (no monetary movement yet)

// 1 – Understanding Coding
{
  monetaryValue: 0,
  "py-en": "Pure theory—no immediate billable skill."
},
// 2 – Sequence of Program Execution
{
  monetaryValue: 0,
  "py-en": "Execution-flow insight is still unpaid groundwork."
},
// 3 – Introduction to Variables
{
  monetaryValue: 125,
  "py-en": "Variable basics open tiny scripting gigs (~$125)."
},
// 4 – Understanding List Declarations
{
  monetaryValue: 250,
  "py-en": "List handling enables simple automation scripts."
},
// 5 – Variable Assignment in Python
{
  monetaryValue: 250,
  "py-en": "Confident assignment lets you edit configs safely."
},
// 6 – Understanding Data Types
{
  monetaryValue: 300,
  "py-en": "Type awareness prevents bugs—marketable skill bump."
},
// 7 – Purpose of Variables
{
  monetaryValue: 300,
  "py-en": "Explaining variable intent shows code clarity to employers."
},
// 8 – Bash Terminal Practice: Changing Directories
{
  monetaryValue: 375,
  "py-en": "CLI navigation preps you for junior DevOps chores."
},
// 9 – Review With AI Conversation (optional)
{
  monetaryValue: 375,
  "py-en": "Conversation recap cements knowledge—earnings hold steady."
}, /* 1 */{
  monetaryValue: 375,
  "py-en": "Primitive-type fluency lands basic data-cleanup gigs."
}, /* 2 */{
  monetaryValue: 425,
  "py-en": "Function workflow qualifies you for tiny utility scripts."
}, /* 3 */{
  monetaryValue: 500,
  "py-en": "Authoring functions opens low-stakes automation work."
}, /* 4 */{
  monetaryValue: 500,
  "py-en": "Explaining functions shows architectural awareness."
}, /* 5 */{
  monetaryValue: 625,
  "py-en": "Branching logic unlocks decision-making code tasks."
}, /* 6 */{
  monetaryValue: 750,
  "py-en": "Flow-control precision reduces QA time for small apps."
}, /* 7 */{
  monetaryValue: 875,
  "py-en": "Hands-on conditionals prove practical coding ability."
}, /* 8 */{
  monetaryValue: 1000,
  "py-en": "Operator insight tightens code correctness."
}, /* 9 */{
  monetaryValue: 1000,
  "py-en": "Applying conditionals to business logic adds value."
}, /*10 */{
  monetaryValue: 1125,
  "py-en": "CLI help skills prep you for DevOps workflows."
}, /*11 */{
  monetaryValue: 1250,
  "py-en": "Loop mastery automates repetitive data tasks."
}, /*12 */{
  monetaryValue: 1375,
  "py-en": "Understanding loop order trims runtime errors."
}, /*13 */{
  monetaryValue: 1500,
  "py-en": "Writing loops nets entry-level data-wrangling jobs."
}, /*14 */{
  monetaryValue: 1500,
  "py-en": "Articulating loop use cases shows system thinking."
}, /*15 */{
  monetaryValue: 1625,
  "py-en": "List methods speed up ETL and small-scale tooling."
}, /*16 */{
  monetaryValue: 1750,
  "py-en": "Sequencing list ops improves data-pipeline quality."
}, /*17 */{
  monetaryValue: 1875,
  "py-en": "Fluent list manipulation boosts productivity rates."
}, /*18 */{
  monetaryValue: 1875,
  "py-en": "Mapping list use cases to products signals insight."
}, /*19 */{
  monetaryValue: 2000,
  "py-en": "Directory commands add deploy-script credibility."
}, /*20 */{
  monetaryValue: 2250,
  "py-en": "Predicting complex output shows mental-model mastery."
}, /*21 */{
  monetaryValue: 2250,
  "py-en": "AI recap consolidates gains—value steadies here."
}, {
  monetaryValue: 2500,
  "py-en": "Basic OOP concepts spark entry-level maintenance gigs."
}, {
  monetaryValue: 3750,
  "py-en": "Constructor mastery scaffolds clean, reusable classes."
}, {
  monetaryValue: 3875,
  "py-en": "Articulating __init__ shows design-pattern awareness."
}, {
  monetaryValue: 4250,
  "py-en": "Instance creation enables API-client & SDK tasks."
}, {
  monetaryValue: 4500,
  "py-en": "Methods demonstrate behavior encapsulation."
}, {
  monetaryValue: 4625,
  "py-en": "Proper self usage signals readiness for code reviews."
}, {
  monetaryValue: 4750,
  "py-en": "Attribute modeling improves data-layer flexibility."
}, {
  monetaryValue: 4875,
  "py-en": "Safe property access reduces production-bug risk."
}, {
  monetaryValue: 5000,
  "py-en": "Confident attribute updates unlock CRUD feature work."
}, {
  monetaryValue: 6000,
  "py-en": "Inheritance insight opens framework customization."
}, {
  monetaryValue: 6750,
  "py-en": "Subclassing skills qualify you for component libraries."
}, {
  monetaryValue: 7500,
  "py-en": "Polymorphic overrides raise solid junior-dev salaries."
}, {
  monetaryValue: 7625,
  "py-en": "Encapsulation theory guards data integrity."
}, {
  monetaryValue: 8250,
  "py-en": "Getters/setters show production-ready design."
}, {
  monetaryValue: 8250,
  "py-en": "Terminology locked in—value holds steady."
}, {
  monetaryValue: 9500,
  "py-en": "Capstone project proves deliverable-ready OOP skills."
}, {
  monetaryValue: 9500,
  "py-en": "Shell output practice reinforces value—no bump."
}, {
  monetaryValue: 9500,
  "py-en": "AI recap solidifies OOP foundation—earnings level off."
}, {
  monetaryValue: 20000,
  "py-en": "React component basics expand full-stack horizons."
}, {
  monetaryValue: 21000,
  "py-en": "Props & state boost UI salary potential."
}, {
  monetaryValue: 22000,
  "py-en": "State-driven rendering marks you as front-end capable."
}, {
  monetaryValue: 23000,
  "py-en": "Building a component proves hands-on UI delivery."
}, {
  monetaryValue: 24000,
  "py-en": "Event handling shows interactive UI chops."
}, {
  monetaryValue: 25000,
  "py-en": "useState mastery qualifies you for junior React roles."
}, {
  monetaryValue: 26000,
  "py-en": "Prop passing skills enhance component reusability."
}, {
  monetaryValue: 27000,
  "py-en": "Dynamic props implementation sharpens architecture."
}, {
  monetaryValue: 28000,
  "py-en": "Distinguishing props vs state signals design maturity."
}, {
  monetaryValue: 29000,
  "py-en": "CLI file ops prep build-workflow automation."
}, {
  monetaryValue: 30000,
  "py-en": "Styling components showcases product-ready polish."
}, {
  monetaryValue: 31000,
  "py-en": "Flexbox layout fluency speeds responsive design."
}, {
  monetaryValue: 32000,
  "py-en": "Lifting state enables multi-component orchestration."
}, {
  monetaryValue: 33000,
  "py-en": "useEffect usage signals side-effect competence."
}, {
  monetaryValue: 34000,
  "py-en": "Lifecycle awareness supports performance tuning."
}, {
  monetaryValue: 35000,
  "py-en": "Async data fetching demonstrates API integration."
}, {
  monetaryValue: 37500,
  "py-en": "Complete Tweet app exhibits full-stack delivery."
}, {
  monetaryValue: 40000,
  "py-en": "Project setup mastery shows dev-environment autonomy."
}, {
  monetaryValue: 42500,
  "py-en": "Vite workflow accelerates modern build pipelines."
}, {
  monetaryValue: 45000,
  "py-en": "Comprehensive review cements senior-track value."
}, /* 1 */{
  monetaryValue: 46000,
  "py-en": "Backend fundamentals introduce server-side logic know-how."
}, /* 2 */{
  monetaryValue: 48000,
  "py-en": "Spotting core duties sharpens your roadmap to employment."
}, /* 3 */{
  monetaryValue: 50000,
  "py-en": "Multi-responsibility insight boosts junior-dev readiness."
}, /* 4 */{
  monetaryValue: 51000,
  "py-en": "Terminal fluency powers everyday backend tasks."
}, /* 5 */{
  monetaryValue: 52000,
  "py-en": "Upgrading pip keeps environments modern and secure."
}, /* 6 */{
  monetaryValue: 53000,
  "py-en": "Package installs unlock framework experimentation."
}, /* 7 */{
  monetaryValue: 54000,
  "py-en": "Auth terminology safeguards future user data."
}, /* 8 */{
  monetaryValue: 55000,
  "py-en": "Database-type literacy guides sound architecture choices."
}, /* 9 */{
  monetaryValue: 56000,
  "py-en": "PostgreSQL connection skills impress hiring managers."
}, /*10*/{
  monetaryValue: 57000,
  "py-en": "Django bootstrap showcases rapid project setup."
}, /*11*/{
  monetaryValue: 59000,
  "py-en": "Data-storage best practices prove reliability mindset."
}, /*12*/{
  monetaryValue: 61000,
  "py-en": "SQLAlchemy CRUD shows ORM proficiency in action."
}, /*13*/{
  monetaryValue: 62000,
  "py-en": "User-lookup code demonstrates practical DB use."
}, /*14*/{
  monetaryValue: 63000,
  "py-en": "Secure queries highlight credential-handling care."
}, /*15*/{
  monetaryValue: 64000,
  "py-en": "JWT flow maps modern authentication pipelines."
}, /*16*/{
  monetaryValue: 65000,
  "py-en": "OAuth know-how enables third-party sign-ins."
}, /*17*/{
  monetaryValue: 66000,
  "py-en": "Environment variables keep secrets safe in code."
}, /*18*/{
  monetaryValue: 67000,
  "py-en": "Model relationships design scalable data schemas."
}, /*19*/{
  monetaryValue: 68000,
  "py-en": "REST method insight preps you for API work."
}, /*20*/{
  monetaryValue: 69000,
  "py-en": "Building a JWT system shows end-to-end security chops."
}, /*21*/{
  monetaryValue: 70000,
  "py-en": "Deploying with Gunicorn caps senior-track salary bands."
}, /*22 – Review (optional)*/{
  monetaryValue: 70000,
  "py-en": "AI recap locks in knowledge—value plateaus here."
}, /* 1  */{
  monetaryValue: 75000,
  "py-en": "Serverless benefits raise your market ceiling immediately."
}, /* 2  */{
  monetaryValue: 76000,
  "py-en": "VSCode workflow fluency boosts day-one productivity value."
}, /* 3  */{
  monetaryValue: 77000,
  "py-en": "Node + npm installs unlock cross-stack tooling jobs."
}, /* 4  */{
  monetaryValue: 78000,
  "py-en": "Dependency installs prove environment-setup competence."
}, /* 5  */{
  monetaryValue: 79000,
  "py-en": "Firebase CLI install shows command-line confidence."
}, /* 6  */{
  monetaryValue: 81000,
  "py-en": "Project init demonstrates cloud project bootstrapping."
}, /* 7  */{
  monetaryValue: 83000,
  "py-en": "Choosing services reveals solution-architecture judgment."
}, /* 8  */{
  monetaryValue: 86000,
  "py-en": "Admin-SDK config signals secure credential handling."
}, /* 9  */{
  monetaryValue: 88000,
  "py-en": "Firestore client setup proves NoSQL ready-for-prod skill."
}, /* 10 */{
  monetaryValue: 90000,
  "py-en": "Auth concepts mark you as user-management capable."
}, /* 11 */{
  monetaryValue: 92000,
  "py-en": "Programmatic user-creation meets SaaS onboarding needs."
}, /* 12 */{
  monetaryValue: 94000,
  "py-en": "ID-token verification shows secure session handling."
}, /* 13 */{
  monetaryValue: 97000,
  "py-en": "CRUD mastery enables full data-layer ownership."
}, /* 14 */{
  monetaryValue: 100000,
  "py-en": "Cloud Functions coding pushes you into six-figure tier."
}, /* 15 */{
  monetaryValue: 103000,
  "py-en": "Local emulation shortens dev cycles—high ROI for teams."
}, /* 16 */{
  monetaryValue: 108000,
  "py-en": "Production deploy proficiency justifies senior rates."
}, /* 17 */{
  monetaryValue: 110000,
  "py-en": "Storage uploads add scalable asset-handling expertise."
}, /* 18 */{
  monetaryValue: 112000,
  "py-en": "Security-rules insight protects data at enterprise scale."
}, /* 19 */{
  monetaryValue: 115000,
  "py-en": "Monitoring & analytics drive performance optimization value."
}, /* 20 */{
  monetaryValue: 118000,
  "py-en": "Extension know-how speeds feature delivery for clients."
}, /* 21 – Review */{
  monetaryValue: 120000,
  "py-en": "Comprehensive review crowns you at senior-full-stack tier."
}];

// Swift Tutorial loot meter
export const swiftLoot = [{},
// 0 – Introduction placeholder (no monetary movement)

// 1 – Understanding Coding
{
  monetaryValue: 0,
  "swift-en": "Pure theory—no immediate billable skill."
},
// 2 – Sequence of Program Execution
{
  monetaryValue: 0,
  "swift-en": "Execution-flow insight is still unpaid groundwork."
},
// 3 – Introduction to Variables
{
  monetaryValue: 125,
  "swift-en": "Variable basics open tiny scripting gigs (~$125)."
},
// 4 – Understanding List (Array) Declarations
{
  monetaryValue: 250,
  "swift-en": "Array handling enables simple automation scripts."
},
// 5 – Variable Assignment in Swift
{
  monetaryValue: 250,
  "swift-en": "Confident assignment lets you tweak configs safely."
},
// 6 – Understanding Data Types
{
  monetaryValue: 300,
  "swift-en": "Type awareness prevents bugs—marketable skill bump."
},
// 7 – Purpose of Variables
{
  monetaryValue: 300,
  "swift-en": "Explaining variable intent shows code clarity to employers."
},
// 8 – Bash Terminal Practice: cd
{
  monetaryValue: 375,
  "swift-en": "CLI navigation preps you for junior DevOps chores."
},
// 9 – Review With AI Conversation (optional)
{
  monetaryValue: 375,
  "swift-en": "Conversation recap cements knowledge—earnings hold steady."
},
// 1 – Data Types in Programming
{
  monetaryValue: 375,
  "swift-en": "Primitive-type fluency lands basic data-cleanup gigs."
},
// 2 – Steps to Create a Function
{
  monetaryValue: 425,
  "swift-en": "Function workflow qualifies you for tiny utility scripts."
},
// 3 – Writing a Simple Function
{
  monetaryValue: 500,
  "swift-en": "Authoring functions opens low-stakes automation work."
},
// 4 – Functions in Programming (concept question)
{
  monetaryValue: 500,
  "swift-en": "Explaining functions shows architectural awareness."
},
// 5 – Conditional Statements
{
  monetaryValue: 625,
  "swift-en": "Branching logic unlocks decision-making code tasks."
},
// 6 – Order of Conditional Checks
{
  monetaryValue: 750,
  "swift-en": "Flow-control precision reduces QA time for small apps."
},
// 7 – Implementing Conditional Logic
{
  monetaryValue: 875,
  "swift-en": "Hands-on conditionals prove practical coding ability."
},
// 8 – Logical Operator (single-line answer)
{
  monetaryValue: 1000,
  "swift-en": "Operator insight tightens code correctness."
},
// 9 – Real-world Use of Conditionals
{
  monetaryValue: 1000,
  "swift-en": "Applying conditionals to business logic adds value."
},
// 10 – Terminal Practice: help
{
  monetaryValue: 1125,
  "swift-en": "CLI help skills prep you for DevOps workflows."
},
// 11 – Loops in Programming
{
  monetaryValue: 1250,
  "swift-en": "Loop mastery automates repetitive data tasks."
},
// 12 – Sequence of Loop Execution
{
  monetaryValue: 1375,
  "swift-en": "Understanding loop order trims runtime errors."
},
// 13 – Creating a Loop (code)
{
  monetaryValue: 1500,
  "swift-en": "Writing loops nets entry-level data-wrangling jobs."
},
// 14 – Applications of Loops (text)
{
  monetaryValue: 1500,
  "swift-en": "Articulating loop use cases shows system thinking."
},
// 15 – Arrays in Swift (methods quiz)
{
  monetaryValue: 1625,
  "swift-en": "Array methods speed up ETL and small-scale tooling."
},
// 16 – Order of Array Operations
{
  monetaryValue: 1750,
  "swift-en": "Sequencing array ops improves data-pipeline quality."
},
// 17 – Manipulating Arrays (code)
{
  monetaryValue: 1875,
  "swift-en": "Fluent array manipulation boosts productivity rates."
},
// 18 – Use Cases for Arrays (text)
{
  monetaryValue: 1875,
  "swift-en": "Mapping array use cases to apps signals insight."
},
// 19 – Terminal Practice: mkdir
{
  monetaryValue: 2000,
  "swift-en": "Directory commands add deploy-script credibility."
},
// 20 – Advanced Coding Output (array comprehension logic)
{
  monetaryValue: 2250,
  "swift-en": "Predicting complex output shows mental-model mastery."
},
// 21 – Review With AI Conversation (optional)
{
  monetaryValue: 2250,
  "swift-en": "AI recap consolidates gains—value steadies here."
} /* 1 – Introduction to Objects */, {
  monetaryValue: 2500,
  "swift-en": "Object basics spark entry-level MVC maintenance gigs."
} /* 2 – Understanding the init Method */, {
  monetaryValue: 3750,
  "swift-en": "init mastery scaffolds reusable Swift classes."
} /* 3 – Purpose of the init Method */, {
  monetaryValue: 3875,
  "swift-en": "Explaining init shows design-pattern awareness."
} /* 4 – Creating an Instance of a Class */, {
  monetaryValue: 4250,
  "swift-en": "Instantiating objects enables model-layer tasks."
} /* 5 – Declaring a Method in a Class */, {
  monetaryValue: 4500,
  "swift-en": "Custom methods demonstrate behavior encapsulation."
} /* 6 – Using self Correctly */, {
  monetaryValue: 4625,
  "swift-en": "Proper use of self signals context mastery."
} /* 7 – Adding Properties to an Object */, {
  monetaryValue: 4750,
  "swift-en": "Property modeling improves data flexibility."
} /* 8 – Accessing & Modifying Properties */, {
  monetaryValue: 4875,
  "swift-en": "Safe property access reduces runtime errors."
} /* 9 – Modifying Object Properties */, {
  monetaryValue: 5000,
  "swift-en": "Dynamic updates unlock CRUD feature work."
} /* 10 – Understanding Inheritance */, {
  monetaryValue: 6000,
  "swift-en": "Inheritance insight opens framework customization."
} /* 11 – Implementing Inheritance */, {
  monetaryValue: 6750,
  "swift-en": "Subclassing skills qualify you for SDK extensions."
} /* 12 – Overriding Methods */, {
  monetaryValue: 7500,
  "swift-en": "Polymorphic overrides elevate junior-dev salaries."
} /* 13 – Understanding Encapsulation */, {
  monetaryValue: 7625,
  "swift-en": "Encapsulation theory guards state integrity."
} /* 14 – Implementing Encapsulation */, {
  monetaryValue: 8250,
  "swift-en": "Computed properties show production-ready design."
} /* 15 – Encapsulation Concept (one-word recall) */, {
  monetaryValue: 8250,
  "swift-en": "Term recall keeps value steady here."
} /* 16 – Combining Concepts Mini-Project */, {
  monetaryValue: 9500,
  "swift-en": "Capstone OOP project proves deliverable-ready skills."
} /* 17 – Printing in Code */, {
  monetaryValue: 9500,
  "swift-en": "Print practice reinforces fundamentals—value holds."
} /* 18 – Review With AI Conversation */, {
  monetaryValue: 9500,
  "swift-en": "AI recap solidifies OOP foundation—earnings level off."
} /* 1 – Introduction to SwiftUI Views */, {
  monetaryValue: 20000,
  "swift-en": "SwiftUI view basics unlock modern iOS UI gigs."
} /* 2 – Key Concepts in SwiftUI */, {
  monetaryValue: 21000,
  "swift-en": "State & modifiers boost UI architecture value."
} /* 3 – Effect of State Changes on a View */, {
  monetaryValue: 22000,
  "swift-en": "Reactive rendering marks you as SwiftUI-ready."
} /* 4 – Creating a Simple SwiftUI View */, {
  monetaryValue: 23000,
  "swift-en": "Hands-on view building shows deliverable skills."
} /* 5 – Handling Tap Gestures */, {
  monetaryValue: 24000,
  "swift-en": "Gesture handling demonstrates interactive chops."
} /* 6 – Managing State with @State */, {
  monetaryValue: 25000,
  "swift-en": "@State mastery qualifies you for junior iOS roles."
} /* 7 – View Properties */, {
  monetaryValue: 26000,
  "swift-en": "Data-injection patterns enhance component reuse."
} /* 8 – Passing and Using Properties */, {
  monetaryValue: 27000,
  "swift-en": "Dynamic props sharpen app architecture."
} /* 9 – Working with Properties and State Together */, {
  monetaryValue: 28000,
  "swift-en": "Distinguishing props vs state shows design maturity."
} /* 10 – Terminal Practice: ls */, {
  monetaryValue: 29000,
  "swift-en": "CLI file ops prep build-workflow automation."
} /* 11 – Styling SwiftUI Views */, {
  monetaryValue: 30000,
  "swift-en": "View styling proves product-ready polish."
} /* 12 – Using Stacks for Layout */, {
  monetaryValue: 31000,
  "swift-en": "Stack layouts speed responsive design."
} /* 13 – Lifting State Up */, {
  monetaryValue: 32000,
  "swift-en": "State sharing enables multi-view orchestration."
} /* 14 – Using onAppear for Side Effects */, {
  monetaryValue: 33000,
  "swift-en": "Lifecycle hooks signal side-effect competence."
} /* 15 – Understanding View Lifecycle */, {
  monetaryValue: 34000,
  "swift-en": "Lifecycle insight supports performance tuning."
} /* 16 – Fetching Data with async/await */, {
  monetaryValue: 35000,
  "swift-en": "Async data fetching shows API integration skill."
} /* 17 – Building a Complete Tweet App */, {
  monetaryValue: 37500,
  "swift-en": "End-to-end app showcases full-stack delivery."
} /* 18 – Terminal Practice: Swift Package */, {
  monetaryValue: 40000,
  "swift-en": "SwiftPM workflow demonstrates dev-environment autonomy."
} /* 19 – Creating a New SwiftUI Project */, {
  monetaryValue: 42500,
  "swift-en": "Xcode project setup accelerates shipping velocity."
} /* 20 – Review With AI Conversation (optional) */, {
  monetaryValue: 45000,
  "swift-en": "Comprehensive review cements senior-track value."
} /* 1 – Introduction to Swift Backend Engineering */, {
  monetaryValue: 46000,
  "swift-en": "Backend basics introduce server-side logic know-how."
} /* 2 – Main Lessons Overview (core duty) */, {
  monetaryValue: 48000,
  "swift-en": "Spotting core duties sharpens your employment roadmap."
} /* 3 – Key Responsibilities of Backend Engineering */, {
  monetaryValue: 50000,
  "swift-en": "Multi-responsibility insight boosts junior‐dev readiness."
} /* 4 – Interfacing with the Terminal */, {
  monetaryValue: 51000,
  "swift-en": "Terminal fluency powers everyday backend tasks."
} /* 5 – Installing the Vapor Toolbox */, {
  monetaryValue: 52000,
  "swift-en": "Vapor CLI install shows command-line confidence."
} /* 6 – Adding a Swift Package with SwiftPM */, {
  monetaryValue: 53000,
  "swift-en": "SwiftPM mastery unlocks dependency management skills."
} /* 7 – User Creation and Authentication (concept) */, {
  monetaryValue: 54000,
  "swift-en": "Auth terminology safeguards future user data."
} /* 8 – Database Foundations */, {
  monetaryValue: 55000,
  "swift-en": "DB-type literacy guides sound architecture choices."
} /* 9 – Connecting to PostgreSQL with Fluent */, {
  monetaryValue: 56000,
  "swift-en": "Postgres connection skills impress hiring managers."
} /*10 – Initiating a Vapor Project */, {
  monetaryValue: 57000,
  "swift-en": "Project bootstrap showcases rapid API setup."
} /*11 – Advanced Data-Storage Practices */, {
  monetaryValue: 59000,
  "swift-en": "Storage best-practices prove reliability mindset."
} /*12 – Configuring Fluent & Running Migrations */, {
  monetaryValue: 61000,
  "swift-en": "Fluent migrations show ORM proficiency in action."
} /*13 – Handling User Data */, {
  monetaryValue: 62000,
  "swift-en": "User-lookup code demonstrates practical DB use."
} /*14 – Retrieving User After Authentication */, {
  monetaryValue: 63000,
  "swift-en": "Secure queries highlight credential-handling care."
} /*15 – Understanding the Authentication Flow */, {
  monetaryValue: 64000,
  "swift-en": "JWT flow maps modern authentication pipelines."
} /*16 – OAuth Authentication */, {
  monetaryValue: 65000,
  "swift-en": "OAuth know-how enables third-party sign-ins."
} /*17 – Using Environment Variables */, {
  monetaryValue: 66000,
  "swift-en": "Environment variables keep secrets safe in code."
} /*18 – Database Relationships with Fluent */, {
  monetaryValue: 67000,
  "swift-en": "Model relationships design scalable data schemas."
} /*19 – Interfacing with an API */, {
  monetaryValue: 68000,
  "swift-en": "REST method insight preps you for API work."
} /*20 – Creating a JWT Authentication System */, {
  monetaryValue: 69000,
  "swift-en": "Building a JWT system shows end-to-end security chops."
} /*21 – Deploying a Vapor Application */, {
  monetaryValue: 70000,
  "swift-en": "Production deployment caps senior-track salary bands."
} /*22 – Review With AI Conversation (optional) */, {
  monetaryValue: 70000,
  "swift-en": "AI recap locks in knowledge—value plateaus here."
} /* 1 – Benefits of Serverless Cloud Platforms */, {
  monetaryValue: 75000,
  "swift-en": "Serverless know-how unlocks higher-margin app builds."
} /* 2 – Understanding Xcode */, {
  monetaryValue: 76000,
  "swift-en": "Xcode mastery speeds day-one productivity on iOS teams."
} /* 3 – Installing Swift & SwiftPM */, {
  monetaryValue: 77000,
  "swift-en": "SwiftPM fluency streamlines dependency management."
} /* 4 – Installing CocoaPods */, {
  monetaryValue: 78000,
  "swift-en": "CocoaPods install preps Firebase SDK integration."
} /* 5 – Adding Firebase via CocoaPods */, {
  monetaryValue: 79000,
  "swift-en": "Podfile wiring proves multi-module setup skills."
} /* 6 – Initializing a Firebase Project */, {
  monetaryValue: 81000,
  "swift-en": "Config-file onboarding shows cloud-project bootstrap."
} /* 7 – Selecting Firebase Modules */, {
  monetaryValue: 83000,
  "swift-en": "Service selection reveals solution-architecture sense."
} /* 8 – Configuring Firebase in AppDelegate */, {
  monetaryValue: 86000,
  "swift-en": "Runtime config signals secure SDK initialization."
} /* 9 – Setting Up Firestore */, {
  monetaryValue: 88000,
  "swift-en": "Firestore setup proves NoSQL data-layer chops."
} /* 10 – Understanding Authentication */, {
  monetaryValue: 90000,
  "swift-en": "Auth concepts mark you as user-management capable."
} /* 11 – Creating a User with FirebaseAuth */, {
  monetaryValue: 92000,
  "swift-en": "Programmatic sign-up enables SaaS onboarding flows."
} /* 12 – Verifying ID Tokens */, {
  monetaryValue: 94000,
  "swift-en": "Token verification shows secure session handling."
} /* 13 – CRUD with Firestore */, {
  monetaryValue: 97000,
  "swift-en": "CRUD mastery enables full data-layer ownership."
} /* 14 – Calling Cloud Functions */, {
  monetaryValue: 100000,
  "swift-en": "Function calls push you into six-figure tier."
} /* 15 – Local Emulation */, {
  monetaryValue: 103000,
  "swift-en": "Emulator workflow shortens dev cycles—high ROI."
} /* 16 – Deploying to Firebase */, {
  monetaryValue: 108000,
  "swift-en": "Production deploy proficiency justifies senior rates."
} /* 17 – Uploading to Storage */, {
  monetaryValue: 110000,
  "swift-en": "Storage uploads add scalable asset-handling expertise."
} /* 18 – Security Rules Basics */, {
  monetaryValue: 112000,
  "swift-en": "Security-rules insight protects data at enterprise scale."
} /* 19 – Performance Monitoring */, {
  monetaryValue: 115000,
  "swift-en": "Monitoring skills drive performance-optimization value."
} /* 20 – Popular Firebase Extensions */, {
  monetaryValue: 118000,
  "swift-en": "Extension know-how accelerates feature delivery."
} /* 21 – Review With AI Conversation (optional) */, {
  monetaryValue: 120000,
  "swift-en": "Comprehensive review crowns you at senior iOS tier."
}];

/* ---------- Android Tutorial loot meter ---------- */
export const androidLoot = [{},
// 0 – Introduction placeholder (no monetary gain yet)

// 1 – Understanding Coding
{
  monetaryValue: 0,
  "android-en": "Pure theory—no immediate billable skill."
},
// 2 – Sequence of Program Execution
{
  monetaryValue: 0,
  "android-en": "Execution-flow insight is still unpaid groundwork."
},
// 3 – Introduction to Variables
{
  monetaryValue: 125,
  "android-en": "Variable basics open tiny scripting gigs (~$125)."
},
// 4 – Understanding List Declarations
{
  monetaryValue: 250,
  "android-en": "Array/List handling enables simple automation tasks."
},
// 5 – Variable Assignment in Java
{
  monetaryValue: 250,
  "android-en": "Confident assignment lets you tweak configs safely."
},
// 6 – Understanding Data Types
{
  monetaryValue: 300,
  "android-en": "Type awareness prevents bugs—marketable skill bump."
},
// 7 – Purpose of Variables
{
  monetaryValue: 300,
  "android-en": "Explaining variable intent shows code clarity to employers."
},
// 8 – Bash Terminal Practice: cd
{
  monetaryValue: 375,
  "android-en": "CLI navigation preps you for junior DevOps chores."
},
// 9 – Review With AI Conversation (optional)
{
  monetaryValue: 375,
  "android-en": "Conversation recap cements knowledge—earnings hold steady."
} /* 1 – Data Types in Programming */, {
  monetaryValue: 375,
  "android-en": "Primitive-type fluency lands basic data-cleanup gigs."
} /* 2 – Steps to Create a Function */, {
  monetaryValue: 425,
  "android-en": "Method workflow qualifies you for tiny utility scripts."
} /* 3 – Writing a Simple Function */, {
  monetaryValue: 500,
  "android-en": "Authoring methods opens low-stakes automation work."
} /* 4 – Functions in Programming (concept) */, {
  monetaryValue: 500,
  "android-en": "Explaining methods shows architectural awareness."
} /* 5 – Conditional Statements */, {
  monetaryValue: 625,
  "android-en": "Branching logic unlocks decision-making code tasks."
} /* 6 – Order of Conditional Checks */, {
  monetaryValue: 750,
  "android-en": "Flow-control precision reduces QA time for small apps."
} /* 7 – Implementing Conditional Logic */, {
  monetaryValue: 875,
  "android-en": "Hands-on conditionals prove practical coding ability."
} /* 8 – Logical Operator (single-line answer) */, {
  monetaryValue: 1000,
  "android-en": "Operator insight tightens code correctness."
} /* 9 – Real-world Use of Conditionals */, {
  monetaryValue: 1000,
  "android-en": "Applying conditionals to business logic adds value."
} /* 10 – Terminal Practice: help */, {
  monetaryValue: 1125,
  "android-en": "CLI help skills prep you for DevOps workflows."
} /* 11 – Loops in Programming */, {
  monetaryValue: 1250,
  "android-en": "Loop mastery automates repetitive data tasks."
} /* 12 – Sequence of Loop Execution */, {
  monetaryValue: 1375,
  "android-en": "Understanding loop order trims runtime errors."
} /* 13 – Creating a Loop (code) */, {
  monetaryValue: 1500,
  "android-en": "Writing loops nets entry-level data-wrangling jobs."
} /* 14 – Applications of Loops */, {
  monetaryValue: 1500,
  "android-en": "Articulating loop use cases shows system thinking."
} /* 15 – Arrays in Java (methods quiz) */, {
  monetaryValue: 1625,
  "android-en": "Array utilities speed up ETL and tooling."
} /* 16 – Order of Array Operations */, {
  monetaryValue: 1750,
  "android-en": "Sequencing array ops improves data-pipeline quality."
} /* 17 – Manipulating Arrays (code) */, {
  monetaryValue: 1875,
  "android-en": "Fluent array manipulation boosts productivity rates."
} /* 18 – Use Cases for Arrays (text) */, {
  monetaryValue: 1875,
  "android-en": "Mapping array use cases to apps signals insight."
} /* 19 – Terminal Practice: mkdir */, {
  monetaryValue: 2000,
  "android-en": "Directory commands add build-script credibility."
} /* 20 – Advanced Coding Output */, {
  monetaryValue: 2250,
  "android-en": "Predicting complex output shows mental-model mastery."
} /* 21 – Review With AI Conversation (optional) */, {
  monetaryValue: 2250,
  "android-en": "AI recap consolidates gains—value steadies here."
} /* 1 – Introduction to Objects */, {
  monetaryValue: 2500,
  "android-en": "Object basics spark entry-level MVC maintenance gigs."
} /* 2 – Understanding the Constructor Method */, {
  monetaryValue: 3750,
  "android-en": "Constructor mastery scaffolds clean, reusable classes."
} /* 3 – Purpose of the Constructor Method */, {
  monetaryValue: 3875,
  "android-en": "Explaining constructors shows design-pattern awareness."
} /* 4 – Creating an Instance of a Class */, {
  monetaryValue: 4250,
  "android-en": "Instantiating objects enables model-layer tasks."
} /* 5 – Declaring a Method in a Class */, {
  monetaryValue: 4500,
  "android-en": "Custom methods demonstrate behavior encapsulation."
} /* 6 – Using the this Keyword Correctly */, {
  monetaryValue: 4625,
  "android-en": "Proper use of this signals context mastery."
} /* 7 – Adding Properties to an Object */, {
  monetaryValue: 4750,
  "android-en": "Property modeling improves data flexibility."
} /* 8 – Accessing & Modifying Object Properties */, {
  monetaryValue: 4875,
  "android-en": "Safe property access reduces runtime errors."
} /* 9 – Modifying Object Properties */, {
  monetaryValue: 5000,
  "android-en": "Dynamic updates unlock CRUD feature work."
} /* 10 – Understanding Inheritance */, {
  monetaryValue: 6000,
  "android-en": "Inheritance insight opens framework customization."
} /* 11 – Implementing Inheritance */, {
  monetaryValue: 6750,
  "android-en": "Subclassing skills qualify you for SDK extensions."
} /* 12 – Overriding Methods */, {
  monetaryValue: 7500,
  "android-en": "Polymorphic overrides elevate junior-dev salaries."
} /* 13 – Understanding Encapsulation */, {
  monetaryValue: 7625,
  "android-en": "Encapsulation theory guards state integrity."
} /* 14 – Implementing Encapsulation */, {
  monetaryValue: 8250,
  "android-en": "Getters/setters show production-ready design."
} /* 15 – Encapsulation Concept (one-word recall) */, {
  monetaryValue: 8250,
  "android-en": "Term recall keeps value steady here."
} /* 16 – Combining Concepts Mini-Project */, {
  monetaryValue: 9500,
  "android-en": "Capstone OOP project proves deliverable-ready skills."
} /* 17 – Printing in the Terminal */, {
  monetaryValue: 9500,
  "android-en": "Shell output reinforces fundamentals—value holds."
} /* 18 – Review With AI Conversation (optional) */, {
  monetaryValue: 9500,
  "android-en": "AI recap solidifies OOP foundation—earnings level off."
}, {
  monetaryValue: 20000,
  "android-en": "View fundamentals unlock modern Android UI gigs."
} /* 2 – Key Concepts in Android UI */, {
  monetaryValue: 21000,
  "android-en": "Activity + Fragment mastery boosts architecture value."
} /* 3 – Effect of LiveData Changes on UI */, {
  monetaryValue: 22000,
  "android-en": "Reactive updates mark you as MVVM-ready."
} /* 4 – Creating a Simple Activity */, {
  monetaryValue: 23000,
  "android-en": "Hands-on Activity building shows deliverable skills."
} /* 5 – Handling Button Clicks */, {
  monetaryValue: 24000,
  "android-en": "Click listeners demonstrate interactive chops."
} /* 6 – Managing State with ViewModel */, {
  monetaryValue: 25000,
  "android-en": "ViewModel + LiveData qualify you for junior Android roles."
} /* 7 – Intent Extras */, {
  monetaryValue: 26000,
  "android-en": "Intent data-passing enhances component reuse."
} /* 8 – Passing and Using Extras */, {
  monetaryValue: 27000,
  "android-en": "Dynamic extras sharpen navigation architecture."
} /* 9 – Props vs State in Android */, {
  monetaryValue: 28000,
  "android-en": "Distinguishing extras vs LiveData shows design maturity."
} /* 10 – Terminal Practice: ls */, {
  monetaryValue: 29000,
  "android-en": "CLI file ops prep build-workflow automation."
} /* 11 – Styling Android Views */, {
  monetaryValue: 30000,
  "android-en": "XML styling proves product-ready polish."
} /* 12 – ConstraintLayout Basics */, {
  monetaryValue: 31000,
  "android-en": "ConstraintLayout fluency speeds responsive design."
} /* 13 – Sharing ViewModel Between Fragments */, {
  monetaryValue: 32000,
  "android-en": "Shared state enables multi-fragment orchestration."
} /* 14 – Observing LiveData for Side Effects */, {
  monetaryValue: 33000,
  "android-en": "Lifecycle hooks signal side-effect competence."
} /* 15 – Understanding Activity Lifecycle */, {
  monetaryValue: 34000,
  "android-en": "Lifecycle insight supports performance tuning."
} /* 16 – Fetching Data with Retrofit & LiveData */, {
  monetaryValue: 35000,
  "android-en": "Async Retrofit calls show API-integration skill."
} /* 17 – Building a Complete Tweet App */, {
  monetaryValue: 37500,
  "android-en": "End-to-end app showcases full-stack delivery."
} /* 18 – Terminal Practice: Gradle build */, {
  monetaryValue: 40000,
  "android-en": "Gradle CLI workflow demonstrates dev-env autonomy."
} /* 19 – Creating a New Android Project */, {
  monetaryValue: 42500,
  "android-en": "Android-Studio setup accelerates shipping velocity."
} /* 20 – Review With AI Conversation (optional) */, {
  monetaryValue: 45000,
  "android-en": "Comprehensive review cements senior-track value."
} /* 1 – Intro to Java Backend Engineering */, {
  monetaryValue: 46000,
  "android-en": "Backend basics introduce server-side logic know-how."
} /* 2 – Main Lessons Overview (core duty) */, {
  monetaryValue: 48000,
  "android-en": "Spotting core duties sharpens your employment roadmap."
} /* 3 – Key Responsibilities of Backend Engineering */, {
  monetaryValue: 50000,
  "android-en": "Multi-responsibility insight boosts junior-dev readiness."
} /* 4 – Interfacing with the Terminal */, {
  monetaryValue: 51000,
  "android-en": "Terminal fluency powers everyday backend tasks."
} /* 5 – Installing Maven */, {
  monetaryValue: 52000,
  "android-en": "Maven install shows dependency-management confidence."
} /* 6 – Adding a Maven Dependency */, {
  monetaryValue: 53000,
  "android-en": "POM wiring proves build-tool mastery."
} /* 7 – User Creation & Authentication (concept) */, {
  monetaryValue: 54000,
  "android-en": "Auth terminology safeguards future user data."
} /* 8 – Database Foundations */, {
  monetaryValue: 55000,
  "android-en": "DB-type literacy guides sound architecture choices."
} /* 9 – Connecting to DB with Spring Data JPA */, {
  monetaryValue: 56000,
  "android-en": "PostgreSQL hookup skills impress hiring managers."
} /*10 – Initiating a Spring Boot Project */, {
  monetaryValue: 57000,
  "android-en": "Project bootstrap showcases rapid API setup."
} /*11 – Advanced Data-Storage Practices */, {
  monetaryValue: 59000,
  "android-en": "Storage best-practices prove reliability mindset."
} /*12 – Configuring JPA & Saving Entity */, {
  monetaryValue: 61000,
  "android-en": "JPA CRUD shows ORM proficiency in action."
} /*13 – Handling User Data */, {
  monetaryValue: 62000,
  "android-en": "User-lookup code demonstrates practical DB use."
} /*14 – Retrieving User After Authentication */, {
  monetaryValue: 63000,
  "android-en": "Secure queries highlight credential-handling care."
} /*15 – Understanding the Authentication Flow */, {
  monetaryValue: 64000,
  "android-en": "JWT flow maps modern authentication pipelines."
} /*16 – OAuth Authentication */, {
  monetaryValue: 65000,
  "android-en": "OAuth know-how enables third-party sign-ins."
} /*17 – Using Environment Variables */, {
  monetaryValue: 66000,
  "android-en": "Environment vars keep secrets safe in code."
} /*18 – Database Relationships with JPA */, {
  monetaryValue: 67000,
  "android-en": "Entity relationships design scalable schemas."
} /*19 – Interfacing with an API */, {
  monetaryValue: 68000,
  "android-en": "REST method insight preps you for API work."
} /*20 – Creating a JWT Auth System */, {
  monetaryValue: 69000,
  "android-en": "Building JWT security shows end-to-end chops."
} /*21 – Deploying Spring Boot App */, {
  monetaryValue: 70000,
  "android-en": "Production deployment caps senior-track salary bands."
} /*22 – Review With AI Conversation (optional) */, {
  monetaryValue: 70000,
  "android-en": "AI recap locks in knowledge—value plateaus here."
} /* 1 – Benefits of Serverless Cloud Platforms */, {
  monetaryValue: 75000,
  "android-en": "Serverless savvy raises your market ceiling instantly."
} /* 2 – Understanding Android Studio */, {
  monetaryValue: 76000,
  "android-en": "Studio mastery speeds day-one productivity on Android teams."
} /* 3 – Installing JDK & Android SDK */, {
  monetaryValue: 77000,
  "android-en": "Proper tool-chain setup unlocks cross-stack development."
} /* 4 – Adding Firebase to Gradle */, {
  monetaryValue: 78000,
  "android-en": "Gradle BOM wiring proves build-script competence."
} /* 5 – Applying Google Services Plugin */, {
  monetaryValue: 79000,
  "android-en": "Plugin config shows dependency-injection confidence."
} /* 6 – Initializing a Firebase Project */, {
  monetaryValue: 81000,
  "android-en": "google-services.json onboarding shows cloud bootstrap skill."
} /* 7 – Selecting Firebase Modules */, {
  monetaryValue: 83000,
  "android-en": "Service selection reveals solution-architecture judgment."
} /* 8 – Configuring FirebaseApp */, {
  monetaryValue: 86000,
  "android-en": "Runtime init signals secure SDK integration."
} /* 9 – Setting Up Firestore */, {
  monetaryValue: 88000,
  "android-en": "Firestore setup proves NoSQL data-layer chops."
} /* 10 – Understanding Authentication */, {
  monetaryValue: 90000,
  "android-en": "Auth concepts mark you as user-management capable."
} /* 11 – Creating a User with FirebaseAuth */, {
  monetaryValue: 92000,
  "android-en": "Programmatic sign-up enables SaaS onboarding flows."
} /* 12 – Retrieving the ID Token */, {
  monetaryValue: 94000,
  "android-en": "ID-token handling shows secure session logic."
} /* 13 – CRUD with Firestore */, {
  monetaryValue: 97000,
  "android-en": "CRUD mastery enables full data-layer ownership."
} /* 14 – Calling Cloud Functions */, {
  monetaryValue: 100000,
  "android-en": "Function calls push you into six-figure territory."
} /* 15 – Local Emulation */, {
  monetaryValue: 103000,
  "android-en": "Emulator workflow shortens dev cycles—high ROI for teams."
} /* 16 – Deploying to Firebase */, {
  monetaryValue: 108000,
  "android-en": "Production deploy proficiency justifies senior rates."
} /* 17 – Uploading to Storage */, {
  monetaryValue: 110000,
  "android-en": "Storage uploads add scalable asset-handling expertise."
} /* 18 – Security Rules Basics */, {
  monetaryValue: 112000,
  "android-en": "Security-rules insight protects data at enterprise scale."
} /* 19 – Performance Monitoring */, {
  monetaryValue: 115000,
  "android-en": "Monitoring skills drive performance-optimization value."
} /* 20 – Popular Firebase Extensions */, {
  monetaryValue: 118000,
  "android-en": "Extension know-how accelerates feature delivery."
} /* 21 – Review With AI Conversation (optional) */, {
  monetaryValue: 120000,
  "android-en": "Comprehensive review crowns you at senior Android tier."
}];
export let buildSuperLoot = () => {
  const maxLen = Math.max(loot.length
  // pythonLoot.length,
  // androidLoot.length,
  // swiftLoot.length
  );
  const superLoot = [];
  for (let i = 0; i < maxLen; i++) {
    // base object with all expected keys
    const entry = {
      monetaryValue: 0,
      en: "",
      es: "",
      "python-en": "",
      "android-en": "",
      "swift-en": ""
    };

    /* ------------------------  LOOT  ------------------------ */
    if (loot[i]) {
      entry.monetaryValue = loot[i].monetaryValue ?? 0;
      entry.en = loot[i].en ?? "";
      entry.es = loot[i].es ?? "";
    }

    /* ----------------------  PYTHON  ------------------------ */
    // if (pythonLoot[i]) {
    //   entry["python-en"] = pythonLoot[i]["py-en"] ?? "";
    //   // if the base loot row was empty, use python’s money
    //   entry.monetaryValue = Math.max(
    //     entry.monetaryValue,
    //     pythonLoot[i].monetaryValue ?? 0
    //   );
    // }

    /* ---------------------  ANDROID  ------------------------ */
    // if (androidLoot[i]) {
    //   entry["android-en"] = androidLoot[i]["android-en"] ?? "";
    //   entry.monetaryValue = Math.max(
    //     entry.monetaryValue,
    //     androidLoot[i].monetaryValue ?? 0
    //   );
    // }

    /* -----------------------  SWIFT  ------------------------ */
    // if (swiftLoot[i]) {
    //   entry["swift-en"] = swiftLoot[i]["swift-en"] ?? "";
    //   entry.monetaryValue = Math.max(
    //     entry.monetaryValue,
    //     swiftLoot[i].monetaryValue ?? 0
    //   );
    // }

    superLoot.push(entry);
  }
  return superLoot;
};
export const lectureSummaries = {
  en: {
    tutorial: {
      videoSrc: "",
      //string url
      content: <div>Hello world</div>,
      //jsx
      challengeQuestion: ""
    },
    1: {},
    2: {},
    3: {},
    4: {},
    5: {},
    6: {}
  },
  es: {
    tutorial: {},
    1: {},
    2: {},
    3: {},
    4: {},
    5: {},
    6: {}
  },
  "py-en": {
    tutorial: {
      videoSrc: "",
      //string url
      content: <div>Hello world</div>,
      //jsx
      challengeQuestion: ""
    },
    1: {},
    2: {},
    3: {},
    4: {},
    5: {},
    6: {}
  },
  "swift-end": {
    tutorial: {
      videoSrc: "",
      //string url
      content: <div>Hello world</div>,
      //jsx
      challengeQuestion: ""
    },
    1: {},
    2: {},
    3: {},
    4: {},
    5: {},
    6: {}
  },
  "android-en": {
    tutorial: {
      videoSrc: "",
      //string url
      content: <div>Hello world</div>,
      //jsx
      challengeQuestion: ""
    },
    1: {},
    2: {},
    3: {},
    4: {},
    5: {},
    6: {}
  },
  "compsci-en": {
    tutorial: {
      videoSrc: "",
      //string url
      content: <div>Hello world</div>,
      //jsx
      challengeQuestion: ""
    },
    1: {},
    2: {},
    3: {},
    4: {},
    5: {},
    6: {}
  }
};
export const generatedSteps = [];
export const celebrationMessages = {
  en: ["You're doing amazing! 🎉✨", "Fantastic job! Keep it up! 🚀🎈", "You're crushing it! 💪😄", "Awesome work! 👏🥳", "Impressive progress! 🌠🙌", "Way to go! 🥳🔥", "Outstanding performance! 🥇👏", "You're incredible! 🤩✨", "Keep up the fantastic work! 🎈🙌", "You've got this! 💪🎉", "Bravo! 👏🎊", "So proud of you! 🌟😊", "Keep up the amazing effort! 🙌🔥", "You're a total champion! 🏆😄", "Great job, keep rocking! 🤘🎉", "You're unstoppable today! 🚀💥", "Absolutely fantastic! 🌟🎉", "You're making waves! 🌊😄", "Keep being awesome! 😎✨", "Epic job! 🚀🥳", "You're flying high! ✈️😊", "Outstanding job! 🌟🎈", "You nailed it! 🎯😄", "Keep soaring! 🦅✨", "You're incredible! 🤩🙌", "You're on fire! 🔥🥳", "Amazing job, keep it up! 🚀😄", "You're thriving! 🌱😊", "Extraordinary effort! 🎖️👏", "Keep shining bright! ✨😄", "Magnificent performance! 🌟🙌", "You're unstoppable! 🚀💪", "You're a powerhouse! 💥🥳", "You're a true superstar! 🤩🌟", "Epic performance! 🚀🎉", "You're doing wonderfully! 😊👏", "Great momentum! Keep it going! 🌟🚀", "Keep dazzling! ✨😄", "You're making magic happen! ✨🪄", "You're unstoppable! 🚀🔥", "Incredible progress! 🙌😄", "You're phenomenal! 🌟🥳", "Keep shining bright! ✨🌞", "You're slaying! 🔥👏", "You're positively radiant! 😊✨", "You're unstoppable today! 🚀🎊", "Outstanding performance! 👏😊", "Keep being fabulous! 🌟🎈", "You're rocking this! 🎸🥳", "You're amazing! Keep going! 🌟✨", "You're absolutely brilliant! 💡🎉", "Keep conquering! 🏅🚀", "Fantastic work! Keep soaring! ✈️🌟", "You're truly impressive! 👏✨", "You're extraordinary! 🌟😊", "Great job! Keep thriving! 🌱🎉", "You're exceptional! 🎉🌟", "Keep up the awesome work! 🙌🥳", "You're fantastic! ✨😄", "You're truly inspirational! 🌈👏", "You're absolutely smashing it! 🚀💥", "You're outstanding! 🌟🎉", "Keep making us proud! 😊🙌", "You're truly unstoppable! 🚀🎈", "You're amazing! Keep pushing! 💪🥳", "You're a legend! 🏅😄", "Keep lighting it up! 🔥✨", "You're doing incredible! 🎉👏", "You're truly spectacular! 🌠😊", "Keep it going! You're doing great! 💪✨", "You're wonderful! 🌟😄", "You're unstoppable brilliance! 🚀✨", "You're absolutely rocking it! 🎸😊", "Keep reaching new heights! 🏔️🎉", "You're superb! ✨🙌", "You're on a fantastic roll! 🎲🥳", "Keep crushing those goals! 🎯😄", "You're brilliant! 💡✨", "You're fantastic beyond words! 🎉👏", "You're totally rocking it! 🤘😎", "Keep it up, superstar! 🌟😊", "You're shining bright today! ✨😄", "Keep smashing it! 🚀💥", "You're truly unstoppable! 🚀🎊", "Outstanding effort! 🎖️✨", "You're awesome, keep it going! 🎉😄", "Keep breaking barriers! 🚧💪", "You're extraordinary every day! 🎉😊", "Keep achieving greatness! 🏆✨", "You're a shining example! ✨😊", "You're a total winner! 🏅😄", "Keep shining, you're amazing! ✨🌞", "You're absolutely crushing it! 💪🔥", "You're fantastic today! 🎉😄", "Keep the greatness coming! 🚀✨", "You're inspirational! 🌈😊", "You're lighting it up! 🔥🎈", "Keep soaring high! 🦅✨", "You're doing an awesome job! 🎉😊", "You're unstoppable greatness! 🚀🌟", "Keep going strong! 💪😄", "You're absolutely remarkable! 🎖️✨", "Keep being amazing! 🌟😊", "You're thriving wonderfully! 🌱🎉", "You're absolutely incredible! 🌠😄", "Keep shining! ✨🎈", "You're exceptional! 🌟👏", "You're unstoppable brilliance today! 🚀😄", "Keep up the excellent work! 🎉🙌", "You're extraordinary! Keep going! 🌟😊", "Keep pushing forward! 🚀🎉", "You're making fantastic progress! 🎈😊", "You're an absolute champion! 🏆😄", "Keep slaying your goals! 🔥👏", "You're fantastic! Keep going strong! 🎉💪", "You're totally impressive! 🌟😄", "Keep rocking! 🎸✨", "You're absolutely magnificent! 🎉🌟", "You're on a roll! Keep it up! 🎲😄", "You're exceptional today! 🎉👏", "Keep shining brightly! ✨😊", "You're totally unstoppable! 🚀🥳", "You're thriving and inspiring! 🌱😊", "Keep excelling! 🎖️😄", "You're doing wonderfully today! 🌟🎉", "You're making it happen! 🚀✨", "Keep being unstoppable! 🔥💪", "You're spectacular! 🎉🌠", "Keep achieving greatness! 🏆✨", "You're positively radiant today! 😊✨", "Keep being fantastic! 🌟😄", "You're crushing everything! 💥💪", "Keep up the amazing work! 🎉🙌", "You're totally epic! 🚀😄", "You're remarkable! 🌟👏", "Keep shining, you're a star! ✨😊", "You're truly magnificent! 🎉😄", "You're on fire! 🔥🚀", "Keep being incredible! 🌟😄", "You're unstoppable today! 🚀✨"],
  es: ["¡Lo estás haciendo increíble! 🎉✨", "¡Trabajo fantástico! ¡Sigue así! 🚀🎈", "¡Lo estás arrasando! 💪😄", "¡Excelente trabajo! 👏🥳", "¡Progreso impresionante! 🌠🙌", "¡Así se hace! 🥳🔥", "¡Actuación sobresaliente! 🥇👏", "¡Eres increíble! 🤩✨", "¡Sigue con el fantástico trabajo! 🎈🙌", "¡Tú puedes hacerlo! 💪🎉", "¡Bravo! 👏🎊", "¡Muy orgulloso de ti! 🌟😊", "¡Continúa con ese esfuerzo increíble! 🙌🔥", "¡Eres todo un campeón! 🏆😄", "¡Gran trabajo, sigue así! 🤘🎉", "¡Hoy eres imparable! 🚀💥", "¡Absolutamente fantástico! 🌟🎉", "¡Estás causando sensación! 🌊😄", "¡Sigue siendo increíble! 😎✨", "¡Trabajo épico! 🚀🥳", "¡Estás volando alto! ✈️😊", "¡Trabajo sobresaliente! 🌟🎈", "¡Lo clavaste! 🎯😄", "¡Sigue volando alto! 🦅✨", "¡Eres increíble! 🤩🙌", "¡Estás que ardes! 🔥🥳", "¡Trabajo increíble, sigue así! 🚀😄", "¡Estás floreciendo! 🌱😊", "¡Esfuerzo extraordinario! 🎖️👏", "¡Sigue brillando fuerte! ✨😄", "¡Actuación magnífica! 🌟🙌", "¡Eres imparable! 🚀💪", "¡Eres una fuerza imparable! 💥🥳", "¡Eres una verdadera estrella! 🤩🌟", "¡Actuación épica! 🚀🎉", "¡Lo estás haciendo maravillosamente! 😊👏", "¡Gran impulso! ¡Sigue adelante! 🌟🚀", "¡Sigue deslumbrando! ✨😄", "¡Estás haciendo magia! ✨🪄", "¡Eres imparable! 🚀🔥", "¡Progreso increíble! 🙌😄", "¡Eres fenomenal! 🌟🥳", "¡Sigue brillando! ✨🌞", "¡Estás arrasando! 🔥👏", "¡Estás radiante! 😊✨", "¡Hoy eres imparable! 🚀🎊", "¡Actuación excepcional! 👏😊", "¡Sigue siendo fabuloso! 🌟🎈", "¡Lo estás rockeando! 🎸🥳", "¡Eres increíble! ¡Sigue adelante! 🌟✨", "¡Eres absolutamente brillante! 💡🎉", "¡Sigue conquistando! 🏅🚀", "¡Trabajo fantástico! ¡Sigue volando alto! ✈️🌟", "¡Eres realmente impresionante! 👏✨", "¡Eres extraordinario! 🌟😊", "¡Gran trabajo! ¡Sigue floreciendo! 🌱🎉", "¡Eres excepcional! 🎉🌟", "¡Continúa con el excelente trabajo! 🙌🥳", "¡Eres fantástico! ✨😄", "¡Eres verdaderamente inspirador! 🌈👏", "¡Lo estás destrozando absolutamente! 🚀💥", "¡Eres sobresaliente! 🌟🎉", "¡Sigue haciéndonos sentir orgullosos! 😊🙌", "¡Eres verdaderamente imparable! 🚀🎈", "¡Eres increíble! ¡Sigue empujando! 💪🥳", "¡Eres una leyenda! 🏅😄", "¡Sigue encendiéndolo todo! 🔥✨", "¡Estás increíble! 🎉👏", "¡Eres realmente espectacular! 🌠😊", "¡Sigue así! ¡Lo estás haciendo genial! 💪✨", "¡Eres maravilloso! 🌟😄", "¡Tu brillantez es imparable! 🚀✨", "¡Lo estás haciendo genial! 🎸😊", "¡Sigue alcanzando nuevas alturas! 🏔️🎉", "¡Eres magnífico! ✨🙌", "¡Estás en una racha fantástica! 🎲🥳", "¡Sigue alcanzando esas metas! 🎯😄", "¡Eres brillante! 💡✨", "¡Eres fantástico más allá de las palabras! 🎉👏", "¡Lo estás rockeando totalmente! 🤘😎", "¡Sigue así, superestrella! 🌟😊", "¡Estás brillando hoy! ✨😄", "¡Sigue rompiéndola! 🚀💥", "¡Eres realmente imparable! 🚀🎊", "¡Esfuerzo sobresaliente! 🎖️✨", "¡Eres increíble, sigue así! 🎉😄", "¡Sigue rompiendo barreras! 🚧💪", "¡Eres extraordinario cada día! 🎉😊", "¡Sigue alcanzando grandeza! 🏆✨", "¡Eres un ejemplo brillante! ✨😊", "¡Eres un verdadero ganador! 🏅😄", "¡Sigue brillando, eres increíble! ✨🌞", "¡Lo estás haciendo genial! 💪🔥", "¡Hoy estás fantástico! 🎉😄", "¡Continúa con tu grandeza! 🚀✨", "¡Eres una inspiración! 🌈😊", "¡Estás encendiéndolo todo! 🔥🎈", "¡Sigue volando alto! 🦅✨", "¡Estás haciendo un trabajo increíble! 🎉😊", "¡Tu grandeza es imparable! 🚀🌟", "¡Sigue fuerte! 💪😄", "¡Eres absolutamente notable! 🎖️✨", "¡Sigue siendo increíble! 🌟😊", "¡Estás floreciendo maravillosamente! 🌱🎉", "¡Eres absolutamente increíble! 🌠😄", "¡Sigue brillando! ✨🎈", "¡Eres excepcional! 🌟👏", "¡Tu brillantez hoy es imparable! 🚀😄", "¡Continúa con el excelente trabajo! 🎉🙌", "¡Eres extraordinario! ¡Sigue adelante! 🌟😊", "¡Sigue avanzando! 🚀🎉", "¡Estás progresando fantásticamente! 🎈😊", "¡Eres un campeón absoluto! 🏆😄", "¡Sigue logrando tus objetivos! 🔥👏", "¡Eres fantástico! ¡Sigue fuerte! 🎉💪", "¡Eres totalmente impresionante! 🌟😄", "¡Sigue rockeando! 🎸✨", "¡Eres absolutamente magnífico! 🎉🌟", "¡Estás en racha! ¡Sigue así! 🎲😄", "¡Eres excepcional hoy! 🎉👏", "¡Sigue brillando intensamente! ✨😊", "¡Eres totalmente imparable! 🚀🥳", "¡Estás floreciendo e inspirando! 🌱😊", "¡Sigue sobresaliendo! 🎖️😄", "¡Hoy lo estás haciendo maravillosamente! 🌟🎉", "¡Estás haciéndolo realidad! 🚀✨", "¡Sigue siendo imparable! 🔥💪", "¡Eres espectacular! 🎉🌠", "¡Sigue alcanzando grandeza! 🏆✨", "¡Hoy estás radiante! 😊✨", "¡Sigue siendo fantástico! 🌟😄", "¡Estás arrasando con todo! 💥💪", "¡Continúa con el increíble trabajo! 🎉🙌", "¡Eres totalmente épico! 🚀😄", "¡Eres notable! 🌟👏", "¡Sigue brillando, eres una estrella! ✨😊", "¡Eres realmente magnífico! 🎉😄", "¡Estás que ardes! 🔥🚀", "¡Sigue siendo increíble! 🌟😄", "¡Hoy eres imparable! 🚀✨"],
  "py-en": ["You're doing amazing! 🎉✨", "Fantastic job! Keep it up! 🚀🎈", "You're crushing it! 💪😄", "Awesome work! 👏🥳", "Impressive progress! 🌠🙌", "Way to go! 🥳🔥", "Outstanding performance! 🥇👏", "You're incredible! 🤩✨", "Keep up the fantastic work! 🎈🙌", "You've got this! 💪🎉", "Bravo! 👏🎊", "So proud of you! 🌟😊", "Keep up the amazing effort! 🙌🔥", "You're a total champion! 🏆😄", "Great job, keep rocking! 🤘🎉", "You're unstoppable today! 🚀💥", "Absolutely fantastic! 🌟🎉", "You're making waves! 🌊😄", "Keep being awesome! 😎✨", "Epic job! 🚀🥳", "You're flying high! ✈️😊", "Outstanding job! 🌟🎈", "You nailed it! 🎯😄", "Keep soaring! 🦅✨", "You're incredible! 🤩🙌", "You're on fire! 🔥🥳", "Amazing job, keep it up! 🚀😄", "You're thriving! 🌱😊", "Extraordinary effort! 🎖️👏", "Keep shining bright! ✨😄", "Magnificent performance! 🌟🙌", "You're unstoppable! 🚀💪", "You're a powerhouse! 💥🥳", "You're a true superstar! 🤩🌟", "Epic performance! 🚀🎉", "You're doing wonderfully! 😊👏", "Great momentum! Keep it going! 🌟🚀", "Keep dazzling! ✨😄", "You're making magic happen! ✨🪄", "You're unstoppable! 🚀🔥", "Incredible progress! 🙌😄", "You're phenomenal! 🌟🥳", "Keep shining bright! ✨🌞", "You're slaying! 🔥👏", "You're positively radiant! 😊✨", "You're unstoppable today! 🚀🎊", "Outstanding performance! 👏😊", "Keep being fabulous! 🌟🎈", "You're rocking this! 🎸🥳", "You're amazing! Keep going! 🌟✨", "You're absolutely brilliant! 💡🎉", "Keep conquering! 🏅🚀", "Fantastic work! Keep soaring! ✈️🌟", "You're truly impressive! 👏✨", "You're extraordinary! 🌟😊", "Great job! Keep thriving! 🌱🎉", "You're exceptional! 🎉🌟", "Keep up the awesome work! 🙌🥳", "You're fantastic! ✨😄", "You're truly inspirational! 🌈👏", "You're absolutely smashing it! 🚀💥", "You're outstanding! 🌟🎉", "Keep making us proud! 😊🙌", "You're truly unstoppable! 🚀🎈", "You're amazing! Keep pushing! 💪🥳", "You're a legend! 🏅😄", "Keep lighting it up! 🔥✨", "You're doing incredible! 🎉👏", "You're truly spectacular! 🌠😊", "Keep it going! You're doing great! 💪✨", "You're wonderful! 🌟😄", "You're unstoppable brilliance! 🚀✨", "You're absolutely rocking it! 🎸😊", "Keep reaching new heights! 🏔️🎉", "You're superb! ✨🙌", "You're on a fantastic roll! 🎲🥳", "Keep crushing those goals! 🎯😄", "You're brilliant! 💡✨", "You're fantastic beyond words! 🎉👏", "You're totally rocking it! 🤘😎", "Keep it up, superstar! 🌟😊", "You're shining bright today! ✨😄", "Keep smashing it! 🚀💥", "You're truly unstoppable! 🚀🎊", "Outstanding effort! 🎖️✨", "You're awesome, keep it going! 🎉😄", "Keep breaking barriers! 🚧💪", "You're extraordinary every day! 🎉😊", "Keep achieving greatness! 🏆✨", "You're a shining example! ✨😊", "You're a total winner! 🏅😄", "Keep shining, you're amazing! ✨🌞", "You're absolutely crushing it! 💪🔥", "You're fantastic today! 🎉😄", "Keep the greatness coming! 🚀✨", "You're inspirational! 🌈😊", "You're lighting it up! 🔥🎈", "Keep soaring high! 🦅✨", "You're doing an awesome job! 🎉😊", "You're unstoppable greatness! 🚀🌟", "Keep going strong! 💪😄", "You're absolutely remarkable! 🎖️✨", "Keep being amazing! 🌟😊", "You're thriving wonderfully! 🌱🎉", "You're absolutely incredible! 🌠😄", "Keep shining! ✨🎈", "You're exceptional! 🌟👏", "You're unstoppable brilliance today! 🚀😄", "Keep up the excellent work! 🎉🙌", "You're extraordinary! Keep going! 🌟😊", "Keep pushing forward! 🚀🎉", "You're making fantastic progress! 🎈😊", "You're an absolute champion! 🏆😄", "Keep slaying your goals! 🔥👏", "You're fantastic! Keep going strong! 🎉💪", "You're totally impressive! 🌟😄", "Keep rocking! 🎸✨", "You're absolutely magnificent! 🎉🌟", "You're on a roll! Keep it up! 🎲😄", "You're exceptional today! 🎉👏", "Keep shining brightly! ✨😊", "You're totally unstoppable! 🚀🥳", "You're thriving and inspiring! 🌱😊", "Keep excelling! 🎖️😄", "You're doing wonderfully today! 🌟🎉", "You're making it happen! 🚀✨", "Keep being unstoppable! 🔥💪", "You're spectacular! 🎉🌠", "Keep achieving greatness! 🏆✨", "You're positively radiant today! 😊✨", "Keep being fantastic! 🌟😄", "You're crushing everything! 💥💪", "Keep up the amazing work! 🎉🙌", "You're totally epic! 🚀😄", "You're remarkable! 🌟👏", "Keep shining, you're a star! ✨😊", "You're truly magnificent! 🎉😄", "You're on fire! 🔥🚀", "Keep being incredible! 🌟😄", "You're unstoppable today! 🚀✨"],
  "swift-en": ["You're doing amazing! 🎉✨", "Fantastic job! Keep it up! 🚀🎈", "You're crushing it! 💪😄", "Awesome work! 👏🥳", "Impressive progress! 🌠🙌", "Way to go! 🥳🔥", "Outstanding performance! 🥇👏", "You're incredible! 🤩✨", "Keep up the fantastic work! 🎈🙌", "You've got this! 💪🎉", "Bravo! 👏🎊", "So proud of you! 🌟😊", "Keep up the amazing effort! 🙌🔥", "You're a total champion! 🏆😄", "Great job, keep rocking! 🤘🎉", "You're unstoppable today! 🚀💥", "Absolutely fantastic! 🌟🎉", "You're making waves! 🌊😄", "Keep being awesome! 😎✨", "Epic job! 🚀🥳", "You're flying high! ✈️😊", "Outstanding job! 🌟🎈", "You nailed it! 🎯😄", "Keep soaring! 🦅✨", "You're incredible! 🤩🙌", "You're on fire! 🔥🥳", "Amazing job, keep it up! 🚀😄", "You're thriving! 🌱😊", "Extraordinary effort! 🎖️👏", "Keep shining bright! ✨😄", "Magnificent performance! 🌟🙌", "You're unstoppable! 🚀💪", "You're a powerhouse! 💥🥳", "You're a true superstar! 🤩🌟", "Epic performance! 🚀🎉", "You're doing wonderfully! 😊👏", "Great momentum! Keep it going! 🌟🚀", "Keep dazzling! ✨😄", "You're making magic happen! ✨🪄", "You're unstoppable! 🚀🔥", "Incredible progress! 🙌😄", "You're phenomenal! 🌟🥳", "Keep shining bright! ✨🌞", "You're slaying! 🔥👏", "You're positively radiant! 😊✨", "You're unstoppable today! 🚀🎊", "Outstanding performance! 👏😊", "Keep being fabulous! 🌟🎈", "You're rocking this! 🎸🥳", "You're amazing! Keep going! 🌟✨", "You're absolutely brilliant! 💡🎉", "Keep conquering! 🏅🚀", "Fantastic work! Keep soaring! ✈️🌟", "You're truly impressive! 👏✨", "You're extraordinary! 🌟😊", "Great job! Keep thriving! 🌱🎉", "You're exceptional! 🎉🌟", "Keep up the awesome work! 🙌🥳", "You're fantastic! ✨😄", "You're truly inspirational! 🌈👏", "You're absolutely smashing it! 🚀💥", "You're outstanding! 🌟🎉", "Keep making us proud! 😊🙌", "You're truly unstoppable! 🚀🎈", "You're amazing! Keep pushing! 💪🥳", "You're a legend! 🏅😄", "Keep lighting it up! 🔥✨", "You're doing incredible! 🎉👏", "You're truly spectacular! 🌠😊", "Keep it going! You're doing great! 💪✨", "You're wonderful! 🌟😄", "You're unstoppable brilliance! 🚀✨", "You're absolutely rocking it! 🎸😊", "Keep reaching new heights! 🏔️🎉", "You're superb! ✨🙌", "You're on a fantastic roll! 🎲🥳", "Keep crushing those goals! 🎯😄", "You're brilliant! 💡✨", "You're fantastic beyond words! 🎉👏", "You're totally rocking it! 🤘😎", "Keep it up, superstar! 🌟😊", "You're shining bright today! ✨😄", "Keep smashing it! 🚀💥", "You're truly unstoppable! 🚀🎊", "Outstanding effort! 🎖️✨", "You're awesome, keep it going! 🎉😄", "Keep breaking barriers! 🚧💪", "You're extraordinary every day! 🎉😊", "Keep achieving greatness! 🏆✨", "You're a shining example! ✨😊", "You're a total winner! 🏅😄", "Keep shining, you're amazing! ✨🌞", "You're absolutely crushing it! 💪🔥", "You're fantastic today! 🎉😄", "Keep the greatness coming! 🚀✨", "You're inspirational! 🌈😊", "You're lighting it up! 🔥🎈", "Keep soaring high! 🦅✨", "You're doing an awesome job! 🎉😊", "You're unstoppable greatness! 🚀🌟", "Keep going strong! 💪😄", "You're absolutely remarkable! 🎖️✨", "Keep being amazing! 🌟😊", "You're thriving wonderfully! 🌱🎉", "You're absolutely incredible! 🌠😄", "Keep shining! ✨🎈", "You're exceptional! 🌟👏", "You're unstoppable brilliance today! 🚀😄", "Keep up the excellent work! 🎉🙌", "You're extraordinary! Keep going! 🌟😊", "Keep pushing forward! 🚀🎉", "You're making fantastic progress! 🎈😊", "You're an absolute champion! 🏆😄", "Keep slaying your goals! 🔥👏", "You're fantastic! Keep going strong! 🎉💪", "You're totally impressive! 🌟😄", "Keep rocking! 🎸✨", "You're absolutely magnificent! 🎉🌟", "You're on a roll! Keep it up! 🎲😄", "You're exceptional today! 🎉👏", "Keep shining brightly! ✨😊", "You're totally unstoppable! 🚀🥳", "You're thriving and inspiring! 🌱😊", "Keep excelling! 🎖️😄", "You're doing wonderfully today! 🌟🎉", "You're making it happen! 🚀✨", "Keep being unstoppable! 🔥💪", "You're spectacular! 🎉🌠", "Keep achieving greatness! 🏆✨", "You're positively radiant today! 😊✨", "Keep being fantastic! 🌟😄", "You're crushing everything! 💥💪", "Keep up the amazing work! 🎉🙌", "You're totally epic! 🚀😄", "You're remarkable! 🌟👏", "Keep shining, you're a star! ✨😊", "You're truly magnificent! 🎉😄", "You're on fire! 🔥🚀", "Keep being incredible! 🌟😄", "You're unstoppable today! 🚀✨"],
  "android-en": ["You're doing amazing! 🎉✨", "Fantastic job! Keep it up! 🚀🎈", "You're crushing it! 💪😄", "Awesome work! 👏🥳", "Impressive progress! 🌠🙌", "Way to go! 🥳🔥", "Outstanding performance! 🥇👏", "You're incredible! 🤩✨", "Keep up the fantastic work! 🎈🙌", "You've got this! 💪🎉", "Bravo! 👏🎊", "So proud of you! 🌟😊", "Keep up the amazing effort! 🙌🔥", "You're a total champion! 🏆😄", "Great job, keep rocking! 🤘🎉", "You're unstoppable today! 🚀💥", "Absolutely fantastic! 🌟🎉", "You're making waves! 🌊😄", "Keep being awesome! 😎✨", "Epic job! 🚀🥳", "You're flying high! ✈️😊", "Outstanding job! 🌟🎈", "You nailed it! 🎯😄", "Keep soaring! 🦅✨", "You're incredible! 🤩🙌", "You're on fire! 🔥🥳", "Amazing job, keep it up! 🚀😄", "You're thriving! 🌱😊", "Extraordinary effort! 🎖️👏", "Keep shining bright! ✨😄", "Magnificent performance! 🌟🙌", "You're unstoppable! 🚀💪", "You're a powerhouse! 💥🥳", "You're a true superstar! 🤩🌟", "Epic performance! 🚀🎉", "You're doing wonderfully! 😊👏", "Great momentum! Keep it going! 🌟🚀", "Keep dazzling! ✨😄", "You're making magic happen! ✨🪄", "You're unstoppable! 🚀🔥", "Incredible progress! 🙌😄", "You're phenomenal! 🌟🥳", "Keep shining bright! ✨🌞", "You're slaying! 🔥👏", "You're positively radiant! 😊✨", "You're unstoppable today! 🚀🎊", "Outstanding performance! 👏😊", "Keep being fabulous! 🌟🎈", "You're rocking this! 🎸🥳", "You're amazing! Keep going! 🌟✨", "You're absolutely brilliant! 💡🎉", "Keep conquering! 🏅🚀", "Fantastic work! Keep soaring! ✈️🌟", "You're truly impressive! 👏✨", "You're extraordinary! 🌟😊", "Great job! Keep thriving! 🌱🎉", "You're exceptional! 🎉🌟", "Keep up the awesome work! 🙌🥳", "You're fantastic! ✨😄", "You're truly inspirational! 🌈👏", "You're absolutely smashing it! 🚀💥", "You're outstanding! 🌟🎉", "Keep making us proud! 😊🙌", "You're truly unstoppable! 🚀🎈", "You're amazing! Keep pushing! 💪🥳", "You're a legend! 🏅😄", "Keep lighting it up! 🔥✨", "You're doing incredible! 🎉👏", "You're truly spectacular! 🌠😊", "Keep it going! You're doing great! 💪✨", "You're wonderful! 🌟😄", "You're unstoppable brilliance! 🚀✨", "You're absolutely rocking it! 🎸😊", "Keep reaching new heights! 🏔️🎉", "You're superb! ✨🙌", "You're on a fantastic roll! 🎲🥳", "Keep crushing those goals! 🎯😄", "You're brilliant! 💡✨", "You're fantastic beyond words! 🎉👏", "You're totally rocking it! 🤘😎", "Keep it up, superstar! 🌟😊", "You're shining bright today! ✨😄", "Keep smashing it! 🚀💥", "You're truly unstoppable! 🚀🎊", "Outstanding effort! 🎖️✨", "You're awesome, keep it going! 🎉😄", "Keep breaking barriers! 🚧💪", "You're extraordinary every day! 🎉😊", "Keep achieving greatness! 🏆✨", "You're a shining example! ✨😊", "You're a total winner! 🏅😄", "Keep shining, you're amazing! ✨🌞", "You're absolutely crushing it! 💪🔥", "You're fantastic today! 🎉😄", "Keep the greatness coming! 🚀✨", "You're inspirational! 🌈😊", "You're lighting it up! 🔥🎈", "Keep soaring high! 🦅✨", "You're doing an awesome job! 🎉😊", "You're unstoppable greatness! 🚀🌟", "Keep going strong! 💪😄", "You're absolutely remarkable! 🎖️✨", "Keep being amazing! 🌟😊", "You're thriving wonderfully! 🌱🎉", "You're absolutely incredible! 🌠😄", "Keep shining! ✨🎈", "You're exceptional! 🌟👏", "You're unstoppable brilliance today! 🚀😄", "Keep up the excellent work! 🎉🙌", "You're extraordinary! Keep going! 🌟😊", "Keep pushing forward! 🚀🎉", "You're making fantastic progress! 🎈😊", "You're an absolute champion! 🏆😄", "Keep slaying your goals! 🔥👏", "You're fantastic! Keep going strong! 🎉💪", "You're totally impressive! 🌟😄", "Keep rocking! 🎸✨", "You're absolutely magnificent! 🎉🌟", "You're on a roll! Keep it up! 🎲😄", "You're exceptional today! 🎉👏", "Keep shining brightly! ✨😊", "You're totally unstoppable! 🚀🥳", "You're thriving and inspiring! 🌱😊", "Keep excelling! 🎖️😄", "You're doing wonderfully today! 🌟🎉", "You're making it happen! 🚀✨", "Keep being unstoppable! 🔥💪", "You're spectacular! 🎉🌠", "Keep achieving greatness! 🏆✨", "You're positively radiant today! 😊✨", "Keep being fantastic! 🌟😄", "You're crushing everything! 💥💪", "Keep up the amazing work! 🎉🙌", "You're totally epic! 🚀😄", "You're remarkable! 🌟👏", "Keep shining, you're a star! ✨😊", "You're truly magnificent! 🎉😄", "You're on fire! 🔥🚀", "Keep being incredible! 🌟😄", "You're unstoppable today! 🚀✨"],
  "compsci-en": ["You're doing amazing! 🎉✨", "Fantastic job! Keep it up! 🚀🎈", "You're crushing it! 💪😄", "Awesome work! 👏🥳", "Impressive progress! 🌠🙌", "Way to go! 🥳🔥", "Outstanding performance! 🥇👏", "You're incredible! 🤩✨", "Keep up the fantastic work! 🎈🙌", "You've got this! 💪🎉", "Bravo! 👏🎊", "So proud of you! 🌟😊", "Keep up the amazing effort! 🙌🔥", "You're a total champion! 🏆😄", "Great job, keep rocking! 🤘🎉", "You're unstoppable today! 🚀💥", "Absolutely fantastic! 🌟🎉", "You're making waves! 🌊😄", "Keep being awesome! 😎✨", "Epic job! 🚀🥳", "You're flying high! ✈️😊", "Outstanding job! 🌟🎈", "You nailed it! 🎯😄", "Keep soaring! 🦅✨", "You're incredible! 🤩🙌", "You're on fire! 🔥🥳", "Amazing job, keep it up! 🚀😄", "You're thriving! 🌱😊", "Extraordinary effort! 🎖️👏", "Keep shining bright! ✨😄", "Magnificent performance! 🌟🙌", "You're unstoppable! 🚀💪", "You're a powerhouse! 💥🥳", "You're a true superstar! 🤩🌟", "Epic performance! 🚀🎉", "You're doing wonderfully! 😊👏", "Great momentum! Keep it going! 🌟🚀", "Keep dazzling! ✨😄", "You're making magic happen! ✨🪄", "You're unstoppable! 🚀🔥", "Incredible progress! 🙌😄", "You're phenomenal! 🌟🥳", "Keep shining bright! ✨🌞", "You're slaying! 🔥👏", "You're positively radiant! 😊✨", "You're unstoppable today! 🚀🎊", "Outstanding performance! 👏😊", "Keep being fabulous! 🌟🎈", "You're rocking this! 🎸🥳", "You're amazing! Keep going! 🌟✨", "You're absolutely brilliant! 💡🎉", "Keep conquering! 🏅🚀", "Fantastic work! Keep soaring! ✈️🌟", "You're truly impressive! 👏✨", "You're extraordinary! 🌟😊", "Great job! Keep thriving! 🌱🎉", "You're exceptional! 🎉🌟", "Keep up the awesome work! 🙌🥳", "You're fantastic! ✨😄", "You're truly inspirational! 🌈👏", "You're absolutely smashing it! 🚀💥", "You're outstanding! 🌟🎉", "Keep making us proud! 😊🙌", "You're truly unstoppable! 🚀🎈", "You're amazing! Keep pushing! 💪🥳", "You're a legend! 🏅😄", "Keep lighting it up! 🔥✨", "You're doing incredible! 🎉👏", "You're truly spectacular! 🌠😊", "Keep it going! You're doing great! 💪✨", "You're wonderful! 🌟😄", "You're unstoppable brilliance! 🚀✨", "You're absolutely rocking it! 🎸😊", "Keep reaching new heights! 🏔️🎉", "You're superb! ✨🙌", "You're on a fantastic roll! 🎲🥳", "Keep crushing those goals! 🎯😄", "You're brilliant! 💡✨", "You're fantastic beyond words! 🎉👏", "You're totally rocking it! 🤘😎", "Keep it up, superstar! 🌟😊", "You're shining bright today! ✨😄", "Keep smashing it! 🚀💥", "You're truly unstoppable! 🚀🎊", "Outstanding effort! 🎖️✨", "You're awesome, keep it going! 🎉😄", "Keep breaking barriers! 🚧💪", "You're extraordinary every day! 🎉😊", "Keep achieving greatness! 🏆✨", "You're a shining example! ✨😊", "You're a total winner! 🏅😄", "Keep shining, you're amazing! ✨🌞", "You're absolutely crushing it! 💪🔥", "You're fantastic today! 🎉😄", "Keep the greatness coming! 🚀✨", "You're inspirational! 🌈😊", "You're lighting it up! 🔥🎈", "Keep soaring high! 🦅✨", "You're doing an awesome job! 🎉😊", "You're unstoppable greatness! 🚀🌟", "Keep going strong! 💪😄", "You're absolutely remarkable! 🎖️✨", "Keep being amazing! 🌟😊", "You're thriving wonderfully! 🌱🎉", "You're absolutely incredible! 🌠😄", "Keep shining! ✨🎈", "You're exceptional! 🌟👏", "You're unstoppable brilliance today! 🚀😄", "Keep up the excellent work! 🎉🙌", "You're extraordinary! Keep going! 🌟😊", "Keep pushing forward! 🚀🎉", "You're making fantastic progress! 🎈😊", "You're an absolute champion! 🏆😄", "Keep slaying your goals! 🔥👏", "You're fantastic! Keep going strong! 🎉💪", "You're totally impressive! 🌟😄", "Keep rocking! 🎸✨", "You're absolutely magnificent! 🎉🌟", "You're on a roll! Keep it up! 🎲😄", "You're exceptional today! 🎉👏", "Keep shining brightly! ✨😊", "You're totally unstoppable! 🚀🥳", "You're thriving and inspiring! 🌱😊", "Keep excelling! 🎖️😄", "You're doing wonderfully today! 🌟🎉", "You're making it happen! 🚀✨", "Keep being unstoppable! 🔥💪", "You're spectacular! 🎉🌠", "Keep achieving greatness! 🏆✨", "You're positively radiant today! 😊✨", "Keep being fantastic! 🌟😄", "You're crushing everything! 💥💪", "Keep up the amazing work! 🎉🙌", "You're totally epic! 🚀😄", "You're remarkable! 🌟👏", "Keep shining, you're a star! ✨😊", "You're truly magnificent! 🎉😄", "You're on fire! 🔥🚀", "Keep being incredible! 🌟😄", "You're unstoppable today! 🚀✨"]
};
export const getRandomCelebrationMessage = (userLanguage = "en") => {
  const messages = celebrationMessages[userLanguage] || celebrationMessages.en;
  const randomIndex = Math.floor(Math.random() * messages.length);
  return messages[randomIndex];
};
