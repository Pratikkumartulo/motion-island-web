const ICONS = {
  loading: `<svg class="spin" viewBox="0 0 24 24" width="20" height="20">
    <circle cx="12" cy="12" r="9" fill="none" stroke="#fff" stroke-width="3"
      stroke-dasharray="40 20" stroke-linecap="round"/></svg>`,
  success: `<svg viewBox="0 0 24 24" width="20" height="20">
    <circle cx="12" cy="12" r="11" fill="#30d158"/>
    <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.5"
      stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  error: `<svg viewBox="0 0 24 24" width="20" height="20">
    <circle cx="12" cy="12" r="11" fill="#ff453a"/>
    <path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2.5"
      stroke-linecap="round"/></svg>`,
};

const THEMES = {
  ios:     { bg: '#000', radius: null },  // null = full pill shape
  samsung: { bg: '#111', radius: 20 },
};

export function createIsland(options = {}) {
  // 1. defaults, then the developer's options override them
  if (typeof document === 'undefined') {
    const noop = () => {};
    return {
      loading: noop,
      success: noop,
      error: noop,
      hide: noop,
      destroy: noop,
      promise: async (task) => task,
    };
  }
  const cfg = {
    position: 'top',      // 'top' or 'bottom'
    restOffset: 12,       // px from the edge when idle (negative = hidden)
    activeOffset: 12,     // px from the edge while showing a message           // px away from the edge
    width: 120,           // small (idle) size
    height: 34,
    expandedWidth: 320,   // big (message) size
    expandedHeight: 56,
    duration: 2500,       // auto-hide time in ms
    theme: 'ios',
    ...options,
  };
  const theme = THEMES[cfg.theme] || THEMES.ios;
  const smallRadius = cfg.height / 2;
  const bigRadius = theme.radius ?? cfg.expandedHeight / 2;

  let host, shadow, style, pill, iconEl, textEl;
  let mounted = false;
  let timer;

  function mount() {
    if (mounted) return;

    // the host is a tiny empty element; the shadow root hangs off it
    host = document.createElement('div');
    host.style.cssText = 'all: initial;';   // ignore any page CSS on the host itself
    shadow = host.attachShadow({ mode: 'open' });

    style = document.createElement('style');
    style.textContent = `
      @keyframes island-spin { to { transform: rotate(360deg); } }
      .spin { animation: island-spin 1s linear infinite; }
    `;
    shadow.appendChild(style);              // style now lives INSIDE the shadow

    pill = document.createElement('div');
    pill.setAttribute('role', 'status');
    pill.setAttribute('aria-live', 'polite');
    pill.style.cssText = `
      position: fixed; ${cfg.position}: ${cfg.restOffset}px; left: 50%;
      transform: translateX(-50%);
      width: ${cfg.width}px; height: ${cfg.height}px;
      background: ${theme.bg}; color: #fff;
      border-radius: ${smallRadius}px; z-index: 999999; overflow: hidden;
      display: flex; align-items: center; justify-content: center; gap: 10px;
      font: 500 14px -apple-system, system-ui, sans-serif;
      transition: width 0.45s cubic-bezier(0.34, 1.56, 0.64, 1),
                  height 0.45s cubic-bezier(0.34, 1.56, 0.64, 1),
                  border-radius 0.45s,
                  ${cfg.position} 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
    `;

    iconEl = document.createElement('span');
    textEl = document.createElement('span');
    pill.append(iconEl, textEl);
    shadow.appendChild(pill);               // pill goes inside the shadow
    document.body.appendChild(host);        // only the host touches the page

    pill.getBoundingClientRect();
    mounted = true;
  }

  mount(); // build it once at the start

  const queue = [];     // messages waiting for their turn
  let busy = false;     // true while a timed message is on screen

  function show(state, message) {
    mount();
    clearTimeout(timer);
    iconEl.innerHTML = ICONS[state];
    textEl.textContent = message;
    pill.style.width = cfg.expandedWidth + 'px';
    pill.style.height = cfg.expandedHeight + 'px';
    pill.style.borderRadius = bigRadius + 'px';
    pill.style[cfg.position] = cfg.activeOffset + 'px';

    if (state === 'loading') {
      busy = false;                       // loading can always be replaced
    } else {
      busy = true;
      timer = setTimeout(finish, cfg.duration);
    }
  }

  // visual only: shrink the pill back to rest
  function collapse() {
    if (!mounted) return;
    pill.style.width = cfg.width + 'px';
    pill.style.height = cfg.height + 'px';
    pill.style.borderRadius = smallRadius + 'px';
    pill.style[cfg.position] = cfg.restOffset + 'px';
    iconEl.innerHTML = '';
    textEl.textContent = '';
  }

  // called when a timed message has been on screen long enough
  function finish() {
    collapse();
    busy = queue.length > 0;              // stay "busy" if someone is waiting
    if (queue.length) timer = setTimeout(next, 500);  // wait for the shrink animation
  }

  function next() {
    const item = queue.shift();
    if (item) show(item.state, item.message);
  }

  // the single entry point for every notification
  function notify(state, message) {
    if (state !== 'loading' && busy) {
      queue.push({ state, message });     // wait for your turn
      return;
    }
    show(state, message);
  }

  // public hide: clears everything, including the waiting line
  function hide() {
    clearTimeout(timer);
    queue.length = 0;
    busy = false;
    collapse();
  }

  async function promise(task, msgs = {}) {
    notify('loading', msgs.loading || 'Processing...');
    try {
      const result = await task;
      notify('success', msgs.success || 'Done');
      return result;
    } catch (err) {
      notify('error', msgs.error || 'Failed');
      throw err;
    }
  }

  function destroy() {
    clearTimeout(timer);
    queue.length = 0;
    busy = false;
    if (!mounted) return;
    host.remove();
    mounted = false;
  }

  return {
    loading: (msg = 'Processing...') => notify('loading', msg),
    success: (msg = 'Done') => notify('success', msg),
    error: (msg = 'Something went wrong') => notify('error', msg),
    promise,
    hide,
    destroy,
  };
}