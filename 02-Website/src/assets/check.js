// Is this the address of a government site? Same rules as officialKind() and movedTo() in taxonomy.mjs; nothing leaves the phone.
(() => {
  'use strict';
  const form = document.getElementById('check'), box = form.addr, out = document.getElementById('out');
  const list = (id) => [...document.querySelectorAll(`#${id} li[data-h]`)];
  const ends = ['gov.in', 'nic.in', 'mil.in', 'xn--11b7cb3a6a.xn--h2brj9c'], under = (h, d) => h === d || h.endsWith('.' + d);

  // Addresses we send nobody to at the moment (UNSAFE in taxonomy.mjs). The words stay careful: a warning can be a false alarm.
  const WAIT = 'zposmanabad.gov.in mspcl.in sbsstu.ac.in igmcri.edu.in alagappauniversity.ac.in aiimsrishikesh.edu.in nagarnigambhilaicharoda.com jscljabalpur.org bhilainagarnigam.com jnac.in cleankeralacompany.com tidco.com punjabsacs.punjab.gov.in'.split(' ');
  const GONE = 'rrcer.com cghealthuniv.com sainikschoolbhubaneswar.org sainikschoolsambalpur.in kimshubballi.org gmcbettiah.org keralacobank.com icdspsbdn.in upjn.org ukhfws.org ajmermc.org jodhpurmc.org amtcorp.org vapimunicipality.com bdabareilly.org bmcbilaspur.com mcbatala.com mcchamba.in mcnahan.in mcuna.in mcnalagarh.in mckarnal.com meerutnagarnigam.in patnanagarnigam.in sdasaharanpur.in smartcitybhopal.org ulbjammu.org gwaliormunicipalcorporation.com nagarnigamambikapur.co.in nagarpalikaalmora.in npbewar.in npbanjar.in npplakhimpur.in nppmubarakpur.in npprudauli.in huda.org.in sdasrinagar.com asansolmunicipalcorporation.com gmcsikkim.in zppune.org zpwashim.in mlnmc.in mlbmcj.in jorhatmedicalcollege.in nagarnigamghaziabad.com nagarnigamchirmiri.com nagarnigamjagdalpur.in nagarparishadaurangabad.in mcfbd.com'.split(' ');

  /** The part somebody has to register: example.com, or example.co.in. */
  const owner = (h) => h.split('.').slice(/\.(co|com|org|net|ac|edu|res|firm|gen|ind)\.[a-z]{2}$/.test(h) ? -3 : -2).join('.');

  const JUNK = 'This does not look like the address of a website. Enter the full address again.';
  function verdict(text) {
    const t = text.trim(); let u;
    try { u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(t) && !/^[a-z0-9.-]+:\d+(\/|$)/i.test(t) ? t : 'https://' + t.replace(/^\/+/, '')); } catch { return JUNK; }
    const h = u.hostname.toLowerCase().replace(/\.$/, ''), bare = h.replace(/^www\./, '');
    if (!/^https?:$/.test(u.protocol) || !h.includes('.')) return JUNK;
    if (u.username || u.password) return `Careful: this address looks as if it was written to cheat. The part before @ is only for show, it really leads to ${h}.`;
    if (WAIT.some((d) => under(h, d))) return `Stop: we do not link to ${h} at the moment. Our check had a security warning on some of its pages, which may also be wrong. Do not download anything from there for now and ask the office by phone.`;
    const old = list('moved').find((li) => li.dataset.h === bare);
    if (old) return old.dataset.dead ? `This is an old address, do not use it. New address: ${old.dataset.now}` : `This is an old address. The site is here now: ${old.dataset.now}`;
    if (/^rrb(?!apply\.)[a-z]+\.gov\.in$/.test(bare)) return 'This is an old address of a Railway Recruitment Board. All boards are here now: rrb.indianrailways.gov.in';
    if (ends.some((d) => under(h, d))) return `This is a government address: ${h}. Only a government body gets such a name.`;
    const known = list('hosts').find((li) => under(h, li.dataset.h));
    if (known) return `This is a checked address: ${known.firstElementChild.textContent}.`;
    if (GONE.some((d) => under(h, d))) return `Careful: ${h} was the address of an office before. It does not seem to belong to it any more. Do not fill in a form or pay a fee here.`;
    if (/(^|[.-])(gov|nic)([.-]|$)/.test(h)) return `Careful: it has gov or nic in it, but it is not a government address. Its real name is ${owner(h)}.`;
    if (/(^|\.)xn--/.test(h)) return 'Careful: this address has letters that look like other letters. We cannot take it for a government site.';
    return `${h} is not on our checked list. That does not prove that the website is fake. Open the .gov.in website of that office and see whether it links to this one.`;
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); out.replaceChildren(...verdict(box.value).split(/(\S*[a-z0-9]\.[a-z]{2,}\S*)/).map((t, i) => { if (!(i % 2)) return t; const n = document.createElement('span'); n.className = 'lc'; n.textContent = t; return n; })); });
})();
