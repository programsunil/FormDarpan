'use strict';
const app = document.getElementById('app');
let csrf = '',
  S = null,
  dirty = false,
  current = null,
  stash = null;
const h = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(3).filter((x) => x !== null && x !== undefined && x !== false));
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
    throw new Error('पैनल से जुड़ाव टूट गया। काली विंडो खुली है या नहीं, देखें; बंद हो तो 1-admin-kholen.bat दोबारा चलाएँ।');
  });
  const j = await r.json().catch(() => ({ error: 'जवाब नहीं मिला' }));
  if (r.status === 401 && !['login', 'hello'].includes(name)) {
    if (dirty && current) stash = current();
    dirty = false;
    gate('समय पूरा हो गया। फिर से लॉगिन करें।' + (stash ? ' आपका अधूरा काम सुरक्षित है, यह पेज बंद न करें।' : ''));
  }
  if (!r.ok) throw new Error(j.error || 'गड़बड़ी');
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
        'पढ़ लिया',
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
  toast('कॉपी हो गया');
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
              'दोनों खानों में भर दिया है। इसे अभी कागज़ पर लिख लें, लकीरों (-) के साथ; आगे बढ़ने पर यह दोबारा नहीं दिखेगा। फोटो न खींचें, किसी चैट में न लिखें।';
          },
        },
        'मज़बूत पासवर्ड बना दो',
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
  const pw = h('input', { type: 'password', autocomplete: 'current-password', required: true, autofocus: true, placeholder: 'Enter your password', 'aria-label': 'Password पासवर्ड' }),
    code = h('input', {
      className: 'otp-input',
      inputMode: 'numeric',
      autocomplete: 'one-time-code',
      required: true,
      maxLength: 20,
      placeholder: '000000 or recovery code',
      'aria-label': 'Authenticator Code 6 अंकों का कोड',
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
          h('div', {}, h('div', { className: 'gate-name' }, 'FormDarpan'), h('div', { className: 'gate-name-hi' }, 'फॉर्म दर्पण · Admin Console')),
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
      h('div', { className: 'gate-aside-foot' }, 'सरकारी भर्ती, एडमिट कार्ड और रिजल्ट पोर्टल'),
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
            h('p', { className: 'gate-sub' }, 'पासवर्ड या फोन रीसेट · No posts or data are lost'),
            h(
              'div',
              { className: 'fp-box', style: focusTab === 'phone' ? 'border-color:var(--link)' : '' },
              h('h2', {}, 'Lost or Changed Phone? · फोन खो गया या बदल गया?'),
              h('p', {}, 'Enter any one of your 10 saved Recovery Codes directly in the Authenticator Code field on Sign In.'),
            ),
            h(
              'div',
              { className: 'fp-box', style: focusTab === 'pw' ? 'border-color:var(--link)' : '' },
              h('h2', {}, 'Forgot Password? · पासवर्ड भूल गए?'),
              h(
                'ol',
                {},
                h('li', {}, 'Close this panel window and open the 02-Website folder.'),
                h('li', {}, 'Double-click 6-password-bhool-gaye.bat and type RESET.'),
                h('li', {}, 'Run 1-admin-kholen.bat to set a new password and scan a new QR code.'),
              ),
            ),
            h('button', { type: 'button', className: 'main gate-btn', onclick: () => gate(msg) }, '← Back to Sign In · वापस लॉगिन पर जाएँ'),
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
            if (r.recoveryLeft < 3) toast(`सिर्फ ${r.recoveryLeft} रिकवरी कोड बचे हैं`, true);
            await home();
          }),
        },
        aside(),
        h(
          'div',
          { className: 'gate-main' },
          h('h1', {}, 'Sign In'),
          h('p', { className: msg ? 'wrn' : 'gate-sub' }, msg || 'एडमिन पैनल में लॉगिन करें'),
          h(
            'div',
            { className: 'gate-field' },
            h(
              'div',
              { className: 'lbl-row' },
              h('label', {}, 'Password', h('span', { className: 'lbl-hi' }, 'पासवर्ड')),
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
              h('label', {}, 'Authenticator Code', h('span', { className: 'lbl-hi' }, '6 अंकों का कोड')),
              h('button', { type: 'button', className: 'link-btn', tabIndex: -1, onclick: () => showForgot('phone') }, 'Lost phone?'),
            ),
            code,
          ),
          h('button', { className: 'main gate-btn' }, 'Sign In · लॉगिन करें'),
          h('div', { className: 'gate-foot' }, 'Want to change your password? Update it inside the Security tab after signing in. · लॉगिन के बाद सुरक्षा टैब से पासवर्ड बदलें।'),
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
            if (pw.value !== pw2.value) throw new Error('दोनों पासवर्ड अलग हैं');
            if (refused && sc.value === refused)
              throw new Error('यही कोड अभी गलत निकला है। काली विंडो से मिलाकर ठीक करें; कुल 10 मौके मिलते हैं।');
            const r = await call('setup-start', { code: sc.value, password: pw.value }).catch((e) => {
              if (/सेटअप कोड गलत/.test(e.message)) refused = sc.value;
              throw e;
            });
            setup2(r);
          }),
        },
        h('h1', {}, 'पहली बार का सेटअप'),
        h('p', msg ? { className: 'wrn' } : {}, msg || 'पहला कदम: अपना पासवर्ड बनाएँ।'),
        field('सेटअप कोड', sc, handed ? 'अपने आप भर गया है, इसे छेड़ना नहीं है।' : 'काली विंडो में SETUP CODE के आगे लिखा है'),
        maker(pw, pw2),
        field(
          'नया पासवर्ड',
          pw,
          'ऊपर वाला बटन दबाएँ, या अपना लिखें: कम से कम 12 अक्षर, चार-पाँच बेमेल शब्द; नाम, देवी-देवता, नारे या गिनती नहीं चलेंगे।',
        ),
        field('वही पासवर्ड दोबारा', pw2),
        h('button', { className: 'main' }, 'आगे बढ़ें'),
      ),
    ),
  );
}
function setup2(r) {
  const code = h('input', { inputMode: 'numeric', autocomplete: 'one-time-code', required: true, maxLength: 6 }),
    ok = h('input', { type: 'checkbox', required: true });
  const img = h('img', { className: 'qr', alt: 'QR कोड' });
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
              if (/फिर से शुरू/.test(e.message)) {
                setup(
                  'समय निकल गया या बहुत बार गलत कोड डला। फिर से शुरू करें: कागज़ पर लिखे रिकवरी कोड काट दें और मोबाइल ऐप से "Portal Admin" हटा दें। अब सब नए बनेंगे।',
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
        h('h1', {}, 'दूसरा कदम: फोन जोड़ें'),
        h('p', { className: 'wrn' }, 'लॉगिन अभी नहीं बना है। सबसे नीचे का हरा बटन "सेटअप पूरा करें" दबाने पर ही बनेगा।'),
        h('p', {}, 'फोन में Google Authenticator (या ऐसा कोई ऐप) खोलें, + दबाएँ और यह QR स्कैन करें।'),
        img,
        h('p', { className: 'hint' }, 'स्कैन न हो तो यह लिखें: ', h('b', {}, r.secret.replace(/(.{4})/g, '$1 '))),
        h('p', {}, h('b', {}, 'रिकवरी कोड: '), 'फोन खो जाए तो इनसे लॉगिन होगा। हर कोड एक बार चलता है। कागज़ पर लिख लें।'),
        h(
          'ul',
          { className: 'codes' },
          r.codes.map((c) => h('li', {}, c)),
        ),
        h('p', {}, h('label', { className: 'ck' }, ok, 'मैंने रिकवरी कोड कागज़ पर लिख लिए')),
        field('ऐप में "Portal Admin" के नीचे दिख रहा 6 अंकों का कोड', code),
        h('button', { className: 'main' }, 'सेटअप पूरा करें'),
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
        h('h1', {}, 'लॉगिन बन गया'),
        h('p', { className: 'fine' }, 'सेटअप पूरा हुआ और सहेज लिया गया।'),
        h('p', {}, 'अब पैनल खोलने पर हर बार दो चीज़ें लगेंगी: कागज़ पर लिखा पासवर्ड और फोन वाला 6 अंकों का कोड।'),
        h('p', {}, h('b', {}, 'अगला काम: '), 'सेटिंग में अपना नाम, शहर और ईमेल भरें। यही साइट पर छपेगा।'),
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
          'नाम और शहर भरें',
        ),
        ' ',
        h('button', { type: 'button', onclick: act(home) }, 'पैनल खोलें'),
      ),
    ),
  );
}

/* ---------- frame ---------- */
const TABS = [
  ['today', 'आज', 'Today', today],
  ['posts', 'पोस्ट', 'Posts', posts],
  ['vacancies', 'भर्ती सूची', 'Vacancies', vacancies],
  ['notices', 'नए नोटिस', 'New Notices', notices],
  ['trash', 'हटाई हुई', 'Trash', trash],
  ['site', 'साइट बनाएँ और भेजें', 'Build & Publish', sitePage],
  ['settings', 'सेटिंग', 'Settings', settings],
  ['safety', 'सुरक्षा और बैकअप', 'Security & Backup', safety],
];
let main;
/** Leaving a form with "yes, throw it away" also empties its copy in the browser. Only a form with `current` has one; what a power cut left of another form stays. */
function go(id, fn, ...a) {
  if (dirty) {
    if (!confirm('बदलाव सेव नहीं हुए हैं। छोड़ दें? जो लिखा था वह मिट जाएगा।')) return;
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
        h('h1', {}, S.site.name, h('span', { className: 'bar-en' }, 'FormDarpan · Admin')),
      ),
      h(
        'nav',
        { className: 'tabs' },
        TABS.map(([id, t, en, fn]) =>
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
            h('span', { className: 'tab-en' }, en),
          ),
        ),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'bar-out',
          onclick: act(async () => {
            if ((dirty || readDesk()) && !confirm('बदलाव सेव नहीं हुए हैं। छोड़ दें? जो लिखा था वह मिट जाएगा।')) return;
            dirty = false;
            clearDesk();
            await call('logout', {});
            gate('लॉगआउट हो गया। Signed out.');
          }),
        },
        'लॉगआउट',
        h('span', { className: 'tab-en' }, 'Sign Out'),
      ),
    ),
    main,
  );
  go('today', today);
  if (stash) {
    const x = stash;
    stash = null;
    again(x);
    toast('आपका अधूरा काम वापस आ गया। अब सेव कर लें।');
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
      h('option', { value: '' }, 'कहीं नहीं ("पेज नहीं मिला" दिखे)'),
      list('इसी भर्ती की पोस्ट', of(posts.filter(kin))),
      list('सूचियाँ', Object.entries(S.goals ?? {})),
      list('दूसरी छपी हुई पोस्ट', of(posts.filter((x) => !kin(x)))),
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
        'यह पोस्ट छप चुकी है। हटाने के बाद Google, WhatsApp और दूसरी जगह के इसके पुराने लिंक खोलने वालों को "पेज नहीं मिला" दिखेगा, जब तक आप नीचे कोई दूसरा पेज न चुनें।',
      ),
      h(
        'p',
        {},
        'भर्ती रद्द हुई हो तो हटाएँ नहीं: "यह भर्ती रद्द हो गई" पर निशान लगाकर "बदलाव छापें" दबाएँ। तब पेज रहेगा और ऊपर "भर्ती रद्द" लिखा आएगा। तारीख निकल गई हो तो भी हटाने की ज़रूरत नहीं।',
      ),
      field('पुराना लिंक खोलने वाले कहाँ पहुँचें', to, 'इसी भर्ती का दूसरा पेज हो तो उसे चुनें। मेल का पेज न हो तो "कहीं नहीं" ही ठीक है।'),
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
        h('button', { type: 'button', onclick: () => box.close() }, 'रहने दें'),
      ),
    );
    app.append(box);
    box.showModal();
  });

/* ---------- today ---------- */
const when = (t) => new Date(t).toLocaleString('hi-IN', { dateStyle: 'medium', timeStyle: 'short' });
const saveBackup = async () => {
  const r = await call('backup', {});
  toast(`बैकअप बन गया: ${r.files} फाइलें। ${r.second}`, !!r.problem);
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
        'साइट अभी इंटरनेट पर नहीं भेजी गई है। जब तक आप खुद न भेजें, यह सामान्य है; आपका काम इसी कंप्यूटर में सुरक्षित है।',
      ),
    ];
  const ask = '"भेजने वाला पन्ना" खोलकर "लाइव साइट जाँचें" दबाएँ (भेजने के करीब दो मिनट बाद)।';
  // Until the real address has passed once, nobody knows here whether the domain is connected: both ways are named.
  const both = [
    h(
      'p',
      {},
      'डोमेन (असली पता) अभी नहीं जुड़ा है तो परीक्षण वाला पता जाँचें। 02-Website फोल्डर में ऊपर पते वाली पट्टी में powershell लिखकर Enter दबाएँ और यह चलाएँ, "कुछ-नाम" की जगह अपना नाम डालकर (पूरा तरीका 03-Hosting की दूसरी गाइड में, "पूर्वाभ्यास"):',
    ),
    h('pre', {}, 'node --import ./src/lib/black-window.mjs tools/check-live.mjs --base https://कुछ-नाम.pages.dev'),
    h('p', {}, 'होस्टिंग Hostinger की हो तो परीक्षण वाला पता .pages.dev की जगह .hostingersite.com पर खत्म होता है।'),
    h('p', {}, 'डोमेन जुड़ चुका है तो ' + ask),
  ];
  return [
    h(
      'p',
      {},
      sent
        ? `आखिरी बार भेजी: ${when(sent.at)} (${sent.pages} पेज, ${sent.posts} पोस्ट)`
        : 'आखिरी बार कब भेजी, इसका रिकॉर्ड इस कंप्यूटर पर नहीं मिला।',
    ),
    c &&
      h(
        'p',
        { className: !c.ok ? (trialOk ? 'wrn' : 'err') : due && !trialOk ? '' : 'fine' },
        `आखिरी लाइव जाँच: ${when(c.at)}${c.trial ? `, परीक्षण वाले पते पर (${c.trial})` : ''}: ${c.ok ? `सब ठीक (${c.looked} पेज और फाइलें)` : `गड़बड़ी मिली (${c.bad})`}${c.before ? '। यह पिछली बार भेजने से पहले की है' : ''}।`,
      ),
    trialOk &&
      h(
        'p',
        {},
        `परीक्षण वाला पता ठीक है। असली पते${/CHANGE-ME/.test(S.site.url) ? '' : ` (${S.site.url.replace(/^https:\/\//, '')})`} की जाँच डोमेन जुड़ने के बाद होगी, अभी कुछ नहीं करना है। डोमेन जुड़ चुका हो तो "भेजने वाला पन्ना" खोलकर "लाइव साइट जाँचें" दबाएँ।`,
      ),
    trialOk
      ? !c.ok &&
        h(
          'p',
          {},
          'असली पता खुला ही नहीं। डोमेन अभी नहीं जुड़ा है तो यह डोमेन जुड़ने से पहले सामान्य है। जुड़ चुका है तो जाँच एक बार और चलाएँ।',
        )
      : c && !c.ok && !c.before
        ? [
            h(
              'p',
              { className: 'wrn' },
              'दोबारा जाँचें: ' + (passed ? ask : 'नीचे के दो में से अपना तरीका चुनें।') + ' फिर भी गड़बड़ी आए तो वहीं लिखा नतीजा पढ़ें।',
            ),
            !passed && both,
          ]
        : due && [
            h(
              'p',
              { className: 'wrn' },
              'भेजने के बाद असली साइट की जाँच बाकी है। ' + (passed ? ask : 'नीचे के दो में से अपना तरीका चुनें।'),
            ),
            !passed && both,
          ],
    !c && !sent && h('p', { className: 'wrn' }, 'लाइव जाँच का भी रिकॉर्ड नहीं मिला। ' + ask),
  ];
}
async function today() {
  const box = h('div', {}, h('p', { className: 'hint' }, 'देख रहे हैं…'));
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
                h('button', { type: 'button', className: 'sm', onclick: act(() => open(p.slug)) }, 'खोलें'),
                h('span', {}, p.title, say && h('span', { className: 'hint' }, say(p))),
              ),
            ),
        ),
      l.length > 12 && h('p', { className: 'hint' }, `और ${l.length - 12}, "पोस्ट" में देखें`),
    );
  const days = (d) => {
      const n = until(d);
      return n === 0 ? 'आज आखिरी दिन' : `${n} दिन बाकी`;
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
            `एक अधूरा काम रखा है: "${(desk.vac ? desk.vac.titleHi || desk.vac.title : desk.post.shortTitle || desk.post.title) || 'बिना नाम का'}" (${new Date(desk.at).toLocaleString('hi-IN', { dateStyle: 'medium', timeStyle: 'short' })})`,
          ),
          h(
            'div',
            { className: 'acts' },
            h('button', { type: 'button', className: 'main', onclick: () => again(desk) }, 'वापस लाएँ'),
            h(
              'button',
              {
                type: 'button',
                onclick: () => {
                  clearDesk();
                  go('today', today);
                },
              },
              'फेंक दें',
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
              `${T.broken.length} पोस्ट की फाइल टूटी है: ${T.broken.join('; ')}। "5-backup-wapas-layen.bat" से पुराना रूप वापस लाएँ।`,
            ),
          )
        : '',
      (T.trouble?.own || T.trouble?.second) &&
        h(
          'div',
          { className: 'box' },
          h('h2', {}, 'बैकअप में गड़बड़ी'),
          T.trouble.own && h('p', { className: 'err' }, T.trouble.own),
          T.trouble.own &&
            h(
              'p',
              {},
              'क्या करें: ऊपर किसी फाइल का नाम लिखा हो तो पहले उसे ठीक करें या content फोल्डर से हटाएँ। वरना देखें कि डिस्क में जगह है। फिर नीचे का बटन दबाएँ।',
            ),
          T.trouble.second && h('p', { className: 'wrn' }, T.trouble.second),
          T.trouble.second &&
            h(
              'p',
              {},
              `क्या करें: पेन ड्राइव लगाएँ और देखें कि उसमें ${S.prefs.backupDir} फोल्डर है। पता बदल गया हो तो "सेटिंग" में ठीक करें। फिर नीचे का बटन दबाएँ।`,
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
            'अभी बैकअप बनाएँ',
          ),
        ),
      T.trouble?.late &&
        h(
          'div',
          { className: 'box' },
          h('h2', {}, 'पेन ड्राइव पर नई कॉपी का समय'),
          h('p', {}, T.trouble.late),
          h(
            'p',
            {},
            `क्या करें: पेन ड्राइव लगाएँ और "8-poori-copy-USB.bat" चलाएँ। "बन गई" लिखा आए तब यहाँ "मैंने कॉपी बना ली" दबाएँ, फिर पेन ड्राइव निकाल लें। जगह: ${S.prefs.backupDir}`,
          ),
          h(
            'button',
            {
              type: 'button',
              onclick: act(async () => {
                if ((await call('today')).trouble.late)
                  throw new Error('नई कॉपी अभी नहीं दिखी। पेन ड्राइव लगी रहने दें, देखें कि कॉपी इसी जगह बनी है: ' + S.prefs.backupDir);
                go('today', today);
              }),
            },
            'मैंने कॉपी बना ली',
          ),
        ),
      h(
        'div',
        { className: 'box accent-blue' },
        h('h2', {}, 'भर्ती सूची: ', roll(h('span', {}, T.open.toLocaleString('en-IN')), T.open), ' खुली', h('span', { className: 'sub-en' }, 'Open Vacancies')),
        h(
          'div',
          { className: 'counts' },
          count(T.ends[0], 'आज बंद होंगी · Closing Today', 'soon', true),
          count(T.ends[1], 'कल बंद होंगी · Tomorrow', 'soon'),
          count(T.ends[2], '7 दिन में बंद · In 7 Days', 'soon'),
          count(T.stale, '14 दिन से नहीं मिलाईं · Unchecked 14d+', 'old', true),
          count(T.wrong, 'में गलती, साइट पर नहीं · Errors', 'bad', true),
          count(T.hidden, 'छिपाई हुई · Hidden', 'hidden'),
          count(T.over, 'की तारीख निकल गई · Expired', 'over'),
        ),
        h('p', { className: 'hint' }, `आज सूची में जुड़ीं: ${T.added.rows}। आज नोटिस से मिलाईं: ${T.added.checked}। (Added / Checked today)`),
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
            'नई पोस्ट · New Post',
          ),
          h('button', { type: 'button', onclick: () => vacancy({}) }, 'नई भर्ती जोड़ें · Add Vacancy'),
          h('button', { type: 'button', onclick: () => excel() }, 'Excel से जोड़ें · Import Excel'),
        ),
      ),
      findsBox(T.finds),
      h(
        'div',
        { className: 'box accent-purple' },
        h('h2', {}, 'पाठकों को क्या नहीं दिख रहा', h('span', { className: 'sub-en' }, 'Pending Publish')),
        onlineWords(T),
        T.waiting.never
          ? ''
          : T.waiting.n
            ? h(
                'p',
                { className: T.waiting.gone ? 'err' : 'wrn' },
                `${T.waiting.n} बदलाव भेजने बाकी हैं।${T.waiting.gone ? ` इनमें ${T.waiting.gone} पोस्ट आपने हटाई हैं, पर इंटरनेट पर अभी भी दिख रही हैं। तुरंत "लाइव भेजें" दबाएँ।` : ''}`,
              )
            : h('p', { className: 'fine' }, 'सब भेजा जा चुका है। (All changes live)'),
        h('button', { type: 'button', onclick: sendPage[1] }, 'भेजने वाला पन्ना · Publish Page'),
      ),
      T.fresh.length > 0 && list('आज छपी पोस्ट · Published Today', T.fresh, 'एक बार साइट पर खोलकर देख लें।', null, 'accent-green'),
      list('ड्राफ्ट, जो अभी छपे नहीं · Drafts', T.drafts, 'नोटिस से मिलाकर छापें, या काम के न हों तो हटा दें।', null, 'accent-gold'),
      list('3 दिन में बंद होने वाली पोस्ट · Closing in 3 Days', T.closing, 'आखिरी दिनों में तारीख अक्सर बढ़ती है। नोटिस पेज एक बार खोल लें।', (p) =>
        days(p.end), 'accent-red',
      ),
      T.revise?.length > 0 && list('वाक्य बदलने वाली पोस्ट · Needs Text Update', T.revise, 'इनमें कोई वाक्य आज से पुराना हो गया है। बदलें, फिर अगला दिन लिखें या खाना खाली करें।', (p) => nice(p.revise), 'accent-purple'),
      list('दोबारा मिलाने वाली पोस्ट · Recheck Needed', T.recheck, 'इन्हें 14 दिन से नोटिस से नहीं मिलाया।', (p) =>
        p.checked ? 'पिछली बार ' + nice(p.checked) : 'कभी नहीं मिलाई', 'accent-gold',
      ),
      h(
        'div',
        { className: 'box accent-red' },
        h(
          'h2',
          {},
          `टूटे हुए लिंक (${L ? L.bad.length : '?'}${L?.never ? `, और ${L.never.toLocaleString('en-IN')} अभी एक बार भी नहीं देखे` : ''})`,
          h('span', { className: 'sub-en' }, 'Broken Links'),
        ),
        !L
          ? h('p', { className: 'wrn' }, 'लिंक की जाँच अभी एक बार भी नहीं हुई है।')
          : h(
              'p',
              { className: 'hint' },
              `पिछली जाँच ${nice(L.on)}: ${L.total} लिंक खोले।${L.skipped ? ` ${L.skipped} छूट गए।` : ''}${L.note ? ` ${L.note} को एक बार देख लें।` : ''}`,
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
                h('button', { type: 'button', className: 'sm', onclick: () => visit(b.url) }, 'लिंक देखें'),
                h('span', {}, b.at, h('span', { className: 'hint' }, b.m)),
              ),
            ),
          ),
        h(
          'button',
          {
            type: 'button',
            onclick: act(async (e) => {
              toast('लिंक खोलकर देख रहे हैं, करीब दो मिनट लगेंगे। जितने हो सके उतने देखे जाएँगे, पहले वे जो सबसे पुराने हैं।');
              const r = await call('check-links', {});
              toast(r.ok ? 'जाँच पूरी हुई' : 'जाँच पूरी हुई, कुछ लिंक ठीक करने हैं', !r.ok);
              go('today', today);
            }),
          },
          L?.never ? `अगले लिंक जाँचें (${L.never.toLocaleString('en-IN')} बाकी)` : 'लिंक जाँचें',
        ),
      ),
      h(
        'div',
        { className: 'box accent-green' },
        h('h2', {}, 'बैकअप', h('span', { className: 'sub-en' }, 'Backup Status')),
        h(
          'p',
          !T.trouble?.own && T.backup >= T.today ? { className: 'fine' } : { className: 'wrn' },
          T.backup ? `पिछला बैकअप: ${nice(T.backup)}` : 'अभी कोई बैकअप नहीं है। "सुरक्षा और बैकअप" में बनाएँ।',
        ),
        !S.prefs.backupDir && h('p', { className: 'hint' }, 'दूसरी जगह (पेन ड्राइव) की कॉपी अभी नहीं बनती। "सेटिंग" में फोल्डर बताएँ।'),
      ),
    ].filter(Boolean),
  );
}

/* ---------- new notices of the district sites ---------- */
const NV = { view: 'new', state: '', q: '', n: 50, y: 0 };
const FIND = {
  new: 'नए, पढ़ने बाकी',
  after: 'रिजल्ट, सूची और परीक्षा वाले',
  listed: 'जिनकी भर्ती हमारी सूची में है',
  done: 'जो आपने हटाए',
  over: 'जो साइट से हट चुके',
};
const findWords = (r) =>
  r.all
    ? `साइटें पढ़ी जा रही हैं: ${r.all} में से ${r.done}, अब तक ${r.found} नए नोटिस। आप बाकी काम करते रहें, बस काली विंडो बंद न करें।`
    : 'काम शुरू हो रहा है…';
function findsBox(f) {
  if (!f) return '';
  const old = f.on && Date.now() - Date.parse(f.on) > 2 * 864e5;
  return h(
    'div',
    { className: 'box accent-gold' },
    h('h2', {}, `जिलों के नए नोटिस (${f.n})`, h('span', { className: 'sub-en' }, 'District Notices')),
    f.running
      ? h('p', { className: 'hint' }, findWords(f.running))
      : f.on
        ? h(
            'p',
            { className: old ? 'wrn' : 'hint' },
            `पिछली बार ढूँढे: ${when(f.on)}।${f.unread ? ` ${f.all} में से ${f.unread} साइटें पढ़ी नहीं जा सकीं।` : ''}${f.partly ? ` ${f.partly} अधूरी पढ़ी गईं।` : ''}`,
          )
        : h('p', { className: 'wrn' }, 'जिलों की साइटें अभी एक बार भी पूरी नहीं पढ़ी गईं।'),
    f.last && h('p', { className: 'err' }, 'पिछली खोज पूरी नहीं हुई: ' + f.last),
    h(
      'button',
      {
        type: 'button',
        onclick: () => {
          NV.view = 'new';
          go('notices', notices);
        },
      },
      f.n ? 'नोटिस देखें' : 'पन्ना खोलें',
    ),
  );
}
async function notices() {
  const box = h('div', {}, h('p', { className: 'wait' }, 'नोटिस खुल रहे हैं…'));
  main.append(box);
  const L = S.lists;
  let R = await call('notices');
  S.today = R.today;
  if (R.off) {
    box.replaceChildren(
      h(
        'div',
        { className: 'box' },
        h('p', { className: 'err' }, 'जिलों की साइटों वाली फाइल (district-sites.json) नहीं मिली। पूरा प्रोजेक्ट दोबारा कॉपी करें।'),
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
  const vw = h('select', { 'aria-label': 'कौन से नोटिस' }),
    st = h('select', { 'aria-label': 'राज्य' }),
    q = h('input', {
      type: 'search',
      value: NV.q,
      placeholder: 'जिला या नोटिस के शब्द से खोजें',
      'aria-label': 'जिला या नोटिस के शब्द से खोजें',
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
      done ? (ids.length > 1 ? `${ids.length} नोटिस हटाए।` : 'हटा दिया।') : 'वापस आ गया।',
      false,
      done
        ? [
            'वापस लाएँ',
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
          x.again && h('span', { className: 'hint' }, 'पहले से देखे नोटिस में नई फाइल जुड़ी है'),
        ),
        h('p', {}, x.title),
        x.more &&
          h('details', { open: x.title.length < 60 }, h('summary', {}, 'साइट पर लिखा विवरण'), h('p', { className: 'hint' }, x.more)),
        h(
          'p',
          { className: 'hint' },
          [
            x.start && `साइट पर डाला: ${nice(x.start)}`,
            x.down && `साइट से हटेगा: ${nice(x.down)} (यह आवेदन की आखिरी तारीख नहीं है)`,
            `हमें मिला: ${nice(x.found)}`,
            x.longer && `${nice(x.longer)} को दिखा कि इसका समय बढ़ा है`,
          ]
            .filter(Boolean)
            .join('। '),
        ),
        x.ask &&
          h(
            'p',
            { className: 'wrn' },
            `${x.ask} लिंक लगाने से पहले अनुमति माँगती है। भर्ती बनाएँगे तो अनुमति मिलने तक वह ऑनलाइन नहीं जाएगी।`,
          ),
        x.strange > 0 && h('p', { className: 'wrn' }, `इसके ${x.strange} लिंक किसी अनजान या असुरक्षित साइट के हैं, इसलिए यहाँ नहीं दिखाए।`),
        x.row &&
          h(
            'p',
            { className: x.again ? 'wrn' : 'fine' },
            x.again
              ? `इसकी भर्ती हमारी सूची में है (${x.row})। देखें कि नई फाइल से तारीख या पद तो नहीं बदले।`
              : `हमारी सूची में है: ${x.row}`,
          ),
      ),
      h(
        'div',
        { className: 'mini' },
        x.links.map((u, i) => btn(x.links.length > 1 ? `फाइल ${i + 1}` : 'नोटिस खोलें', () => visit(u))),
        x.page && x.page !== x.links[0] && btn('साइट की सूची', () => visit(x.page)),
        !x.row && btn('भर्ती बनाएँ', () => make(x)),
        !have(x) &&
          (x.done
            ? btn(
                'वापस लाएँ',
                act(() => mark([x], false)),
              )
            : btn(
                'काम का नहीं',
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
      h('option', { value: '' }, 'सभी राज्य'),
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
        h('h2', {}, 'जिलों के नए नोटिस'),
        h(
          'p',
          {},
          'यह सूची सिर्फ बताती है कि जिले की सरकारी साइट पर कुछ नया आया है। इनमें से कुछ भी अपने आप वेबसाइट पर नहीं जाता। नोटिस खोलकर पढ़ें; काम का हो तो "भर्ती बनाएँ" दबाएँ, वरना "काम का नहीं"।',
        ),
        R.broken && h('p', { className: 'err' }, 'नए नोटिस की फाइल खराब है। "अभी ढूँढें" दबाएँ, नई बन जाएगी।'),
        R.last && h('p', { className: 'err' }, 'पिछली खोज पूरी नहीं हुई: ' + R.last),
        (R.notes ?? []).map((m) => h('p', { className: 'wrn' }, m)),
        R.running
          ? h('p', { className: 'wrn' }, findWords(R.running))
          : h(
              'p',
              { className: R.on ? 'hint' : 'wrn' },
              R.on
                ? `पिछली बार ढूँढे: ${when(R.on)}। ${R.all} में से ${R.read} साइटें पढ़ी गईं${R.partly ? `, इनमें ${R.partly} अधूरी` : ''}।${R.never ? ` ${R.never} अभी एक बार भी नहीं पढ़ीं।` : ''}`
                : 'साइटें अभी एक बार भी पूरी नहीं पढ़ी गईं। "अभी ढूँढें" दबाएँ; करीब 15 मिनट लगेंगे।',
            ),
        h(
          'div',
          { className: 'acts' },
          !R.running &&
            btn(
              'अभी ढूँढें',
              act(async () => {
                await call('notices-find', {});
                toast('ढूँढना शुरू हुआ। करीब 15 मिनट लगेंगे, आप दूसरा काम करते रहें।');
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
                toast(on ? 'रोज़ पैनल खुलते ही अपने आप ढूँढेगा।' : 'अब सिर्फ बटन दबाने पर ढूँढेगा।');
              }),
            }),
            'रोज़ पैनल खुलते ही अपने आप ढूँढे',
          ),
        ),
        (R.trouble.length > 0 || R.missing.length > 0) &&
          h(
            'details',
            {},
            h('summary', {}, 'कौन सी साइटें नहीं पढ़ी जा सकीं'),
            h('p', { className: 'hint' }, 'इन जिलों में नया नोटिस हो सकता है जो यहाँ न दिखे। ज़रूरत हो तो साइट खुद खोलकर देखें।'),
            R.trouble.map((t) => h('p', {}, h('b', {}, `${t.why} (${t.names.length}): `), t.names.join(', '))),
            R.missing.length > 0 && h('p', {}, h('b', {}, `इनकी साइट का पता नहीं मिला (${R.missing.length}): `), R.missing.join(', ')),
          ),
      ),
    );
    sum.textContent = l.length
      ? `${l.length} नोटिस${l.length > shown.length ? `, इनमें से ${shown.length} दिख रहे हैं` : ''}`
      : NV.view === 'new' && !NV.q && !NV.state
        ? 'अभी पढ़ने के लिए कोई नया नोटिस नहीं है।'
        : 'यहाँ कुछ नहीं है।';
    acts.replaceChildren(
      ...(['new', 'after'].includes(NV.view) && shown.length > 1
        ? [
            btn(
              `दिख रहे ${shown.length} को एक साथ हटाएँ`,
              act(async () => {
                if (confirm(`${shown.length} नोटिस इस सूची से हट जाएँगे। "जो आपने हटाए" में मिलते रहेंगे। हटाएँ?`)) await mark(shown, true);
              }),
            ),
          ]
        : []),
    );
    body.replaceChildren(h('ul', { className: 'todo' }, shown.map(item)));
    more.hidden = l.length <= shown.length;
    more.textContent = 'और दिखाएँ';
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
    when = (d) => new Date(d).toLocaleString('hi-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    table = (rows, none) =>
      rows.length ? h('div', { className: 'tw' }, h('table', {}, h('tbody', {}, rows))) : h('p', { className: 'hint' }, none);
  box.append(
    h(
      'div',
      { className: 'box accent-red' },
      h('h2', {}, 'हटाई हुई पोस्ट', h('span', { className: 'sub-en' }, 'Deleted Posts')),
      h(
        'p',
        { className: 'hint' },
        'यहाँ से कुछ भी अपने-आप नहीं मिटता। एक दिन से पुरानी पोस्ट ड्राफ्ट बनकर लौटती है, ताकि तारीखें देखकर ही छपे।',
      ),
      table(
        T.posts.map((x) =>
          h(
            'tr',
            {},
            h('td', {}, x.title, h('span', { className: 'hint' }, x.slug)),
            h('td', {}, when(x.at)),
            h(
              'td',
              {},
              x.there
                ? h('span', { className: 'hint' }, 'इसी पते की पोस्ट मौजूद है')
                : h(
                    'button',
                    {
                      type: 'button',
                      className: 'sm',
                      onclick: back('posts', x, (r) => (r.draft ? 'पोस्ट ड्राफ्ट बनकर लौट आई। तारीखें देखकर छापें।' : 'पोस्ट वापस आ गई।')),
                    },
                    'वापस लाएँ',
                  ),
            ),
          ),
        ),
        'कोई पोस्ट हटाई नहीं गई है।',
      ),
    ),
    h(
      'div',
      { className: 'box accent-gold' },
      h('h2', {}, 'सूची से हटाई हुई भर्तियाँ', h('span', { className: 'sub-en' }, 'Deleted Vacancies')),
      table(
        T.vacancies.map((x) =>
          h(
            'tr',
            {},
            h(
              'td',
              {},
              x.titles.join('; ') + (x.n > x.titles.length ? ` और ${x.n - x.titles.length}` : ''),
              x.n > 1 && h('span', { className: 'hint' }, `एक साथ ${x.n}`),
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
                  onclick: back('vacancies', x, (r) => `${r.n} भर्तियाँ सूची में वापस आईं।${r.left ? ` ${r.left} पहले से थीं।` : ''}`),
                },
                x.n > 1 ? `सभी ${x.n} वापस लाएँ` : 'वापस लाएँ',
              ),
            ),
          ),
        ),
        'कोई भर्ती हटाई नहीं गई है।',
      ),
    ),
  );
}

/* ---------- list ---------- */
function posts() {
  const L = S.lists,
    q = h('input', { type: 'search', placeholder: 'नाम से छाँटें · Filter by title or slug', 'aria-label': 'नाम से छाँटें' }),
    ty = h(
      'select',
      { 'aria-label': 'प्रकार' },
      h('option', { value: '' }, 'सभी प्रकार · All Types'),
      Object.entries(L.TYPES).map(([k, t]) => h('option', { value: k }, t.hi)),
    );
  const how = h(
      'select',
      { 'aria-label': 'कौन सी पोस्ट' },
      Object.entries({ '': 'सब · All', draft: 'ड्राफ्ट · Draft', published: 'छपी हुई · Published', bad: 'गलती वाली · Errors', old: 'दोबारा मिलाने वाली · Recheck' }).map(([k, t]) =>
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
          `${S.broken.length} पोस्ट की फाइल टूटी है, इसलिए सूची में नहीं दिख रही: ${S.broken.join('; ')}। "5-backup-wapas-layen.bat" से पुराना रूप वापस लाएँ।`,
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
          h('td', {}, h('button', { type: 'button', className: 'sm', onclick: act(() => open(p.slug)) }, 'खोलें')),
          h('td', {}, p.title, p.sample && ' (नमूना)', h('span', { className: 'hint' }, p.slug)),
          h('td', {}, L.TYPES[p.type]?.one || '?'),
          h(
            'td',
            { className: 'st ' + (p.status === 'published' ? 'p' : 'd') },
            p.status === 'published' ? 'छपी' : 'ड्राफ्ट',
            p.bad ? h('span', { className: 'hint' }, `${p.bad} गलती`) : '',
          ),
          h('td', {}, p.end || '–', p.end && p.end < S.today ? h('span', { className: 'hint' }, 'बंद') : p.late ? h('span', { className: 'hint' }, 'Late Fee के साथ') : ''),
          h(
            'td',
            {},
            p.checked || '–',
            p.status === 'published' && (!p.end || p.end >= S.today) && old(p.checked)
              ? h('span', { className: 'hint' }, 'दोबारा मिलाएँ')
              : '',
          ),
        ),
      ),
    );
    if (!rows.length) tb.append(h('tr', {}, h('td', { colSpan: 6 }, 'यहाँ कोई पोस्ट नहीं है। "नई पोस्ट" दबाकर शुरू करें।')));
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
        h('button', { type: 'button', className: 'main', onclick: () => editor(null, [], '') }, 'नई पोस्ट'),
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
              ['', 'शीर्षक', 'प्रकार', 'हाल', 'आखिरी तारीख', 'मिलान'].map((t) => h('th', {}, t)),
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
  if (!/^https?:\/\/[^\s]+$/i.test(v)) return toast('पहले https:// से शुरू होने वाला पता डालें', true);
  h('a', { href: v, target: '_blank', rel: 'noopener noreferrer' }).click();
};
const see = (u) =>
  h('div', {}, u, h('button', { type: 'button', className: 'sm', onclick: () => visit(u.value.trim()) }, 'यह लिंक खोलकर देखें'));
/** What the automatic check says. An outside address can go on the checked list from here; `again` repeats the check. */
const verdict = (r, again) => [
  ...r.errors.map((e) => h('p', { className: 'err' }, e)),
  ...r.warnings.map((e) => h('p', { className: 'wrn' }, e)),
  ...(!r.errors.length
    ? [h('p', { className: 'fine' }, r.warnings.length ? 'छप सकती है। पीली बातें एक बार देख लें।' : 'सब ठीक है, छप सकती है।')]
    : []),
  ...Object.entries(r.hosts)
    .filter(([, k]) => !k)
    .map(([x]) =>
      h(
        'p',
        { className: 'wrn' },
        `${x} सरकारी सूची में नहीं है। `,
        h(
          'button',
          {
            type: 'button',
            className: 'sm',
            onclick: act(async () => {
              const note = prompt(`${x} आधिकारिक है, यह कहाँ से पक्का किया? (जैसे: Employment News में यही पता छपा है)`);
              if (!note) return;
              S.domains = (await call('domain', { domain: x, note })).domains;
              again();
            }),
          },
          'जाँचकर सूची में जोड़ें',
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
          'हटाएँ',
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
          { 'aria-label': 'लिंक का प्रकार' },
          Object.entries(L.LINK_KINDS).map(([a, b]) => h('option', { value: a, selected: a === (d.kind || 'apply') }, b)),
        ),
        l = one(d.label, 'नाम (खाली छोड़ सकते हैं)'),
        u = one(d.url, 'https://…', { type: 'url' }),
        f = one(d.from, 'कब चालू होगा', { type: 'date', title: 'लिंक बाद में चालू होगा तो तारीख' });
      const also = h(
        'button',
        {
          type: 'button',
          className: 'sm',
          onclick: () => {
            if (!u.value.trim()) return toast('पहले पता डालें', true);
            addSource({ name: l.value || L.LINK_KINDS[k.value], url: u.value.trim() });
            changed();
            toast('स्रोत में भी डल गया');
          },
        },
        'यही स्रोत में भी डालें',
      );
      return {
        cls: 'l',
        els: [k, l, h('div', {}, see(u), also), f],
        get: () => ({ kind: k.value, label: l.value, url: u.value, from: f.value }),
      };
    },
    '+ लिंक जोड़ें',
  );
  const sources = group(
    'sources',
    (d) => {
      const n = one(d.name, 'नोटिस का नाम'),
        u = one(d.url, 'https://…', { type: 'url' }),
        on = h('input', { type: 'date', value: d.date ?? '', min: '2000-01-01', max: S.today });
      return {
        cls: 's',
        els: [n, h('div', {}, see(u), field('नोटिस पर छपी तारीख', on, 'नोटिस में लिखी हो तभी भरें, अंदाज़े से नहीं'))],
        get: () => ({ name: n.value, url: u.value, date: on.value }),
      };
    },
    '+ स्रोत जोड़ें',
  );
  const faq = group(
    'faq',
    (d) => {
      const q = one(d.q, 'सवाल'),
        a = one(d.a, 'जवाब', { area: true, rows: 2 });
      return { cls: 's', els: [q, a], get: () => ({ q: q.value, a: a.value }) };
    },
    '+ सवाल जोड़ें',
  );
  const practice = group(
    'practice',
    (d) => {
      const q = one(d.q, 'सवाल', { area: true, rows: 2 }),
        o = one((d.options || []).join('\n'), 'विकल्प, हर लाइन में एक', { area: true, rows: 4 }),
        a = h(
          'select',
          { 'aria-label': 'सही विकल्प' },
          h('option', { value: '' }, 'सही कौन सा?'),
          ['पहला', 'दूसरा', 'तीसरा', 'चौथा', 'पाँचवाँ'].map((t, i) => h('option', { value: String(i), selected: d.answer === i }, t)),
        ),
        w = one(d.why, 'सही क्यों है', { area: true, rows: 2 });
      return {
        cls: 's',
        els: [h('div', {}, q, o), h('div', {}, a, w)],
        get: () => ({ q: q.value, options: lines(o.value), answer: a.value, why: w.value }),
      };
    },
    '+ अभ्यास प्रश्न जोड़ें',
  );
  const tables = group(
    'tables',
    (d) => {
      const t = one(d.title, 'टेबल का नाम, जैसे: पदों का विवरण'),
        b = one(
          d.head ? [d.head, ...d.rows].map((r) => (r[0] && r.at(-1) ? r.join(' | ') : `| ${r.join(' | ')} |`)).join('\n') : '',
          'पद | संख्या | योग्यता',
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
    '+ टेबल जोड़ें',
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
    titleHi: F.titleHi.value,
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
    en: { title: F.enTitle.value, org: F.enOrg.value, lead: F.enLead.value, points: lines(F.enPoints.value) },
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
    status.textContent = 'बदलाव सेव नहीं हुआ';
    keepDesk();
    clearTimeout(timer);
    timer = setTimeout(verify, 700);
  };
  const save = (st) =>
    act(async () => {
      const to =
        p.status === 'published' && st !== 'published'
          ? await farewell(p, 'यह पोस्ट साइट से हटाएँ?', 'पोस्ट ड्राफ्ट बनकर यहीं रहेगी और दोबारा छापी जा सकती है।', 'हाँ, साइट से हटाएँ')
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
          ? 'पोस्ट इस कंप्यूटर की साइट में छप गई। पाठकों को "लाइव भेजें" के बाद दिखेगी।'
          : away
            ? `इस कंप्यूटर की साइट से हटी।${r.leads ? ` पुराना लिंक अब "${wayName(r.leads)}" पर ले जाएगा।` : ''} इंटरनेट से हटाने के लिए अभी "लाइव भेजें" दबाएँ।`
            : 'ड्राफ्ट सेव हो गया',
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
    toast('पेज नई खिड़की में खुला। यह सिर्फ आप देख रहे हैं।');
  });
  const step = (n, t, ...k) => h('section', { className: 'box' }, h('h2', {}, `${n}. ${t}`), k);

  const form = h(
    'form',
    { onsubmit: (e) => e.preventDefault(), oninput: changed },
    step(
      1,
      'बुनियादी बातें',
      p.odd?.length > 0 &&
        h(
          'div',
          { className: 'err' },
          h('p', {}, 'इस पोस्ट की फाइल में ये नाम हैं, जिन्हें पैनल नहीं जानता। नीचे सही चीज़ खुद चुनें (जैसे "संभावित" का निशान), वरना वह बात पाठकों को नहीं दिखेगी:'),
          h(
            'ul',
            {},
            p.odd.map((x) => h('li', {}, x)),
          ),
          h('label', { className: 'ck' }, (F.odd = h('input', { type: 'checkbox' })), 'देख लिया, सही चीज़ चुन दी'),
        ),
      h(
        'div',
        { className: 'g' },
        field(
          'प्रकार',
          sel('type', p.type, L.TYPES, (t) => t.hi),
        ),
        field(
          'राज्य',
          sel('state', p.state, L.STATES, (t) => t),
        ),
        field('कुल पद', inp('totalPosts', p.totalPosts, { type: 'number', min: 0 })),
      ),
      field(
        'शीर्षक (English शब्दों के साथ)',
        inp('title', p.title, { maxLength: 140 }),
        'लोग यही Google में लिखते हैं, जैसे: BPSC TRE 5.0 Teacher Bharti 2027 Online Form',
      ),
      field('हिंदी शीर्षक', inp('titleHi', p.titleHi, { maxLength: 160 })),
      h(
        'div',
        { className: 'g' },
        field('छोटा नाम (सूची के लिए)', inp('shortTitle', p.shortTitle, { maxLength: 80 })),
        field(
          'पेज का पता (slug)',
          inp('slug', p.slug, { readOnly: locked, maxLength: 90 }),
          locked ? 'छपने के बाद नहीं बदलता' : 'साल न डालें तो अगले साल भी यही पेज चलेगा',
        ),
      ),
      h(
        'div',
        { className: 'g' },
        field('विभाग / बोर्ड', inp('org', p.org)),
        field('विज्ञापन संख्या', inp('advtNo', p.advtNo)),
        field(
          'भर्ती का कोड',
          inp('exam', p.exam),
          'जैसे ssc-gd-2027। एडमिट कार्ड और रिजल्ट में भी यही डालें, सब जुड़ जाएँगे और परीक्षा का पक्का पेज अपने-आप बनेगा',
        ),
      ),
      field('छोटी जानकारी (2-3 वाक्य, अपने शब्दों में)', inp('summary', p.summary, { area: true, rows: 3, maxLength: 600 })),
      h(
        'fieldset',
        {},
        h('legend', {}, 'योग्यता'),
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
          'होम पेज के पीले डिब्बों में दिखाएँ (सबसे ज़रूरी 8)',
        ),
      ),
      h(
        'p',
        {},
        h(
          'label',
          { className: 'ck' },
          (F.cancelled = h('input', { type: 'checkbox', checked: !!p.cancelled })),
          'यह भर्ती रद्द हो गई (पेज रहेगा, पर चालू सूचियों और आवेदन बटन से हट जाएगी)',
        ),
      ),
      h(
        'p',
        {},
        h(
          'label',
          { className: 'ck' },
          (F.noExam = h('input', { type: 'checkbox', checked: !!p.noExam })),
          'इस भर्ती में लिखित परीक्षा नहीं है (चयन अंकों या इंटरव्यू से; तब "Exam आनी बाकी" नहीं लिखा आएगा)',
        ),
      ),
    ),
    step(
      2,
      'तारीखें और फीस',
      h(
        'div',
        { className: 'g' },
        D.map(([, t, i]) => field(t, i)),
      ),
      h(
        'fieldset',
        {},
        h('legend', {}, 'नोटिस में "संभावित" लिखी तारीखें'),
        h(
          'div',
          { className: 'checks' },
          may.map(([, , l]) => l),
        ),
      ),
      field(
        'दूसरी तारीखें',
        inp('otherDates', (p.otherDates || []).map((x) => `${x.label} | ${x.text}`).join('\n'), { area: true, rows: 2 }),
        'हर लाइन में: नाम | तारीख या बात',
      ),
      field(
        'फीस',
        inp('fees', (p.fees || []).map((x) => `${x.label} | ${x.amount}`).join('\n'), { area: true, rows: 3 }),
        'हर लाइन में: सामान्य / OBC | ₹100',
      ),
      field('फीस की और बात', inp('feeNote', p.feeNote)),
    ),
    step(
      3,
      'उम्र',
      h(
        'div',
        { className: 'g' },
        field('न्यूनतम', inp('ageMin', p.age.min, { type: 'number', min: 0, max: 99 })),
        field('अधिकतम (बिना छूट)', inp('ageMax', p.age.max, { type: 'number', min: 0, max: 99 })),
        field('किस तारीख को', inp('ageOn', p.age.asOn, { type: 'date' })),
        field('अधिकतम उम्र की तारीख (अलग हो तभी)', inp('ageMaxOn', p.age.maxOn, { type: 'date' })),
      ),
      field('छूट की बात', inp('ageNote', p.age.note)),
    ),
    step(
      4,
      'पद और टेबल',
      h('p', { className: 'hint' }, 'पहली लाइन में खानों के नाम, फिर हर लाइन में एक पद। Excel से सीधे कॉपी-पेस्ट भी चलता है।'),
      tables,
    ),
    step(
      5,
      'विवरण',
      field('चयन प्रक्रिया (हर लाइन में एक)', inp('selection', p.selection.join('\n'), { area: true })),
      field('फॉर्म कैसे भरें (हर लाइन में एक कदम)', inp('howTo', p.howTo.join('\n'), { area: true, rows: 5 })),
      field('कागज़ (हर लाइन में एक)', inp('documents', p.documents.join('\n'), { area: true })),
      field('और जानकारी', inp('body', p.body, { area: true, rows: 6 }), '## से उपशीर्षक, - से सूची, **मोटा**, [नाम](https://लिंक)'),
    ),
    step(
      '5 क',
      'English में',
      h(
        'p',
        { className: 'hint' },
        'साइट हिंदी और English दोनों में है। तारीखें, पद, उम्र और योग्यता English में अपने-आप आती हैं; यहाँ सिर्फ बाकी बातें लिखें। जो अंक या तारीख हिंदी पोस्ट में नहीं है, वह यहाँ लिखने पर पैनल रोकेगा।',
      ),
      h('div', { className: 'g' }, field('शीर्षक, English में', inp('enTitle', p.en?.title)), field('विभाग, English में', inp('enOrg', p.en?.org))),
      field('छोटी जानकारी, English में', inp('enLead', p.en?.lead, { area: true, rows: 3, maxLength: 800 })),
      field('ज़रूरी बातें, English में (हर लाइन में एक)', inp('enPoints', (p.en?.points || []).join('\n'), { area: true, rows: 6 })),
    ),
    step(6, 'लिंक', h('p', { className: 'hint' }, 'असली सरकारी पता ही डालें। छोटा किया हुआ लिंक (bit.ly) नहीं चलेगा।'), links),
    step(
      7,
      'सवाल-जवाब',
      faq,
      h('h3', {}, 'अभ्यास प्रश्न'),
      h('p', { className: 'hint' }, 'अपने बनाए सवाल ही डालें। किताब, दूसरी साइट या पुराने पेपर से उठाना मना है।'),
      practice,
    ),
    step(
      8,
      'स्रोत और मिलान',
      h('p', { className: 'hint' }, 'जानकारी किस आधिकारिक नोटिस से ली, उसका लिंक। इसके बिना पोस्ट नहीं छपेगी।'),
      sources,
      field(
        'आधिकारिक नोटिस से कब मिलाया',
        inp('checkedOn', p.checkedOn, { type: 'date', max: S.today }),
        'तारीखें, फीस, उम्र और हर लिंक खोलकर देखने के बाद ही आज की तारीख डालें',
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
        'आज मिलाया',
      ),
      field(
        'लेख दोबारा देखने का दिन',
        inp('reviseOn', p.reviseOn, { type: 'date' }),
        'जिस दिन से लेख का कोई वाक्य पुराना हो जाएगा, जैसे "Form 1 जनवरी से खुलेगा"। उस दिन यह पोस्ट "आज" वाले पन्ने पर दिखेगी। ज़रूरत न हो तो खाली छोड़ें',
      ),
    ),
  );
  F.change = h('input', { placeholder: 'जैसे: आखिरी तारीख बढ़ी' });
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
      h('button', { type: 'button', className: 'main', onclick: save('published') }, p.status === 'published' ? 'बदलाव छापें' : 'छापें'),
      h('button', { type: 'button', onclick: save('draft') }, p.status === 'published' ? 'साइट से हटाकर ड्राफ्ट करें' : 'ड्राफ्ट सेव करें'),
      h('button', { type: 'button', onclick: look }, 'देखें, कैसी दिखेगी'),
    ),
    p.status !== 'published' &&
      S.moves?.[was] &&
      h(
        'p',
        { className: 'hint' },
        `इसका पुराना लिंक अभी "${wayName(S.moves[was])}" पर ले जाता है। पोस्ट दोबारा छापते ही यह अपने आप हट जाएगा।`,
      ),
    p.status === 'published' &&
      field(
        'क्या बदला (लोगों को दिखेगा)',
        F.change,
        'तारीख, फीस, उम्र, पद, योग्यता, टेबल या लिंक बदला हो तो एक लाइन ज़रूर लिखें। सिर्फ वर्तनी सुधारी हो तो खाली छोड़ें; तब "अपडेट" की तारीख नहीं बदलेगी।',
      ),
    h('h2', {}, 'अपने-आप जाँच'),
    panel,
    !isNew &&
      h(
        'details',
        {},
        h('summary', {}, 'और काम'),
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
                    if (dirty) return toast('पहले सेव करें', true);
                    if (!p.exam) return toast('पहले इस पोस्ट में "भर्ती का कोड" भरकर सेव करें, तभी दोनों पोस्ट जुड़ेंगी', true);
                    editor(
                      {
                        ...p,
                        type: t,
                        status: 'draft',
                        slug: p.slug.replace(/-(bharti|online-form|admit-card|answer-key|result)$/, '') + '-' + t,
                        title: p.title.replace(/Online Form|Admit Card|Answer Key|Result/i, L.TYPES[t].en),
                        titleHi: '',
                        shortTitle: '',
                        summary: '',
                        en: { title: '', org: '', lead: '', points: [] },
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
                `इसी का ${L.TYPES[t].hi} बनाएँ`,
              ),
            ),
          p.status === 'published' &&
            h(
              'button',
              {
                type: 'button',
                className: 'sm',
                onclick: () => {
                  if (dirty) return toast('पहले सेव करें', true);
                  share(p);
                },
              },
              'शेयर का संदेश और पोस्टर',
            ),
          h(
            'button',
            {
              type: 'button',
              className: 'sm red',
              onclick: act(async () => {
                const live = p.status === 'published',
                  known = live || !!p.publishedOn,
                  after = (dirty ? 'जो बदलाव सेव नहीं किए, वे मिट जाएँगे। ' : '') + 'पोस्ट "हटाई हुई" में जाएगी, वहाँ से वापस मिल सकती है।',
                  to = known ? await farewell(p, 'यह पोस्ट हटाएँ?', after, 'हाँ, हटाएँ') : confirm(after + ' हटाएँ?') ? undefined : null;
                if (to === null) return;
                const gone = await call('trash', { slug: was, to });
                if (dirty) clearDesk();
                dirty = false;
                if (live) rebuild();
                S = await call('state');
                go('posts', posts);
                toast(
                  'पोस्ट हटा दी।' +
                    (gone.leads ? ` पुराना लिंक अब "${wayName(gone.leads)}" पर ले जाएगा।` : '') +
                    (live ? ' इंटरनेट से हटाने के लिए "लाइव भेजें" दबाएँ।' : ''),
                  false,
                  [
                    'वापस लाएँ',
                    async () => {
                      const r = await call('trash-restore', { kind: 'posts', file: gone.file });
                      if (live) rebuild();
                      toast('पोस्ट वापस आ गई।');
                      S = await call('state');
                      await open(r.slug);
                    },
                  ],
                );
              }),
            },
            'कचरे में डालें',
          ),
        ),
        versions.length > 0 &&
          h(
            'div',
            {},
            h('b', {}, 'पुराने रूप'),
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
                      if (dirty && !confirm('बदलाव सेव नहीं हुए हैं। छोड़ दें?')) return;
                      const r = await call('version', { slug: was, name: v });
                      editor({ ...r.post, status: p.status, slug: was }, versions, was, rev);
                      changed();
                      toast(`पुराना रूप खुला है। ठीक लगे तो "${p.status === 'published' ? 'बदलाव छापें' : 'ड्राफ्ट सेव करें'}" दबाएँ।`);
                    }),
                  },
                  new Date(v.slice(0, -5).replace(/T(\d\d)-(\d\d)-(\d\d)-/, 'T$1:$2:$3.')).toLocaleString('hi-IN', {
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
  open: 'सब, जिनकी तारीख बाकी है',
  soon: '7 दिन में बंद',
  bad: 'गलती वाली',
  old: '14 दिन से नहीं मिलाई',
  unseen: 'मैंने खुद नहीं देखीं',
  fresh: 'आज जोड़ी हुई',
  hidden: 'छिपी हुई',
  over: 'आखिरी तारीख निकल गई',
};
const until = (d) => (Date.parse(d) - Date.parse(S.today)) / 864e5;
const plain = (s) => s.normalize('NFC').toLowerCase(); // one spelling for ज़, however it was typed
const LIVE = ' इंटरनेट पर "लाइव भेजें" के बाद दिखेगी।';

/** Keeps the local copy of the site in step. Several saves in a row end in one more build, not in one each. */
let building = false,
  due = false;
/** The site on this computer follows; readers see it only after sending. */
const sendPage = ['भेजने वाला पन्ना', () => go('site', sitePage)];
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
  if (!ok) toast('सूची सेव हो गई, पर कंप्यूटर वाली साइट दोबारा नहीं बनी। "साइट बनाएँ और भेजें" में "साइट बनाएँ" दबाकर वजह पढ़ें।', true);
}
async function vacancies() {
  const box = h('div', {}, h('p', { className: 'wait' }, 'सूची खुल रही है…')),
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
        h('p', {}, 'फाइल टूटी हो तो "5-backup-wapas-layen.bat" से पुराना रूप वापस लाएँ। उस पर कुछ भी नया नहीं लिखा गया है।'),
      ),
    );
    return;
  }
  const q = h('input', {
      type: 'search',
      value: V.q,
      placeholder: 'विभाग, भर्ती या राज्य से खोजें',
      'aria-label': 'विभाग, भर्ती या राज्य से खोजें',
    }),
    pick = (label, all, map, v) =>
      h(
        'select',
        { 'aria-label': label },
        all !== '' && h('option', { value: '' }, all),
        Object.entries(map).map(([k, t]) => h('option', { value: k, selected: k === v }, t)),
      );
  const st = pick('राज्य', 'सभी राज्य', L.STATES, V.state),
    vw = pick('कौन सी', '', VIEWS, V.view),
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
    plain([r.org, r.orgHi, r.title, r.titleHi, r.advt, r.id, L.STATES[r.state] ?? '', r.state.replaceAll('-', ' ')].join(' '));
  const when = (r) => {
    const n = until(last(r));
    return !r.applyEnd
      ? r.applyStart > S.today
        ? `शुरू होगी ${nice(r.applyStart)}`
        : 'तारीख नहीं दी'
      : !Number.isFinite(n)
        ? 'तारीख गलत है'
        : n < 0
          ? `${-n} दिन पहले निकल गई`
          : n === 0
            ? 'आज आखिरी दिन'
            : `${n} दिन बाकी${last(r) === r.applyEnd ? '' : ', Late Fee के साथ'}`;
  };
  const bring = (file) =>
    file
      ? [
          'वापस लाएँ',
          async () => {
            const r = await call('trash-restore', { kind: 'vacancies', file });
            toast(`${r.n} वापस आईं।`);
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
      name = r.titleHi || r.title || 'बिना नाम की भर्ती';
    const mark = h('input', {
      type: 'checkbox',
      checked: picked.has(r.id + ' ' + rev),
      'aria-label': 'चुनें: ' + name,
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
        r.posts && ` ${r.posts.toLocaleString('en-IN')} पद`,
        h('span', { className: 'hint' }, [r.orgHi || r.org, L.STATES[r.state], L.KINDS[r.kind]].filter(Boolean).join(' · ')),
        h('span', { className: 'hint' }, [r.org, r.title].filter(Boolean).join(' · ')),
        r.hidden && h('p', { className: 'wrn' }, 'छिपी हुई है, साइट पर नहीं दिखती'),
        errors.length > 0 &&
          h(
            'div',
            { className: 'err' },
            errors.map((e) => h('div', {}, e)),
          ),
        !over(r) && warnings.map((e) => h('span', { className: 'hint' }, 'ध्यान दें: ' + e)),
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
        h('span', { className: 'hint' }, r.checkedBy === 'owner' ? 'मैंने मिलाया' : 'प्रोग्राम से'),
        stale(r) && h('span', { className: 'hint' }, 'दोबारा मिलाएँ'),
      ),
      h(
        'td',
        {},
        h(
          'div',
          { className: 'mini' },
          r.notice && btn('नोटिस', () => visit(r.notice)),
          r.apply && btn('आवेदन', () => visit(r.apply)),
          btn('बदलें', () => {
            V.y = scrollY;
            vacancy(r, r.id, rev);
          }),
          r.checkedOn !== S.today && btn('आज मिलाया', work('vacancy-mark', { ...key, what: 'checked' }, 'मिलान की तारीख आज की हो गई')),
          r.hidden
            ? btn('दिखाएँ', work('vacancy-mark', { ...key, what: 'show' }, 'अब दिखेगी।' + LIVE))
            : btn('छिपाएँ', work('vacancy-mark', { ...key, what: 'hide' }, 'छिप गई')),
          btn(
            'हटाएँ',
            act(async (e) => {
              if (confirm(`"${name}" (${r.orgHi || r.org}) सूची से हट जाएगी। हटाएँ?`))
                await work('vacancy-delete', key, 'सूची से हट गई')(e);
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
        hide: 'छिपाएँ',
        show: 'दिखाएँ',
        applyEnd: 'आखिरी तारीख बदलें',
        applyStart: 'आवेदन शुरू बदलें',
        note: '"ध्यान दें" बदलें',
        state: 'राज्य बदलें',
        level: 'स्तर बदलें',
        place: 'जगह बदलें',
        kind: 'प्रकार बदलें',
        mode: 'आवेदन का तरीका बदलें',
        delete: 'सूची से हटाएँ',
      },
      MAP = { state: L.STATES, level: L.LEVELS, kind: L.KINDS, mode: L.MODES };
    const what = pick('क्या करना है', '', FIELDS, 'hide'),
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
            ? h('input', { maxLength: k === 'note' ? 220 : 80, 'aria-label': FIELDS[k] })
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
        sure = h('input', { inputMode: 'numeric', 'aria-label': 'गिनती' });
      const run = act(async () => {
        if (careful && sure.value.trim() !== String(n)) throw new Error(`पक्का करने के लिए खाने में ${n} लिखें`);
        const x = await call('vacancy-bulk', { ...b, sure: n });
        picked.clear();
        bulk();
        toast(
          b.set.what === 'delete' ? `${n} भर्तियाँ सूची से हट गईं।` : `${n} भर्तियाँ बदल गईं।`,
          false,
          bring(x.file) ??
            (x.was
              ? [
                  'पहले जैसा करें',
                  async () => {
                    const y = await call('vacancy-undo', { file: x.was });
                    toast(`${y.n} भर्तियाँ पहले जैसी हो गईं।${y.left ? ` ${y.left} इस बीच फिर बदली थीं, उन्हें नहीं छुआ।` : ''}`);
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
              ? `${r.bad} भर्तियों में इससे गलती आएगी, इसलिए अभी कुछ नहीं बदलेगा। उन्हें चुनाव से हटाएँ या पहले ठीक करें।`
              : b.set.what === 'delete'
                ? `ये ${n} भर्तियाँ सूची से हट जाएँगी। पहले पूरा बैकअप बनेगा, और "हटाई हुई" से वापस ला सकते हैं।`
                : `${n} भर्तियों में यह बदलेगा। पहले पूरा बैकअप बनेगा।`,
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
                          ? 'हटेगी'
                          : x.changes.length
                            ? x.changes.map(([k, a, z]) => h('div', {}, `${k}: ${a} → ${z}`))
                            : 'पहले से ऐसी ही है',
                    ),
                  ),
                ),
              ),
            ),
          ),
          n > r.out.length && h('p', { className: 'hint' }, `और ${n - r.out.length}`),
          !r.bad &&
            h(
              'div',
              { className: 'acts' },
              careful && h('div', {}, field(`पक्का करने के लिए ${n} लिखें`, sure)),
              h(
                'button',
                { type: 'button', className: b.set.what === 'delete' ? 'red' : 'main', onclick: run },
                b.set.what === 'delete' ? `हाँ, ${n} हटाएँ` : `हाँ, ${n} बदलें`,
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
          h('b', {}, `चुनी हुई: ${picked.size}`),
          h('div', {}, what),
          slot,
          h('button', { type: 'button', onclick: preview }, 'पहले देखें, क्या बदलेगा'),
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
            'चुनाव हटाएँ',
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
                `जिनकी आखिरी तारीख निकल चुकी है: ${old.length}। साइट पर ये अपने-आप नहीं दिखतीं। तारीख बढ़ी हो तो "बदलें" से नई तारीख डालें, वरना हटा दें।`,
              ),
              h(
                'div',
                { className: 'mini' },
                btn('इन्हें अलग देखें', () => {
                  V.view = vw.value = 'over';
                  V.q = q.value = '';
                  V.state = st.value = '';
                  draw();
                }),
                btn(
                  `सभी ${old.length} हटाएँ`,
                  act(async (e) => {
                    if (
                      confirm(
                        `जिनकी आखिरी तारीख निकल चुकी है, वे सभी भर्तियाँ (कुल ${old.length}) सूची से हट जाएँगी। पहले पूरा बैकअप बनेगा। हटाएँ?`,
                      )
                    )
                      await work('vacancy-clear', { rev: R.over }, `सूची से हट गईं: ${old.length}`)(e);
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
    sum.textContent = `भर्तियाँ: ${list.length}${list.length < R.rows.length ? `, पूरी सूची में ${R.rows.length}` : ''}${R.updatedOn ? `। सूची ${nice(R.updatedOn)} को बदली` : ''}`;
    tb.replaceChildren(...list.slice(0, V.n).map(line));
    if (!list.length)
      tb.append(
        h(
          'tr',
          {},
          h('td', { colSpan: 4 }, R.rows.length ? 'ऐसी कोई भर्ती नहीं मिली।' : 'सूची अभी खाली है। "नई भर्ती जोड़ें" दबाकर शुरू करें।'),
        ),
      );
    more.hidden = list.length <= V.n;
    more.textContent = `और दिखाएँ (${list.length - V.n} बाकी)`;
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
          'नई भर्ती जोड़ें',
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
          'नीचे दिख रही सभी चुनें',
        ),
        h('button', { type: 'button', className: 'sm', onclick: () => excel() }, 'Excel से जोड़ें'),
        h(
          'button',
          {
            type: 'button',
            className: 'sm',
            onclick: act(async () => {
              const r = await call('vacancy-export', { ids: shown.map((x) => x.row.id) });
              saveFile(new Blob([r.csv], { type: 'text/csv;charset=utf-8' }), `bharti-suchi-${S.today}.csv`);
              toast(`${r.n} भर्तियाँ फाइल में निकल गईं। "Downloads" में देखें।`);
            }),
          },
          'इन्हें Excel के लिए निकालें',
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
              ['भर्ती', 'आखिरी तारीख', 'मिलान', 'काम'].map((t) => h('th', {}, t)),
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
      placeholder: 'Excel में खाने चुनकर कॉपी करें और यहाँ चिपकाएँ (पहली लाइन में खानों के नाम हों)',
      'aria-label': 'Excel से चिपकाएँ',
    }),
    out = h('div'),
    file = h('input', { type: 'file', accept: '.csv,.txt,.tsv', 'aria-label': 'CSV फाइल' });
  file.onchange = act(async () => {
    const f = file.files[0];
    if (!f) return;
    if (/\.xlsx?$/i.test(f.name))
      throw new Error('यह .xlsx फाइल है। Excel में "Save As" करके "CSV UTF-8 (Comma delimited)" चुनें, या खाने कॉपी करके नीचे चिपकाएँ');
    if (f.size > 3e6) throw new Error('फाइल 3 MB से बड़ी है। हिस्सों में बाँटें');
    const b = await f.arrayBuffer(),
      u = new Uint8Array(b),
      wide = u[0] === 255 && u[1] === 254;
    t.value = new TextDecoder(wide ? 'utf-16le' : 'utf-8').decode(b);
    await check();
  });
  const KIND = { new: 'नई', change: 'बदलाव', twin: 'मिलती-जुलती पहले से है', same: 'पहले से ऐसी ही है', bad: 'गलती' };
  /** Where the addresses of a line lead, as the server judged them. */
  const site = ({ what, host, kind, given }) => {
    const n = { notice: 'नोटिस', apply: 'आवेदन' }[what];
    return h(
      'div',
      { className: host && !kind ? 'late' : 'hint' },
      host
        ? `${n} की साइट: ${host}${kind ? { gov: ' (सरकारी)', listed: ' (जाँची हुई सूची में)' }[kind] : ' – न सरकारी पता है, न जाँची हुई सूची में'}`
        : given
          ? `${n} की साइट: पता ठीक से नहीं लिखा`
          : `${n} की साइट: पता नहीं दिया`,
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
      go1.textContent = [n && `${n} नई जोड़ें`, c && `${c} में बदलाव करें`].filter(Boolean).join(' और ') || 'जोड़ने लायक कुछ नहीं है';
      go1.disabled = !(n + c);
    };
    change.onchange = count;
    count();
    go1.addEventListener(
      'click',
      act(async () => {
        const x = await call('vacancy-import', { text, mark: r.mark, change: change.checked, twins: [...also] });
        dirty = false;
        toast(`${x.added} जुड़ीं, ${x.changed} बदलीं, ${x.left} छोड़ी गईं।` + LIVE);
        rebuild();
        go('vacancies', vacancies);
      }),
    );
    out.replaceChildren(
      h(
        'div',
        { className: 'box' },
        h('h2', {}, `${r.out.length} लाइनें पढ़ीं`),
        h(
          'p',
          {},
          Object.keys(KIND)
            .filter((k) => by(k).length)
            .map((k) => `${KIND[k]}: ${by(k).length}`)
            .join('। '),
        ),
        r.unknown.length > 0 && h('p', { className: 'wrn' }, `ये खाने हमारी सूची में नहीं हैं, इन्हें छोड़ दिया: ${r.unknown.join(', ')}`),
        by('bad').length > 0 &&
          h(
            'p',
            { className: 'err' },
            'गलती वाली लाइनें नहीं जुड़ेंगी। Excel में ठीक करके दोबारा चिपकाएँ; जो जुड़ चुकी होंगी, वे दोबारा नहीं जुड़तीं।',
          ),
        by('change').length > 0 &&
          h(
            'p',
            {},
            h('label', { className: 'ck' }, change, `${by('change').length} पुरानी भर्तियों में बदलाव भी करें (नीचे देख लें, क्या बदलेगा)`),
          ),
        h('div', { className: 'acts' }, go1),
        h('p', { className: 'hint' }, 'जोड़ने से पहले पूरा बैकअप अपने-आप बनता है।'),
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
                ['लाइन', 'भर्ती', 'आखिरी तारीख', 'क्या होगा'].map((x) => h('th', {}, x)),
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
                        `पहले से है: ${x.like}। फिर भी अलग भर्ती है, जोड़ें`,
                      ),
                    x.warnings.map((e) => h('span', { className: 'hint' }, 'ध्यान दें: ' + e)),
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
      h('h2', {}, 'Excel से भर्तियाँ जोड़ें'),
      h(
        'p',
        {},
        '1. नमूना फाइल लें और उसी में भरें। हर भर्ती एक लाइन में। 2. सब खाने चुनकर कॉपी करें और नीचे चिपकाएँ, या "CSV UTF-8" में सेव करके फाइल चुनें। 3. "जाँचें" दबाएँ; आपके कहे बिना कुछ नहीं जुड़ता।',
      ),
      h(
        'p',
        { className: 'hint' },
        'तारीख ऐसे लिखें: 5 जनवरी 2027। सिर्फ तारीख बदलनी हो तो "पहचान (id)" और "आखिरी तारीख" वाले दो खाने काफी हैं।',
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
          'खाली नमूना फाइल लें',
        ),
        h('button', { type: 'button', onclick: () => go('vacancies', vacancies) }, 'वापस सूची पर'),
      ),
      field('CSV फाइल', file),
      field('या यहाँ चिपकाएँ', t),
      h('button', { type: 'button', className: 'main', onclick: act(check) }, 'जाँचें'),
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
  if (r.post && !full[r.post]) full[r.post] = r.post + ' (छपी हुई नहीं मिली)';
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
    status.textContent = 'बदलाव सेव नहीं हुआ';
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
      orgHi: x.orgHi,
      state: x.state,
      level: x.level,
      place: x.place,
      mode: x.mode,
      kind: x.kind,
      ...(r.from ? { from: r.from, notice: x.notice } : {}),
    });
    toast('जुड़ गई। अब अगली भरें; विभाग, राज्य और जगह वैसी ही रखी है।');
  });
  const save = act(async () => {
    await call('vacancy-save', { row: read(), id, rev });
    dirty = false;
    clearDesk();
    clearTimeout(timer);
    toast((rev ? 'बदलाव सेव हो गया।' : 'भर्ती सूची में जुड़ गई।') + LIVE);
    rebuild();
    go(...back);
  });
  const parts = [
    h(
      'section',
      { className: 'box' },
      h('h2', {}, rev ? [r.titleHi || r.title, r.orgHi || r.org].filter(Boolean).join(', ') || 'बिना नाम की भर्ती' : 'तारीख और मिलान'),
      h(
        'div',
        { className: 'g' },
        field('आखिरी तारीख', inp('applyEnd', { type: 'date' })),
        field('आवेदन शुरू', inp('applyStart', { type: 'date' })),
        field('Late Fee के साथ आखिरी तारीख', inp('lateEnd', { type: 'date' }), 'सिर्फ तब, जब नोटिस में Late Fee देकर बाद में भी फॉर्म भरने की छूट हो'),
        h(
          'div',
          {},
          field('नोटिस से कब मिलाया', inp('checkedOn', { type: 'date', max: S.today })),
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
            'आज मिलाया',
          ),
        ),
      ),
      field('ध्यान दें', inp('note', { maxLength: 220 }), 'जैसे: आखिरी तारीख बढ़ी। तारीख अभी नहीं आई हो तो यहाँ लिखें कि कब आएगी'),
      field('ध्यान दें, English में', inp('noteEn', { maxLength: 330 }), 'वही बात English में। कोई नई तारीख या नंबर न लिखें। हिंदी वाली बदलें और यह न बदलें, तो यह अपने-आप हट जाती है'),
    ),
    h(
      'section',
      { className: 'box' },
      h('h2', {}, 'नोटिस और आवेदन'),
      h('p', { className: 'hint' }, 'असली सरकारी पता ही डालें, https:// के साथ। छोटा किया हुआ लिंक (bit.ly) नहीं चलेगा।'),
      h(
        'div',
        { className: 'f' },
        h('label', {}, 'नोटिस का पता'),
        see(inp('notice', { type: 'url', placeholder: 'https://…', 'aria-label': 'नोटिस का पता' })),
      ),
      h(
        'div',
        { className: 'f' },
        h('label', {}, 'आवेदन का पता'),
        see(inp('apply', { type: 'url', placeholder: 'https://…', 'aria-label': 'आवेदन का पता' })),
      ),
      h(
        'div',
        { className: 'g' },
        field('आवेदन का तरीका', sel('mode', 'चुनें', L.MODES)),
        field('विज्ञापन संख्या', inp('advt', { maxLength: 80 })),
      ),
      h('p', {}, h('label', { className: 'ck' }, local, 'राज्य की शर्त: उसी राज्य या इलाके का निवास, पढ़ाई या पंजीकरण ज़रूरी है (सिर्फ आरक्षण हो तो न लगाएँ)')),
      field('नोटिस में कहाँ लिखा है', inp('proof', { maxLength: 400 }), 'जैसे: पेज 3, "Important Dates"। अगली बार मिलाने में काम आएगा'),
    ),
    h(
      'section',
      { className: 'box' },
      h('h2', {}, 'भर्ती'),
      h(
        'div',
        { className: 'g' },
        field('भर्ती का नाम (हिंदी)', inp('titleHi', { maxLength: 130 })),
        field('भर्ती का नाम (अंग्रेज़ी)', inp('title', { maxLength: 130 })),
      ),
      h(
        'div',
        { className: 'g' },
        field('विभाग (हिंदी)', inp('orgHi', { maxLength: 120 })),
        field('विभाग (अंग्रेज़ी)', inp('org', { maxLength: 120 })),
      ),
      h(
        'div',
        { className: 'g' },
        field('कुल पद', inp('posts', { type: 'number', min: 1 }), 'नोटिस में गिनती न हो तो खाली छोड़ें'),
        field('राज्य', sel('state', 'चुनें', L.STATES)),
        field('प्रकार', sel('kind', 'चुनें', L.KINDS)),
      ),
      h(
        'div',
        { className: 'g' },
        field('किस स्तर की', sel('level', 'अपने-आप', L.LEVELS), 'नौकरी जहाँ से निकली: पंचायत, नगर निगम, जिला, राज्य या केंद्र'),
        field('जगह', inp('place', { maxLength: 80 }), 'जिला, शहर या ब्लॉक का नाम। राज्य या पूरे देश की भर्ती में खाली छोड़ें'),
      ),
      h(
        'fieldset',
        {},
        h('legend', {}, 'योग्यता'),
        h(
          'div',
          { className: 'checks' },
          quals.map(([, l]) => l),
        ),
      ),
      h(
        'div',
        { className: 'g' },
        field('हमारी पूरी पोस्ट', sel('post', 'नहीं है', full), 'इस भर्ती पर पोस्ट छपी हो तो चुनें'),
        field('पहचान (id)', inp('id', { maxLength: 80 }), rev ? 'जाँच में इसकी गलती न दिखे तो इसे न बदलें' : 'खाली छोड़ें, अपने-आप बनेगी'),
      ),
      h('p', {}, h('label', { className: 'ck' }, hidden, 'अभी साइट पर न दिखाएँ (छिपाकर रखें)')),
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
          h('button', { type: 'button', className: 'main', onclick: save }, rev ? 'बदलाव सेव करें' : 'सूची में जोड़ें'),
          !rev && h('button', { type: 'button', onclick: next }, 'जोड़ें और अगली भरें'),
          h('button', { type: 'button', onclick: () => go(...back) }, r.from ? 'वापस नए नोटिस पर' : 'वापस सूची पर'),
        ),
        r.from &&
          h(
            'div',
            {},
            h('h2', {}, 'जिस नोटिस से बना रहे हैं'),
            h('p', {}, r.from.title),
            h(
              'p',
              { className: 'wrn' },
              `आखिरी तारीख नोटिस के अंदर पढ़कर भरें।${r.from.down ? ` साइट पर लिखी ${nice(r.from.down)} नोटिस हटने का दिन है, आवेदन की आखिरी तारीख नहीं।` : ''}`,
            ),
          ),
        h('h2', {}, 'अपने-आप जाँच'),
        panel,
      ),
    ),
  );
  verify();
}

/* ---------- share text and poster ---------- */
const maybe = (p, k) => ((p.tentative || []).includes(k) ? ' (संभावित)' : '');
const nice = (d) => (d ? d.split('-').reverse().join('/') : '');
/** Which last date counts today, in words for the share text and the poster: after the usual one the day with a late fee. */
const lastLine = (p) => {
  const { applyEnd: a, lateEnd: z } = p.dates,
    late = !!z && a < S.today && z >= S.today;
  return { late, name: late ? 'Late Fee के साथ आखिरी तारीख' : 'आखिरी तारीख', day: nice(late ? z : a) + maybe(p, late ? 'lateEnd' : 'applyEnd') };
};
function share(p) {
  if (p.odd?.length) return toast('इस पोस्ट की फाइल में ऐसे नाम हैं जिन्हें पैनल नहीं जानता। पहले पोस्ट खोलकर सही चीज़ चुनें और सेव करें, फिर Share करें', true);
  const last = lastLine(p);
  const url = S.site.url.replace(/\/$/, '') + '/' + p.slug + '/';
  const text = [
    p.cancelled ? `भर्ती रद्द: ${p.title}` : p.title,
    '',
    p.totalPosts !== null && `कुल पद: ${Number(p.totalPosts).toLocaleString('en-IN')}`,
    p.quals.length && `योग्यता: ${p.quals.map((q) => S.lists.QUALS[q].hi).join(', ')}`,
    p.dates.applyStart && `आवेदन शुरू: ${nice(p.dates.applyStart)}${maybe(p, 'applyStart')}`,
    p.dates.applyEnd && `${last.name}: ${last.day}`,
    p.dates.lateEnd && !last.late && p.dates.lateEnd >= S.today && `Late Fee के साथ: ${nice(p.dates.lateEnd)}${maybe(p, 'lateEnd')} तक`,
    p.dates.examDate && `परीक्षा: ${nice(p.dates.examDate)}${maybe(p, 'examDate')}`,
    '',
    `पूरी जानकारी और आधिकारिक लिंक: ${url}`,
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
      h('h2', {}, 'शेयर का संदेश'),
      t,
      h(
        'div',
        { className: 'acts' },
        h('button', { type: 'button', onclick: act(() => copy(t.value)) }, 'कॉपी करें (WhatsApp चैनल के लिए)'),
        S.telegram &&
          h(
            'button',
            {
              type: 'button',
              className: 'main',
              onclick: act(async () => {
                if (!confirm(`यह संदेश Telegram चैनल ${S.prefs.telegramChat} पर सबको जाएगा। भेजें?`)) return;
                const send = (again) => call('telegram', { slug: p.slug, text: t.value, again });
                await send(false).catch(async (e) => {
                  if (!/भेजा जा चुका है/.test(e.message)) throw e;
                  if (!confirm(e.message + '। फिर भी दोबारा भेजें? चैनल में दो बार दिखेगा।')) throw new Error('नहीं भेजा');
                  await send(true);
                });
                toast('Telegram पर चला गया');
              }),
            },
            'Telegram चैनल पर भेजें',
          ),
      ),
      /CHANGE-ME/.test(S.site.url) && h('p', { className: 'wrn' }, 'सेटिंग में वेबसाइट का असली पता अभी नहीं भरा है।'),
    ),
    h(
      'div',
      { className: 'box' },
      h('h2', {}, 'पोस्टर (Instagram / WhatsApp स्टेटस)'),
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
          'पोस्टर डाउनलोड करें',
        ),
        h('button', { type: 'button', onclick: act(() => open(p.slug)) }, 'वापस पोस्ट पर'),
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
    p.totalPosts !== null && ['कुल पद', Number(p.totalPosts).toLocaleString('en-IN')],
    p.quals.length && ['योग्यता', p.quals.map((q) => S.lists.QUALS[q].hi).join(', ')],
    p.cancelled ? ['हाल', 'भर्ती रद्द'] : p.dates.applyEnd && [lastLine(p).name, lastLine(p).day],
    p.dates.examDate && ['परीक्षा', nice(p.dates.examDate) + maybe(p, 'examDate')],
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
  g.fillText('निजी सूचना सेवा, सरकारी वेबसाइट नहीं। नोटिस ज़रूर पढ़ें।', 70, 1312);
  return c;
}

/* ---------- build and send ---------- */
function sitePage() {
  const send = async (o) => {
    let r = await call('publish', o);
    while (r.ask) {
      if (!(await agree(r.out))) {
        toast('रोक दिया। कुछ भी ऑनलाइन नहीं गया।');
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
        h('button', { type: 'button', className: 'main', onclick: end(true) }, 'सब पढ़ लिया, आगे बढ़ें'),
        h('button', { type: 'button', onclick: end(false) }, 'रुकें'),
      );
      out.scrollIntoView({ block: 'center' });
      toast('नीचे "नतीजा" वाले डिब्बे में सवाल पढ़ें');
    });
  const out = h('pre', { hidden: true }),
    show = (r) => {
      out.hidden = false;
      out.textContent = r.out;
      out.scrollIntoView({ block: 'center' });
      toast(r.ok ? 'हो गया, नतीजा नीचे लिखा है' : 'गड़बड़ी हुई, नीचे पढ़ें', !r.ok);
    };
  main.append(
    h(
      'div',
      { className: 'box accent-blue' },
      h('h2', {}, 'पहला कदम: साइट बनाएँ', h('span', { className: 'sub-en' }, 'Step 1: Build Site')),
      h('p', {}, 'छपी हुई सभी पोस्ट से वेबसाइट के पेज तैयार होते हैं (dist फोल्डर)।'),
      h(
        'div',
        { className: 'acts' },
        h('button', { type: 'button', className: 'main', onclick: act(async () => show(await call('build', {}))) }, 'साइट बनाएँ · Build Site'),
        h('a', { className: 'b', href: 'http://127.0.0.1:4701/', target: '_blank', rel: 'noopener' }, 'बनी हुई साइट देखें · Open Preview'),
      ),
    ),
    h(
      'div',
      { className: 'box accent-green' },
      h('h2', {}, 'दूसरा कदम: इंटरनेट पर भेजें', h('span', { className: 'sub-en' }, 'Step 2: Publish Online')),
      h('p', {}, 'भेजने से पहले हर पेज अपने-आप स्कैन होता है। कोई अनजान स्क्रिप्ट या फाइल मिली तो काम वहीं रुक जाएगा।'),
      S.git
        ? h(
            'button',
            {
              type: 'button',
              className: 'main',
              onclick: act(async () => {
                if (confirm('नई साइट सबके लिए लाइव हो जाएगी। भेजें?')) await send({ send: true });
              }),
            },
            'लाइव भेजें',
          )
        : h(
            'div',
            {},
            h(
              'p',
              { className: 'wrn' },
              'GitHub अभी नहीं जुड़ा है। तरीका 03-Hosting फोल्डर की गाइड में है। नीचे का बटन सिर्फ तैयारी और जाँच करता है, कुछ ऑनलाइन नहीं भेजता।',
            ),
            h('button', { type: 'button', onclick: act(() => send({})) }, 'live फोल्डर तैयार करें'),
          ),
    ),
    h(
      'div',
      { className: 'box accent-gold' },
      h('h2', {}, 'तीसरा कदम: लाइव साइट जाँचें', h('span', { className: 'sub-en' }, 'Step 3: Live Site Check')),
      h('p', {}, 'इंटरनेट पर दिख रही साइट को हमारी बनाई साइट से मिलाता है। भेजने के करीब दो मिनट बाद, और हफ्ते में एक बार ज़रूर करें।'),
      h('button', { type: 'button', onclick: act(async () => show(await call('check-live', {}))) }, 'लाइव साइट जाँचें · Check Live Site'),
    ),
    h(
      'div',
      { className: 'box' },
      h('h2', {}, 'हफ्ते में एक बार: सरकारी लिंक जाँचें', h('span', { className: 'sub-en' }, 'Weekly Official Link Check')),
      h('p', {}, 'पोस्ट में लगे हर लिंक को खोलकर देखता है: बंद तो नहीं, किसी और साइट पर तो नहीं जा रहा। एक-दो मिनट लगते हैं।'),
      h('button', { type: 'button', onclick: act(async () => show(await call('check-links', {}))) }, 'सारे लिंक जाँचें · Check All Links'),
    ),
    h(
      'div',
      { className: 'box' },
      h('h2', {}, 'नतीजा', h('span', { className: 'sub-en' }, 'Console Output')),
      h('p', { className: 'hint' }, 'ऊपर कोई बटन दबाने पर नतीजा यहाँ लिखा आएगा।'),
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
      heads.textContent = `जाँची हुई साइटें (${S.domains.length}) · Verified Domains`;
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
                  'aria-label': `${d.domain} हटाएँ`,
                  onclick: act(async () => {
                    if (
                      !confirm(
                        `${d.domain} जाँची हुई साइटों में से हटेगी। इसके बाद इस साइट के लिंक वाली भर्ती या आवेदन बटन तब तक नहीं छपेगा, जब तक आप इसे दोबारा जाँचकर न जोड़ें।\n\nहटाएँ?`,
                      )
                    )
                      return;
                    const r = await call('domain-remove', { domain: d.domain });
                    S.domains = r.domains;
                    drawSites();
                    toast(`${d.domain} सूची से हट गई।`, false, [
                      'वापस जोड़ें',
                      async () => {
                        S.domains = (await call('domain', { domain: r.gone.domain, note: r.gone.note })).domains;
                        drawSites();
                        toast(`${r.gone.domain} वापस जुड़ गई।`);
                      },
                    ]);
                  }),
                },
                'हटाएँ',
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
      (X[k] = h('input', { value: /CHANGE-ME/.test(s[k]) ? '' : (s[k] ?? ''), placeholder: /CHANGE-ME/.test(s[k]) ? 'अभी खाली है' : '' })),
      hint,
    );
  const soc = Object.fromEntries(Object.entries(s.social).map(([k, v]) => [k, h('input', { value: v, placeholder: 'https://…' })])),
    mode = h(
      'select',
      {},
      [
        ['off', 'बंद'],
        ['preview', 'सिर्फ जगह दिखाएँ (जाँच के लिए)'],
        ['live', 'चालू (AdSense मंज़ूरी के बाद)'],
      ].map(([v, n]) => h('option', { value: v, selected: v === s.ads.mode }, n)),
    ),
    client = h('input', { value: s.ads.client, placeholder: 'ca-pub-…' });
  const names = { postTop: 'पोस्ट: तारीख और फीस के बाद', postMid: 'पोस्ट: टेबल के बाद', postEnd: 'पोस्ट: सवाल-जवाब के बाद' },
    slots = Object.fromEntries(Object.entries(s.ads.slots).map(([k, v]) => [k, h('input', { value: v, inputMode: 'numeric' })]));
  const step = h(
    'select',
    {},
    [
      [1, 'कदम 1: 5 मिनट (शुरुआत)'],
      [2, 'कदम 2: 1 हफ्ता'],
      [3, 'कदम 3: 1 महीना'],
      [4, 'कदम 4: 2 साल (पक्का)'],
    ].map(([v, n]) => h('option', { value: v, selected: v === s.httpsStep }, n)),
  );
  const bd = h('input', { value: S.prefs.backupDir, placeholder: 'जैसे E:\\backup' }),
    chat = h('input', { value: S.prefs.telegramChat, placeholder: '@channel' }),
    tok = h('input', { type: 'password', autocomplete: 'off', placeholder: S.telegram ? 'token रखा हुआ है' : 'BotFather से मिला token' });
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
            'सेटिंग सेव हो गई।' +
              (away
                ? ` दूसरी बैकअप जगह (${bd.value}) अभी नहीं दिख रही। पेन ड्राइव निकली हुई है तो ठीक है; वरना देखें कि पता सही है और वह फोल्डर बना हुआ है।`
                : ''),
          );
        }),
      },
      h(
        'div',
        { className: 'box accent-blue' },
        h('h2', {}, 'वेबसाइट', h('span', { className: 'sub-en' }, 'Website Info')),
        h(
          'div',
          { className: 'g' },
          t('name', 'नाम (हिंदी) · Hindi Name'),
          t('nameEn', 'नाम (English) · English Name'),
          t('url', 'पता · Site URL', 'https:// के साथ, जैसे https://formdarpan.com'),
        ),
        t('tagline', 'एक लाइन का परिचय · Tagline'),
      ),
      h(
        'div',
        { className: 'box accent-purple' },
        h('h2', {}, 'संपर्क (नीति वाले पेजों में दिखेगा)', h('span', { className: 'sub-en' }, 'Contact & Legal Info')),
        h(
          'div',
          { className: 'g' },
          t('ownerName', 'संचालक का नाम'),
          t('city', 'शहर, राज्य'),
          t('ownerNameEn', 'संचालक का नाम, English में'),
          t('cityEn', 'शहर, राज्य, English में'),
          t('email', 'संपर्क ईमेल'),
          t('grievanceEmail', 'शिकायत ईमेल'),
          t('securityEmail', 'सुरक्षा सूचना ईमेल'),
        ),
        h(
          'div',
          { className: 'g' },
          t('hostName', 'होस्टिंग कंपनी'),
          t('hostPolicy', 'होस्टिंग की प्राइवेसी पॉलिसी का लिंक'),
          t('policyDate', 'नीति की तारीख', 'जैसे 26 दिसंबर 2026'),
        ),
      ),
      h(
        'div',
        { className: 'box' },
        h('h2', {}, 'सोशल मीडिया और Telegram', h('span', { className: 'sub-en' }, 'Social & Telegram')),
        h(
          'div',
          { className: 'g' },
          Object.entries(soc).map(([k, i]) => field(k, i)),
        ),
        h('div', { className: 'g' }, field('Telegram चैनल', chat), field('Telegram bot token', tok, 'ताला लगाकर इसी कंप्यूटर में रहता है')),
      ),
      h(
        'div',
        { className: 'box accent-gold' },
        h('h2', {}, 'Google और विज्ञापन', h('span', { className: 'sub-en' }, 'Search & AdSense')),
        h(
          'div',
          { className: 'g' },
          t('googleVerification', 'Google Search Console कोड'),
          t('bingVerification', 'Bing कोड'),
          t('cloudflareAnalyticsToken', 'Cloudflare Analytics token'),
        ),
        h('div', { className: 'g' }, field('विज्ञापन · Ads Mode', mode), field('AdSense नंबर · Client ID', client)),
        h(
          'div',
          { className: 'g' },
          Object.entries(slots).map(([k, i]) => field(names[k] || k, i, 'ad slot नंबर')),
        ),
      ),
      h(
        'div',
        { className: 'box accent-green' },
        h('h2', {}, 'सुरक्षा', h('span', { className: 'sub-en' }, 'Backup & HTTPS')),
        field(
          'दूसरी बैकअप जगह (फोल्डर) · Secondary Backup Folder',
          bd,
          'सिर्फ पेन ड्राइव का फोल्डर, जो पहले से बना हो। इस कॉपी पर ताला नहीं होता, ताले वाली पूरी कॉपी "8-poori-copy-USB.bat" से बनती है।',
        ),
        field('ब्राउज़र को सिर्फ https पर रोककर रखना · HSTS Step', step, 'साइट https पर एक हफ्ता ठीक चले तब अगला कदम चुनें। जल्दी न बढ़ाएँ।'),
      ),
      h('button', { className: 'main' }, 'सेटिंग सेव करें · Save Settings'),
    ),
    h(
      'div',
      { className: 'box' },
      heads,
      h(
        'p',
        { className: 'hint' },
        '.gov.in, .nic.in और .सरकार.भारत अपने-आप मान्य हैं। IBPS, LIC जैसी साइटें यहाँ हैं। जिस साइट का लिंक किसी छपी पोस्ट या खुली भर्ती में लगा है, वह नहीं हटती।',
      ),
      h('div', { className: 'tw' }, h('table', {}, sites)),
    ),
  );
}

/* ---------- safety ---------- */
async function safety() {
  const codesLeft = () => `बचे हुए रिकवरी कोड: ${S.recoveryLeft}`,
    left = h('p', { className: 'hint' }, codesLeft());
  const a = await call('audit'),
    warned = a.rows.some((r) => r.action.startsWith('चेतावनी'));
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
      h('h2', {}, 'बैकअप', h('span', { className: 'sub-en' }, 'Backups')),
      h('p', {}, 'हर दिन पहले लॉगिन पर अपने-आप बनता है। वापस लाने का तरीका 06-Security फोल्डर की गाइड में है।'),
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
        'अभी बैकअप बनाएँ · Create Backup Now',
      ),
      list,
    ),
    h(
      'form',
      {
        className: 'box accent-blue',
        onsubmit: act(async () => {
          if (n.value !== n2.value) throw new Error('नया पासवर्ड दोनों जगह एक जैसा नहीं है। कुछ नहीं बदला; दोनों खाने फिर से भरें।');
          const r = await call('password', { old: o.value, fresh: n.value, code: c.value });
          csrf = r.csrf;
          o.value = n.value = n2.value = c.value = '';
          made.forget();
          S = await call('state');
          left.textContent = codesLeft();
          toast('पासवर्ड बदल गया');
        }),
      },
      h('h2', {}, 'पासवर्ड बदलें', h('span', { className: 'sub-en' }, 'Change Password')),
      made,
      h(
        'div',
        { className: 'g' },
        field('पुराना पासवर्ड · Current Password', o),
        field('नया पासवर्ड · New Password', n, 'कम से कम 12 अक्षर। चार-पाँच बेमेल शब्द जोड़ें; नाम, देवी-देवता, नारे या गिनती नहीं चलेंगे।'),
        field('वही नया पासवर्ड दोबारा · Confirm Password', n2),
        field(
          'फोन वाला 6 अंकों का कोड · 6-Digit Code',
          c,
          'जिस कोड से अभी लॉगिन किया वह दोबारा नहीं चलता, नया आने तक रुकें। फोन खो गया हो तो रिकवरी कोड डालें।',
        ),
      ),
      h('button', { className: 'main' }, 'पासवर्ड बदलें · Update Password'),
      left,
    ),
    h(
      'div',
      { className: 'box accent-gold' },
      h('h2', {}, 'किसने कब क्या किया', h('span', { className: 'sub-en' }, 'Activity & Audit Log')),
      h(
        'p',
        a.cut || a.fresh ? { className: 'err' } : a.old ? { className: 'wrn' } : { className: warned ? 'err' : 'fine' },
        a.cut || a.fresh
          ? `रिकॉर्ड की कड़ी टूटी है, और यह टूट नई है${a.old ? ` (पहले बताई हुई ${a.old} इससे अलग है)` : ''}: किसी ने फाइल बदली हो सकती है। 06-Security की "हैक हो जाए तो" गाइड देखें।`
          : a.old
            ? `रिकॉर्ड में ${a.old} पुरानी टूट है, जो लॉगिन पर आपको बताई जा चुकी है। उसके बाद कोई नई टूट नहीं मिली।`
            : warned
              ? 'नीचे "चेतावनी" वाली लाइन देखें: पुराना रिकॉर्ड काटा या बदला गया था।'
              : 'रिकॉर्ड में कोई छेड़छाड़ नहीं मिली।',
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
              h('tr', {}, h('td', {}, new Date(r.at).toLocaleString('hi-IN')), h('td', {}, r.action), h('td', {}, r.detail)),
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
