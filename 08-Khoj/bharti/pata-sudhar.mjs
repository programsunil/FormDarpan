// pata-sudhar.mjs [write] : 27 Dec, corrections after every note "the address of the form is in the notice" was compared with the notice itself
import { readFileSync, writeFileSync } from 'node:fs';
const W = 'D:/Research Website/02-Website/', write = process.argv[2] === 'write', L = W + 'content/vacancies.json', D = W + 'official-domains.json', P = W + 'content/posts/bpsc-jila-kala-sanskriti-padadhikari-2026.json', today = '2026-12-27';
const raw = readFileSync(L, 'utf8'), list = JSON.parse(raw), by = new Map(list.items.map((v) => [v.id, v]));
if (JSON.stringify(list, null, 1) + (raw.endsWith('\n') ? '\n' : '') !== raw) throw new Error('the list is written in another way');
const S = (h) => `https://${h}.samarth.edu.in/`, SAMARTH = {
  'cihts-non-teaching-02-2026': 'cihtsnt', 'cihts-non-teaching-03-2026': 'cihtsnt', 'nit-puducherry-project-associate-i-2026': 'nitpynt', 'nsktu-tirupati-udc-mts-teaching-2026': 'nsktunt', 'visva-bharati-non-teaching-04-2026': 'visvabharatint',
  'svnit-surat-assistant-manager-2026': 'svnitnt', 'svnit-surat-placement-executive-2026': 'svnitnt', 'svnit-surat-manager-cdc-2026': 'svnitnt', 'svnit-surat-professor-2026': 'svnitrec', 'svnit-surat-assistant-professor-grade-i-2026': 'svnitrec',
  'gauhati-univ-teaching-associate-pool-2027': 'gauhatirec', 'sit-wb-team-lead-expert-2026': 'isicalnt', 'iiit-sonepat-deputy-registrar-2027': 'iiitsonepatnt', 'central-university-of-punjab-ldc-udc-2026': 'cupnt', 'jammu-univ-uiet-kathua-2026': 'jammurec',
  'cluster-univ-jammu-registrar-2026': 'clujammurec', 'rpcau-kvk-sms-42-2027': 'rpcauagrirec', 'doon-univ-assistant-professor-2026': 'doonuniversityrec', 'doon-univ-associate-professor-2026': 'doonuniversityrec', 'doon-univ-professor-udm-2026': 'doonuniversityrec',
  'iiit-lucknow-faculty-2026': 'iiitlnt', 'iiit-lucknow-non-teaching-2026': 'iiitlnt', 'central-university-of-rajasthan-sports-coach-2026': 'curajnt' };
const END = /\s*(?:ऑनलाइन )?फॉर्म का पता नोटिस में है।?\s*$/, cut = (n) => n.replace(END, '').trim(), log = [];
const put = (id, x) => { const v = by.get(id); if (!v) throw new Error('no row ' + id); const old = { apply: v.apply, note: v.note, mode: v.mode }; Object.assign(v, x, { checkedOn: today }); if (v.note.length > 220) throw new Error(`${id}: note too long ${v.note.length}`); log.push([id, old, x]); };
for (const [id, h] of Object.entries(SAMARTH)) { const v = by.get(id); if (!END.test(v.note)) throw new Error(id + ' ends differently: ' + v.note); put(id, { apply: S(h), note: cut(v.note) }); }
const more = (id, t) => { const v = by.get(id); put(id, { note: `${cut(v.note).replace(/[।.;\s]*$/, '')}। ${t}` }); };
more('central-university-of-rajasthan-sports-coach-2026', 'मूल विज्ञापन curaj.ac.in के Recruitment पेज पर है।');
for (const k of ['professor', 'assistant-professor-grade-i']) more(`svnit-surat-${k}-2026`, 'मूल विज्ञापन svnit.ac.in के Career पेज पर है।');
put('aiims-nagpur-technologist-technical-officer-2026', { apply: 'https://aiimsnagpur.edu.in/recruitment', note: cut(by.get('aiims-nagpur-technologist-technical-officer-2026').note).replace(/।$/, '') + '। गूगल फॉर्म का लिंक AIIMS के Recruitment पेज पर इसी विज्ञापन के सामने है।' });
put('ttd-catering-officer-2026', { note: '30 दिसंबर शाम 6 बजे तक। सिर्फ हिंदू धर्म मानने वाले आवेदन कर सकते हैं। होटल मैनेजमेंट/कैटरिंग की पढ़ाई और कम से कम 3 साल का अनुभव चाहिए; काम 3 साल के ठेके पर। फॉर्म TTD की साइट www.tirumala.org से भरना है।' });
put('itpo-assistant-steno-2026', { note: 'सिर्फ वे जो SSC की JE, CGL या स्टेनो (ग्रेड C) 2024 परीक्षा में बैठे पर चुने नहीं गए; आर्किटेक्चर पद के लिए GATE। उम्र 27-28 साल तक। ITPO की सूचनाओं में फॉर्म के पोर्टल का पता नहीं छपा; भरने से पहले ITPO से पूछ लें।' });
put('gmdc-pwbd-special-drive-2027', { note: 'केवल 40% या उससे ज़्यादा दिव्यांगता वाले उम्मीदवार; 10वीं और 12वीं वाले पदों में ITI या वाहन लाइसेंस जैसी शर्तें भी हैं। फॉर्म www.gmdcltd.com के Career Opportunities पेज से।' });
put('sha-kerala-assistant-medical-auditor-2027', { note: '17 में से 9 पद केरल में पंजीकृत बी.एससी. नर्सिंग वालों के लिए। हर पद पर अनुभव चाहिए। कागज गूगल फॉर्म से जमा होंगे, डाक से नहीं; नोटिस में फॉर्म का पता नहीं छपा, arogyakeralam.gov.in पर देखें।' });
put('aniims-tarang-ai-project-staff-2026', { mode: 'offline', note: 'एक पद 10वीं के साथ कंप्यूटर डिप्लोमा या आईटीआई और 2 साल के अनुभव वालों के लिए है। नोटिस के साथ लगा फॉर्म ही मान्य है, पर भेजने का तरीका या पता नोटिस में नहीं लिखा; पहले ANIIMS के दफ्तर से पूछ लें।' });
put('aiims-delhi-project-research-scientist-ii-2026', { note: 'ऑक्यूपेशनल थेरेपी (न्यूरोलॉजी) में पीजी के साथ 3 साल का शोध अनुभव या पीएचडी चाहिए। 31 दिसंबर सुबह 10 बजे तक दो काम ज़रूरी: नोटिस के QR कोड से फॉर्म भरना और सीवी ईमेल से भेजना।' });
const dom = JSON.parse(readFileSync(D, 'utf8')), S2 = { domain: 'samarth.edu.in', note: 'समर्थ पोर्टल (शिक्षा मंत्रालय की NMEICT योजना), जिस पर विश्वविद्यालय और NIT अपने फॉर्म भरवाते हैं; svnit.ac.in, jammuuniversity.ac.in और clujammu.ac.in पर इसका लिंक मिला', addedOn: today };
if (!dom.domains.some((d) => d.domain === S2.domain)) { dom.domains.push(S2); dom.domains.sort((a, b) => (a.domain < b.domain ? -1 : 1)); }
const post = JSON.parse(readFileSync(P, 'utf8')); // BPSC: the notice, page 2 (5), page 3 (B note, note ii, C note i)
const f = post.faq[0]; if (!f.a.includes('मुख्य परीक्षा लिखकर')) throw new Error('faq changed already');
f.a = f.a.replace(/ मुख्य परीक्षा लिखकर जवाब देने वाली \(विषयनिष्ठ\) होगी।/, '');
post.faq.push({ q: 'मुख्य परीक्षा में सवाल कैसे होंगे?', a: 'नोटिस में मुख्य परीक्षा को विषयनिष्ठ (लिखकर जवाब देने वाली) बताया गया है। पर कला वाले दोनों पेपरों में, यानी "कला का इतिहास और बिहार की कला परंपरा" और "कला प्रबंधन" में, चार तरह के सवाल होंगे: वस्तुनिष्ठ, छोटे जवाब वाले, लंबे जवाब वाले और एक निबंध।' });
const i = post.selection.indexOf('मुख्य परीक्षा (ऊपर की तालिका)'); if (i < 0) throw new Error('selection changed already');
post.selection[i] = 'मुख्य परीक्षा (ऊपर की तालिका)। इसमें भी वही कम से कम अंक ज़रूरी हैं जो प्रारंभिक परीक्षा में: सामान्य 40%, BC 36.5%, EBC 34%, SC/ST, महिला और दिव्यांग 32%।';
post.selection[i + 1] = 'साक्षात्कार: 100 अंक। मुख्य परीक्षा के अंकों से, पदों के ढाई गुना उम्मीदवार बुलाए जाएँगे।'; post.updatedOn = today;
list.updatedOn = today;
for (const [id, o, x] of log) console.log(id, '\n   ', o.apply || '-', '|', o.note.slice(-70), '\n  =>', x.apply ?? '', '|', x.note.slice(-110));
console.log(log.length, 'changes');
if (write) { writeFileSync(L, JSON.stringify(list, null, 1) + (raw.endsWith('\n') ? '\n' : '')); writeFileSync(D, JSON.stringify(dom, null, 2) + '\n'); writeFileSync(P, JSON.stringify(post, null, 2) + '\n'); console.log('written'); }
