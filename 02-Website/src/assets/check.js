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

  function verdict(text) {
    const t = text.trim(); let u;
    try { u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(t) && !/^[a-z0-9.-]+:\d+(\/|$)/i.test(t) ? t : 'https://' + t.replace(/^\/+/, '')); } catch { return 'यह Website का पता नहीं लगता। पूरा पता दोबारा डालें।'; }
    const h = u.hostname.toLowerCase().replace(/\.$/, ''), bare = h.replace(/^www\./, '');
    if (!/^https?:$/.test(u.protocol) || !h.includes('.')) return 'यह Website का पता नहीं लगता। पूरा पता दोबारा डालें।';
    if (u.username || u.password) return `सावधान: यह पता धोखा देने के लिए लिखा गया लगता है। @ के पहले का हिस्सा दिखावा है, असल में यह ${h} पर ले जाता है।`;
    if (WAIT.some((d) => under(h, d))) return `रुकिए: ${h} का Link हम अभी नहीं दे रहे। हमारी जाँच में इसके कुछ Pages पर सुरक्षा की चेतावनी आई थी, जो गलत भी हो सकती है। वहाँ से अभी कुछ Download न करें और विभाग से फोन पर पूछ लें।`;
    const old = list('moved').find((li) => li.dataset.h === bare);
    if (old) return old.dataset.dead ? `यह पुराना पता है, इसे इस्तेमाल न करें। नया पता: ${old.dataset.now}` : `यह पुराना पता है। अब साइट यहाँ है: ${old.dataset.now}`;
    if (/^rrb(?!apply\.)[a-z]+\.gov\.in$/.test(bare)) return 'यह रेलवे भर्ती बोर्ड का पुराना पता है। अब सभी बोर्ड यहाँ हैं: rrb.indianrailways.gov.in';
    if (ends.some((d) => under(h, d))) return `सरकारी पता है: ${h}। ऐसा नाम सिर्फ सरकारी संस्था को मिलता है।`;
    const known = list('hosts').find((li) => under(h, li.dataset.h));
    if (known) return `जाँचा हुआ पता है: ${known.firstElementChild.textContent}।`;
    if (GONE.some((d) => under(h, d))) return `सावधान: ${h} पहले एक संस्था का पता था। अब यह उसके पास नहीं लगता। यहाँ Form या Fee न भरें।`;
    if (/(^|[.-])(gov|nic)([.-]|$)/.test(h)) return `सावधान: इसमें gov या nic लिखा है, पर यह सरकारी पता नहीं है। इसका असली नाम ${owner(h)} है।`;
    if (/(^|\.)xn--/.test(h)) return 'सावधान: इस पते में ऐसे अक्षर हैं जो दूसरे अक्षरों जैसे दिखते हैं। हम इसे सरकारी नहीं मान सकते।';
    return `${h} हमारी जाँची हुई सूची में नहीं है। इससे यह साबित नहीं होता कि Website नकली है। उस विभाग की .gov.in वाली Website खोलें और देखें कि वहाँ इसका Link है या नहीं।`;
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); out.textContent = verdict(box.value); });
})();
