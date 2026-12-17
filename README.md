# motion-island-web

Dynamic Island style notifications for websites. Works with React, Vue, Svelte or plain HTML.

- Tiny, no dependencies
- Isolated with Shadow DOM, so site CSS can't break it
- Loading, success and error states
- `promise()` helper for async actions
- TypeScript types and an optional React hook

## Install

```bash
npm install motion-island-web
```

## Quick start

```js
import { createIsland } from 'motion-island-web';

const island = createIsland({ theme: 'ios' });

island.loading('Verifying...');
island.success('Email verified');
island.error('Invalid user');

// Or wrap any promise:
island.promise(verifyEmail(email), {
  loading: 'Verifying...',
  success: 'Email verified',
  error: 'Invalid user',
});
```

## React

```jsx
import { useIsland } from 'motion-island-web/react';

function Form() {
  const island = useIsland({ theme: 'ios' });
  // island.loading(), island.success(), island.error(), island.promise()
}
```

Options are read once, when the component first mounts.

## Options

| Option | Default | Description |
|---|---|---|
| `position` | `'top'` | `'top'` or `'bottom'` edge |
| `restOffset` | `12` | px from the edge when idle (negative hides it) |
| `activeOffset` | `12` | px from the edge while showing a message |
| `width` / `height` | `120` / `34` | idle size in px |
| `expandedWidth` / `expandedHeight` | `320` / `56` | size while showing a message |
| `duration` | `2500` | ms a success/error message stays |
| `theme` | `'ios'` | `'ios'` or `'samsung'` |

## Methods

| Method | What it does |
|---|---|
| `loading(msg)` | Spinner, stays until replaced |
| `success(msg)` | Green tick, auto-hides |
| `error(msg)` | Red cross, auto-hides |
| `promise(task, msgs)` | Loading, then success or error |
| `hide()` | Collapse and clear the queue |
| `destroy()` | Remove from the page (returns on the next call) |

Several success/error messages sent quickly are shown one after another.

## License

MIT