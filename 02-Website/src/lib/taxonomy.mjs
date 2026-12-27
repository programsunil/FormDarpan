// Fixed lists: kinds of post, states, qualifications. URLs are built from `path`, so do not rename after launch.

export const TYPES = {
  job: { path: 'latest-jobs', hi: 'नई भर्ती', en: 'Latest Jobs', one: 'भर्ती' },
  'admit-card': { path: 'admit-card', hi: 'एडमिट कार्ड', en: 'Admit Card', one: 'एडमिट कार्ड' },
  result: { path: 'result', hi: 'रिजल्ट', en: 'Result', one: 'रिजल्ट' },
  'answer-key': { path: 'answer-key', hi: 'आंसर की', en: 'Answer Key', one: 'आंसर की' },
  syllabus: { path: 'syllabus', hi: 'सिलेबस', en: 'Syllabus', one: 'सिलेबस' },
  admission: { path: 'admission', hi: 'एडमिशन', en: 'Admission', one: 'एडमिशन' },
  yojana: { path: 'sarkari-yojana', hi: 'सरकारी योजना', en: 'Yojana', one: 'योजना' },
  service: { path: 'seva', hi: 'प्रमाणपत्र और सेवा', en: 'Certificates', one: 'सेवा' },
};

export const STATES = {
  'all-india': 'पूरा भारत', bihar: 'बिहार', 'uttar-pradesh': 'उत्तर प्रदेश', jharkhand: 'झारखंड', 'madhya-pradesh': 'मध्य प्रदेश',
  rajasthan: 'राजस्थान', delhi: 'दिल्ली', haryana: 'हरियाणा', uttarakhand: 'उत्तराखंड', chhattisgarh: 'छत्तीसगढ़',
  'west-bengal': 'पश्चिम बंगाल', punjab: 'पंजाब', 'himachal-pradesh': 'हिमाचल प्रदेश', gujarat: 'गुजरात', maharashtra: 'महाराष्ट्र',
  odisha: 'ओडिशा', assam: 'असम', 'andhra-pradesh': 'आंध्र प्रदेश', telangana: 'तेलंगाना', karnataka: 'कर्नाटक',
  kerala: 'केरल', 'tamil-nadu': 'तमिलनाडु', goa: 'गोवा', 'jammu-kashmir': 'जम्मू-कश्मीर', ladakh: 'लद्दाख',
  chandigarh: 'चंडीगढ़', puducherry: 'पुदुचेरी', sikkim: 'सिक्किम', tripura: 'त्रिपुरा', manipur: 'मणिपुर', meghalaya: 'मेघालय',
  mizoram: 'मिजोरम', nagaland: 'नागालैंड', 'arunachal-pradesh': 'अरुणाचल प्रदेश',
  'andaman-nicobar': 'अंडमान-निकोबार', 'dadra-daman-diu': 'दादरा-नगर हवेली और दमन-दीव', lakshadweep: 'लक्षद्वीप',
};

// `rank` lets the eligibility finder treat a graduate as also eligible for 10th/12th level posts.
export const QUALS = {
  any: { hi: 'कोई भी', rank: 0 }, none: { hi: 'पढ़ाई की शर्त नहीं', rank: 0 }, '4th': { hi: 'चौथी पास', rank: 0.5 }, '8th': { hi: '8वीं पास', rank: 1 }, '10th': { hi: '10वीं पास', rank: 2 },
  iti: { hi: 'ITI', rank: 0 }, '12th': { hi: '12वीं पास', rank: 3 }, diploma: { hi: 'डिप्लोमा', rank: 0 },
  graduate: { hi: 'ग्रेजुएट', rank: 4 }, btech: { hi: 'B.Tech / BE', rank: 0 }, bed: { hi: 'B.Ed / D.El.Ed', rank: 0 },
  medical: { hi: 'मेडिकल / नर्सिंग', rank: 0 }, law: { hi: 'कानून (LLB)', rank: 0 }, pg: { hi: 'पोस्ट ग्रेजुएट', rank: 5 }, phd: { hi: 'Ph.D.', rank: 6 },
};

/** Short names for the vacancy rows, and the general schooling that a special course includes (an ITI pass has also passed class 10). */
export const QUAL_SHORT = { any: 'योग्यता नोटिस में', none: 'पढ़ाई की शर्त नहीं', '4th': 'चौथी', '8th': '8वीं', '10th': '10वीं', '12th': '12वीं', iti: 'ITI', diploma: 'डिप्लोमा', graduate: 'ग्रेजुएट', btech: 'B.Tech', bed: 'B.Ed', medical: 'मेडिकल', law: 'LLB', pg: 'PG', phd: 'Ph.D.' };
const INCLUDES = { iti: 2, diploma: 2, medical: 3, btech: 4, bed: 4, law: 4 };
/** May somebody who has passed `mine` apply for a post that asks for one of `asked`? "any" means the notice has to be read, so it is no yes. */
export const canApply = (mine, asked) => asked.some((q) => q === 'none' || q === mine || (QUALS[q].rank > 0 && QUALS[q].rank <= (QUALS[mine].rank || INCLUDES[mine] || 0)));

export const LINK_KINDS = {
  apply: 'ऑनलाइन आवेदन', login: 'लॉगिन / फॉर्म पूरा करें', admit: 'एडमिट कार्ड डाउनलोड', result: 'रिजल्ट देखें', key: 'आंसर की देखें',
  notification: 'आधिकारिक नोटिस', syllabus: 'सिलेबस', official: 'आधिकारिक वेबसाइट', other: 'दूसरा लिंक',
};
/** Links of these kinds must go to an official site; anything else is flagged in the admin panel. */
export const MUST_BE_OFFICIAL = new Set(['apply', 'login', 'admit', 'result', 'key', 'notification', 'official']);

export const DATE_FIELDS = {
  applyStart: 'आवेदन शुरू', applyEnd: 'आवेदन की आखिरी तारीख', feeEnd: 'फीस जमा की आखिरी तारीख',
  correctionEnd: 'फॉर्म सुधार की आखिरी तारीख', admitDate: 'एडमिट कार्ड', examDate: 'परीक्षा', resultDate: 'रिजल्ट',
};

/**
 * Official sites nobody is to be sent to: 'virus' = Windows Defender flagged a page or file of it while notices were collected (the site
 * may have been broken into; a government ending is no protection), 'taken' = the address is parked or belongs to somebody else by now,
 * 'spoilt' = the official pages carry betting links. WAIT and GONE in assets/check.js tell readers the same.
 * A name is taken off this list only by a person who has looked at the site again.
 */
const UNSAFE = {
  'zposmanabad.gov.in': 'virus', 'mspcl.in': 'virus', 'sbsstu.ac.in': 'virus', 'igmcri.edu.in': 'virus', 'alagappauniversity.ac.in': 'virus', 'aiimsrishikesh.edu.in': 'virus', 'nagarnigambhilaicharoda.com': 'virus', 'jscljabalpur.org': 'virus', 'bhilainagarnigam.com': 'virus', 'jnac.in': 'virus', 'cleankeralacompany.com': 'virus', 'tidco.com': 'virus', // 26 and 27 December 2026; bhilainagarnigam.com and jnac.in were marked by Cloudflare
  'rrcer.com': 'taken', 'cghealthuniv.com': 'taken', 'sainikschoolbhubaneswar.org': 'taken', 'sainikschoolsambalpur.in': 'taken', 'kimshubballi.org': 'taken', 'gmcbettiah.org': 'taken', 'keralacobank.com': 'taken', 'icdspsbdn.in': 'taken', 'upjn.org': 'taken', 'ukhfws.org': 'taken', 'ajmermc.org': 'taken', 'jodhpurmc.org': 'taken', 'amtcorp.org': 'taken', 'vapimunicipality.com': 'taken',
  'bdabareilly.org': 'taken', 'bmcbilaspur.com': 'taken', 'mcbatala.com': 'taken', 'mcchamba.in': 'taken', 'mcnahan.in': 'taken', 'mcuna.in': 'taken', 'mcnalagarh.in': 'taken', 'mckarnal.com': 'taken', 'meerutnagarnigam.in': 'taken', 'patnanagarnigam.in': 'taken', 'sdasaharanpur.in': 'taken', 'smartcitybhopal.org': 'taken', 'ulbjammu.org': 'taken', 'gwaliormunicipalcorporation.com': 'taken', 'nagarnigamambikapur.co.in': 'taken', 'nagarpalikaalmora.in': 'taken', 'npbewar.in': 'taken', 'npbanjar.in': 'taken', 'npplakhimpur.in': 'taken', 'nppmubarakpur.in': 'taken', 'npprudauli.in': 'taken', 'huda.org.in': 'taken', 'sdasrinagar.com': 'taken', 'asansolmunicipalcorporation.com': 'taken', 'gmcsikkim.in': 'taken',
  'zppune.org': 'taken', 'zpwashim.in': 'taken', 'mlnmc.in': 'taken', 'mlbmcj.in': 'taken', 'jorhatmedicalcollege.in': 'taken', 'nagarnigamghaziabad.com': 'taken', 'nagarnigamchirmiri.com': 'taken', 'nagarnigamjagdalpur.in': 'taken', 'nagarparishadaurangabad.in': 'taken', 'mcfbd.com': 'taken', 'punjabsacs.punjab.gov.in': 'spoilt', // old addresses of towns and development authorities, now betting, sale or foreign pages (27 December 2026)
};
/** The same names by reason; check.js repeats them and tests/realsite.test.mjs compares. */
export const unsafeHosts = (why) => Object.keys(UNSAFE).filter((h) => UNSAFE[h] === why);
/** @returns {string} why nobody may be sent to this host, in words for the owner, or '' */
export function unsafe(host) {
  const h = String(host || '').toLowerCase().replace(/\.$/, ''), d = Object.keys(UNSAFE).find((x) => h === x || h.endsWith('.' + x));
  return !d ? '' : UNSAFE[d] === 'virus' ? `${d} पर वायरस की चेतावनी आई थी। साइट साफ होने तक इसका लिंक न लगाएँ` : UNSAFE[d] === 'spoilt' ? `${d} के पन्नों में सट्टे के लिंक मिले हैं। साइट साफ होने तक इसका लिंक न लगाएँ` : `${d} अब सरकारी संस्था के पास नहीं है। इसका लिंक न लगाएँ`;
}
// The last one is .सरकार.भारत, the Hindi government ending (DRDO uses it).
const RESERVED_ENDINGS = ['.gov.in', '.nic.in', '.mil.in', '.xn--11b7cb3a6a.xn--h2brj9c'];
/**
 * 'gov'    -> address ending that only government bodies can register
 * 'listed' -> on our own checked list (IBPS, LIC, banks, universities ...)
 * null     -> neither; the editor must check it by hand
 */
export function officialKind(host, listed = []) {
  const h = String(host || '').toLowerCase().replace(/\.$/, ''); if (unsafe(h)) return null;
  if (RESERVED_ENDINGS.some((e) => h.endsWith(e)) || h === 'gov.in' || h === 'nic.in') return 'gov';
  return listed.some((d) => h === d || h.endsWith('.' + d)) ? 'listed' : null;
}
/** Old addresses that still circulate in PDFs and messages: [now at, dead or in other hands]. Checked on 2026-12-26, report 04 section 3. */
const MOVED = {
  'nta.ac.in': ['nta.gov.in'], 'crpf.gov.in': ['crpf.mha.gov.in'], 'bsf.gov.in': ['bsf.mha.gov.in'], 'cisf.gov.in': ['cisf.mha.gov.in'], 'ssb.gov.in': ['ssb.mha.gov.in'],
  'epfindia.gov.in': ['epfo.gov.in'], 'kvsangathan.nic.in': ['kvs.gov.in'], 'aai.aero': ['aai.aero.in'], 'sbi.co.in': ['sbi.bank.in'], 'ssckkr.kar.nic.in': ['ssckkr.gov.in'], 'ssc-cr.org': ['ssccr.gov.in'],
  'ssc.nic.in': ['ssc.gov.in', true], 'sscmpr.org': ['sscmpr.gov.in', true], 'ssbrectt.gov.in': ['recruitment.ssb.gov.in', true], 'afcat.cdac.in': ['afcat.edcil.co.in', true], 'agnipathvayu.cdac.in': ['iafrecruitment.edcil.co.in', true],
  'recruitmentfci.in': ['fci.gov.in', true], 'ippbonline.com': ['ippbonline.bank.in', true], 'csbc.bih.nic.in': ['csbc.bihar.gov.in', true], 'bpssc.bih.nic.in': ['bpssc.bihar.gov.in', true], 'btsc.bih.nic.in': ['btsc.bihar.gov.in', true],
  'onlinebssc.com': ['bssc.bihar.gov.in', true], 'jssc.nic.in': ['jssc.jharkhand.gov.in', true], 'mpbse.nic.in': ['mpbse.mp.gov.in', true], 'vyapam.cgstate.gov.in': ['vyapamcg.cgstate.gov.in', true], 'wbpsc.gov.in': ['psc.wb.gov.in', true], 'rrcer.com': ['er.indianrailways.gov.in', true],
};
/** The same list for readers: [old address, new address, true when the old one is dead or belongs to somebody else]. */
export const MOVED_LIST = Object.entries(MOVED).map(([h, [to, dead]]) => [h, to, !!dead]);
/** @returns {{to:string, dead:boolean}|null} where a known old address lives today */
export function movedTo(host) {
  const h = String(host || '').toLowerCase().replace(/^www\./, '').replace(/\.$/, '');
  if (/^rrb(?!apply\.)[a-z]+\.gov\.in$/.test(h)) return { to: 'rrb.indianrailways.gov.in', dead: false };
  return Object.hasOwn(MOVED, h) ? { to: MOVED[h][0], dead: !!MOVED[h][1] } : null;
}

// Names that others are fighting over in court, or that sound like the government. See 05-Legal and report 05.
const TAKEN = /sarkari[\s.-]*(?:result|exam|naukri)|rojgar[\s.-]*(?:result|bihar)|free[\s.-]*job[\s.-]*alert|nau?kri|naukar|bharti(?!ya)|सरकारी\s*(?:रिजल्ट|रिज़ल्ट|एग्जाम|नौकरी)|रोजगार\s*(?:रिजल्ट|बिहार)|नौकरी/i;
const STATE_LIKE = /(?:^|[\s.-])(?:gov|govt|nic|official|ayog|commission|sansad)(?=$|[\s.-])|(?:bharat|bihar|india)[\s.-]*(?:sarkar|gov)|(?:भारत|बिहार)\s*सरकार|आयोग/i;
/** @returns {string} why a website name or address is not safe to use, or '' */
export const nameProblem = (v) => (TAKEN.test(v) ? `"${v}" नाम पर दूसरों का ट्रेडमार्क या मुकदमा है` : STATE_LIKE.test(v) ? `"${v}" सरकारी नाम जैसा लगता है` : '');

export const SHORTENERS = new Set(['bit.ly', 'tinyurl.com', 'goo.gl', 't.co', 'cutt.ly', 'rb.gy', 'is.gd', 'ow.ly', 'shorturl.at', 'tiny.cc', 'linktr.ee', 'adf.ly', 'shrinkme.io', 't.ly']);
