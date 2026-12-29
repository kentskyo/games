const steps = {
  ios: ['iPhone or iPad · Safari', 'Tap <b>Share</b>, then <b>Add to Home Screen</b>. Look under <b>View More</b> if needed. Turn on <b>Open as Web App</b> if shown, then tap <b>Add</b>.'],
  android: ['Android · Chrome', 'Tap <b>⋮</b> and choose <b>Install and create shortcut</b> or <b>Add to Home screen</b>. Tap <b>Install</b> or <b>Install app</b>.'],
  chrome: ['Computer · Chrome', 'Select the install icon in the address bar, or choose <b>⋮ → Cast, save, and share → Install page as app</b>. Confirm with <b>Install</b>.'],
  edge: ['Computer · Edge', 'Select <b>App available</b> in the address bar, then choose <b>Install</b>.'],
  mac: ['Mac · Safari', 'In Safari on macOS 14 or later, choose <b>File → Add to Dock</b>. Check the name and select <b>Add</b>.']
};

function device() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  if (/Edg\//.test(ua)) return 'edge';
  if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome/.test(ua)) return 'mac';
  return 'chrome';
}

// Keep the same guide readable over both games, including their global button and touch styles.
export async function showInstallGuide(gameTitle) {
  if (document.readyState === 'loading') {
    await new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, { once: true }));
  }
  if (gameTitle) {
    // A home-screen shortcut should reopen the game without this dialog.
    history.replaceState(history.state, '', location.pathname + location.search);
    if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return;
  }
  const host = document.createElement('div');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <style>
      * { box-sizing: border-box; }
      dialog { color-scheme: dark; width: min(450px, 94vw); max-height: 92dvh; overflow: auto;
        padding: clamp(18px, 5vw, 28px); border: 1px solid #46554f; border-radius: 20px;
        color: #f5f7f4; background: #1a2024; text-align: left; font: 16px/1.5 system-ui, sans-serif;
        box-shadow: 0 18px 70px #0007; overscroll-behavior: contain; }
      dialog::backdrop { background: #070c10bc; }
      header { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
      img { border-radius: 12px; }
      h2 { margin: 0; font-size: 1.4rem; line-height: 1.2; letter-spacing: -.025em; }
      label { font-size: .88rem; color: #bdcdcc; }
      select, button { background: #12191c; color: inherit; padding: 10px; font: inherit;
        border: 1px solid #536662; border-radius: 10px; width: 100%; min-height: 44px; cursor: pointer; }
      select { margin-top: 5px; }
      ol { padding-left: 22px; margin: 16px 0; }
      li { margin: 10px 0; padding-left: 4px; color: #d5e1e0; }
      li::marker { color: #c8f57c; font-weight: bold; }
      b { color: #fff; }
      p { font-size: .91rem; color: #bdcdcc; }
      #prompt { margin-bottom: 10px; background: #c8f57c; color: #132913; font-weight: bold; }
      :focus-visible { outline: 3px solid #c8f57c; outline-offset: 3px; }
    </style>
    <dialog aria-labelledby="guide-title">
      <header><h2 id="guide-title">How to install a game</h2></header>
      <label>Device and browser<select></select></label>
      <ol>
        <li id="first">Choose <b>Install</b> next to the game you want. Confirm the browser prompt if it appears.</li>
        <li id="steps"></li>
        <li>Launch the new icon online. Wait for <b>Game cached for offline play</b> before disconnecting.</li>
      </ol>
      <p role="status">If you don’t see an install option, open the game in a regular window of the browser selected above.</p>
      <button id="prompt" hidden>Install game</button>
      <button id="close">Got it</button>
    </dialog>`;
  const find = selector => root.querySelector(selector);
  const dialog = find('dialog');
  const select = find('select');
  const prompt = find('#prompt');
  const close = find('#close');
  const status = find('p');
  const events = new AbortController();
  if (gameTitle) {
    const icon = new Image(52, 52);
    icon.src = './icon-192.png';
    icon.alt = '';
    find('header').prepend(icon);
    find('h2').textContent = 'Install ' + gameTitle;
    find('#first').remove();
    close.textContent = 'Continue to game';

    // Older Chromium browsers only offer a prompt on the game's own page.
    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault();
      prompt.hidden = false;
      prompt.onclick = async () => {
        close.focus();
        prompt.hidden = true;
        try {
          const choice = await event.prompt();
          if (choice?.outcome === 'dismissed') status.textContent = 'Installation canceled. You can still play in your browser.';
        } catch {
          status.textContent = 'Use the browser menu steps above to install this game.';
        }
      };
    }, { signal: events.signal });
    window.addEventListener('appinstalled', () => {
      prompt.hidden = true;
      status.textContent = 'Installed. Launch the game from its new icon while online to prepare for offline play.';
    }, { signal: events.signal });
  }
  for (const [value, [name]] of Object.entries(steps)) select.add(new Option(name, value));
  select.value = device();
  select.onchange = () => {
    find('#steps').innerHTML = (gameTitle ? '' : 'If there’s no prompt, use the menu on the <b>game page</b>. ') + steps[select.value][1];
  };
  select.onchange();
  close.onclick = () => dialog.close();
  dialog.onclose = () => {
    events.abort();
    host.remove();
  };
  document.body.append(host);
  dialog.showModal();
}
