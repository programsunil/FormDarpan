'use strict';
const app = document.getElementById('app');
let csrf = '',
  S = null,
  dirty = false,
  current = null,
  stash = null;
/** An address, a file name or a code inside a text keeps its small letters; admin.css begins every other word with a capital one. */
const CODE = /(\S*(?:https?:|[a-z0-9]\.(?:in|com|org|net|dev|mjs|bat|json|md|txt|pdf|html)\b|[a-z]-[a-z0-9-]*\d)\S*)/,
  small = (t) => t.split(CODE).map((x, i) => (i % 2 ? Object.assign(document.createElement('span'), { className: 'lc', textContent: x }) : x)).filter((x) => x !== '');
const h = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(3).filter((x) => x !== null && x !== undefined && x !== false).flatMap((x) => (typeof x === 'string' && tag !== 'option' ? small(x) : x)));
  return e;
};
let tt;
/** `undo` is [words, what to do]: a button in the message, for as long as it stands there. */
const toast = (m, bad, undo) => {
  const t = document.getElementById('toast');
  t.textContent = m;
  if (undo)
    t.append(
      h(
        'button',
        {
          type: 'button',
          className: 'sm',
          onclick: act(async () => {
            t.className = '';
            await undo[1]();
          }),
        },
        undo[0],
      ),
    );
  t.className = 'on' + (bad ? ' bad' : '') + (undo ? ' act' : '');
  clearTimeout(tt);
  tt = setTimeout(
    () => {
      t.className = '';
    },
    undo ? 12000 : bad || m.length > 90 ? 9000 : 3500,
  );
};
async function call(name, body) {
  const r = await fetch(
    '/api/' + name,
    body === undefined
      ? {}
      : { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF': csrf }, body: JSON.stringify(body) },
  ).catch(() => {
    throw new Error('The connection to the panel is lost. See whether the black window is open; if it is closed, run 1-admin-kholen.bat again.');
  });
  const j = await r.json().catch(() => ({ error: 'No answer' }));
  if (r.status === 401 && !['login', 'hello'].includes(name)) {
    if (dirty && current) stash = current();
    dirty = false;
    gate('The time is over. Log in again.' + (stash ? ' Your unfinished work is safe, do not close this page.' : ''));
  }
  if (!r.ok) throw new Error(j.error || 'trouble');
  beside(j.notice);
  return j;
}
/** Something went wrong next to work that is done. It stands above the page until it is read, so that the short message about the work itself does not cover it. */
let strip = null;
function beside(m) {
  if (!m) return;
  strip?.remove();
  const mine = (strip = h(
    'div',
    { className: 'body' },
    h(
      'div',
      { className: 'box' },
      h('p', { className: 'wrn' }, m),
      h(
        'button',
        {
          type: 'button',
          className: 'sm',
          onclick: () => {
            mine.remove();
          },
        },
        'I have read it',
      ),
    ),
  ));
  mine.setAttribute('role', 'alert');
  app.before(mine);
  mine.scrollIntoView({ block: 'nearest' });
}
/** Half-written work also lies in this browser, in case the power goes. It is content for a public site, never a password. */
const DESK = 'adhura-kaam',
  keepDesk = () => {
    try {
      if (dirty && current) localStorage.setItem(DESK, JSON.stringify({ at: Date.now(), ...current() }));
    } catch {
      /* full or forbidden */
    }
  },
  clearDesk = () => {
    try {
      localStorage.removeItem(DESK);
    } catch {
      /* nothing there */
    }
  },
  readDesk = () => {
    try {
      const x = JSON.parse(localStorage.getItem(DESK));
      return x && (x.vac || x.post) ? x : null;
    } catch {
      return null;
    }
  };
const act = (fn) => async (e) => {
  e?.preventDefault?.();
  const b = e?.submitter || e?.currentTarget;
  if (b?.tagName === 'BUTTON') b.disabled = true;
  try {
    await fn(e);
  } catch (x) {
    toast(x.message, true);
  } finally {
    if (b?.tagName === 'BUTTON') {
      b.disabled = false;
      if (b.isConnected && document.activeElement === document.body) b.focus();
    }
  }
};
const field = (label, input, hint) =>
  h('div', { className: 'f' }, h('label', {}, label, hint && h('span', { className: 'hint' }, hint), input));
const copy = async (t) => {
  await navigator.clipboard.writeText(t);
  toast('Copied');
};
addEventListener('beforeunload', (e) => {
  if (dirty) e.preventDefault();
});

/* ---------- login ---------- */
/** A password nobody has to invent: six groups of four signs, none of which looks like another one (about 105 bits). With five the strength check once refused one (none in 80,000 more): chance can put weak parts into it. Made here in the browser; it goes nowhere but into the two fields. */
function makePassword() {
  const signs = 'abcdefghjkmnpqrstwxyz',
    out = []; // small letters only, easy to type; 21 of them: bytes from 252 on are thrown away, so that every one is equally likely
  while (out.length < 24)
    for (const b of crypto.getRandomValues(new Uint8Array(32))) if (b < 252 && out.length < 24) out.push(signs[b % 21]);
  return out.join('').match(/.{4}/g).join('-');
}
/** The button for it, with the result in readable letters. `forget()` takes it off the screen. */
function maker(...inputs) {
  const show = h('p', { className: 'made' }),
    hint = h('p', { className: 'hint' }),
    box = h(
      'div',
      { className: 'f' },
      h(
        'button',
        {
          type: 'button',
          onclick: () => {
            const p = makePassword();
            for (const i of inputs) i.value = p;
            show.textContent = p;
            show.setAttribute('role', 'status');
            hint.textContent =
              'It is filled in both boxes. Write it on paper now, with the dashes (-); it is not shown again after you go on. Do not take a photo and do not write it in any chat.';
          },
        },
        'Make a strong password',
      ),
      show,
      hint,
    );
  box.forget = () => {
    show.textContent = hint.textContent = '';
  };
  return box;
}
function gate(msg) {
  const pw = h('input', { type: 'password', autocomplete: 'current-password', required: true, autofocus: true, placeholder: 'Enter your password', 'aria-label': 'Password' }),
    code = h('input', {
      className: 'otp-input',
      inputMode: 'numeric',
      autocomplete: 'one-time-code',
      required: true,
      maxLength: 20,
      placeholder: '000000 or recovery code',
      'aria-label': 'Authenticator Code (6 digits)',
    });
  const eye = h(
    'button',
    {
      type: 'button',
      className: 'pw-toggle',
      'aria-label': 'Show password',
      'aria-pressed': 'false',
      tabIndex: -1,
      onclick: () => {
        const show = pw.type === 'password';
        pw.type = show ? 'text' : 'password';
        eye.textContent = show ? 'Hide' : 'Show';
        eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        eye.setAttribute('aria-pressed', String(show));
      },
    },
    'Show',
  );
  const aside = () =>
    h(
      'div',
      { className: 'gate-aside' },
      h(
        'div',
        {},
        h(
          'div',
          { className: 'gate-logo' },
          h('div', { className: 'gate-mark', 'aria-hidden': 'true' }, 'FD'),
          h('div', {}, h('div', { className: 'gate-name' }, 'FormDarpan'), h('div', { className: 'gate-name-hi' }, 'Admin Console')),
        ),
        h('div', { className: 'gate-pill' }, h('span', { className: 'gate-dot' }), 'Local Workstation Only'),
        h(
          'ul',
          { className: 'gate-feats' },
          h('li', {}, h('b', {}, 'Zero Cloud Exposure'), 'Runs strictly on 127.0.0.1 — never exposed online.'),
          h('li', {}, h('b', {}, '2-Factor Authentication'), 'Argon2id passphrase + Google Authenticator TOTP.'),
          h('li', {}, h('b', {}, 'Offline Recovery'), '10 single-use backup codes if your phone changes.'),
        ),
      ),
      h('div', { className: 'gate-aside-foot' }, 'Portal for government jobs, Admit Card and Result'),
    );
  const showForgot = (focusTab = '') => {
    app.replaceChildren(
      h(
        'div',
        { className: 'gate' },
        h(
          'div',
          { className: 'gate-shell' },
          aside(),
          h(
            'div',
            { className: 'gate-main' },
            h('h1', {}, 'Account Recovery'),
            h('p', { className: 'gate-sub' }, 'Reset password or phone · No posts or data are lost'),
            h(
              'div',
              { className: 'fp-box', style: focusTab === 'phone' ? 'border-color:var(--link)' : '' },
              h('h2', {}, 'Lost or Changed Phone?'),
              h('p', {}, 'Enter any one of your 10 saved Recovery Codes directly in the Authenticator Code field on Sign In.'),
            ),
            h(
              'div',
              { className: 'fp-box', style: focusTab === 'pw' ? 'border-color:var(--link)' : '' },
              h('h2', {}, 'Forgot Password?'),
              h(
                'ol',
                {},
                h('li', {}, 'Close this panel window and open the 02-Website folder.'),
                h('li', {}, 'Double-click 6-password-bhool-gaye.bat and type RESET.'),
                h('li', {}, 'Run 1-admin-kholen.bat to set a new password and scan a new QR code.'),
              ),
            ),
            h('button', { type: 'button', className: 'main gate-btn', onclick: () => gate(msg) }, '← Back to Sign In'),
          ),
        ),
      ),
    );
  };
  app.replaceChildren(
    h(
      'div',
      { className: 'gate' },
      h(
        'form',
        {
          className: 'gate-shell',
          onsubmit: act(async () => {
            const r = await call('login', { password: pw.value, code: code.value });
            csrf = r.csrf;
            if (r.recoveryLeft < 3) toast(`Only ${r.recoveryLeft} recovery codes are left`, true);
            await home();
          }),
        },
        aside(),
        h(
          'div',
          { className: 'gate-main' },
          h('h1', {}, 'Sign In'),
          h('p', { className: msg ? 'wrn' : 'gate-sub' }, msg || 'Log in to the admin panel'),
          h(
            'div',
            { className: 'gate-field' },
            h(
              'div',
              { className: 'lbl-row' },
              h('label', {}, 'Password'),
              h('button', { type: 'button', className: 'link-btn', tabIndex: -1, onclick: () => showForgot('pw') }, 'Forgot password?'),
            ),
            h('div', { className: 'pw-box' }, pw, eye),
          ),
          h(
            'div',
            { className: 'gate-field' },
            h(
              'div',
              { className: 'lbl-row' },
              h('label', {}, 'Authenticator Code (6 digits)'),
              h('button', { type: 'button', className: 'link-btn', tabIndex: -1, onclick: () => showForgot('phone') }, 'Lost phone?'),
            ),
            code,
          ),
          h('button', { className: 'main gate-btn' }, 'Sign In'),
          h('div', { className: 'gate-foot' }, 'Want to change your password? Update it inside the Security tab after signing in.'),
        ),
      ),
    ),
  );
}
/** The black window hands the set-up code over behind "#". It is read once and taken out of the address, so that it does not stay in the history of the browser. */
let handed = '';
try {
  handed = /^#([A-Z2-7]{12})$/.exec(location.hash)?.[1] ?? '';
  if (location.hash) history.replaceState(null, '', location.pathname);
} catch {
  /* the page is only pretended */
}
function setup(msg) {
  let refused = ''; // six quick presses once used up all ten tries with the same wrong code
  const sc = h('input', { required: true, autocomplete: 'off', value: handed, readOnly: !!handed }),
    pw = h('input', { type: 'password', autocomplete: 'new-password', required: true, minLength: 12 }),
    pw2 = h('input', { type: 'password', autocomplete: 'new-password', required: true });
  app.replaceChildren(
    h(
      'div',
      { className: 'gate' },
      h(
        'form',
        {
          className: 'box gate-card',
          onsubmit: act(async () => {
            if (pw.value !== pw2.value) throw new Error('The two passwords are different');
            if (refused && sc.value === refused)
              throw new Error('This very code was wrong just now. Compare it with the black window and correct it; you get 10 tries in total.');
            const r = await call('setup-start', { code: sc.value, password: pw.value }).catch((e) => {
              if (/setup code is wrong/.test(e.message)) refused = sc.value;
              throw e;
            });
            setup2(r);
          }),
        },
        h('h1', {}, 'First-time setup'),
        h('p', msg ? { className: 'wrn' } : {}, msg || 'First step: make your password.'),
        field('Setup code', sc, handed ? 'It is filled in by itself, do not touch it.' : 'It is written in the black window after SETUP CODE'),
        maker(pw, pw2),
        field(
          'New password',
          pw,
          'Press the button above, or write your own: at least 12 letters, four or five words that do not belong together; names, gods, slogans or counting are not allowed.',
        ),
        field('The same password again', pw2),
        h('button', { className: 'main' }, 'Go on'),
      ),
    ),
  );
}
function setup2(r) {
  const code = h('input', { inputMode: 'numeric', autocomplete: 'one-time-code', required: true, maxLength: 6 }),
    ok = h('input', { type: 'checkbox', required: true });
  const img = h('img', { className: 'qr', alt: 'QR code' });
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(r.qr);
  app.replaceChildren(
    h(
      'div',
      { className: 'gate' },
      h(
        'form',
        {
          className: 'box gate-card',
          onsubmit: act(async () => {
            // After 30 minutes or too many wrong codes this page is dead; going back to the start is the only way on.
            const x = await call('setup-finish', { code: code.value }).catch((e) => {
              if (/Start the setup again/.test(e.message)) {
                setup(
                  'The time is over or a wrong code was entered too often. Start again: cross out the recovery codes on the paper and remove "Portal Admin" from the mobile app. Everything will now be made new.',
                );
                return null;
              }
              throw e;
            });
            if (!x) return;
            csrf = x.csrf;
            loginMade();
          }),
        },
        h('h1', {}, 'Second step: connect the phone'),
        h('p', { className: 'wrn' }, 'The login is not made yet. It is made only when you press the green button "Finish setup" at the very bottom.'),
        h('p', {}, 'Open Google Authenticator (or a similar app) on the phone, press + and scan this QR.'),
        img,
        h('p', { className: 'hint' }, 'If it cannot be scanned, type this: ', h('b', {}, r.secret.replace(/(.{4})/g, '$1 '))),
        h('p', {}, h('b', {}, 'Recovery codes: '), 'If the phone is lost, you log in with these. Each code works once. Write them on paper.'),
        h(
          'ul',
          { className: 'codes' },
          r.codes.map((c) => h('li', {}, c)),
        ),
        h('p', {}, h('label', { className: 'ck' }, ok, 'I have written the recovery codes on paper')),
        field('The 6-digit code shown under "Portal Admin" in the app', code),
        h('button', { className: 'main' }, 'Finish setup'),
      ),
    ),
  );
}
/** The end of the setup says so in words: without this page people thought they were through one step too early. */
function loginMade() {
  app.replaceChildren(
    h(
      'div',
      { className: 'gate' },
      h(
        'div',
        { className: 'box', role: 'status' },
        h('h1', {}, 'The login is made'),
        h('p', { className: 'fine' }, 'The setup is finished and saved.'),
        h('p', {}, 'From now on, opening the panel always needs two things: the password on the paper and the 6-digit code from the phone.'),
        h('p', {}, h('b', {}, 'Next task: '), 'Fill in your name, city and email in Settings. They will be printed on the site.'),
        h(
          'button',
          {
            type: 'button',
            className: 'main',
            onclick: act(async () => {
              await home();
              go('settings', settings);
            }),
          },
          'Fill in name and city',
        ),
        ' ',
        h('button', { type: 'button', onclick: act(home) }, 'Open the panel'),
      ),
    ),
  );
}

/* ---------- frame ---------- */
const TABS = [
  ['today', 'Today', today],
  ['posts', 'Posts', posts],
  ['vacancies', 'Job list', vacancies],
  ['notices', 'New notices', notices],
  ['channels', 'Channels', channels],
  ['trash', 'Deleted', trash],
  ['site', 'Build and send the site', sitePage],
  ['settings', 'Settings', settings],
  ['safety', 'Security and backup', safety],
];
let main;
/** Leaving a form with "yes, throw it away" also empties its copy in the browser. Only a form with `current` has one; what a power cut left of another form stays. */
function go(id, fn, ...a) {
  if (dirty) {
    if (!confirm('The changes are not saved. Leave? What you wrote will be lost.')) return;
    if (current) clearDesk();
  }
  dirty = false;
  current = null;
  for (const b of app.querySelectorAll('.tabs button')) b.toggleAttribute('aria-current', b.dataset.id === id);
  main.replaceChildren();
  scrollTo(0, 0);
  fn(...a);
}
/** Opens work that was not saved, as it stood. */
const again = (x) => {
  if (x.vac) go('vacancies', vacancy, x.vac, x.id, x.rev);
  else {
    main.replaceChildren();
    editor(x.post, x.versions, x.was, x.prev);
  }
  dirty = true;
};
async function home() {
  S = await call('state');
  main = h('main', { className: 'body' });
  app.replaceChildren(
    h(
      'header',
      { className: 'bar' },
      h(
        'div',
        { className: 'bar-brand' },
        h('div', { className: 'bar-mark', 'aria-hidden': 'true' }, 'FD'),
        h('h1', {}, S.site.name, h('span', { className: 'bar-en' }, 'Admin')),
      ),
      h(
        'nav',
        { className: 'tabs' },
        TABS.map(([id, t, fn]) =>
          h(
            'button',
            {
              type: 'button',
              'data-id': id,
              onclick: act(async () => {
                S = await call('state');
                go(id, fn);
              }),
            },
            t,
          ),
        ),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'bar-out',
          onclick: act(async () => {
            if ((dirty || readDesk()) && !confirm('The changes are not saved. Leave? What you wrote will be lost.')) return;
            dirty = false;
            clearDesk();
            await call('logout', {});
            gate('Signed out.');
          }),
        },
        'Logout',
      ),
    ),
    main,
  );
  go('today', today);
  if (stash) {
    const x = stash;
    stash = null;
    again(x);
    toast('Your unfinished work is back. Save it now.');
  }
}

/** What a page is called to which an old address leads. */
const wayName = (to) => S.goals?.[to] ?? S.posts.find((x) => `/${x.slug}/` === to)?.title ?? to;
/**
 * Asked before a page that readers may know is taken away, whether into the trash or back to a draft. The browser's own box has no list to choose from, so the question stands in one of ours.
 * Answers null for "leave it", otherwise where the old address shall lead ('' for nowhere). The server checks the choice again.
 */
const farewell = (p, title, after, yes) =>
  new Promise((ok) => {
    let said = null;
    const was = S.moves?.[p.slug] ?? '',
      posts = S.posts
        .filter((x) => x.status === 'published' && !x.sample && x.slug !== p.slug)
        .sort((a, b) => {
        const ae = a.end && a.end < S.today ? 1 : 0,
          be = b.end && b.end < S.today ? 1 : 0;
        if (ae !== be) return ae - be;
        return b.updated.localeCompare(a.updated);
      }),
      kin = (x) => !!p.exam && x.exam === p.exam;
    const list = (label, l) =>
        l.length > 0 &&
        h(
          'optgroup',
          { label },
          l.map(([v, t]) => h('option', { value: v, selected: v === was }, t)),
        ),
      of = (l) => l.map((x) => [`/${x.slug}/`, x.title]);
    const to = h(
      'select',
      {},
      h('option', { value: '' }, 'Nowhere (shows "Page not found")'),
      list('Posts of the same recruitment', of(posts.filter(kin))),
      list('Lists', Object.entries(S.goals ?? {})),
      list('Other published posts', of(posts.filter((x) => !kin(x)))),
    );
    const box = h(
      'dialog',
      {
        className: 'box sawal',
        'aria-labelledby': 'ask-title',
        onclose: () => {
          box.remove();
          ok(said);
        },
      },
      h('h2', { id: 'ask-title', tabIndex: -1, autofocus: true }, title),
      h(
        'p',
        {},
        'This post was already published. After you remove it, people who open its old links from Google, WhatsApp and other places will see "Page not found", until you choose another page below.',
      ),
      h(
        'p',
        {},
        'If the recruitment was cancelled, do not remove it: tick "This recruitment was cancelled" and press "Publish changes". Then the page stays and says "Recruitment cancelled" at the top. If the date has passed, you do not need to remove it either.',
      ),
      field('Where should people who open the old link go', to, 'If there is another page for the same recruitment, choose it. If no page fits, "Nowhere" is fine.'),
      h('p', {}, after),
      h(
        'div',
        { className: 'acts' },
        h(
          'button',
          {
            type: 'button',
            className: 'red',
            onclick: () => {
              said = to.value;
              box.close();
            },
          },
          yes,
        ),
        h('button', { type: 'button', onclick: () => box.close() }, 'Leave it'),
      ),
    );
    app.append(box);
    box.showModal();
  });

/* ---------- today ---------- */
const when = (t) => new Date(t).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
const saveBackup = async () => {
  const r = await call('backup', {});
  toast(`Backup made: ${r.files} files. ${r.second}`, !!r.problem);
  S = await call('state');
};
/** Last sending and last live check, in words. */
function onlineWords(T) {
  const { sent, check: c, due, trialOk, passed } = T.online ?? {};
  if (T.waiting.never && !sent)
    return [
      h(
        'p',
        { className: 'hint' },
        'The site has not been sent to the internet yet. This is normal until you send it yourself; your work is safe on this computer.',
      ),
    ];
  const ask = 'Open the "Sending page" and press "Check Live Site" (about two minutes after sending).';
  // Until the real address has passed once, nobody knows here whether the domain is connected: both ways are named.
  const both = [
    h(
      'p',
      {},
      'If the domain (real address) is not connected yet, check the trial address. In the 02-Website folder, type powershell in the address bar at the top, press Enter and run this, with your own name in place of "some-name" (the full way is in the second guide of 03-Hosting, "rehearsal"):',
    ),
    h('pre', {}, 'node tools/check-live.mjs --base https://some-name.pages.dev'),
    h('p', {}, 'If the hosting is Hostinger, the trial address ends with .hostingersite.com instead of .pages.dev.'),
    h('p', {}, 'If the domain is already connected, ' + ask),
  ];
  return [
    h(
      'p',
      {},
      sent
        ? `Last sent: ${when(sent.at)} (${sent.pages} pages, ${sent.posts} posts)`
        : 'No record was found on this computer of when it was last sent.',
    ),
    c &&
      h(
        'p',
        { className: !c.ok ? (trialOk ? 'wrn' : 'err') : due && !trialOk ? '' : 'fine' },
        `Last live check: ${when(c.at)}${c.trial ? `, on the trial address (${c.trial})` : ''}: ${c.ok ? `all fine (${c.looked} pages and files)` : `trouble found (${c.bad})`}${c.before ? '. This is from before the last sending' : ''}.`,
      ),
    trialOk &&
      h(
        'p',
        {},
        `The trial address is fine. The real address${/CHANGE-ME/.test(S.site.url) ? '' : ` (${S.site.url.replace(/^https:\/\//, '')})`} will be checked after the domain is connected, nothing to do now. If the domain is already connected, open the "Sending page" and press "Check Live Site".`,
      ),
    trialOk
      ? !c.ok &&
        h(
          'p',
          {},
          'The real address did not open at all. If the domain is not connected yet, this is normal before the domain is connected. If it is connected, run the check once more.',
        )
      : c && !c.ok && !c.before
        ? [
            h(
              'p',
              { className: 'wrn' },
              'Check again: ' + (passed ? ask : 'Choose your way from the two below.') + ' If there is still trouble, read the result written there.',
            ),
            !passed && both,
          ]
        : due && [
            h(
              'p',
              { className: 'wrn' },
              'After sending, the check of the real site is still to be done. ' + (passed ? ask : 'Choose your way from the two below.'),
            ),
            !passed && both,
          ],
    !c && !sent && h('p', { className: 'wrn' }, 'No record of a live check was found either. ' + ask),
  ];
}
async function today() {
  const box = h('div', {}, h('p', { className: 'hint' }, 'Looking…'));
  main.append(box);
  const T = await call('today');
  S.today = T.today;
  const see = (view) => () => {
      V.view = view;
      V.q = V.state = '';
      V.n = 100;
      go('vacancies', vacancies);
    },
    roll = (el, n) => {
      if (n <= 0 || typeof requestAnimationFrame !== 'function') return el;
      if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches) return el;
      const t0 = performance.now(),
        dur = 650;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur),
          e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(n * e).toLocaleString('en-IN');
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = n.toLocaleString('en-IN');
      };
      requestAnimationFrame(step);
      return el;
    },
    count = (n, words, view, late) =>
      h(
        'button',
        { type: 'button', className: 'count' + (late && n ? ' late' : ''), onclick: see(view) },
        roll(h('b', {}, n.toLocaleString('en-IN')), n),
        words,
      );
  const list = (title, l, hint, say, accent = 'accent-gold') =>
    h(
      'div',
      { className: `box ${accent}` },
      h('h2', {}, `${title} (${l.length})`),
      h('p', { className: 'hint' }, hint),
      l.length > 0 &&
        h(
          'ul',
          { className: 'todo' },
          l
            .slice(0, 12)
            .map((p) =>
              h(
                'li',
                {},
                h('button', { type: 'button', className: 'sm', onclick: act(() => open(p.slug)) }, 'Open'),
                h('span', {}, p.title, say && h('span', { className: 'hint' }, say(p))),
              ),
            ),
        ),
      l.length > 12 && h('p', { className: 'hint' }, `and ${l.length - 12} more, see "Posts"`),
    );
  const days = (d) => {
      const n = until(d);
      return n === 0 ? 'last day today' : `${n} ${n === 1 ? 'day' : 'days'} left`;
    },
    L = T.links;
  const desk = readDesk();
  box.replaceChildren(
    ...[
      desk &&
        h(
          'div',
          { className: 'box' },
          h(
            'p',
            { className: 'wrn' },
            `An unfinished work is kept: "${(desk.vac ? desk.vac.title : desk.post.shortTitle || desk.post.title) || 'without a name'}" (${new Date(desk.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })})`,
          ),
          h(
            'div',
            { className: 'acts' },
            h('button', { type: 'button', className: 'main', onclick: () => again(desk) }, 'Bring back'),
            h(
              'button',
              {
                type: 'button',
                onclick: () => {
                  clearDesk();
                  go('today', today);
                },
              },
              'Throw away',
            ),
          ),
        ),
      T.broken.length
        ? h(
            'div',
            { className: 'box' },
            h(
              'p',
              { className: 'err' },
              `The file of ${T.broken.length} posts is damaged: ${T.broken.join('; ')}. Bring the old version back with "5-backup-wapas-layen.bat".`,
            ),
          )
        : '',
      (T.trouble?.own || T.trouble?.second) &&
        h(
          'div',
          { className: 'box' },
          h('h2', {}, 'Trouble with the backup'),
          T.trouble.own && h('p', { className: 'err' }, T.trouble.own),
          T.trouble.own &&
            h(
              'p',
              {},
              'What to do: if the name of a file is written above, first correct it or remove it from the content folder. Otherwise see that the disk has space. Then press the button below.',
            ),
          T.trouble.second && h('p', { className: 'wrn' }, T.trouble.second),
          T.trouble.second &&
            h(
              'p',
              {},
              `What to do: plug in the USB stick and see that it has the folder ${S.prefs.backupDir}. If the address has changed, correct it in "Settings". Then press the button below.`,
            ),
          h(
            'button',
            {
              type: 'button',
              className: 'main',
              onclick: act(async () => {
                await saveBackup();
                go('today', today);
              }),
            },
            'Make a backup now',
          ),
        ),
      T.trouble?.late &&
        h(
          'div',
          { className: 'box' },
          h('h2', {}, 'Time for a new copy on the USB stick'),
          h('p', {}, T.trouble.late),
          h(
            'p',
            {},
            `What to do: plug in the USB stick and run "8-poori-copy-USB.bat". When it says that the copy is made, press "I have made the copy" here, then take the USB stick out. Place: ${S.prefs.backupDir}`,
          ),
          h(
            'button',
            {
              type: 'button',
              onclick: act(async () => {
                if ((await call('today')).trouble.late)
                  throw new Error('A new copy is not seen yet. Leave the USB stick in, see that the copy was made in this very place: ' + S.prefs.backupDir);
                go('today', today);
              }),
            },
            'I have made the copy',
          ),
        ),
      h(
        'div',
        { className: 'box accent-blue' },
        h('h2', {}, 'Job list: ', roll(h('span', {}, T.open.toLocaleString('en-IN')), T.open), ' open'),
        h(
          'div',
          { className: 'counts' },
          count(T.ends[0], 'Closing today', 'soon', true),
          count(T.ends[1], 'Closing tomorrow', 'soon'),
          count(T.ends[2], 'Closing in 7 days', 'soon'),
          count(T.stale, 'Not checked for 14 days', 'old', true),
          count(T.wrong, 'With a mistake, not on the site', 'bad', true),
          count(T.hidden, 'Hidden jobs', 'hidden'),
          count(T.over, 'Date has passed', 'over'),
        ),
        h('p', { className: 'hint' }, `Added to the list today: ${T.added.rows}. Checked with the notice today: ${T.added.checked}.`),
        h(
          'div',
          { className: 'acts' },
          h(
            'button',
            {
              type: 'button',
              className: 'main',
              onclick: () => {
                main.replaceChildren();
                editor(null, [], '');
              },
            },
            'New Post',
          ),
          h('button', { type: 'button', onclick: () => vacancy({}) }, 'Add Job'),
          h('button', { type: 'button', onclick: () => excel() }, 'Import from Excel'),
        ),
      ),
      findsBox(T.finds),
      h(
        'div',
        { className: 'box accent-purple' },
        h('h2', {}, 'What readers do not see yet'),
        onlineWords(T),
        T.waiting.never
          ? ''
          : T.waiting.n
            ? h(
                'p',
                { className: T.waiting.gone ? 'err' : 'wrn' },
                `${T.waiting.n} changes are still to be sent.${T.waiting.gone ? ` Among them are ${T.waiting.gone} posts that you removed, but they can still be seen on the internet. Press "Send live" at once.` : ''}`,
              )
            : h('p', { className: 'fine' }, 'Everything has been sent.'),
        h('button', { type: 'button', onclick: sendPage[1] }, 'Sending page'),
      ),
      T.fresh.length > 0 && list('Posts published today', T.fresh, 'Open them once on the site and look.', null, 'accent-green'),
      list('Drafts, not published yet', T.drafts, 'Check them with the notice and publish them, or remove them if they are of no use.', null, 'accent-gold'),
      list('Posts that close in 3 days', T.closing, 'The date is often extended in the last days. Open the notice page once.', (p) =>
        days(p.end), 'accent-red',
      ),
      T.revise?.length > 0 && list('Posts with a sentence to change', T.revise, 'A sentence in these is out of date since today. Change it, then write the next day or empty the box.', (p) => nice(p.revise), 'accent-purple'),
      list('Posts to check again', T.recheck, 'These were not checked with the notice for 14 days.', (p) =>
        p.checked ? 'last time ' + nice(p.checked) : 'never checked', 'accent-gold',
      ),
      h(
        'div',
        { className: 'box accent-red' },
        h(
          'h2',
          {},
          `Broken links (${L ? L.bad.length : '?'}${L?.never ? `, and ${L.never.toLocaleString('en-IN')} not looked at even once` : ''})`,
        ),
        !L
          ? h('p', { className: 'wrn' }, 'The links have not been checked even once.')
          : h(
              'p',
              { className: 'hint' },
              `Last check ${nice(L.on)}: ${L.total} links opened.${L.skipped ? ` ${L.skipped} were left out.` : ''}${L.note ? ` Look at ${L.note} once.` : ''}`,
            ),
        L &&
          L.bad.length > 0 &&
          h(
            'ul',
            { className: 'todo' },
            L.bad.map((b) =>
              h(
                'li',
                {},
                h('button', { type: 'button', className: 'sm', onclick: () => visit(b.url) }, 'See link'),
                h('span', {}, b.at, h('span', { className: 'hint' }, b.m)),
              ),
            ),
          ),
        h(
          'button',
          {
            type: 'button',
            onclick: act(async (e) => {
              toast('The links are being opened, it takes about two minutes. As many as possible are looked at, those not checked for the longest time first.');
              const r = await call('check-links', {});
              toast(r.ok ? 'The check is finished' : 'The check is finished, some links must be corrected', !r.ok);
              go('today', today);
            }),
          },
          L?.never ? `Check the next links (${L.never.toLocaleString('en-IN')} left)` : 'Check links',
        ),
      ),
      h(
        'div',
        { className: 'box accent-green' },
        h('h2', {}, 'Backup'),
        h(
          'p',
          !T.trouble?.own && T.backup >= T.today ? { className: 'fine' } : { className: 'wrn' },
          T.backup ? `Last backup: ${nice(T.backup)}` : 'There is no backup yet. Make one in "Security and backup".',
        ),
        !S.prefs.backupDir && h('p', { className: 'hint' }, 'No copy is made in the second place (USB stick) yet. Name the folder in "Settings".'),
      ),
    ].filter(Boolean),
  );
}

/* ---------- new notices of the district sites ---------- */
const NV = { view: 'new', state: '', q: '', n: 50, y: 0 };
const FIND = {
  new: 'New, still to read',
  after: 'With result, list and exam',
  listed: 'Their job is in our list',
  done: 'Removed by you',
  over: 'Gone from the site',
};
const findWords = (r) =>
  r.all
    ? `The sites are being read: ${r.done} of ${r.all}, ${r.found} new notices so far. You can go on with other work, only do not close the black window.`
    : 'The work is starting…';
function findsBox(f) {
  if (!f) return '';
  const old = f.on && Date.now() - Date.parse(f.on) > 2 * 864e5;
  return h(
    'div',
    { className: 'box accent-gold' },
    h('h2', {}, `New notices of the districts (${f.n})`),
    f.running
      ? h('p', { className: 'hint' }, findWords(f.running))
      : f.on
        ? h(
            'p',
            { className: old ? 'wrn' : 'hint' },
            `Last searched: ${when(f.on)}.${f.unread ? ` ${f.unread} of ${f.all} sites could not be read.` : ''}${f.partly ? ` ${f.partly} were read only in part.` : ''}`,
          )
        : h('p', { className: 'wrn' }, 'The sites of the districts have not been read completely even once.'),
    f.last && h('p', { className: 'err' }, 'The last search was not finished: ' + f.last),
    h(
      'button',
      {
        type: 'button',
        onclick: () => {
          NV.view = 'new';
          go('notices', notices);
        },
      },
      f.n ? 'See notices' : 'Open page',
    ),
  );
}
async function notices() {
  const box = h('div', {}, h('p', { className: 'wait' }, 'The notices are opening…'));
  main.append(box);
  const L = S.lists;
  let R = await call('notices');
  S.today = R.today;
  if (R.off) {
    box.replaceChildren(
      h(
        'div',
        { className: 'box' },
        h('p', { className: 'err' }, 'The file with the district sites (district-sites.json) was not found. Copy the whole project again.'),
      ),
    );
    return;
  }
  const have = (x) => !!x.row && !x.again,
    VIEW = {
      new: (x) => !x.done && !have(x) && !x.over && x.kind === 'job',
      after: (x) => !x.done && !have(x) && !x.over && x.kind === 'after',
      listed: (x) => have(x),
      done: (x) => x.done && !have(x),
      over: (x) => x.over && !x.done && !have(x),
    };
  const top = h('div'),
    body = h('div'),
    sum = h('p', { className: 'hint' }),
    acts = h('div', { className: 'acts' }),
    more = h('button', {
      type: 'button',
      onclick: () => {
        NV.n += 100;
        draw();
      },
    });
  const vw = h('select', { 'aria-label': 'Which notices' }),
    st = h('select', { 'aria-label': 'State' }),
    q = h('input', {
      type: 'search',
      value: NV.q,
      placeholder: 'Search by district or by a word of the notice',
      'aria-label': 'Search by district or by a word of the notice',
    });
  const reload = async () => {
      R = await call('notices');
      draw();
    },
    btn = (t, fn, cls = 'sm') => h('button', { type: 'button', className: cls, onclick: fn }, t);
  const mark = async (l, done) => {
    const ids = l.map((x) => x.id);
    await call('notices-mark', { ids, done });
    toast(
      done ? (ids.length > 1 ? `${ids.length} notices removed.` : 'Removed.') : 'It is back.',
      false,
      done
        ? [
            'Bring back',
            async () => {
              await call('notices-mark', { ids, done: false });
              await reload();
            },
          ]
        : undefined,
    );
    await reload();
  };
  const make = (x) => {
    NV.y = scrollY;
    go('notices', vacancy, {
      state: x.state,
      place: x.place,
      level: 'district',
      notice: x.links[0] || '',
      from: { title: x.title, place: x.place, start: x.start, down: x.down },
    });
  };
  const item = (x) =>
    h(
      'li',
      { className: 'find' },
      h(
        'div',
        { className: 'what' },
        h(
          'p',
          {},
          h('b', {}, x.place + (x.body ? ' ' + x.body : '')),
          `, ${L.STATES[x.state] ?? x.state}`,
          x.again && h('span', { className: 'hint' }, 'A new file was added to a notice you have already seen'),
        ),
        h('p', {}, x.title),
        x.more &&
          h('details', { open: x.title.length < 60 }, h('summary', {}, 'Description on the site'), h('p', { className: 'hint' }, x.more)),
        h(
          'p',
          { className: 'hint' },
          [
            x.start && `Put on the site: ${nice(x.start)}`,
            x.down && `Goes off the site: ${nice(x.down)} (this is not the Last Date to apply)`,
            `Found by us: ${nice(x.found)}`,
            x.longer && `Seen on ${nice(x.longer)} that its time was extended`,
          ]
            .filter(Boolean)
            .join('. '),
        ),
        x.ask &&
          h(
            'p',
            { className: 'wrn' },
            `${x.ask} asks for permission before anybody links to it. If you add the job, it will not go online until the permission is there.`,
          ),
        x.strange > 0 && h('p', { className: 'wrn' }, `${x.strange} of its links are of an unknown or unsafe site, so they are not shown here.`),
        x.row &&
          h(
            'p',
            { className: x.again ? 'wrn' : 'fine' },
            x.again
              ? `Its job is in our list (${x.row}). See whether the new file has changed the date or the posts.`
              : `It is in our list: ${x.row}`,
          ),
      ),
      h(
        'div',
        { className: 'mini' },
        x.links.map((u, i) => btn(x.links.length > 1 ? `File ${i + 1}` : 'Open notice', () => visit(u))),
        x.page && x.page !== x.links[0] && btn('List of the site', () => visit(x.page)),
        !x.row && btn('Add job', () => make(x)),
        !have(x) &&
          (x.done
            ? btn(
                'Bring back',
                act(() => mark([x], false)),
              )
            : btn(
                'Of no use',
                act(() => mark([x], true)),
              )),
      ),
    );
  function draw() {
    const all = R.items.filter(VIEW[NV.view]),
      states = [...new Set(all.map((x) => x.state))].sort((a, b) => (L.STATES[a] ?? a).localeCompare(L.STATES[b] ?? b, 'hi'));
    if (NV.state && !states.includes(NV.state)) NV.state = '';
    vw.replaceChildren(
      ...Object.entries(FIND).map(([k, t]) =>
        h('option', { value: k, selected: k === NV.view }, `${t} (${R.items.filter(VIEW[k]).length})`),
      ),
    );
    st.replaceChildren(
      h('option', { value: '' }, 'All states'),
      ...states.map((s) =>
        h('option', { value: s, selected: s === NV.state }, `${L.STATES[s] ?? s} (${all.filter((x) => x.state === s).length})`),
      ),
    );
    const w = plain(NV.q.trim()).split(/\s+/),
      l = all.filter(
        (x) =>
          (!NV.state || x.state === NV.state) &&
          w.every((t) => plain([x.place, x.body, x.title, x.more, L.STATES[x.state] ?? '', x.state].join(' ')).includes(t)),
      ),
      shown = l.slice(0, NV.n);
    top.replaceChildren(
      h(
        'div',
        { className: 'box' },
        h('h2', {}, 'New notices of the districts'),
        h(
          'p',
          {},
          'This list only tells that something new has come on the official site of a district. Nothing from it goes to the website by itself. Open and read the notice; if it is useful, press "Add job", otherwise "Of no use".',
        ),
        R.broken && h('p', { className: 'err' }, 'The file with the new notices is damaged. Press "Search now", a new one will be made.'),
        R.last && h('p', { className: 'err' }, 'The last search was not finished: ' + R.last),
        (R.notes ?? []).map((m) => h('p', { className: 'wrn' }, m)),
        R.running
          ? h('p', { className: 'wrn' }, findWords(R.running))
          : h(
              'p',
              { className: R.on ? 'hint' : 'wrn' },
              R.on
                ? `Last searched: ${when(R.on)}. ${R.read} of ${R.all} sites were read${R.partly ? `, ${R.partly} of them only in part` : ''}.${R.never ? ` ${R.never} have not been read even once.` : ''}`
                : 'The sites have not been read completely even once. Press "Search now"; it takes about 15 minutes.',
            ),
        h(
          'div',
          { className: 'acts' },
          !R.running &&
            btn(
              'Search now',
              act(async () => {
                await call('notices-find', {});
                toast('The search has started. It takes about 15 minutes, you can do other work.');
                await reload();
                follow();
              }),
              'main',
            ),
          h(
            'label',
            { className: 'ck' },
            h('input', {
              type: 'checkbox',
              checked: R.auto,
              onchange: act(async (e) => {
                const on = e.target.checked;
                await call('notices-auto', { on });
                R.auto = on;
                toast(on ? 'It will search by itself every day when the panel opens.' : 'Now it searches only when you press the button.');
              }),
            }),
            'Search by itself every day when the panel opens',
          ),
        ),
        (R.trouble.length > 0 || R.missing.length > 0) &&
          h(
            'details',
            {},
            h('summary', {}, 'Which sites could not be read'),
            h('p', { className: 'hint' }, 'These districts may have a new notice that is not shown here. If needed, open the site yourself and look.'),
            R.trouble.map((t) => h('p', {}, h('b', {}, `${t.why} (${t.names.length}): `), t.names.join(', '))),
            R.missing.length > 0 && h('p', {}, h('b', {}, `The address of their site was not found (${R.missing.length}): `), R.missing.join(', ')),
          ),
      ),
    );
    sum.textContent = l.length
      ? `${l.length} notices${l.length > shown.length ? `, ${shown.length} of them are shown` : ''}`
      : NV.view === 'new' && !NV.q && !NV.state
        ? 'There is no new notice to read now.'
        : 'There is nothing here.';
    acts.replaceChildren(
      ...(['new', 'after'].includes(NV.view) && shown.length > 1
        ? [
            btn(
              `Remove the ${shown.length} shown at once`,
              act(async () => {
                if (confirm(`${shown.length} notices will go out of this list. You still find them in "Removed by you". Remove?`)) await mark(shown, true);
              }),
            ),
          ]
        : []),
    );
    body.replaceChildren(h('ul', { className: 'todo' }, shown.map(item)));
    more.hidden = l.length <= shown.length;
    more.textContent = 'Show more';
  }
  const follow = () => {
    if (R.running)
      setTimeout(async () => {
        if (!box.isConnected) return;
        const was = R;
        try {
          R = await call('notices');
        } catch {
          return;
        }
        if (was.items.length !== R.items.length || !R.running) draw();
        else top.querySelector('.wrn')?.replaceChildren(findWords(R.running));
        follow();
      }, 5000);
  };
  vw.addEventListener('change', () => {
    NV.view = vw.value;
    NV.n = 50;
    draw();
  });
  st.addEventListener('change', () => {
    NV.state = st.value;
    NV.n = 50;
    draw();
  });
  q.addEventListener('input', () => {
    NV.q = q.value;
    NV.n = 50;
    draw();
  });
  box.replaceChildren(top, h('div', { className: 'box' }, h('div', { className: 'g' }, vw, st, q), sum, acts, body, more));
  draw();
  follow();
  if (NV.y) {
    scrollTo(0, NV.y);
    NV.y = 0;
  }
}

/* ---------- what was removed ---------- */
/** All our channels on one page: one press copies the message of today and opens the channel, or all of them. Instagram and WhatsApp are posted to by hand: their picture and text stand on top. */
async function channels() {
  const has = Object.entries(S.lists.SOCIAL ?? {}).filter(([k]) => S.site.social?.[k]),
    post = has.filter(([k]) => !['github', 'telegramBot'].includes(k)),
    desk = (k) => S.lists.CHANNEL_DESK?.[k] ?? [],
    link = (href, word) => h('a', { className: 'b', href, target: '_blank', rel: 'noopener' }, word),
    send = (keys) =>
      act(async () => {
        const { text, short } = await call('day-text');
        if (!text) return toast('Nothing new today, so there is no message');
        await navigator.clipboard.writeText(keys.length === 1 && keys[0] === 'x' ? short : text);
        toast('The message of today is copied');
        for (const k of keys) window.open(k === 'x' ? `${desk(k)[0]}?text=${encodeURIComponent(short)}` : desk(k)[0] || S.site.social[k], '_blank', 'noopener'); // X takes 280 letters and fills them in by itself
      });
  const hand = h('div', { className: 'box accent-gold' }),
    single = h('div', { className: 'box accent-purple' });
  main.append(
    hand,
    single,
    h(
      'div',
      { className: 'box accent-blue' },
      h('h2', {}, 'Post the jobs of today'),
      h('p', { className: 'hint' }, 'One press copies the message and opens the channel: paste it there and send. X fills it in by itself. If only one page opens, allow pop-ups for this panel once. For all channels with picture, say to Claude: make the community post.'),
      h(
        'div',
        { className: 'acts' },
        post.length > 0 && h('button', { type: 'button', className: 'main', onclick: send(post.map(([k]) => k)) }, 'Copy and open all channels'),
        h('button', { type: 'button', onclick: send([]) }, 'Copy only'),
      ),
      h(
        'ul',
        { className: 'todo chan' },
        post.map(([k, [name]]) =>
          h(
            'li',
            {},
            h('button', { type: 'button', className: 'sm', onclick: send([k]) }, `Copy and open ${name}`),
            h('span', {}, link(S.site.social[k], `See ${name}`), ' ', desk(k)[1] ? link(desk(k)[1], `Scheduled on ${name}`) : ''),
          ),
        ),
      ),
    ),
    h(
      'div',
      { className: 'box accent-green' },
      h('h2', {}, 'Other places'),
      h('div', { className: 'acts' }, has.filter(([k]) => !post.some(([q]) => q === k)).map(([k, [name]]) => link(S.site.social[k], name))),
      h('p', { className: 'hint' }, 'The addresses stand in "Settings". The website shows all of them on the home page and at the foot of every page.'),
    ),
  );
  const [{ posts = [] }, { jobs = [] }] = await Promise.all([call('hand-posts'), call('day-text')]),
    byHand = post.filter(([k]) => ['instagram', 'whatsapp'].includes(k));
  hand.append(
    h('h2', {}, 'By hand today: Instagram and WhatsApp'),
    h('p', { className: 'hint' }, posts.length ? 'Copy the picture and paste it in the channel, then copy the text and paste it below the picture. Instagram takes the saved picture.' : 'Nothing is ready for today. Say to Claude: make the community post.'),
    ...posts.map((p) => {
      const src = 'data:image/png;base64,' + p.png,
        img = h('img', { alt: 'Picture of the post: ' + p.title, src });
      return h(
        'div',
        { className: 'hand' },
        p.png ? img : '',
        h(
          'div',
          {},
          h('h3', {}, `${p.at} ${p.title}`),
          h(
            'div',
            { className: 'acts' },
            p.png &&
              h(
                'button',
                {
                  type: 'button',
                  onclick: act(async () => {
                    await navigator.clipboard.write([new ClipboardItem({ 'image/png': new Blob([Uint8Array.from(atob(p.png), (c) => c.charCodeAt(0))], { type: 'image/png' }) })]);
                    toast('The picture is copied');
                  }),
                },
                'Copy picture',
              ),
            h('button', { type: 'button', onclick: act(async () => { await navigator.clipboard.writeText(p.text); toast('The text is copied'); }) }, 'Copy text'),
            p.png && h('a', { className: 'b', href: src, download: p.pic }, 'Save picture'),
            byHand.map(([k, [name]]) => link(S.site.social[k], `Open ${name}`)),
          ),
          h('details', {}, h('summary', {}, 'See the text'), h('pre', {}, p.text)),
        ),
      );
    }),
  );
  single.append(
    h('h2', {}, 'One job, one post'),
    h('p', { className: 'hint' }, jobs.length ? 'The biggest jobs of today, each as a message of its own. A post about one job is easier to find and to pass on than a long list.' : 'No new or closing job today.'),
    h(
      'ul',
      { className: 'todo chan' },
      jobs.map((j) =>
        h(
          'li',
          {},
          h('button', { type: 'button', className: 'sm', onclick: act(async () => { await navigator.clipboard.writeText(j.text); toast('The post is copied'); }) }, 'Copy post'),
          h('span', {}, `${j.title}${j.end ? `, last date ${nice(j.end)}` : ''}`),
          h('details', {}, h('summary', {}, 'See the text'), h('pre', {}, j.text)),
        ),
      ),
    ),
  );
}
async function trash() {
  const box = h('div');
  main.append(box);
  const back = (kind, x, done) =>
    act(async () => {
      const r = await call('trash-restore', { kind, file: x.file });
      toast(done(r));
      if (kind === 'vacancies') rebuild();
      S = await call('state');
      go('trash', trash);
    });
  const T = await call('trash'),
    when = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    table = (rows, none) =>
      rows.length ? h('div', { className: 'tw' }, h('table', {}, h('tbody', {}, rows))) : h('p', { className: 'hint' }, none);
  box.append(
    h(
      'div',
      { className: 'box accent-red' },
      h('h2', {}, 'Deleted posts'),
      h(
        'p',
        { className: 'hint' },
        'Nothing is erased from here by itself. A post older than one day comes back as a draft, so that it is published only after looking at the dates.',
      ),
      table(
        T.posts.map((x) =>
          h(
            'tr',
            {},
            h('td', {}, x.title, h('span', { className: 'hint lc' }, x.slug)),
            h('td', {}, when(x.at)),
            h(
              'td',
              {},
              x.there
                ? h('span', { className: 'hint' }, 'A post with the same address exists')
                : h(
                    'button',
                    {
                      type: 'button',
                      className: 'sm',
                      onclick: back('posts', x, (r) => (r.draft ? 'The post came back as a draft. Look at the dates, then publish it.' : 'The post is back.')),
                    },
                    'Bring back',
                  ),
            ),
          ),
        ),
        'No post has been deleted.',
      ),
    ),
    h(
      'div',
      { className: 'box accent-gold' },
      h('h2', {}, 'Jobs removed from the list'),
      table(
        T.vacancies.map((x) =>
          h(
            'tr',
            {},
            h(
              'td',
              {},
              x.titles.join('; ') + (x.n > x.titles.length ? ` and ${x.n - x.titles.length} more` : ''),
              x.n > 1 && h('span', { className: 'hint' }, `${x.n} at once`),
            ),
            h('td', {}, when(x.at)),
            h(
              'td',
              {},
              h(
                'button',
                {
                  type: 'button',
                  className: 'sm',
                  onclick: back('vacancies', x, (r) => `${r.n} jobs came back to the list.${r.left ? ` ${r.left} were already there.` : ''}`),
                },
                x.n > 1 ? `Bring all ${x.n} back` : 'Bring back',
              ),
            ),
          ),
        ),
        'No job has been removed.',
      ),
    ),
  );
}

/* ---------- list ---------- */
function posts() {
  const L = S.lists,
    q = h('input', { type: 'search', placeholder: 'Filter by title or slug', 'aria-label': 'Filter by name' }),
    ty = h(
      'select',
      { 'aria-label': 'Type' },
      h('option', { value: '' }, 'All types'),
      Object.entries(L.TYPES).map(([k, t]) => h('option', { value: k }, t.hi)),
    );
  const how = h(
      'select',
      { 'aria-label': 'Which posts' },
      Object.entries({ '': 'All', draft: 'Draft', published: 'Published', bad: 'With mistakes', old: 'To check again' }).map(([k, t]) =>
        h('option', { value: k }, t),
      ),
    ),
    tb = h('tbody');
  const old = (d) => !d || (Date.parse(S.today) - Date.parse(d)) / 864e5 > 14;
  if (S.broken.length)
    main.append(
      h(
        'div',
        { className: 'box' },
        h(
          'p',
          { className: 'wrn' },
          `The file of ${S.broken.length} posts is damaged, so they are not shown in the list: ${S.broken.join('; ')}. Bring the old version back with "5-backup-wapas-layen.bat".`,
        ),
      ),
    );
  const draw = () => {
    const w = q.value.trim().toLowerCase();
    const rows = S.posts
      .filter(
        (p) =>
          (!ty.value || p.type === ty.value) &&
          (!how.value ||
            (how.value === 'bad'
              ? p.bad > 0
              : how.value === 'old'
                ? p.status === 'published' && (!p.end || p.end >= S.today) && old(p.checked)
                : p.status === how.value)) &&
          (!w || (p.title + ' ' + p.slug + ' ' + (p.find ?? '')).toLowerCase().includes(w)),
      )
      .sort((a, b) => {
        const ae = a.end && a.end < S.today ? 1 : 0,
          be = b.end && b.end < S.today ? 1 : 0;
        if (ae !== be) return ae - be;
        return b.updated.localeCompare(a.updated);
      })
      .slice(0, 300);
    tb.replaceChildren(
      ...rows.map((p) =>
        h(
          'tr',
          {},
          h('td', {}, h('button', { type: 'button', className: 'sm', onclick: act(() => open(p.slug)) }, 'Open')),
          h('td', {}, p.title, p.sample && ' (sample)', h('span', { className: 'hint lc' }, p.slug)),
          h('td', {}, L.TYPES[p.type]?.one || '?'),
          h(
            'td',
            { className: 'st ' + (p.status === 'published' ? 'p' : 'd') },
            p.status === 'published' ? 'Published' : 'Draft',
            p.bad ? h('span', { className: 'hint' }, `${p.bad} ${p.bad === 1 ? 'mistake' : 'mistakes'}`) : '',
          ),
          h('td', {}, p.end || '–', p.end && p.end < S.today ? h('span', { className: 'hint' }, 'off') : p.late ? h('span', { className: 'hint' }, 'with late fee') : ''),
          h(
            'td',
            {},
            p.checked || '–',
            p.status === 'published' && (!p.end || p.end >= S.today) && old(p.checked)
              ? h('span', { className: 'hint' }, 'Check again')
              : '',
          ),
        ),
      ),
    );
    if (!rows.length) tb.append(h('tr', {}, h('td', { colSpan: 6 }, 'There is no post here. Press "New Post" to start.')));
  };
  q.oninput = ty.onchange = how.onchange = draw;
  draw();
  main.append(
    h(
      'div',
      { className: 'box' },
      h(
        'div',
        { className: 'acts' },
        h('button', { type: 'button', className: 'main', onclick: () => editor(null, [], '') }, 'New post'),
        h('div', {}, q),
        h('div', {}, ty),
        h('div', {}, how),
      ),
      h(
        'div',
        { className: 'tw' },
        h(
          'table',
          {},
          h(
            'thead',
            {},
            h(
              'tr',
              {},
              ['', 'Title', 'Type', 'Status', 'Last Date', 'Checked'].map((t) => h('th', {}, t)),
            ),
          ),
          tb,
        ),
      ),
    ),
  );
}
async function open(slug) {
  const r = await call('get', { slug });
  main.replaceChildren();
  editor(r.post, r.versions, slug, r.rev);
}

/* ---------- editor ---------- */
const slugify = (s) =>
  s
    .normalize('NFKD')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '');
const lines = (t) =>
  t
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean);
const pair = (t) =>
  lines(t).map((x) => {
    const i = x.search(/[|\t]/);
    return i < 0 ? [x, ''] : [x.slice(0, i).trim(), x.slice(i + 1).trim()];
  });
// An empty first cell must stay empty, otherwise every number moves under the wrong heading. Only |a|b| loses its outer bars.
// A | inside an Excel cell would look like a border the next time the post is opened, so it becomes /.
const cells = (x) =>
  (x.includes('\t') ? x.replaceAll('|', '/').split('\t') : x.replace(/^\s*\|(.*)\|\s*$/, '$1').split('|')).map((c) => c.trim());

// Every link has to be opened and read before a post goes out, so the button sits right under the address.
// A link element, not window.open: this file's own open(slug) takes that name.
const visit = (v) => {
  if (!/^https?:\/\/[^\s]+$/i.test(v)) return toast('First enter an address that starts with https://', true);
  h('a', { href: v, target: '_blank', rel: 'noopener noreferrer' }).click();
};
const see = (u) =>
  h('div', {}, u, h('button', { type: 'button', className: 'sm', onclick: () => visit(u.value.trim()) }, 'Open this link and look'));
/** What the automatic check says. An outside address can go on the checked list from here; `again` repeats the check. */
const verdict = (r, again) => [
  ...r.errors.map((e) => h('p', { className: 'err' }, e)),
  ...r.warnings.map((e) => h('p', { className: 'wrn' }, e)),
  ...(!r.errors.length
    ? [h('p', { className: 'fine' }, r.warnings.length ? 'It can be published. Look at the yellow points once.' : 'Everything is fine, it can be published.')]
    : []),
  ...Object.entries(r.hosts)
    .filter(([, k]) => !k)
    .map(([x]) =>
      h(
        'p',
        { className: 'wrn' },
        `${x} is not in the official list. `,
        h(
          'button',
          {
            type: 'button',
            className: 'sm',
            onclick: act(async () => {
              const note = prompt(`${x} is official: where did you make sure of this? (for example: the same address is printed in Employment News)`);
              if (!note) return;
              S.domains = (await call('domain', { domain: x, note })).domains;
              again();
            }),
          },
          'Check and add to the list',
        ),
      ),
    ),
];

function editor(p, versions, was, rev = '') {
  main.replaceChildren();
  const L = S.lists;
  const isNew = !was;
  p ||= {
    type: 'job',
    status: 'draft',
    state: 'bihar',
    dates: {},
    age: {},
    quals: [],
    links: [],
    sources: [],
    faq: [],
    practice: [],
    tables: [],
    otherDates: [],
    fees: [],
    selection: [],
    howTo: [],
    documents: [],
  };
  const F = {};
  const inp = (k, v, o = {}) => (F[k] = h(o.area ? 'textarea' : 'input', { value: v ?? '', ...o, area: undefined }));
  const sel = (k, v, map, f) =>
    (F[k] = h(
      'select',
      {},
      Object.entries(map).map(([a, b]) => h('option', { value: a, selected: a === v }, f(b))),
    ));
  const rows = { links: [], sources: [], faq: [], tables: [], practice: [] };
  let addSource = () => {};
  const group = (key, make, addText) => {
    const box = h('div');
    const add = (d) => {
      const r = make(d || {});
      const el = h(
        'div',
        { className: 'rowx ' + r.cls },
        r.els,
        h(
          'button',
          {
            type: 'button',
            className: 'sm red',
            onclick: () => {
              rows[key].splice(rows[key].indexOf(r), 1);
              el.remove();
              changed();
            },
          },
          'Remove',
        ),
      );
      rows[key].push(r);
      box.append(el);
    };
    (p[key] || []).forEach(add);
    if (key === 'sources') addSource = add;
    return h(
      'div',
      {},
      box,
      h(
        'button',
        {
          type: 'button',
          className: 'sm',
          onclick: () => {
            add();
            changed();
          },
        },
        addText,
      ),
    );
  };
  const one = (v, ph, o = {}) =>
    h(o.area ? 'textarea' : 'input', { value: v ?? '', placeholder: ph, 'aria-label': ph, ...o, area: undefined });

  const links = group(
    'links',
    (d) => {
      const k = h(
          'select',
          { 'aria-label': 'Kind of link' },
          Object.entries(L.LINK_KINDS).map(([a, b]) => h('option', { value: a, selected: a === (d.kind || 'apply') }, b)),
        ),
        l = one(d.label, 'Name (can be left empty)'),
        u = one(d.url, 'https://…', { type: 'url' }),
        f = one(d.from, 'When it will open', { type: 'date', title: 'Date, if the link opens later' });
      const also = h(
        'button',
        {
          type: 'button',
          className: 'sm',
          onclick: () => {
            if (!u.value.trim()) return toast('First enter the address', true);
            addSource({ name: l.value || L.LINK_KINDS[k.value], url: u.value.trim() });
            changed();
            toast('Also added to the sources');
          },
        },
        'Also add this to the sources',
      );
      return {
        cls: 'l',
        els: [k, l, h('div', {}, see(u), also), f],
        get: () => ({ kind: k.value, label: l.value, url: u.value, from: f.value }),
      };
    },
    '+ Add link',
  );
  const sources = group(
    'sources',
    (d) => {
      const n = one(d.name, 'Name of the notice'),
        u = one(d.url, 'https://…', { type: 'url' }),
        on = h('input', { type: 'date', value: d.date ?? '', min: '2000-01-01', max: S.today });
      return {
        cls: 's',
        els: [n, h('div', {}, see(u), field('Date printed on the notice', on, 'Fill it in only if the notice says it, do not guess'))],
        get: () => ({ name: n.value, url: u.value, date: on.value }),
      };
    },
    '+ Add source',
  );
  const faq = group(
    'faq',
    (d) => {
      const q = one(d.q, 'Question'),
        a = one(d.a, 'Answer', { area: true, rows: 2 });
      return { cls: 's', els: [q, a], get: () => ({ q: q.value, a: a.value }) };
    },
    '+ Add question',
  );
  const practice = group(
    'practice',
    (d) => {
      const q = one(d.q, 'Question', { area: true, rows: 2 }),
        o = one((d.options || []).join('\n'), 'Options, one in each line', { area: true, rows: 4 }),
        a = h(
          'select',
          { 'aria-label': 'Correct option' },
          h('option', { value: '' }, 'Which one is correct?'),
          ['First', 'Second', 'Third', 'Fourth', 'Fifth'].map((t, i) => h('option', { value: String(i), selected: d.answer === i }, t)),
        ),
        w = one(d.why, 'Why it is correct', { area: true, rows: 2 });
      return {
        cls: 's',
        els: [h('div', {}, q, o), h('div', {}, a, w)],
        get: () => ({ q: q.value, options: lines(o.value), answer: a.value, why: w.value }),
      };
    },
    '+ Add practice question',
  );
  const tables = group(
    'tables',
    (d) => {
      const t = one(d.title, 'Name of the table, for example: Details of the posts'),
        b = one(
          d.head ? [d.head, ...d.rows].map((r) => (r[0] && r.at(-1) ? r.join(' | ') : `| ${r.join(' | ')} |`)).join('\n') : '',
          'Post | Number | Qualification',
          { area: true, rows: 6 },
        );
      return {
        cls: 's',
        els: [t, b],
        get: () => {
          const [head = [], ...r] = b.value
            .split('\n')
            .filter((x) => x.trim())
            .map(cells);
          return { title: t.value, head, rows: r };
        },
      };
    },
    '+ Add table',
  );

  const quals = Object.entries(L.QUALS).map(([k, q]) => {
    const c = h('input', { type: 'checkbox', value: k, checked: p.quals.includes(k) });
    return [c, h('label', { className: 'ck' }, c, q.hi)];
  });
  const D = Object.entries(L.DATE_FIELDS).map(([k, t]) => [k, t, h('input', { type: 'date', value: p.dates[k] || '' })]);
  const may = Object.entries(L.DATE_FIELDS).map(([k, t]) => {
    const c = h('input', { type: 'checkbox', checked: (p.tentative || []).includes(k) });
    return [k, c, h('label', { className: 'ck' }, c, t)];
  });
  const locked = !isNew && p.status === 'published';
  const status = h('p', { className: 'st' });
  const panel = h('div');
  const read = () => ({
    slug: F.slug.value.trim(),
    type: F.type.value,
    state: F.state.value,
    title: F.title.value,
    subtitle: F.subtitle.value,
    shortTitle: F.shortTitle.value,
    org: F.org.value,
    advtNo: F.advtNo.value,
    exam: slugify(F.exam.value),
    totalPosts: F.totalPosts.value,
    summary: F.summary.value,
    featured: F.featured.checked,
    cancelled: F.cancelled.checked,
    noExam: F.noExam.checked,
    odd: F.odd?.checked ? [] : p.odd,
    sample: p.sample,
    status: p.status,
    quals: quals.filter(([c]) => c.checked).map(([c]) => c.value),
    dates: Object.fromEntries(D.map(([k, , i]) => [k, i.value])),
    tentative: may.filter(([, c]) => c.checked).map(([k]) => k),
    otherDates: pair(F.otherDates.value).map(([label, text]) => ({ label, text })),
    fees: pair(F.fees.value).map(([label, amount]) => ({ label, amount })),
    feeNote: F.feeNote.value,
    age: { asOn: F.ageOn.value, maxOn: F.ageMaxOn.value, min: F.ageMin.value, max: F.ageMax.value, note: F.ageNote.value },
    selection: lines(F.selection.value),
    howTo: lines(F.howTo.value),
    documents: lines(F.documents.value),
    body: F.body.value,
    links: rows.links.map((r) => r.get()),
    sources: rows.sources.map((r) => r.get()),
    faq: rows.faq.map((r) => r.get()),
    practice: rows.practice.map((r) => r.get()),
    tables: rows.tables.map((r) => r.get()),
    checkedOn: F.checkedOn.value,
    reviseOn: F.reviseOn.value,
    createdOn: p.createdOn,
    changes: p.changes || [],
  });

  current = () => ({ post: read(), versions, was, prev: rev });
  let timer;
  const verify = act(async () => {
    panel.replaceChildren(...verdict(await call('check', { post: read(), was }), verify));
  });
  const changed = () => {
    dirty = true;
    status.textContent = 'The change is not saved';
    keepDesk();
    clearTimeout(timer);
    timer = setTimeout(verify, 700);
  };
  const save = (st) =>
    act(async () => {
      const to =
        p.status === 'published' && st !== 'published'
          ? await farewell(p, 'Take this post off the site?', 'The post stays here as a draft and can be published again.', 'Yes, take it off the site')
          : undefined;
      if (to === null) return;
      const note = p.status === 'published' && st === 'published' ? F.change.value : '';
      const r = await call('save', { post: { ...read(), status: st }, was, rev, change: note, to });
      dirty = false;
      clearDesk();
      const away = p.status === 'published' && st !== 'published';
      if (away || st === 'published') rebuild();
      toast(
        st === 'published'
          ? 'The post is published in the site on this computer. Readers will see it after "Send live".'
          : away
            ? `It is off the site on this computer.${r.leads ? ` The old link will now lead to "${wayName(r.leads)}".` : ''} To take it off the internet, press "Send live" now.`
            : 'The draft is saved',
        away,
        away || st === 'published' ? sendPage : undefined,
      );
      S = await call('state');
      editor(r.post, r.versions, r.post.slug, r.rev);
      if (st === 'published') scrollTo(0, 0);
    });
  const look = act(async () => {
    const r = await call('preview', { post: { ...read(), status: 'published' }, was });
    h('a', { href: r.url, target: '_blank', rel: 'noopener' }).click();
    toast('The page opened in a new window. Only you can see it.');
  });
  const step = (n, t, ...k) => h('section', { className: 'box' }, h('h2', {}, `${n}. ${t}`), k);

  const form = h(
    'form',
    { onsubmit: (e) => e.preventDefault(), oninput: changed },
    step(
      1,
      'Basic facts',
      p.odd?.length > 0 &&
        h(
          'div',
          { className: 'err' },
          h('p', {}, 'The file of this post has these names, which the panel does not know. Choose the correct thing below yourself (for example the mark "tentative"), otherwise readers will not see it:'),
          h(
            'ul',
            {},
            p.odd.map((x) => h('li', {}, x)),
          ),
          h('label', { className: 'ck' }, (F.odd = h('input', { type: 'checkbox' })), 'I have seen it, the correct thing is chosen'),
        ),
      h(
        'div',
        { className: 'g' },
        field(
          'Type',
          sel('type', p.type, L.TYPES, (t) => t.hi),
        ),
        field(
          'State',
          sel('state', p.state, L.STATES, (t) => t),
        ),
        field('Total posts', inp('totalPosts', p.totalPosts, { type: 'number', min: 0 })),
      ),
      field(
        'Title',
        inp('title', p.title, { maxLength: 140 }),
        'This is what people type in Google, for example: BPSC TRE 5.0 Teacher Bharti 2027 Online Form',
      ),
      field('Subtitle', inp('subtitle', p.subtitle, { maxLength: 160 })),
      h(
        'div',
        { className: 'g' },
        field('Short name (for the list)', inp('shortTitle', p.shortTitle, { maxLength: 80 })),
        field(
          'Page address (slug)',
          inp('slug', p.slug, { readOnly: locked, maxLength: 90 }),
          locked ? 'It does not change after publishing' : 'If you leave the year out, the same page can be used next year too',
        ),
      ),
      h(
        'div',
        { className: 'g' },
        field('Office / Board', inp('org', p.org)),
        field('Notice number', inp('advtNo', p.advtNo)),
        field(
          'Exam code',
          inp('exam', p.exam),
          'For example ssc-gd-2027. Write the same in Admit Card and Result, then all are joined and a permanent page of the exam is made by itself',
        ),
      ),
      field('Summary (2-3 sentences, in your own words)', inp('summary', p.summary, { area: true, rows: 3, maxLength: 800 })),
      h(
        'fieldset',
        {},
        h('legend', {}, 'Qualification'),
        h(
          'div',
          { className: 'checks' },
          quals.map(([, l]) => l),
        ),
      ),
      h(
        'p',
        {},
        h(
          'label',
          { className: 'ck' },
          (F.featured = h('input', { type: 'checkbox', checked: !!p.featured })),
          'Show it in the yellow boxes of the home page (the 8 most important)',
        ),
      ),
      h(
        'p',
        {},
        h(
          'label',
          { className: 'ck' },
          (F.cancelled = h('input', { type: 'checkbox', checked: !!p.cancelled })),
          'This recruitment was cancelled (the page stays, but it goes out of the open lists and loses the Apply button)',
        ),
      ),
      h(
        'p',
        {},
        h(
          'label',
          { className: 'ck' },
          (F.noExam = h('input', { type: 'checkbox', checked: !!p.noExam })),
          'This recruitment has no written exam (selection by marks or interview; then "Exam still to come" is not shown)',
        ),
      ),
    ),
    step(
      2,
      'Dates and fee',
      h(
        'div',
        { className: 'g' },
        D.map(([, t, i]) => field(t, i)),
      ),
      h(
        'fieldset',
        {},
        h('legend', {}, 'Dates that the notice calls "tentative"'),
        h(
          'div',
          { className: 'checks' },
          may.map(([, , l]) => l),
        ),
      ),
      field(
        'other dates',
        inp('otherDates', (p.otherDates || []).map((x) => `${x.label} | ${x.text}`).join('\n'), { area: true, rows: 2 }),
        'In each line: name | date or text',
      ),
      field(
        'Fee',
        inp('fees', (p.fees || []).map((x) => `${x.label} | ${x.amount}`).join('\n'), { area: true, rows: 3 }),
        'In each line: General / OBC | ₹100',
      ),
      field('More about the fee', inp('feeNote', p.feeNote)),
    ),
    step(
      3,
      'Age',
      h(
        'div',
        { className: 'g' },
        field('Minimum', inp('ageMin', p.age.min, { type: 'number', min: 0, max: 99 })),
        field('Maximum (without relaxation)', inp('ageMax', p.age.max, { type: 'number', min: 0, max: 99 })),
        field('On which date', inp('ageOn', p.age.asOn, { type: 'date' })),
        field('Date for the maximum age (only if it is different)', inp('ageMaxOn', p.age.maxOn, { type: 'date' })),
      ),
      field('Age relaxation', inp('ageNote', p.age.note)),
    ),
    step(
      4,
      'Posts and tables',
      h('p', { className: 'hint' }, 'First line: names of the columns, then one post in each line. You can also copy and paste straight from Excel.'),
      tables,
    ),
    step(
      5,
      'Details',
      field('Selection process (one in each line)', inp('selection', p.selection.join('\n'), { area: true })),
      field('How to fill the form (one step in each line)', inp('howTo', p.howTo.join('\n'), { area: true, rows: 5 })),
      field('Documents (one in each line)', inp('documents', p.documents.join('\n'), { area: true })),
      field('More information', inp('body', p.body, { area: true, rows: 6 }), '## for a heading, - for a list, **bold**, [name](https://link)'),
    ),
    step(6, 'Links', h('p', { className: 'hint' }, 'Enter only the real official address. A shortened link (bit.ly) is not allowed.'), links),
    step(
      7,
      'Questions and answers',
      faq,
      h('h3', {}, 'Practice questions'),
      h('p', { className: 'hint' }, 'Enter only questions you made yourself. Taking them from a book, another site or old papers is forbidden.'),
      practice,
    ),
    step(
      8,
      'Sources and checking',
      h('p', { className: 'hint' }, 'The link of the official notice from which the information was taken. Without it the post cannot be published.'),
      sources,
      field(
        'When checked with the official notice',
        inp('checkedOn', p.checkedOn, { type: 'date', max: S.today }),
        'Enter the date of today only after opening and looking at the dates, fee, age and every link',
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'sm',
          onclick: () => {
            F.checkedOn.value = S.today;
            changed();
          },
        },
        'Checked today',
      ),
      field(
        'The day to read the article again',
        inp('reviseOn', p.reviseOn, { type: 'date' }),
        'The day from which a sentence of the text will be out of date, for example "The Form opens on 1 January". On that day this post is shown on the page "Today". Leave it empty if not needed',
      ),
    ),
  );
  F.change = h('input', { placeholder: 'For example: Last Date extended' });
  let touched = !!p.slug;
  F.slug.addEventListener('input', () => {
    touched = true;
  });
  F.title.addEventListener('input', () => {
    if (!touched) F.slug.value = slugify(F.title.value.replace(/\b20\d\d\b/g, ''));
  });
  const side = h(
    'aside',
    { className: 'side box' },
    status,
    h(
      'div',
      { className: 'acts' },
      h('button', { type: 'button', className: 'main', onclick: save('published') }, p.status === 'published' ? 'Publish changes' : 'Publish'),
      h('button', { type: 'button', onclick: save('draft') }, p.status === 'published' ? 'Take off the site, make it a draft' : 'Save draft'),
      h('button', { type: 'button', onclick: look }, 'See how it will look'),
    ),
    p.status !== 'published' &&
      S.moves?.[was] &&
      h(
        'p',
        { className: 'hint' },
        `Its old link now leads to "${wayName(S.moves[was])}". When the post is published again, this is removed by itself.`,
      ),
    p.status === 'published' &&
      field(
        'What changed (people will see it)',
        F.change,
        'If a date, fee, age, posts, qualification, table or link has changed, you must write one line. If you only corrected the spelling, leave it empty; then the "updated" date does not change.',
      ),
    h('h2', {}, 'Automatic check'),
    panel,
    !isNew &&
      h(
        'details',
        {},
        h('summary', {}, 'More actions'),
        h('p', {}),
        h(
          'div',
          { className: 'acts' },
          ['admit-card', 'answer-key', 'result']
            .filter((t) => t !== p.type)
            .map((t) =>
              h(
                'button',
                {
                  type: 'button',
                  className: 'sm',
                  onclick: () => {
                    if (dirty) return toast('Save first', true);
                    if (!p.exam) return toast('First fill in the "Exam code" in this post and save, only then the two posts are joined', true);
                    editor(
                      {
                        ...p,
                        type: t,
                        status: 'draft',
                        slug: p.slug.replace(/-(bharti|online-form|admit-card|answer-key|result)$/, '') + '-' + t,
                        title: p.title.replace(/Online Form|Admit Card|Answer Key|Result/i, L.TYPES[t].en),
                        subtitle: '',
                        shortTitle: '',
                        summary: '',
                        links: [],
                        sources: [],
                        faq: [],
                        practice: [],
                        changes: [],
                        checkedOn: '',
                        reviseOn: '',
                        createdOn: '',
                        featured: false,
                        cancelled: false,
                      },
                      [],
                      '',
                    );
                    changed();
                  },
                },
                `Make its ${L.TYPES[t].en}`,
              ),
            ),
          p.status === 'published' &&
            h(
              'button',
              {
                type: 'button',
                className: 'sm',
                onclick: () => {
                  if (dirty) return toast('Save first', true);
                  share(p);
                },
              },
              'Share message and poster',
            ),
          h(
            'button',
            {
              type: 'button',
              className: 'sm red',
              onclick: act(async () => {
                const live = p.status === 'published',
                  known = live || !!p.publishedOn,
                  after = (dirty ? 'Changes that you have not saved will be lost. ' : '') + 'The post goes to "Deleted", you can get it back from there.',
                  to = known ? await farewell(p, 'Remove this post?', after, 'Yes, remove') : confirm(after + ' Remove?') ? undefined : null;
                if (to === null) return;
                const gone = await call('trash', { slug: was, to });
                if (dirty) clearDesk();
                dirty = false;
                if (live) rebuild();
                S = await call('state');
                go('posts', posts);
                toast(
                  'The post is removed.' +
                    (gone.leads ? ` The old link will now lead to "${wayName(gone.leads)}".` : '') +
                    (live ? ' To take it off the internet, press "Send live".' : ''),
                  false,
                  [
                    'Bring back',
                    async () => {
                      const r = await call('trash-restore', { kind: 'posts', file: gone.file });
                      if (live) rebuild();
                      toast('The post is back.');
                      S = await call('state');
                      await open(r.slug);
                    },
                  ],
                );
              }),
            },
            'Put in the trash',
          ),
        ),
        versions.length > 0 &&
          h(
            'div',
            {},
            h('b', {}, 'Old versions'),
            versions.slice(0, 12).map((v) =>
              h(
                'p',
                {},
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'sm',
                    onclick: act(async () => {
                      if (dirty && !confirm('The changes are not saved. Leave?')) return;
                      const r = await call('version', { slug: was, name: v });
                      editor({ ...r.post, status: p.status, slug: was }, versions, was, rev);
                      changed();
                      toast(`An old version is open. If it is fine, press "${p.status === 'published' ? 'Publish changes' : 'Save draft'}".`);
                    }),
                  },
                  new Date(v.slice(0, -5).replace(/T(\d\d)-(\d\d)-(\d\d)-/, 'T$1:$2:$3.')).toLocaleString('en-IN', {
                    timeZone: 'Asia/Kolkata',
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  }),
                ),
              ),
            ),
          ),
      ),
  );
  main.append(h('div', { className: 'ed' }, form, side));
  verify();
}

/* ---------- the list of all vacancies ---------- */
const V = { q: '', state: '', view: 'open', n: 100, y: 0 }; // what the owner was looking at, kept while one row is open
const VIEWS = {
  open: 'All whose date has not passed',
  soon: 'Closing in 7 days',
  bad: 'With mistakes',
  old: 'Not checked for 14 days',
  unseen: 'Not looked at by me',
  fresh: 'Added today',
  hidden: 'Hidden',
  over: 'Last Date has passed',
};
const until = (d) => (Date.parse(d) - Date.parse(S.today)) / 864e5;
const plain = (s) => s.normalize('NFC').toLowerCase(); // one spelling for a letter that can be typed in two ways
const LIVE = ' It will be seen on the internet after "Send live".';

/** Keeps the local copy of the site in step. Several saves in a row end in one more build, not in one each. */
let building = false,
  due = false;
/** The site on this computer follows; readers see it only after sending. */
const sendPage = ['Sending page', () => go('site', sitePage)];
async function rebuild() {
  due = true;
  if (building) return;
  building = true;
  let ok = true;
  try {
    while (due) {
      due = false;
      ok = (await call('build', {})).ok;
    }
  } catch {
    ok = false;
  } finally {
    building = false;
  }
  if (!ok) toast('The list is saved, but the site on the computer was not built again. Press "Build Site" in "Build and send the site" and read the reason.', true);
}
async function vacancies() {
  const box = h('div', {}, h('p', { className: 'wait' }, 'The list is opening…')),
    L = S.lists;
  main.append(box);
  let R; // the box is filled later; if another tab was opened meanwhile, it is simply gone
  const load = async () => {
    R = await call('vacancies');
    S.today = R.today;
  };
  try {
    await load();
  } catch (e) {
    box.replaceChildren(
      h(
        'div',
        { className: 'box' },
        h('p', { className: 'err' }, e.message),
        h('p', {}, 'If the file is damaged, bring the old version back with "5-backup-wapas-layen.bat". Nothing new was written over it.'),
      ),
    );
    return;
  }
  const q = h('input', {
      type: 'search',
      value: V.q,
      placeholder: 'Search by office, job or state',
      'aria-label': 'Search by office, job or state',
    }),
    pick = (label, all, map, v) =>
      h(
        'select',
        { 'aria-label': label },
        all !== '' && h('option', { value: '' }, all),
        Object.entries(map).map(([k, t]) => h('option', { value: k, selected: k === v }, t)),
      );
  const st = pick('State', 'All states', L.STATES, V.state),
    vw = pick('Which ones', '', VIEWS, V.view),
    tb = h('tbody'),
    top = h('div'),
    sum = h('p', { className: 'hint' }),
    more = h('button', {
      type: 'button',
      onclick: () => {
        V.n += 200;
        draw();
      },
    });
  const last = (r) => (r.lateEnd && r.applyEnd < S.today ? r.lateEnd : r.applyEnd), // after the usual last date the one with late fee
    over = (r) => !!r.applyEnd && last(r) < S.today,
    stale = (r) => !r.checkedOn || until(r.checkedOn) < -14;
  const VIEW = {
    open: (x) => !over(x.row),
    soon: (x) => !over(x.row) && !!x.row.applyEnd && until(last(x.row)) <= 7,
    bad: (x) => x.errors.length > 0,
    old: (x) => !over(x.row) && stale(x.row),
    unseen: (x) => !over(x.row) && x.row.checkedBy !== 'owner',
    fresh: (x) => x.row.addedOn === S.today,
    hidden: (x) => x.row.hidden,
    over: (x) => over(x.row),
  };
  const text = ({ row: r }) =>
    plain([r.org, r.title, r.advt, r.id, L.STATES[r.state] ?? '', r.state.replaceAll('-', ' ')].join(' '));
  const when = (r) => {
    const n = until(last(r));
    return !r.applyEnd
      ? r.applyStart > S.today
        ? `Starts on ${nice(r.applyStart)}`
        : 'no date given'
      : !Number.isFinite(n)
        ? 'the date is wrong'
        : n < 0
          ? `passed ${-n} ${n === -1 ? 'day' : 'days'} ago`
          : n === 0
            ? 'last day today'
            : `${n} ${n === 1 ? 'day' : 'days'} left${last(r) === r.applyEnd ? '' : ', with late fee'}`;
  };
  const bring = (file) =>
    file
      ? [
          'Bring back',
          async () => {
            const r = await call('trash-restore', { kind: 'vacancies', file });
            toast(`${r.n} came back.`);
            rebuild();
            await load().then(draw, () => {});
          },
        ]
      : undefined;
  const work = (name, body, done) =>
    act(async () => {
      try {
        const r = await call(name, body);
        toast(done, false, bring(r.file));
        rebuild();
      } finally {
        await load().then(draw, () => {});
      }
    }); // refused: the list changed meanwhile, so it is shown afresh too
  const btn = (t, onclick, red) => h('button', { type: 'button', className: 'sm' + (red ? ' red' : ''), onclick }, t);
  const line = ({ row: r, rev, errors, warnings }) => {
    const key = { id: r.id, rev },
      name = r.title || 'Job without a name';
    const mark = h('input', {
      type: 'checkbox',
      checked: picked.has(r.id + ' ' + rev),
      'aria-label': 'Choose: ' + name,
      onchange: () => {
        const k = r.id + ' ' + rev;
        if (mark.checked) picked.set(k, key);
        else picked.delete(k);
        bulk();
      },
    });
    return h(
      'tr',
      {},
      h(
        'td',
        {},
        mark,
        h('b', {}, name),
        r.posts && ` ${r.posts.toLocaleString('en-IN')} posts`,
        h('span', { className: 'hint' }, [r.org, L.STATES[r.state], L.KINDS[r.kind]].filter(Boolean).join(' · ')),
        r.hidden && h('p', { className: 'wrn' }, 'It is hidden, it is not shown on the site'),
        errors.length > 0 &&
          h(
            'div',
            { className: 'err' },
            errors.map((e) => h('div', {}, e)),
          ),
        !over(r) && warnings.map((e) => h('span', { className: 'hint' }, 'Note: ' + e)),
      ),
      h(
        'td',
        {},
        nice(r.applyEnd) || '–',
        h('span', { className: 'hint' + (r.applyEnd && until(r.applyEnd) <= 3 ? ' late' : '') }, when(r)),
      ),
      h(
        'td',
        {},
        nice(r.checkedOn) || '–',
        h('span', { className: 'hint' }, r.checkedBy === 'owner' ? 'checked by me' : 'by the program'),
        stale(r) && h('span', { className: 'hint' }, 'Check again'),
      ),
      h(
        'td',
        {},
        h(
          'div',
          { className: 'mini' },
          r.notice && btn('Notice', () => visit(r.notice)),
          r.apply && btn('Apply', () => visit(r.apply)),
          btn('Change', () => {
            V.y = scrollY;
            vacancy(r, r.id, rev);
          }),
          r.checkedOn !== S.today && btn('Checked today', work('vacancy-mark', { ...key, what: 'checked' }, 'The day of checking is today now')),
          r.hidden
            ? btn('Show', work('vacancy-mark', { ...key, what: 'show' }, 'It will be shown now.' + LIVE))
            : btn('Hide', work('vacancy-mark', { ...key, what: 'hide' }, 'It is hidden')),
          btn(
            'Remove',
            act(async (e) => {
              if (confirm(`"${name}" (${r.org}) will go out of the list. Remove?`))
                await work('vacancy-delete', key, 'Removed from the list')(e);
            }),
            true,
          ),
        ),
      ),
    );
  };
  const picked = new Map(),
    tray = h('div');
  let shown = [];
  /** Several rows at once: choose, look at what will change, then confirm. */
  const bulk = () => {
    if (!picked.size) {
      tray.replaceChildren();
      return;
    }
    const FIELDS = {
        hide: 'Hide',
        show: 'Show',
        applyEnd: 'Change Last Date',
        applyStart: 'Change form start',
        note: 'Change "Note"',
        state: 'Change state',
        level: 'Change level',
        place: 'Change place',
        kind: 'Change type',
        mode: 'Change how to apply',
        delete: 'Remove from the list',
      },
      MAP = { state: L.STATES, level: L.LEVELS, kind: L.KINDS, mode: L.MODES };
    const what = pick('What to do', '', FIELDS, 'hide'),
      slot = h('div'),
      look = h('div');
    let value = null;
    what.onchange = () => {
      const k = what.value;
      value = MAP[k]
        ? pick(FIELDS[k], '', MAP[k], '')
        : /^apply/.test(k)
          ? h('input', { type: 'date', 'aria-label': FIELDS[k] })
          : ['note', 'place'].includes(k)
            ? h('input', { maxLength: k === 'note' ? 330 : 80, 'aria-label': FIELDS[k] })
            : null;
      slot.replaceChildren(...(value ? [value] : []));
      look.replaceChildren();
    };
    what.onchange();
    const body = () => ({
      keys: [...picked.values()],
      set: value ? { what: 'field', field: what.value, value: value.value } : { what: what.value },
    });
    const preview = act(async () => {
      const b = body(),
        r = await call('vacancy-bulk-check', b),
        n = r.n,
        careful = b.set.what === 'delete' || n > 20,
        sure = h('input', { inputMode: 'numeric', 'aria-label': 'number' });
      const run = act(async () => {
        if (careful && sure.value.trim() !== String(n)) throw new Error(`To confirm, write ${n} in the box`);
        const x = await call('vacancy-bulk', { ...b, sure: n });
        picked.clear();
        bulk();
        toast(
          b.set.what === 'delete' ? `${n} jobs were removed from the list.` : `${n} jobs were changed.`,
          false,
          bring(x.file) ??
            (x.was
              ? [
                  'Make as before',
                  async () => {
                    const y = await call('vacancy-undo', { file: x.was });
                    toast(`${y.n} jobs are as before again.${y.left ? ` ${y.left} had changed again in the meantime, they were not touched.` : ''}`);
                    rebuild();
                    await load().then(draw, () => {});
                  },
                ]
              : undefined),
        );
        rebuild();
        await load().then(draw, () => {});
      });
      look.replaceChildren(
        ...[
          h(
            'p',
            { className: r.bad ? 'err' : 'wrn' },
            r.bad
              ? `This would make a mistake in ${r.bad} jobs, so nothing will be changed now. Take them out of the choice or correct them first.`
              : b.set.what === 'delete'
                ? `These ${n} jobs will be removed from the list. First a full backup is made, and you can bring them back from "Deleted".`
                : `This will change in ${n} jobs. First a full backup is made.`,
          ),
          h(
            'div',
            { className: 'tw peek' },
            h(
              'table',
              {},
              h(
                'tbody',
                {},
                r.out.map((x) =>
                  h(
                    'tr',
                    {},
                    h('td', {}, x.name, h('span', { className: 'hint' }, x.org)),
                    h(
                      'td',
                      {},
                      x.errors.length
                        ? h('span', { className: 'late' }, x.errors[0])
                        : b.set.what === 'delete'
                          ? 'will be removed'
                          : x.changes.length
                            ? x.changes.map(([k, a, z]) => h('div', {}, `${k}: ${a} → ${z}`))
                            : 'It is already like this',
                    ),
                  ),
                ),
              ),
            ),
          ),
          n > r.out.length && h('p', { className: 'hint' }, `and ${n - r.out.length} more`),
          !r.bad &&
            h(
              'div',
              { className: 'acts' },
              careful && h('div', {}, field(`To confirm, write ${n}`, sure)),
              h(
                'button',
                { type: 'button', className: b.set.what === 'delete' ? 'red' : 'main', onclick: run },
                b.set.what === 'delete' ? `Yes, remove ${n}` : `Yes, change ${n}`,
              ),
            ),
        ].filter(Boolean),
      );
    });
    tray.replaceChildren(
      h(
        'div',
        { className: 'box tray' },
        h(
          'div',
          { className: 'acts' },
          h('b', {}, `Chosen: ${picked.size}`),
          h('div', {}, what),
          slot,
          h('button', { type: 'button', onclick: preview }, 'First see what will change'),
          h(
            'button',
            {
              type: 'button',
              className: 'sm',
              onclick: () => {
                picked.clear();
                bulk();
                draw();
              },
            },
            'Clear the choice',
          ),
        ),
        look,
      ),
    );
  };
  const draw = () => {
    // A search looks through the rows that are over as well: that is where a vacancy with a new last date is found.
    const w = plain(V.q).split(/\s+/).filter(Boolean),
      old = R.rows.filter((x) => over(x.row)),
      far = '9999',
      list = R.rows
        .filter(
          (x) =>
            (V.view === 'open' && w.length ? true : VIEW[V.view](x)) &&
            (!V.state || x.row.state === V.state) &&
            w.every((y) => text(x).includes(y)),
        )
        .sort((a, b) => (a.row.applyEnd || far).localeCompare(b.row.applyEnd || far));
    top.replaceChildren(
      ...(old.length
        ? [
            h(
              'div',
              { className: 'box' },
              h(
                'p',
                { className: 'wrn' },
                `Last Date has passed: ${old.length}. They are not shown on the site. If the date was extended, enter the new date with "Change", otherwise remove them.`,
              ),
              h(
                'div',
                { className: 'mini' },
                btn('See them separately', () => {
                  V.view = vw.value = 'over';
                  V.q = q.value = '';
                  V.state = st.value = '';
                  draw();
                }),
                btn(
                  `Remove all ${old.length}`,
                  act(async (e) => {
                    if (
                      confirm(
                        `All jobs whose Last Date has passed (${old.length} in total) will be removed from the list. First a full backup is made. Remove?`,
                      )
                    )
                      await work('vacancy-clear', { rev: R.over }, `Removed from the list: ${old.length}`)(e);
                    V.view = vw.value = 'open';
                    draw();
                  }),
                  true,
                ),
              ),
            ),
          ]
        : []),
    );
    shown = list;
    for (const k of picked.keys()) if (!R.rows.some((x) => x.row.id + ' ' + x.rev === k)) picked.delete(k);
    bulk();
    sum.textContent = `Jobs: ${list.length}${list.length < R.rows.length ? `, ${R.rows.length} in the full list` : ''}${R.updatedOn ? `. The list was changed on ${nice(R.updatedOn)}` : ''}`;
    tb.replaceChildren(...list.slice(0, V.n).map(line));
    if (!list.length)
      tb.append(
        h(
          'tr',
          {},
          h('td', { colSpan: 4 }, R.rows.length ? 'No such job was found.' : 'The list is still empty. Press "Add Job" to start.'),
        ),
      );
    more.hidden = list.length <= V.n;
    more.textContent = `Show more (${list.length - V.n} left)`;
  };
  q.oninput =
    st.onchange =
    vw.onchange =
      () => {
        V.q = q.value;
        V.state = st.value;
        V.view = vw.value;
        V.n = 100;
        draw();
      };
  draw();
  box.replaceChildren(
    top,
    h(
      'div',
      { className: 'box' },
      h(
        'div',
        { className: 'acts' },
        h(
          'button',
          {
            type: 'button',
            className: 'main',
            onclick: () => {
              V.y = 0;
              vacancy({});
            },
          },
          'Add Job',
        ),
        h('div', {}, q),
        h('div', {}, st),
        h('div', {}, vw),
      ),
      h(
        'div',
        { className: 'acts' },
        h(
          'button',
          {
            type: 'button',
            className: 'sm',
            onclick: () => {
              for (const x of shown.slice(0, 1000)) picked.set(x.row.id + ' ' + x.rev, { id: x.row.id, rev: x.rev });
              draw();
            },
          },
          'Choose all shown below',
        ),
        h('button', { type: 'button', className: 'sm', onclick: () => excel() }, 'Add from Excel'),
        h(
          'button',
          {
            type: 'button',
            className: 'sm',
            onclick: act(async () => {
              const r = await call('vacancy-export', { ids: shown.map((x) => x.row.id) });
              saveFile(new Blob([r.csv], { type: 'text/csv;charset=utf-8' }), `bharti-suchi-${S.today}.csv`);
              toast(`${r.n} jobs were written to a file. Look in "Downloads".`);
            }),
          },
          'Export for Excel',
        ),
      ),
      sum,
      tray,
      h(
        'div',
        { className: 'tw' },
        h(
          'table',
          { className: 'vac' },
          h(
            'thead',
            {},
            h(
              'tr',
              {},
              ['Job', 'Last Date', 'Checked', 'Action'].map((t) => h('th', {}, t)),
            ),
          ),
          tb,
        ),
      ),
      more,
    ),
  );
  scrollTo(0, V.y);
  V.y = 0;
}
const saveFile = (blob, name) => {
  const a = h('a', { href: URL.createObjectURL(blob), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};
/** Many rows from Excel: first everything is compared and shown, only then something is written. */
function excel() {
  main.replaceChildren();
  scrollTo(0, 0);
  const t = h('textarea', {
      rows: 6,
      placeholder: 'Choose the cells in Excel, copy them and paste them here (the first line must have the names of the columns)',
      'aria-label': 'Paste from Excel',
    }),
    out = h('div'),
    file = h('input', { type: 'file', accept: '.csv,.txt,.tsv', 'aria-label': 'CSV file' });
  file.onchange = act(async () => {
    const f = file.files[0];
    if (!f) return;
    if (/\.xlsx?$/i.test(f.name))
      throw new Error('This is an .xlsx file. In Excel choose "Save As" and "CSV UTF-8 (Comma delimited)", or copy the cells and paste them below');
    if (f.size > 3e6) throw new Error('The file is larger than 3 MB. Divide it into parts');
    const b = await f.arrayBuffer(),
      u = new Uint8Array(b),
      wide = u[0] === 255 && u[1] === 254;
    t.value = new TextDecoder(wide ? 'utf-16le' : 'utf-8').decode(b);
    await check();
  });
  const KIND = { new: 'new', change: 'change', twin: 'a similar one is already here', same: 'It is already like this', bad: 'mistake' };
  /** Where the addresses of a line lead, as the server judged them. */
  const site = ({ what, host, kind, given }) => {
    const n = { notice: 'Notice', apply: 'Apply' }[what];
    return h(
      'div',
      { className: host && !kind ? 'late' : 'hint' },
      host
        ? `Site of the ${n}: ${host}${kind ? { gov: ' (government)', listed: ' (in the checked list)' }[kind] : ' – neither a government address nor in the checked list'}`
        : given
          ? `Site of the ${n}: the address is not written correctly`
          : `Site of the ${n}: no address given`,
    );
  };
  const check = async () => {
    const text = t.value,
      r = await call('vacancy-import-check', { text }),
      by = (k) => r.out.filter((x) => x.kind === k),
      also = new Set(),
      change = h('input', { type: 'checkbox' }),
      go1 = h('button', { type: 'button', className: 'main' });
    const count = () => {
      const n = by('new').length + also.size,
        c = change.checked ? by('change').length : 0;
      go1.textContent = [n && `Add ${n} new`, c && `Change ${c}`].filter(Boolean).join(' and ') || 'There is nothing to add';
      go1.disabled = !(n + c);
    };
    change.onchange = count;
    count();
    go1.addEventListener(
      'click',
      act(async () => {
        const x = await call('vacancy-import', { text, mark: r.mark, change: change.checked, twins: [...also] });
        dirty = false;
        toast(`${x.added} added, ${x.changed} changed, ${x.left} left out.` + LIVE);
        rebuild();
        go('vacancies', vacancies);
      }),
    );
    out.replaceChildren(
      h(
        'div',
        { className: 'box' },
        h('h2', {}, `${r.out.length} lines read`),
        h(
          'p',
          {},
          Object.keys(KIND)
            .filter((k) => by(k).length)
            .map((k) => `${KIND[k]}: ${by(k).length}`)
            .join('. '),
        ),
        r.unknown.length > 0 && h('p', { className: 'wrn' }, `These columns are not in our list, they were left out: ${r.unknown.join(', ')}`),
        by('bad').length > 0 &&
          h(
            'p',
            { className: 'err' },
            'Lines with a mistake are not added. Correct them in Excel and paste again; those that are already added are not added twice.',
          ),
        by('change').length > 0 &&
          h(
            'p',
            {},
            h('label', { className: 'ck' }, change, `Also change ${by('change').length} old jobs (see below what will change)`),
          ),
        h('div', { className: 'acts' }, go1),
        h('p', { className: 'hint' }, 'A full backup is made by itself before adding.'),
        h(
          'div',
          { className: 'tw' },
          h(
            'table',
            {},
            h(
              'thead',
              {},
              h(
                'tr',
                {},
                ['Line', 'Job', 'Last Date', 'What will happen'].map((x) => h('th', {}, x)),
              ),
            ),
            h(
              'tbody',
              {},
              ['bad', 'change', 'twin', 'new', 'same'].flatMap(by).map((x) =>
                h(
                  'tr',
                  {},
                  h('td', {}, String(x.line)),
                  h('td', {}, x.name, h('span', { className: 'hint' }, x.org), x.hosts.map(site)),
                  h('td', {}, x.end || '–'),
                  h(
                    'td',
                    {},
                    h('b', {}, KIND[x.kind]),
                    x.errors.map((e) => h('div', { className: 'late' }, e)),
                    x.changes.map(([k, a, z]) => h('div', {}, `${k}: ${a} → ${z}`)),
                    x.kind === 'twin' &&
                      h(
                        'label',
                        { className: 'ck' },
                        h('input', {
                          type: 'checkbox',
                          onchange: (e) => {
                            if (e.target.checked) also.add(x.line);
                            else also.delete(x.line);
                            count();
                          },
                        }),
                        `Already here: ${x.like}. Still a different job, add it`,
                      ),
                    x.warnings.map((e) => h('span', { className: 'hint' }, 'Note: ' + e)),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  };
  t.addEventListener('input', () => {
    dirty = !!t.value;
  });
  main.append(
    h(
      'div',
      { className: 'box' },
      h('h2', {}, 'Add jobs from Excel'),
      h(
        'p',
        {},
        '1. Get the sample file and fill it in. One job in each line. 2. Choose all cells, copy them and paste them below, or save as "CSV UTF-8" and choose the file. 3. Press "Check"; nothing is added unless you say so.',
      ),
      h(
        'p',
        { className: 'hint' },
        'Write the date like this: 5 January 2027. If only the date has to change, the two columns "ID (id)" and "Last Date" are enough.',
      ),
      h(
        'div',
        { className: 'acts' },
        h(
          'button',
          {
            type: 'button',
            onclick: act(async () => {
              const r = await call('vacancy-export', { ids: [] });
              saveFile(new Blob([r.csv], { type: 'text/csv;charset=utf-8' }), 'bharti-namuna.csv');
            }),
          },
          'Get the empty sample file',
        ),
        h('button', { type: 'button', onclick: () => go('vacancies', vacancies) }, 'Back to the list'),
      ),
      field('CSV file', file),
      field('Or paste here', t),
      h('button', { type: 'button', className: 'main', onclick: act(check) }, 'Check'),
    ),
    out,
  );
}
/** One row of the list. `id` and `rev` are the row as it was opened; both are empty for a new one. */
function vacancy(r, id = '', rev = '') {
  main.replaceChildren();
  scrollTo(0, 0);
  const L = S.lists,
    F = {};
  const inp = (k, o = {}) => (F[k] = h(o.area ? 'textarea' : 'input', { ...o, area: undefined, value: r[k] ?? '' })),
    sel = (k, none, map) =>
      (F[k] = h(
        'select',
        {},
        h('option', { value: '' }, none),
        Object.entries(map).map(([a, b]) => h('option', { value: a, selected: a === r[k] }, b)),
      ));
  const quals = Object.entries(L.QUALS).map(([k, x]) => {
    const c = h('input', { type: 'checkbox', value: k, checked: (r.quals || []).includes(k) });
    return [c, h('label', { className: 'ck' }, c, x.hi)];
  });
  const full = Object.fromEntries(S.posts.filter((p) => p.type === 'job' && p.status === 'published').map((p) => [p.slug, p.title]));
  if (r.post && !full[r.post]) full[r.post] = r.post + ' (not found among the published)';
  const status = h('p', { className: 'st' }),
    panel = h('div'),
    hidden = h('input', { type: 'checkbox', checked: !!r.hidden }),
    local = h('input', { type: 'checkbox', checked: !!r.local });
  const read = () => ({
    ...Object.fromEntries(Object.entries(F).map(([k, i]) => [k, i.value])),
    quals: quals.filter(([c]) => c.checked).map(([c]) => c.value),
    local: local.checked,
    hidden: hidden.checked,
  });
  current = () => ({ vac: { ...read(), from: r.from }, id, rev });
  const back = r.from ? ['notices', notices] : ['vacancies', vacancies]; // made from a new notice: back to those
  let timer;
  const verify = act(async () => {
    panel.replaceChildren(...verdict(await call('vacancy-check', { row: read(), id, rev }), verify));
  });
  const changed = () => {
    dirty = true;
    status.textContent = 'The change is not saved';
    keepDesk();
    clearTimeout(timer);
    timer = setTimeout(verify, 700);
  };
  const next = act(async () => {
    const x = read();
    await call('vacancy-save', { row: x, id, rev });
    dirty = false;
    clearDesk();
    clearTimeout(timer);
    rebuild();
    go('vacancies', vacancy, {
      org: x.org,
      state: x.state,
      level: x.level,
      place: x.place,
      mode: x.mode,
      kind: x.kind,
      ...(r.from ? { from: r.from, notice: x.notice } : {}),
    });
    toast('Added. Now fill in the next one; office, state and place are kept as they were.');
  });
  const save = act(async () => {
    await call('vacancy-save', { row: read(), id, rev });
    dirty = false;
    clearDesk();
    clearTimeout(timer);
    toast((rev ? 'The change is saved.' : 'The job is added to the list.') + LIVE);
    rebuild();
    go(...back);
  });
  const parts = [
    h(
      'section',
      { className: 'box' },
      h('h2', {}, rev ? [r.title, r.org].filter(Boolean).join(', ') || 'Job without a name' : 'Date and checking'),
      h(
        'div',
        { className: 'g' },
        field('Last Date', inp('applyEnd', { type: 'date' })),
        field('Form starts', inp('applyStart', { type: 'date' })),
        field('Last Date with late fee', inp('lateEnd', { type: 'date' }), 'Only if the notice allows filling the form later with a late fee'),
        h(
          'div',
          {},
          field('When checked with the notice', inp('checkedOn', { type: 'date', max: S.today })),
          h(
            'button',
            {
              type: 'button',
              className: 'sm',
              onclick: () => {
                F.checkedOn.value = S.today;
                changed();
              },
            },
            'Checked today',
          ),
        ),
      ),
      field('Note', inp('note', { maxLength: 330 }), 'For example: Last Date extended. If the date has not come yet, write here when it will come'),
    ),
    h(
      'section',
      { className: 'box' },
      h('h2', {}, 'Notice and apply'),
      h('p', { className: 'hint' }, 'Enter only the real official address, with https://. A shortened link (bit.ly) is not allowed.'),
      h(
        'div',
        { className: 'f' },
        h('label', {}, 'Address of the notice'),
        see(inp('notice', { type: 'url', placeholder: 'https://…', 'aria-label': 'Address of the notice' })),
      ),
      h(
        'div',
        { className: 'f' },
        h('label', {}, 'Address to apply'),
        see(inp('apply', { type: 'url', placeholder: 'https://…', 'aria-label': 'Address to apply' })),
      ),
      h(
        'div',
        { className: 'g' },
        field('How to apply', sel('mode', 'Choose', L.MODES)),
        field('Notice number', inp('advt', { maxLength: 80 })),
      ),
      h('p', {}, h('label', { className: 'ck' }, local, 'Condition of the state: residence, study or registration in the same state or area is required (do not tick it if there is only reservation)')),
      field('Where the notice says it', inp('proof', { maxLength: 400 }), 'For example: page 3, "Important Dates". It helps when you check next time'),
    ),
    h(
      'section',
      { className: 'box' },
      h('h2', {}, 'Job'),
      h(
        'div',
        { className: 'g' },
        field('Name of the job', inp('title', { maxLength: 130 })),
      ),
      h(
        'div',
        { className: 'g' },
        field('Office', inp('org', { maxLength: 120 })),
      ),
      h(
        'div',
        { className: 'g' },
        field('Total posts', inp('posts', { type: 'number', min: 1 }), 'If the notice gives no number, leave it empty'),
        field('State', sel('state', 'Choose', L.STATES)),
        field('Type', sel('kind', 'Choose', L.KINDS)),
      ),
      h(
        'div',
        { className: 'g' },
        field('Of which level', sel('level', 'by itself', L.LEVELS), 'Who gives the job: panchayat, municipal body, district, state or centre'),
        field('Place', inp('place', { maxLength: 80 }), 'Name of the district, city or block. Leave it empty for a job of the whole state or country'),
      ),
      h(
        'fieldset',
        {},
        h('legend', {}, 'Qualification'),
        h(
          'div',
          { className: 'checks' },
          quals.map(([, l]) => l),
        ),
      ),
      h(
        'div',
        { className: 'g' },
        field('Our post', sel('post', 'none', full), 'If a post about this job is published, choose it'),
        field('ID (id)', inp('id', { maxLength: 80 }), rev ? 'Do not change it unless the check shows a mistake in it' : 'Leave it empty, it is made by itself'),
      ),
      h('p', {}, h('label', { className: 'ck' }, hidden, 'Do not show it on the site yet (keep it hidden)')),
    ),
  ];
  // An open row is mostly there for a new last date; a new one starts with its name.
  main.append(
    h(
      'div',
      { className: 'ed' },
      h('form', { onsubmit: (e) => e.preventDefault(), oninput: changed }, rev ? parts : parts.reverse()),
      h(
        'aside',
        { className: 'side box' },
        status,
        h(
          'div',
          { className: 'acts' },
          h('button', { type: 'button', className: 'main', onclick: save }, rev ? 'Save change' : 'Add to the list'),
          !rev && h('button', { type: 'button', onclick: next }, 'Add and fill in the next'),
          h('button', { type: 'button', onclick: () => go(...back) }, r.from ? 'Back to new notices' : 'Back to the list'),
        ),
        r.from &&
          h(
            'div',
            {},
            h('h2', {}, 'The notice you are making it from'),
            h('p', {}, r.from.title),
            h(
              'p',
              { className: 'wrn' },
              `Read the Last Date inside the notice and fill it in.${r.from.down ? ` The ${nice(r.from.down)} written on the site is the day the notice is taken down, not the Last Date to apply.` : ''}`,
            ),
          ),
        h('h2', {}, 'Automatic check'),
        panel,
      ),
    ),
  );
  verify();
}

/* ---------- share text and poster ---------- */
const maybe = (p, k) => ((p.tentative || []).includes(k) ? ' (tentative)' : '');
const nice = (d) => (d ? d.split('-').reverse().join('/') : '');
/** Which last date counts today, in words for the share text and the poster: after the usual one the day with a late fee. */
const lastLine = (p) => {
  const { applyEnd: a, lateEnd: z } = p.dates,
    late = !!z && a < S.today && z >= S.today;
  return { late, name: late ? 'Last Date with late fee' : 'Last Date', day: nice(late ? z : a) + maybe(p, late ? 'lateEnd' : 'applyEnd') };
};
function share(p) {
  if (p.odd?.length) return toast('The file of this post has names that the panel does not know. First open the post, choose the correct thing and save, then share', true);
  const last = lastLine(p);
  const url = S.site.url.replace(/\/$/, '') + '/' + p.slug + '/';
  const text = [
    p.cancelled ? `Recruitment cancelled: ${p.title}` : p.title,
    '',
    p.totalPosts !== null && `Total posts: ${Number(p.totalPosts).toLocaleString('en-IN')}`,
    p.quals.length && `Qualification: ${p.quals.map((q) => S.lists.QUALS[q].hi).join(', ')}`,
    p.dates.applyStart && `Form starts: ${nice(p.dates.applyStart)}${maybe(p, 'applyStart')}`,
    p.dates.applyEnd && `${last.name}: ${last.day}`,
    p.dates.lateEnd && !last.late && p.dates.lateEnd >= S.today && `With late fee: until ${nice(p.dates.lateEnd)}${maybe(p, 'lateEnd')}`,
    p.dates.examDate && `Exam: ${nice(p.dates.examDate)}${maybe(p, 'examDate')}`,
    '',
    `Full information and official links: ${url}`,
  ]
    .filter((x) => x !== false && x !== 0 && x !== null && x !== undefined)
    .join('\n');
  const t = h('textarea', { rows: 9, value: text }),
    c = poster(p);
  c.className = 'poster';
  main.replaceChildren(
    h(
      'div',
      { className: 'box' },
      h('h2', {}, 'Share message'),
      t,
      h(
        'div',
        { className: 'acts' },
        h('button', { type: 'button', onclick: act(() => copy(t.value)) }, 'Copy (for the WhatsApp channel)'),
        S.telegram &&
          h(
            'button',
            {
              type: 'button',
              className: 'main',
              onclick: act(async () => {
                if (!confirm(`This message will go to everybody on the Telegram channel ${S.prefs.telegramChat}. Send?`)) return;
                const send = (again) => call('telegram', { slug: p.slug, text: t.value, again });
                await send(false).catch(async (e) => {
                  if (!/was already sent/.test(e.message)) throw e;
                  if (!confirm(e.message + '. Send it again anyway? It will be seen twice in the channel.')) throw new Error('Not sent');
                  await send(true);
                });
                toast('It went to Telegram');
              }),
            },
            'Send to the Telegram channel',
          ),
      ),
      /CHANGE-ME/.test(S.site.url) && h('p', { className: 'wrn' }, 'The real address of the website is not filled in Settings yet.'),
    ),
    h(
      'div',
      { className: 'box' },
      h('h2', {}, 'Poster (Instagram / WhatsApp status)'),
      h(
        'div',
        { className: 'acts' },
        h(
          'button',
          {
            type: 'button',
            onclick: () =>
              c.toBlob((b) => {
                const a = h('a', { href: URL.createObjectURL(b), download: p.slug + '.png' });
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 5000);
              }),
          },
          'Download poster',
        ),
        h('button', { type: 'button', onclick: act(() => open(p.slug)) }, 'Back to the post'),
      ),
      c,
    ),
  );
}
function poster(p) {
  const c = h('canvas', { width: 1080, height: 1350 }),
    g = c.getContext('2d'),
    Y = '#ffd21f',
    K = '#14120b',
    font = (n, w = 700) => `${w} ${n}px "Noto Sans Devanagari","Nirmala UI",sans-serif`;
  const wrap = (t, size, y, max, color, w) => {
    g.font = font(size, w);
    g.fillStyle = color;
    let line = '',
      n = 0;
    const out = [];
    for (const x of t.split(/\s+/)) {
      if (g.measureText(line + ' ' + x).width > 940 && line) {
        out.push(line);
        line = x;
      } else line = line ? line + ' ' + x : x;
    }
    out.push(line);
    for (const l of out.slice(0, max)) {
      g.fillText(n === max - 1 && out.length > max ? l + '…' : l, 70, y + n * size * 1.42);
      n++;
    }
    return y + n * size * 1.42;
  };
  g.fillStyle = Y;
  g.fillRect(0, 0, 1080, 1350);
  g.fillStyle = K;
  g.fillRect(0, 0, 1080, 130);
  g.fillStyle = Y;
  g.font = font(54, 800);
  g.textBaseline = 'middle';
  g.fillText(S.site.name, 70, 68);
  g.textAlign = 'right';
  g.font = font(34);
  g.fillText(S.lists.TYPES[p.type].hi, 1010, 68);
  g.textAlign = 'left';
  let y = wrap(p.shortTitle || p.title, 72, 230, 4, K, 800);
  y = wrap(p.org, 38, y + 10, 2, K, 400);
  const f = [
    p.totalPosts !== null && ['Total posts', Number(p.totalPosts).toLocaleString('en-IN')],
    p.quals.length && ['Qualification', p.quals.map((q) => S.lists.QUALS[q].hi).join(', ')],
    p.cancelled ? ['Status', 'Recruitment cancelled'] : p.dates.applyEnd && [lastLine(p).name, lastLine(p).day],
    p.dates.examDate && ['Exam', nice(p.dates.examDate) + maybe(p, 'examDate')],
  ]
    .filter(Boolean)
    .slice(0, 4);
  y = Math.max(y + 20, 1130 - f.length * 120);
  g.fillStyle = '#fff';
  g.fillRect(50, y, 980, f.length * 120);
  g.strokeStyle = K;
  g.lineWidth = 6;
  g.strokeRect(50, y, 980, f.length * 120);
  f.forEach(([a, b], i) => {
    const m = y + i * 120 + 62;
    g.fillStyle = '#4a4f57';
    // The value begins at 420: a long label gets smaller letters instead of running under it.
    let s = 36;
    do {
      g.font = font(s, 400);
      s -= 1;
    } while (g.measureText(a).width > 320 && s > 16);
    g.fillText(a, 85, m);
    g.fillStyle = K;
    s = 50;
    do {
      g.font = font(s, 800);
      s -= 2;
    } while (g.measureText(b).width > 580 && s > 22);
    g.fillText(b, 420, m);
  });
  g.fillStyle = K;
  g.fillRect(0, 1215, 1080, 135);
  g.fillStyle = '#fff';
  g.font = font(40, 800);
  g.fillText(S.site.url.replace(/^https:\/\//, ''), 70, 1262);
  g.font = font(28, 400);
  g.fillText('Private information service, not a government website. Be sure to read the notice.', 70, 1312);
  return c;
}

/* ---------- build and send ---------- */
function sitePage() {
  const send = async (o) => {
    let r = await call('publish', o);
    while (r.ask) {
      if (!(await agree(r.out))) {
        toast('Stopped. Nothing went online.');
        return;
      }
      r = await call('publish', { ...o, accept: r.key });
    }
    show(r);
  };
  const bar = h('div', { className: 'acts' });
  /** The question stands on the page itself: the browser's own box shows only the first 24 lines and hides the rest. */
  const agree = (text) =>
    new Promise((ok) => {
      const end = (v) => () => {
        bar.replaceChildren();
        ok(v);
      };
      out.hidden = false;
      out.textContent = text;
      bar.replaceChildren(
        h('button', { type: 'button', className: 'main', onclick: end(true) }, 'I have read everything, go on'),
        h('button', { type: 'button', onclick: end(false) }, 'Stop'),
      );
      out.scrollIntoView({ block: 'center' });
      toast('Read the question below in the box "Result"');
    });
  const out = h('pre', { hidden: true }),
    show = (r) => {
      out.hidden = false;
      out.textContent = r.out;
      out.scrollIntoView({ block: 'center' });
      toast(r.ok ? 'Done, the result is written below' : 'There was trouble, read below', !r.ok);
    };
  main.append(
    h(
      'div',
      { className: 'box accent-blue' },
      h('h2', {}, 'Step 1: Build the site'),
      h('p', {}, 'The pages of the website are made from all published posts (folder dist).'),
      h(
        'div',
        { className: 'acts' },
        h('button', { type: 'button', className: 'main', onclick: act(async () => show(await call('build', {}))) }, 'Build Site'),
        h('a', { className: 'b', href: 'http://127.0.0.1:4701/', target: '_blank', rel: 'noopener' }, 'Open Built Site'),
      ),
    ),
    h(
      'div',
      { className: 'box accent-green' },
      h('h2', {}, 'Step 2: Send to the internet'),
      h('p', {}, 'Every page is scanned by itself before sending. If an unknown script or file is found, the work stops right there.'),
      S.git
        ? h(
            'button',
            {
              type: 'button',
              className: 'main',
              onclick: act(async () => {
                if (confirm('The new site will be live for everybody. Send?')) await send({ send: true });
              }),
            },
            'Send live',
          )
        : h(
            'div',
            {},
            h(
              'p',
              { className: 'wrn' },
              'GitHub is not connected yet. The way is in the guide in the folder 03-Hosting. The button below only prepares and checks, it sends nothing online.',
            ),
            h('button', { type: 'button', onclick: act(() => send({})) }, 'Prepare the live folder'),
          ),
    ),
    h(
      'div',
      { className: 'box accent-gold' },
      h('h2', {}, 'Step 3: Check the live site'),
      h('p', {}, 'Compares the site seen on the internet with the site we built. Do it about two minutes after sending, and be sure to do it once a week.'),
      h('button', { type: 'button', onclick: act(async () => show(await call('check-live', {}))) }, 'Check Live Site'),
    ),
    h(
      'div',
      { className: 'box' },
      h('h2', {}, 'Once a week: check the official links'),
      h('p', {}, 'Opens every link in the posts and looks: is it closed, does it lead to another site. It takes one or two minutes.'),
      h('button', { type: 'button', onclick: act(async () => show(await call('check-links', {}))) }, 'Check All Links'),
    ),
    h(
      'div',
      { className: 'box' },
      h('h2', {}, 'Result'),
      h('p', { className: 'hint' }, 'The result is written here after you press a button above.'),
      out,
      bar,
    ),
  );
}

/* ---------- settings ---------- */
function settings() {
  const heads = h('h2'),
    sites = h('tbody'),
    drawSites = () => {
      heads.textContent = `Checked sites (${S.domains.length})`;
      sites.replaceChildren(
        ...S.domains.map((d) =>
          h(
            'tr',
            {},
            h('th', {}, d.domain),
            h('td', {}, d.note),
            h('td', {}, nice(d.addedOn)),
            h(
              'td',
              {},
              h(
                'button',
                {
                  type: 'button',
                  className: 'sm red',
                  'aria-label': `Remove ${d.domain}`,
                  onclick: act(async () => {
                    if (
                      !confirm(
                        `${d.domain} will be removed from the checked sites. After that, a job or an Apply button with a link to this site cannot be published until you check it again and add it.\n\nRemove?`,
                      )
                    )
                      return;
                    const r = await call('domain-remove', { domain: d.domain });
                    S.domains = r.domains;
                    drawSites();
                    toast(`${d.domain} was removed from the list.`, false, [
                      'Add back',
                      async () => {
                        S.domains = (await call('domain', { domain: r.gone.domain, note: r.gone.note })).domains;
                        drawSites();
                        toast(`${r.gone.domain} was added back.`);
                      },
                    ]);
                  }),
                },
                'Remove',
              ),
            ),
          ),
        ),
      );
    };
  drawSites();
  const s = S.site,
    X = {};
  const t = (k, label, hint) =>
    field(
      label,
      (X[k] = h('input', { value: /CHANGE-ME/.test(s[k]) ? '' : (s[k] ?? ''), placeholder: /CHANGE-ME/.test(s[k]) ? 'still empty' : '' })),
      hint,
    );
  const soc = Object.fromEntries(Object.keys(S.lists.SOCIAL ?? {}).map((k) => [k, h('input', { value: s.social?.[k] ?? '', placeholder: 'https://…' })])),
    mode = h(
      'select',
      {},
      [
        ['off', 'off'],
        ['preview', 'Only show the places (for checking)'],
        ['live', 'On (after AdSense approval)'],
      ].map(([v, n]) => h('option', { value: v, selected: v === s.ads.mode }, n)),
    ),
    client = h('input', { value: s.ads.client, placeholder: 'ca-pub-…' });
  const names = { postTop: 'Post: after dates and fee', postMid: 'Post: after the tables', postEnd: 'Post: after questions and answers' },
    slots = Object.fromEntries(Object.entries(s.ads.slots).map(([k, v]) => [k, h('input', { value: v, inputMode: 'numeric' })]));
  const step = h(
    'select',
    {},
    [
      [1, 'Step 1: 5 minutes (start)'],
      [2, 'Step 2: 1 week'],
      [3, 'Step 3: 1 month'],
      [4, 'Step 4: 2 years (for good)'],
    ].map(([v, n]) => h('option', { value: v, selected: v === s.httpsStep }, n)),
  );
  const bd = h('input', { value: S.prefs.backupDir, placeholder: 'for example E:\\backup' }),
    chat = h('input', { value: S.prefs.telegramChat, placeholder: '@channel' }),
    tok = h('input', { type: 'password', autocomplete: 'off', placeholder: S.telegram ? 'a token is stored' : 'token from BotFather' });
  main.append(
    h(
      'form',
      {
        oninput: () => {
          dirty = true;
        },
        onsubmit: act(async () => {
          const site = { httpsStep: step.value, social: {}, ads: { mode: mode.value, client: client.value, slots: {} } };
          for (const [k, i] of Object.entries(X)) if (i.value.trim() || !/CHANGE-ME/.test(S.site[k])) site[k] = i.value;
          for (const [k, i] of Object.entries(soc)) site.social[k] = i.value;
          for (const [k, i] of Object.entries(slots)) site.ads.slots[k] = i.value;
          const { away } = await call('settings', { site, prefs: { backupDir: bd.value, telegramChat: chat.value } });
          if (tok.value) {
            await call('telegram-token', { token: tok.value });
            tok.value = '';
          }
          dirty = false;
          S = await call('state');
          toast(
            'The settings are saved.' +
              (away
                ? ` The second backup place (${bd.value}) is not seen now. If the USB stick is unplugged, this is fine; otherwise see that the address is correct and that the folder is there.`
                : ''),
          );
        }),
      },
      h(
        'div',
        { className: 'box accent-blue' },
        h('h2', {}, 'Website'),
        h(
          'div',
          { className: 'g' },
          t('name', 'Name'),
          t('url', 'Site address (URL)', 'with https://, for example https://formdarpan.com'),
        ),
        t('tagline', 'Introduction in one line (tagline)'),
      ),
      h(
        'div',
        { className: 'box accent-purple' },
        h('h2', {}, 'Contact (shown on the policy pages)'),
        h(
          'div',
          { className: 'g' },
          t('ownerName', 'Name of the owner'),
          t('city', 'City, State'),
          t('email', 'Contact email'),
          t('grievanceEmail', 'Complaint email'),
          t('securityEmail', 'Email for security reports'),
        ),
        h(
          'div',
          { className: 'g' },
          t('hostName', 'Hosting company'),
          t('hostPolicy', 'Link to the privacy policy of the hosting'),
          t('policyDate', 'Date of the policy', 'for example 26 December 2026'),
        ),
      ),
      h(
        'div',
        { className: 'box' },
        h('h2', {}, 'Social media and Telegram'),
        h('p', { className: 'hint' }, 'These links stand at the bottom of every page, on the home page and on the page "Today" of this panel. An empty box is not shown.'),
        h(
          'div',
          { className: 'g' },
          Object.entries(soc).map(([k, i]) => field(S.lists.SOCIAL[k][0], i)),
        ),
        h('div', { className: 'g' }, field('Telegram channel', chat), field('Telegram bot token', tok, 'Stays on this computer, locked')),
      ),
      h(
        'div',
        { className: 'box accent-gold' },
        h('h2', {}, 'Google and ads'),
        h(
          'div',
          { className: 'g' },
          t('googleVerification', 'Google Search Console code'),
          t('bingVerification', 'Bing code'),
          t('cloudflareAnalyticsToken', 'Cloudflare Analytics token'),
        ),
        h('div', { className: 'g' }, field('Ads', mode), field('AdSense number (Client ID)', client)),
        h(
          'div',
          { className: 'g' },
          Object.entries(slots).map(([k, i]) => field(names[k] || k, i, 'ad slot number')),
        ),
      ),
      h(
        'div',
        { className: 'box accent-green' },
        h('h2', {}, 'Security'),
        field(
          'Second backup place (folder)',
          bd,
          'Only a folder on a USB stick that already exists. This copy is not locked, the full locked copy is made with "8-poori-copy-USB.bat".',
        ),
        field('Keep browsers on https only (HSTS step)', step, 'Choose the next step after the site has worked well on https for one week. Do not hurry.'),
      ),
      h('button', { className: 'main' }, 'Save Settings'),
    ),
    h(
      'div',
      { className: 'box' },
      heads,
      h(
        'p',
        { className: 'hint' },
        '.gov.in, .nic.in and the Hindi government ending (.xn--11b7cb3a6a.xn--h2brj9c) are accepted by themselves. Sites such as IBPS and LIC are here. A site whose link is in a published post or an open job cannot be removed.',
      ),
      h('div', { className: 'tw' }, h('table', {}, sites)),
    ),
  );
}

/* ---------- safety ---------- */
async function safety() {
  const codesLeft = () => `Recovery codes left: ${S.recoveryLeft}`,
    left = h('p', { className: 'hint' }, codesLeft());
  const a = await call('audit'),
    warned = a.rows.some((r) => /^(?:Warning|\u091a\u0947\u0924\u093e\u0935\u0928\u0940)/.test(r.action));
  const o = h('input', { type: 'password', autocomplete: 'current-password', required: true }),
    n = h('input', { type: 'password', autocomplete: 'new-password', required: true, minLength: 12 }),
    n2 = h('input', { type: 'password', autocomplete: 'new-password', required: true }),
    c = h('input', { inputMode: 'numeric', autocomplete: 'one-time-code', required: true, maxLength: 20 }),
    list = h(
      'ul',
      { className: 'backup-list' },
      S.backups.map((b) => h('li', {}, b)),
    ),
    made = maker(n, n2);
  main.append(
    h(
      'div',
      { className: 'box accent-green' },
      h('h2', {}, 'Backup'),
      h('p', {}, 'It is made by itself at the first login of every day. The way to bring it back is in the guide in the folder 06-Security.'),
      h(
        'button',
        {
          type: 'button',
          className: 'main',
          onclick: act(async () => {
            await saveBackup();
            list.replaceChildren(...S.backups.map((b) => h('li', {}, b)));
          }),
        },
        'Create Backup Now',
      ),
      list,
    ),
    h(
      'form',
      {
        className: 'box accent-blue',
        onsubmit: act(async () => {
          if (n.value !== n2.value) throw new Error('The new password is not the same in both places. Nothing was changed; fill in both boxes again.');
          const r = await call('password', { old: o.value, fresh: n.value, code: c.value });
          csrf = r.csrf;
          o.value = n.value = n2.value = c.value = '';
          made.forget();
          S = await call('state');
          left.textContent = codesLeft();
          toast('The password is changed');
        }),
      },
      h('h2', {}, 'Change password'),
      made,
      h(
        'div',
        { className: 'g' },
        field('Current password', o),
        field('New password', n, 'At least 12 letters. Join four or five words that do not belong together; names, gods, slogans or counting are not allowed.'),
        field('The same new password again', n2),
        field(
          '6-digit code from the phone',
          c,
          'The code you just logged in with does not work again, wait until a new one comes. If the phone is lost, enter a recovery code.',
        ),
      ),
      h('button', { className: 'main' }, 'Update Password'),
      left,
    ),
    h(
      'div',
      { className: 'box accent-gold' },
      h('h2', {}, 'Who did what and when'),
      h(
        'p',
        a.cut || a.fresh ? { className: 'err' } : a.old ? { className: 'wrn' } : { className: warned ? 'err' : 'fine' },
        a.cut || a.fresh
          ? `The chain of the record is broken, and this break is new${a.old ? ` (apart from ${a.old} told before)` : ''}: somebody may have changed the file. See the guide "If you are hacked" in 06-Security.`
          : a.old
            ? `The record has ${a.old} old breaks, which you were told about at a login. No new break was found after that.`
            : warned
              ? 'See the line "Warning" below: the old record was cut or changed.'
              : 'No tampering was found in the record.',
      ),
      h(
        'div',
        { className: 'tw' },
        h(
          'table',
          {},
          h(
            'tbody',
            {},
            a.rows.map((r) =>
              h('tr', {}, h('td', {}, new Date(r.at).toLocaleString('en-IN')), h('td', {}, r.action), h('td', {}, r.detail)),
            ),
          ),
        ),
      ),
    ),
  );
}

(async () => {
  try {
    const r = await call('hello');
    csrf = r.csrf || '';
    if (!r.ready) setup();
    else if (r.in) await home();
    else gate();
  } catch (e) {
    app.replaceChildren(h('p', { className: 'wait' }, e.message));
  }
})();
