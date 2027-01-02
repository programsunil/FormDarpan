// Fixed lists: kinds of post, states, qualifications. URLs are built from `path`, so do not rename after launch.

// `hi` is the word of the panel and of the search, `name` is what readers see (docs/WORDS.md).
export const TYPES = {
  job: { path: 'latest-jobs', hi: 'New jobs', en: 'Latest Jobs', one: 'Job', name: 'Latest Jobs' },
  'admit-card': { path: 'admit-card', hi: 'Admit Card', en: 'Admit Card', one: 'Admit Card', name: 'Admit Card' },
  result: { path: 'result', hi: 'Result', en: 'Result', one: 'Result', name: 'Result' },
  'answer-key': { path: 'answer-key', hi: 'Answer Key', en: 'Answer Key', one: 'Answer Key', name: 'Answer Key' },
  syllabus: { path: 'syllabus', hi: 'Syllabus', en: 'Syllabus', one: 'Syllabus', name: 'Syllabus' },
  admission: { path: 'admission', hi: 'Admission', en: 'Admission', one: 'Admission', name: 'Admission' },
  yojana: { path: 'sarkari-yojana', hi: 'Government Scheme', en: 'Yojana', one: 'Scheme', name: 'Government Scheme' },
  service: { path: 'seva', hi: 'Certificates and Services', en: 'Certificates', one: 'Service', name: 'Certificates and Services' },
};

export const STATES = {
  'all-india': 'All India',
  bihar: 'Bihar',
  'uttar-pradesh': 'Uttar Pradesh',
  jharkhand: 'Jharkhand',
  'madhya-pradesh': 'Madhya Pradesh',
  rajasthan: 'Rajasthan',
  delhi: 'Delhi',
  haryana: 'Haryana',
  uttarakhand: 'Uttarakhand',
  chhattisgarh: 'Chhattisgarh',
  'west-bengal': 'West Bengal',
  punjab: 'Punjab',
  'himachal-pradesh': 'Himachal Pradesh',
  gujarat: 'Gujarat',
  maharashtra: 'Maharashtra',
  odisha: 'Odisha',
  assam: 'Assam',
  'andhra-pradesh': 'Andhra Pradesh',
  telangana: 'Telangana',
  karnataka: 'Karnataka',
  kerala: 'Kerala',
  'tamil-nadu': 'Tamil Nadu',
  goa: 'Goa',
  'jammu-kashmir': 'Jammu Kashmir',
  ladakh: 'Ladakh',
  chandigarh: 'Chandigarh',
  puducherry: 'Puducherry',
  sikkim: 'Sikkim',
  tripura: 'Tripura',
  manipur: 'Manipur',
  meghalaya: 'Meghalaya',
  mizoram: 'Mizoram',
  nagaland: 'Nagaland',
  'arunachal-pradesh': 'Arunachal Pradesh',
  'andaman-nicobar': 'Andaman Nicobar',
  'dadra-daman-diu': 'Dadra Daman Diu',
  lakshadweep: 'Lakshadweep',
};

// `rank` lets the eligibility finder treat a graduate as also eligible for 10th/12th level posts.
export const QUALS = {
  any: { hi: 'Any', rank: 0 },
  none: { hi: 'No schooling needed', rank: 0 },
  '4th': { hi: '4th pass', rank: 0.5 },
  '8th': { hi: '8th pass', rank: 1 },
  '10th': { hi: '10th pass', rank: 2 },
  iti: { hi: 'ITI', rank: 0 },
  '12th': { hi: '12th pass', rank: 3 },
  diploma: { hi: 'Diploma', rank: 0 },
  graduate: { hi: 'Graduate', rank: 4 },
  btech: { hi: 'B.Tech / BE', rank: 0 },
  bed: { hi: 'B.Ed / D.El.Ed', rank: 0 },
  medical: { hi: 'Medical / Nursing', rank: 0 },
  law: { hi: 'Law (LLB)', rank: 0 },
  pg: { hi: 'Post Graduate', rank: 5 },
  phd: { hi: 'Ph.D.', rank: 6 },
};

/** Schooling as readers see it: short in a row, and "10th Pass" where there is room. The panel and its Excel table use the same words. */
export const QUAL_NAME = {
  any: 'See the notice',
  none: 'No schooling needed',
  '4th': '4th',
  '8th': '8th',
  '10th': '10th',
  iti: 'ITI',
  '12th': '12th',
  diploma: 'Diploma',
  graduate: 'Graduate',
  btech: 'B.Tech',
  bed: 'B.Ed',
  medical: 'Medical',
  law: 'LLB',
  pg: 'PG',
  phd: 'Ph.D.',
};
export const qualFull = (q) =>
  ({
    '4th': '4th Pass',
    '8th': '8th Pass',
    '10th': '10th Pass',
    '12th': '12th Pass',
    btech: 'B.Tech / BE',
    bed: 'B.Ed / D.El.Ed',
    medical: 'Medical / Nursing',
    law: 'Law (LLB)',
    pg: 'Post Graduate (PG)',
  })[q] ?? QUAL_NAME[q];
/** The general schooling that a special course includes (an ITI pass has also passed class 10). */
const INCLUDES = { iti: 2, diploma: 2, medical: 3, btech: 4, bed: 4, law: 4 };
/** May somebody who has passed `mine` apply for a post that asks for one of `asked`? "any" means the notice has to be read, so it is no yes. */
export const canApply = (mine, asked) =>
  asked.some((q) => q === 'none' || q === mine || (QUALS[q].rank > 0 && QUALS[q].rank <= (QUALS[mine].rank || INCLUDES[mine] || 0)));

export const LINK_KINDS = {
  apply: 'Apply Online',
  login: 'Login / complete the Form',
  admit: 'Admit Card Download',
  result: 'See the Result',
  key: 'See the Answer Key',
  notification: 'Official Notice',
  syllabus: 'Syllabus',
  official: 'Official Website',
  other: 'Other link',
};
/** Links of these kinds must go to an official site; anything else is flagged in the admin panel. */
export const MUST_BE_OFFICIAL = new Set(['apply', 'login', 'admit', 'result', 'key', 'notification', 'official']);

export const DATE_FIELDS = {
  applyStart: 'Form starts',
  applyEnd: 'Last Date of the form',
  lateEnd: 'Last Date of the form with late fee',
  feeEnd: 'Last Date to pay the fee',
  correctionEnd: 'Last Date to correct the form',
  admitDate: 'Admit Card',
  examDate: 'Exam',
  resultDate: 'Result',
};

/**
 * Official sites nobody is to be sent to: 'virus' = Windows Defender flagged a page or file of it while notices were collected (the site
 * may have been broken into; a government ending is no protection), 'taken' = the address is parked or belongs to somebody else by now,
 * 'spoilt' = the official pages carry betting links. WAIT and GONE in assets/check.js tell readers the same.
 * A name is taken off this list only by a person who has looked at the site again.
 */
const UNSAFE = {
  'zposmanabad.gov.in': 'virus',
  'mspcl.in': 'virus',
  'sbsstu.ac.in': 'virus',
  'igmcri.edu.in': 'virus',
  'alagappauniversity.ac.in': 'virus',
  'aiimsrishikesh.edu.in': 'virus',
  'nagarnigambhilaicharoda.com': 'virus',
  'jscljabalpur.org': 'virus',
  'bhilainagarnigam.com': 'virus',
  'jnac.in': 'virus',
  'cleankeralacompany.com': 'virus',
  'tidco.com': 'virus', // 26 and 27 December 2026; bhilainagarnigam.com and jnac.in were marked by Cloudflare
  'rrcer.com': 'taken',
  'cghealthuniv.com': 'taken',
  'sainikschoolbhubaneswar.org': 'taken',
  'sainikschoolsambalpur.in': 'taken',
  'kimshubballi.org': 'taken',
  'gmcbettiah.org': 'taken',
  'keralacobank.com': 'taken',
  'icdspsbdn.in': 'taken',
  'upjn.org': 'taken',
  'ukhfws.org': 'taken',
  'ajmermc.org': 'taken',
  'jodhpurmc.org': 'taken',
  'amtcorp.org': 'taken',
  'vapimunicipality.com': 'taken',
  'bdabareilly.org': 'taken',
  'bmcbilaspur.com': 'taken',
  'mcbatala.com': 'taken',
  'mcchamba.in': 'taken',
  'mcnahan.in': 'taken',
  'mcuna.in': 'taken',
  'mcnalagarh.in': 'taken',
  'mckarnal.com': 'taken',
  'meerutnagarnigam.in': 'taken',
  'patnanagarnigam.in': 'taken',
  'sdasaharanpur.in': 'taken',
  'smartcitybhopal.org': 'taken',
  'ulbjammu.org': 'taken',
  'gwaliormunicipalcorporation.com': 'taken',
  'nagarnigamambikapur.co.in': 'taken',
  'nagarpalikaalmora.in': 'taken',
  'npbewar.in': 'taken',
  'npbanjar.in': 'taken',
  'npplakhimpur.in': 'taken',
  'nppmubarakpur.in': 'taken',
  'npprudauli.in': 'taken',
  'huda.org.in': 'taken',
  'sdasrinagar.com': 'taken',
  'asansolmunicipalcorporation.com': 'taken',
  'gmcsikkim.in': 'taken',
  'zppune.org': 'taken',
  'zpwashim.in': 'taken',
  'mlnmc.in': 'taken',
  'mlbmcj.in': 'taken',
  'jorhatmedicalcollege.in': 'taken',
  'nagarnigamghaziabad.com': 'taken',
  'nagarnigamchirmiri.com': 'taken',
  'nagarnigamjagdalpur.in': 'taken',
  'nagarparishadaurangabad.in': 'taken',
  'mcfbd.com': 'taken',
  'punjabsacs.punjab.gov.in': 'spoilt', // old addresses of towns and development authorities, now betting, sale or foreign pages (27 December 2026)
};
/** The same names by reason; check.js repeats them and tests/realsite.test.mjs compares. */
export const unsafeHosts = (why) => Object.keys(UNSAFE).filter((h) => UNSAFE[h] === why);
/** @returns {string} why nobody may be sent to this host, in words for the owner, or '' */
export function unsafe(host) {
  const h = String(host || '')
      .toLowerCase()
      .replace(/\.$/, ''),
    d = Object.keys(UNSAFE).find((x) => h === x || h.endsWith('.' + x));
  return !d
    ? ''
    : UNSAFE[d] === 'virus'
      ? `${d} had a virus warning. Do not link to it until the site is clean`
      : UNSAFE[d] === 'spoilt'
        ? `${d} has betting links in its pages. Do not link to it until the site is clean`
        : `${d} does not belong to the government office any more. Do not link to it`;
}
// The last one is the government ending in Indian letters (DRDO uses it), written the way browsers send it.
const RESERVED_ENDINGS = ['.gov.in', '.nic.in', '.mil.in', '.xn--11b7cb3a6a.xn--h2brj9c'];
/**
 * 'gov'    -> address ending that only government bodies can register
 * 'listed' -> on our own checked list (IBPS, LIC, banks, universities ...)
 * null     -> neither; the editor must check it by hand
 */
export function officialKind(host, listed = []) {
  const h = String(host || '')
    .toLowerCase()
    .replace(/\.$/, '');
  if (unsafe(h)) return null;
  if (RESERVED_ENDINGS.some((e) => h.endsWith(e)) || h === 'gov.in' || h === 'nic.in') return 'gov';
  return listed.some((d) => h === d || h.endsWith('.' + d)) ? 'listed' : null;
}
/** Old addresses that still circulate in PDFs and messages: [now at, dead or in other hands]. Checked on 2026-12-26, report 04 section 3. */
const MOVED = {
  'nta.ac.in': ['nta.gov.in'],
  'crpf.gov.in': ['crpf.mha.gov.in'],
  'bsf.gov.in': ['bsf.mha.gov.in'],
  'cisf.gov.in': ['cisf.mha.gov.in'],
  'ssb.gov.in': ['ssb.mha.gov.in'],
  'epfindia.gov.in': ['epfo.gov.in'],
  'kvsangathan.nic.in': ['kvs.gov.in'],
  'aai.aero': ['aai.aero.in'],
  'sbi.co.in': ['sbi.bank.in'],
  'ssckkr.kar.nic.in': ['ssckkr.gov.in'],
  'ssc-cr.org': ['ssccr.gov.in'],
  'ssc.nic.in': ['ssc.gov.in', true],
  'sscmpr.org': ['sscmpr.gov.in', true],
  'ssbrectt.gov.in': ['recruitment.ssb.gov.in', true],
  'afcat.cdac.in': ['afcat.edcil.co.in', true],
  'agnipathvayu.cdac.in': ['iafrecruitment.edcil.co.in', true],
  'recruitmentfci.in': ['fci.gov.in', true],
  'ippbonline.com': ['ippbonline.bank.in', true],
  'csbc.bih.nic.in': ['csbc.bihar.gov.in', true],
  'bpssc.bih.nic.in': ['bpssc.bihar.gov.in', true],
  'btsc.bih.nic.in': ['btsc.bihar.gov.in', true],
  'onlinebssc.com': ['bssc.bihar.gov.in', true],
  'jssc.nic.in': ['jssc.jharkhand.gov.in', true],
  'mpbse.nic.in': ['mpbse.mp.gov.in', true],
  'vyapam.cgstate.gov.in': ['vyapamcg.cgstate.gov.in', true],
  'wbpsc.gov.in': ['psc.wb.gov.in', true],
  'rrcer.com': ['er.indianrailways.gov.in', true],
};
/** The same list for readers: [old address, new address, true when the old one is dead or belongs to somebody else]. */
export const MOVED_LIST = Object.entries(MOVED).map(([h, [to, dead]]) => [h, to, !!dead]);
/** @returns {{to:string, dead:boolean}|null} where a known old address lives today */
export function movedTo(host) {
  const h = String(host || '')
    .toLowerCase()
    .replace(/^www\./, '')
    .replace(/\.$/, '');
  if (/^rrb(?!apply\.)[a-z]+\.gov\.in$/.test(h)) return { to: 'rrb.indianrailways.gov.in', dead: false };
  return Object.hasOwn(MOVED, h) ? { to: MOVED[h][0], dead: !!MOVED[h][1] } : null;
}

// Names that others are fighting over in court, or that sound like the government. See 05-Legal and report 05.
const TAKEN =
  /sarkari[\s.-]*(?:result|exam|naukri)|rojgar[\s.-]*(?:result|bihar)|free[\s.-]*job[\s.-]*alert|nau?kri|naukar|bharti(?!ya)/i;
const STATE_LIKE =
  /(?:^|[\s.-])(?:gov|govt|nic|official|ayog|commission|sansad)(?=$|[\s.-])|(?:bharat|bihar|india)[\s.-]*(?:sarkar|gov)/i;
/** @returns {string} why a website name or address is not safe to use, or '' */
export const nameProblem = (v) =>
  /[\u0900-\u0dff]/.test(v) ? 'The name must be in English letters' : TAKEN.test(v) ? `"${v}" is a name on which others have a trademark or a court case` : STATE_LIKE.test(v) ? `"${v}" sounds like a government name` : '';

export const SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  'goo.gl',
  't.co',
  'cutt.ly',
  'rb.gy',
  'is.gd',
  'ow.ly',
  'shorturl.at',
  'tiny.cc',
  'linktr.ee',
  'adf.ly',
  'shrinkme.io',
  't.ly',
]);

/** Our own channels: [name, a few words about it]. The addresses are in site.config.json, `social`; an empty one is not shown. */
export const SOCIAL = {
  telegram: ['Telegram Channel', 'new jobs as a message'],
  telegramBot: ['Telegram Bot', 'sends our posts to the channel'],
  whatsapp: ['WhatsApp Channel', 'others cannot see your number'],
  youtube: ['YouTube', 'videos and updates'],
  instagram: ['Instagram', 'pictures and updates'],
  facebook: ['Facebook', 'updates on our page'],
  x: ['X', 'short updates'],
  linkedin: ['LinkedIn', 'news about FormDarpan'],
  github: ['GitHub', 'the code of this website'],
};
/** For the panel only: [where a post is written, where the scheduled ones stand]. An empty one: write on the channel itself; this channel shows its list only in its app, or has none. */
export const CHANNEL_DESK = {
  youtube: ['https://www.youtube.com/@formdarpan/posts', 'https://www.youtube.com/channel/UCzKdhLTQQMfScxa5-HUJlTw/posts?pvf=CAE%253D'],
  facebook: ['', 'https://www.facebook.com/professional_dashboard/content_calendar/'],
  x: ['https://x.com/intent/post', 'https://x.com/compose/post/unsent/scheduled'],
  linkedin: ['https://www.linkedin.com/company/145642864/admin/page-posts/published/?share=true', 'https://www.linkedin.com/company/145642864/admin?share=true&view=management&actorCompanyId=145642864'],
};
/** The channels that have an address: [key, address, name, words]. */
export const channelsOf = (site) =>
  Object.entries(SOCIAL)
    .filter(([k]) => site.social?.[k])
    .map(([k, [name, words]]) => [k, site.social[k], name, words]);
