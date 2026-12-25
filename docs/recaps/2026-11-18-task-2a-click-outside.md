# Recap: task 2a, close menus on outside click

Commit `4bad60b`, part of [Sprint 1](../sprint-1-guide.md).

## Gaps and misconceptions from this session

| What I thought | What is actually true |
|---|---|
| One ref can be passed to several dropdowns | A ref holds one DOM node (an element on the page). Attach it to two elements and it ends up holding whichever was attached last. |
| Put the ref on the dropdown's button | The menu is a sibling of the button, not inside it, so clicks in the menu counted as "outside". The ref goes on the smallest element that contains every button and every menu: the first `div[role=group]`. |
| Passing `ref={toolbarRef}` arrives as the `toolbarRef` prop | A prop arrives under the name you passed it as. `ref=` arrives as `ref`. The question went away once the ref moved onto a div inside Toolbar. |
| `toolbarRef.target` is the clicked element | `target` lives on the event object (`e`), which the browser hands to the handler. A ref has no `.target`. |
| Without cleanup, StrictMode would re-render on each open/close | Without cleanup, StrictMode's mount, unmount, remount leaves two listeners on `document`, so every click runs the handler twice. |
| An early return in the handler means no listener exists | A return in the handler only skips that one click. To stop the listener from being added, the return goes in the effect callback, before `addEventListener`. |
| The listener is removed after the handler runs | The handler can run many times. The cleanup removes the listener only when `openMenu` changes or Toolbar leaves the page. |

## Key concepts

### A ref's lifecycle

```
useRef(null)                 -> ref.current = null
element with ref= on page    -> ref.current = that DOM node   (stays through every click)
element removed from page    -> ref.current = null
```

### An effect's lifecycle with a dependency array

```
render, openMenu = "file"     -> effect runs: adds listener, returns cleanup
press inside the menu group   -> handler runs, openMenu unchanged, listener stays
press on a cell               -> handler sets openMenu = null
render, openMenu = null       -> old cleanup runs (listener removed)
                              -> effect runs again: early return, nothing added
```

When a dependency changes, React always runs the old cleanup first, then the new effect.

### Event order

`mousedown` fires when the button goes down; `click` fires after it comes back up. Your outside handler (on `mousedown`) always runs before any button's `onClick`.

### Commit messages

The first line is the subject: about 50 characters, imperative mood ("Close", "Add"), describing behavior. `git log --oneline` shows only that line. A second `-m` adds a body for details.

## Syntax in plain English

| Code | Plain English |
|---|---|
| `const boxRef = useRef(null)` | Make a box that will later hold an element. |
| `<div ref={boxRef}>` | Put this div into the box once it's on the page. |
| `boxRef.current.contains(e.target)` | Is the element that was pressed this div, or inside it? |
| `useEffect(() => { ... }, [isOn])` | After any render where `isOn` changed, run this. |
| `if (!isOn) return;` (first line of the effect) | Skip the setup entirely while off. |
| `return () => document.removeEventListener(...)` | Before the next run, or when leaving the page, undo the setup. |

Example on a different problem (a modal that closes when you click the dark backdrop):

```jsx
useEffect(() => {
  if (!isModalOpen) return;
  const handlePress = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      setIsModalOpen(false);
    }
  };
  document.addEventListener("mousedown", handlePress);
  return () => document.removeEventListener("mousedown", handlePress);
}, [isModalOpen]);
```

## Interview questions

1. Why does the listener go on `document` instead of an `onClick` on the toolbar div?
2. Why `mousedown` and not `click`?
3. What would break if the ref were on `div.toolbar` instead of the first group div?
