# Sprint 1 guide

Sprint 1 is milestone 1 of the [project plan](../../../Documents/knowledge/personal/career/cs-career-plan/resume-and-projects-2026-11.md#project-plan-for-the-target-stack): the tracker grid saving to localStorage (the browser's built-in key/value store that survives a page refresh). The task list comes from [sprints.md](../sprints.md); the tutoring rules come from [ai-prompt.md](../ai-prompt.md).

## Status

Checked against commit `56060fd` on 2026-11-18.

| Task                            | State       | Evidence in the code                                                                                                                                                                                           |
| ------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Cleanup warm-up              | done        | No placeholder groups in [Toolbar.jsx](../src/components/Toolbar.jsx); no `.toolbar` rules left in [index.css](../src/index.css); rows and cells have `key` props in [Spreadsheet.jsx](../src/Spreadsheet.jsx) |
| 2. Closing the dropdown         | not started | `toolbarRef` is declared in Toolbar.jsx but not attached to any element; no listeners yet                                                                                                                      |
| 3. Context and controlled cells | not started | no `src/context/` folder; each `<input>` has no `value` or `onChange`                                                                                                                                          |
| 4. Persistence                  | not started | no `localStorage` calls                                                                                                                                                                                        |
| 5. Check it works               | not started |                                                                                                                                                                                                                |

## Where the data will flow when Sprint 1 is done

```
 localStorage ──(read once, lazy initializer)──┐
                                               ▼
                         CellsProvider: cells (2D array) + updateCell()
                               │                         │
                     useContext│                         │ debounced useEffect
                               ▼                         ▼
   Spreadsheet: <input value={cells[r][c]}>        localStorage.setItem
               │
      onChange │ calls updateCell(r, c, text)
               ▼
   updateCell builds a NEW array ──► React re-renders with it
```

## Task 2: Closing the dropdown (15 to 20 min)

Today the only way to close a menu is to click its button again (`toggleMenu` in [Toolbar.jsx](../src/components/Toolbar.jsx)). All four sub-tasks end with the same call: setting `openMenu` back to `null`. The work is deciding _when_ to make that call.

### 2a. Close on clicking outside

**Concepts**

1. A ref (`useRef`) is a box whose `.current` holds the real DOM (Document Object Model, the browser's tree of page elements) node once you pass the ref to an element with `ref={...}`.
2. `document.addEventListener` listens to the whole page, outside React. React calls this an external system, so you subscribe in a `useEffect` and unsubscribe in the effect's cleanup function (the function the effect returns).
3. `node.contains(other)` returns `true` when `other` is `node` itself or anything inside it.

**Syntax on a different problem** (tracking window width):

```jsx
useEffect(() => {
  function handleResize() {
    setWidth(window.innerWidth);
  }
  window.addEventListener("resize", handleResize);
  return () => window.removeEventListener("resize", handleResize);
}, []);
```

```js
const box = document.querySelector(".card");
box.contains(event.target); // true if the event happened inside .card
```

**Questions to answer before you write it**

1. Which element should `toolbarRef` point at, and what is it pointing at right now? - it should point to the individual dropdown where only 1 can take focus and be open at a time.
2. Should the listener exist when no menu is open? What would you put in the dependency array to control that? No it shouldnt. You would place the menuOpen? state
3. `main.jsx` wraps the app in `<StrictMode>`, which in development mounts, unmounts and remounts every component once on purpose. What would you see if you forgot the cleanup? it would rerender the page each time the dropdown opens/closes?

**Docs**

1. [Manipulating the DOM with Refs](https://react.dev/learn/manipulating-the-dom-with-refs) (react.dev)
2. [Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects) (react.dev), the section on subscribing to events
3. [Node: contains() method](https://developer.mozilla.org/en-US/docs/Web/API/Node/contains) (MDN, Mozilla Developer Network)

### 2b. Close on Escape

Same shape as 2a with a different event. `keydown` fires on `document`, and `event.key` is the string `"Escape"` for the Esc key.

**Syntax on a different problem** (photo gallery arrows):

```js
function handleKey(event) {
  if (event.key === "ArrowLeft") showPrevious();
}
```

**Question:** can 2a and 2b share one `useEffect`, and is that cleaner or messier?

**Docs:** [KeyboardEvent: key property](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key) and [Key values for keyboard events](https://developer.mozilla.org/en-US/docs/Web/API/UI_Events/Keyboard_event_key_values) (MDN)

### 2c. Close after picking a menu item

**Concept:** event bubbling. A click on a button also runs the `onClick` of every element wrapping that button, from the inside out, unless something stops it.

**Syntax on a different problem:**

```jsx
<ul onClick={() => console.log("something in the list was clicked")}>
  <li>
    <button onClick={() => addToCart(1)}>Add</button>
  </li>
  <li>
    <button onClick={() => addToCart(2)}>Add</button>
  </li>
</ul>
```

**Questions**

1. You could add `setOpenMenu(null)` to every handler (`handleNewFile`, `applyBorder`, ...). What happens to that approach when there are 30 menu items?
2. [Dropdown.jsx](../src/components/Dropdown.jsx) renders the `role="menu"` div that wraps every item. What would it need to receive as a prop to close the menu itself?

### 2d. Switch menus on hover while one is open

**Concept:** React's `onMouseEnter` fires when the pointer moves onto an element. It does not bubble, so it fires once per element, not once per child.

**Syntax on a different problem** (product list preview):

```jsx
<li onMouseEnter={() => setPreviewId(product.id)}>{product.name}</li>
```

**Questions**

1. Hovering must do nothing when every menu is closed. Which piece of state tells you that, and which component holds it?
2. `toggleMenu` closes the menu if you name the one already open. Is a toggle the right call on hover, or do you need a plain "open this one"?

**Docs:** [Element: mouseenter event](https://developer.mozilla.org/en-US/docs/Web/API/Element/mouseenter_event) (MDN)

**Done when:** each of the four behaviors works, and opening a menu, clicking a cell, then opening it again still works.

## Task 3: Context and controlled cells (20 min)

### 3a. Create the context and wrap the app

**Concepts**

1. Context lets a component read a value from a provider above it without every component in between passing it down as props. `createContext` makes the context object, a provider supplies the value, and `useContext` reads it.
2. In React 19 (your version, per [package.json](../package.json)) the context object itself is the provider: `<MyContext value={...}>`. Older tutorials write `<MyContext.Provider value={...}>`; both appear online.

**Syntax on a different problem** (light/dark theme):

```jsx
// ThemeContext.jsx
import { createContext, useState } from "react";

export const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}

// in any component below the provider
const { theme, setTheme } = useContext(ThemeContext);
```

**Questions**

1. The Toolbar will eventually need the cells too (SUM, borders). Where does the provider have to sit so both Toolbar and Spreadsheet are below it?
2. `rows` and `cols` live in `Spreadsheet` today. Should they move into the context, or be derived from the array's size?
3. How will you build a 100 by 100 array of empty strings? Why is `Array(100).fill(Array(100).fill(""))` a trap? (Type into one cell after trying it.)

**Docs:** [Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context), [createContext](https://react.dev/reference/react/createContext), [useContext](https://react.dev/reference/react/useContext) (react.dev)

Your `.oxlintrc.json` turns on `react/only-export-components`, which warns when one file exports both a component and a non-component. I'm not sure whether it flags a `createContext` export; if it does, that's the reason, not a bug in your code.

### 3b. Make each input controlled

**Concepts**

1. A controlled input gets its `value` from React state and reports every keystroke through `onChange`. React state is then the single source of truth for what the input shows.
2. Immutable update: you never change the existing array (`cells[r][c] = x` is off-limits). You build a new array, copying the untouched parts, and hand it to the setter. React compares old and new by reference, so mutating in place means React may not notice the change.

**Syntax on a different problem** (theater seat map, `seats[row][col]`):

```jsx
<input value={nickname} onChange={(e) => setNickname(e.target.value)} />
```

```js
setSeats((prev) =>
  prev.map((row, r) =>
    r === targetRow
      ? row.map((seat, c) => (c === targetCol ? "taken" : seat))
      : row,
  ),
);
```

**Questions**

1. In the seat map example, which rows are new arrays and which are the same arrays as before? Why is that fine?
2. Why does the example pass a function `(prev) => ...` to the setter instead of using `seats` directly?
3. If you set `value` but forget `onChange`, what happens when you type?

**Docs:** [Updating Arrays in State](https://react.dev/learn/updating-arrays-in-state), [`<input>` reference](https://react.dev/reference/react-dom/components/input), [Reacting to Input with State](https://react.dev/learn/reacting-to-input-with-state) (react.dev)

**Done when:** typing in a cell shows the text, and React DevTools (if installed) shows the context value changing.

## Task 4: Persistence (10 to 15 min)

### 4a. Load on first render with a lazy initializer

**Concept:** `useState(fn)` with a function (not a function call) runs `fn` only on the first render. `useState(fn())` would run it on every render and throw the result away after the first.

```js
const [settings, setSettings] = useState(() => readSettings()); // runs once
const [settings, setSettings] = useState(readSettings()); // runs every render
```

**Docs:** [useState](https://react.dev/reference/react/useState), section on avoiding recreating the initial state (react.dev); [Window: localStorage property](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) (MDN)

### 4b. Save with a debounced `useEffect`

**Concept:** debouncing means waiting until changes stop for a short time before acting, so 20 quick keystrokes cause one save, not 20. In an effect: start a timer, and in the cleanup cancel it. Each new change runs the cleanup first, which cancels the pending timer.

**Syntax on a different problem** (search box):

```js
useEffect(() => {
  const id = setTimeout(() => runSearch(query), 500);
  return () => clearTimeout(id);
}, [query]);
```

**Questions**

1. localStorage stores only strings. What turns your 2D array into a string, and what turns it back?
2. Which file should own the save effect: the provider or `Spreadsheet`? Why?

**Docs:** [setTimeout()](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout), [clearTimeout()](https://developer.mozilla.org/en-US/docs/Web/API/Window/clearTimeout) (MDN)

### 4c. Survive missing or corrupted data

There are three different bad cases, and each fails differently:

| Saved value                                           | What `JSON.parse` does                                  |
| ----------------------------------------------------- | ------------------------------------------------------- |
| nothing saved yet (`getItem` returns `null`)          | find out: run `JSON.parse(null)` in the browser console |
| broken text like `{bad`                               | throws a `SyntaxError`                                  |
| valid JSON of the wrong shape, like `"hello"` or `{}` | succeeds, then your grid code breaks later              |

**Syntax on a different problem** (app settings):

```js
function readSettings() {
  try {
    const parsed = JSON.parse(localStorage.getItem("settings"));
    // your shape check goes here
  } catch {
    // parsing failed
  }
  return DEFAULT_SETTINGS;
}
```

**Question:** what is the smallest check that proves the parsed value is a usable grid? (`Array.isArray` is a start.)

**Docs:** [JSON.parse()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse), [try...catch](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch) (MDN)

## Task 5: Check it works

1. In a terminal in the repo folder, run `npm run dev`.
2. Open the address Vite prints (usually `http://localhost:5173`).
3. Type into three cells in different rows and columns.
4. Press F5 to refresh. The three values should still be there.
5. Press F12 to open DevTools, click the **Application** tab, then **Local Storage** in the left panel, then your localhost entry. Find your key and look at what got saved.
6. In the DevTools **Console** tab, run `localStorage.setItem("YOUR_KEY", "{bad")`, using your real key name, then refresh. The app should load an empty grid, not a blank page.
7. Repeat step 6 with `"\"hello\""` as the value.
8. Run `npm run lint` and read any warnings.
9. Type fast in one cell. Does it lag? If so, note it for later rather than fixing it now: every keystroke creates a new `cells` array, and every component reading the context re-renders, which is 10,000 inputs.

## Before each commit

One commit per task (2, 3, 4) keeps the history readable. Bring each message back for critique. The usual shape is a short imperative summary line, like `close toolbar menus on outside click and Escape`.

## Interview questions for after the sprint

1. Why does the click-outside listener live on `document` and not on the toolbar?
2. What is the difference between a controlled and an uncontrolled input, and which one did this grid start as?
3. Why must state updates be immutable in React? What breaks if they are not?
4. Your save writes the whole grid, about 10,000 mostly empty strings, on every pause. What would a sparse format (only non-empty cells, keyed like `"B7"`) cost and save?
5. Why is the load a lazy initializer and not a `useEffect` that runs after the first render?
