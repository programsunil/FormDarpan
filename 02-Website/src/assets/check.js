// Is this the address of a government site? Same rules as officialKind() and movedTo() in taxonomy.mjs; nothing leaves the phone.
(() => {
  'use strict';
  const form = document.getElementById('check'), box = form.addr, out = document.getElementById('out'), en = document.getElementById('out-en');
  const list = (id) => [...document.querySelectorAll(`#${id} li[data-h]`)];
  const ends = ['gov.in', 'nic.in', 'mil.in', 'xn--11b7cb3a6a.xn--h2brj9c'], under = (h, d) => h === d || h.endsWith('.' + d);

  // Addresses we send nobody to at the moment (UNSAFE in taxonomy.mjs). The words stay careful: a warning can be a false alarm.
  const WAIT = 'zposmanabad.gov.in mspcl.in sbsstu.ac.in igmcri.edu.in alagappauniversity.ac.in aiimsrishikesh.edu.in nagarnigambhilaicharoda.com jscljabalpur.org bhilainagarnigam.com jnac.in cleankeralacompany.com tidco.com punjabsacs.punjab.gov.in'.split(' ');
  const GONE = 'rrcer.com cghealthuniv.com sainikschoolbhubaneswar.org sainikschoolsambalpur.in kimshubballi.org gmcbettiah.org keralacobank.com icdspsbdn.in upjn.org ukhfws.org ajmermc.org jodhpurmc.org amtcorp.org vapimunicipality.com bdabareilly.org bmcbilaspur.com mcbatala.com mcchamba.in mcnahan.in mcuna.in mcnalagarh.in mckarnal.com meerutnagarnigam.in patnanagarnigam.in sdasaharanpur.in smartcitybhopal.org ulbjammu.org gwaliormunicipalcorporation.com nagarnigamambikapur.co.in nagarpalikaalmora.in npbewar.in npbanjar.in npplakhimpur.in nppmubarakpur.in npprudauli.in huda.org.in sdasrinagar.com asansolmunicipalcorporation.com gmcsikkim.in zppune.org zpwashim.in mlnmc.in mlbmcj.in jorhatmedicalcollege.in nagarnigamghaziabad.com nagarnigamchirmiri.com nagarnigamjagdalpur.in nagarparishadaurangabad.in mcfbd.com'.split(' ');

  /** The part somebody has to register: example.com, or example.co.in. */
  const owner = (h) => h.split('.').slice(/\.(co|com|org|net|ac|edu|res|firm|gen|ind)\.[a-z]{2}$/.test(h) ? -3 : -2).join('.');

  const JUNK = ['यह Website का पता नहीं लगता। पूरा पता दोबारा डालें।', 'This does not look like the address of a website. Enter the whole address again.'];
  /** The answer in Hindi and the same in English. */
  function verdict(text) {
    const t = text.trim(); let u;
    try { u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(t) && !/^[a-z0-9.-]+:\d+(\/|$)/i.test(t) ? t : 'https://' + t.replace(/^\/+/, '')); } catch { return JUNK; }
    const h = u.hostname.toLowerCase().replace(/\.$/, ''), bare = h.replace(/^www\./, '');
    if (!/^https?:$/.test(u.protocol) || !h.includes('.')) return JUNK;
    if (u.username || u.password) return [`सावधान: यह पता धोखा देने के लिए लिखा गया लगता है। @ के पहले का हिस्सा दिखावा है, असल में यह ${h} पर ले जाता है।`, `Warning: this address looks made to cheat. The part before @ is only for show, it really leads to ${h}.`];
    if (WAIT.some((d) => under(h, d))) return [`रुकिए: ${h} का Link हम अभी नहीं दे रहे। हमारी जाँच में इसके कुछ Pages पर सुरक्षा की चेतावनी आई थी, जो गलत भी हो सकती है। वहाँ से अभी कुछ Download न करें और विभाग से फोन पर पूछ लें।`, `Wait: we give no link to ${h} at the moment. Our check showed a security warning on some of its pages, which can also be a false alarm. Download nothing there for now and ask the department by phone.`];
    const old = list('moved').find((li) => li.dataset.h === bare);
    if (old) return old.dataset.dead ? [`यह पुराना पता है, इसे इस्तेमाल न करें। नया पता: ${old.dataset.now}`, `This is an old address, do not use it. New address: ${old.dataset.now}`] : [`यह पुराना पता है। अब साइट यहाँ है: ${old.dataset.now}`, `This is an old address. The website is now here: ${old.dataset.now}`];
    if (/^rrb(?!apply\.)[a-z]+\.gov\.in$/.test(bare)) return ['यह रेलवे भर्ती बोर्ड का पुराना पता है। अब सभी बोर्ड यहाँ हैं: rrb.indianrailways.gov.in', 'This is the old address of a Railway Recruitment Board. All boards are now here: rrb.indianrailways.gov.in'];
    if (ends.some((d) => under(h, d))) return [`सरकारी पता है: ${h}। ऐसा नाम सिर्फ सरकारी संस्था को मिलता है।`, 'This is a government address. Only government bodies get a name like this.'];
    const known = list('hosts').find((li) => under(h, li.dataset.h));
    if (known) return [`जाँचा हुआ पता है: ${known.firstElementChild.textContent}।`, `This address is on our checked list: ${known.dataset.h}.`];
    if (GONE.some((d) => under(h, d))) return [`सावधान: ${h} पहले एक संस्था का पता था। अब यह उसके पास नहीं लगता। यहाँ Form या Fee न भरें।`, `Warning: ${h} used to belong to an institution. It no longer seems to. Do not fill in a form or pay a fee there.`];
    if (/(^|[.-])(gov|nic)([.-]|$)/.test(h)) return [`सावधान: इसमें gov या nic लिखा है, पर यह सरकारी पता नहीं है। इसका असली नाम ${owner(h)} है।`, `Warning: it has gov or nic in it, but this is NOT a government address. Its real name is ${owner(h)}.`];
    if (/(^|\.)xn--/.test(h)) return ['सावधान: इस पते में ऐसे अक्षर हैं जो दूसरे अक्षरों जैसे दिखते हैं। हम इसे सरकारी नहीं मान सकते।', 'Warning: this address has letters that look like other letters. We cannot take it for a government address.'];
    return [`${h} हमारी जाँची हुई सूची में नहीं है। इससे यह साबित नहीं होता कि Website नकली है। उस विभाग की .gov.in वाली Website खोलें और देखें कि वहाँ इसका Link है या नहीं।`, `${h} is not on our checked list. That does not prove that the website is fake. Open the .gov.in website of the department and see whether it links there.`];
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); [out.textContent, en.textContent] = verdict(box.value); });
})();
