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
const END = /\s*The (?:online )?[Ff]orm address is in the notice\.?\s*$/, cut = (n) => n.replace(END, '').trim(), log = [];
const put = (id, x) => { const v = by.get(id); if (!v) throw new Error('no row ' + id); const old = { apply: v.apply, note: v.note, mode: v.mode }; Object.assign(v, x, { checkedOn: today }); if (v.note.length > 220) throw new Error(`${id}: note too long ${v.note.length}`); log.push([id, old, x]); };
for (const [id, h] of Object.entries(SAMARTH)) { const v = by.get(id); if (!END.test(v.note)) throw new Error(id + ' ends differently: ' + v.note); put(id, { apply: S(h), note: cut(v.note) }); }
const more = (id, t) => { const v = by.get(id); put(id, { note: `${cut(v.note).replace(/[.;\s]*$/, '')}. ${t}` }); };
more('central-university-of-rajasthan-sports-coach-2026', 'The original advertisement is on the Recruitment page of curaj.ac.in.');
for (const k of ['professor', 'assistant-professor-grade-i']) more(`svnit-surat-${k}-2026`, 'The original advertisement is on the Career page of svnit.ac.in.');
put('aiims-nagpur-technologist-technical-officer-2026', { apply: 'https://aiimsnagpur.edu.in/recruitment', note: cut(by.get('aiims-nagpur-technologist-technical-officer-2026').note).replace(/\.$/, '') + '. The link of the Google form is on the Recruitment page of AIIMS, against this advertisement.' });
put('ttd-catering-officer-2026', { note: 'Until 30 December, 6 pm. Only people who follow the Hindu religion can apply. Studies in hotel management or catering and at least 3 years of experience are needed; the work is on a contract for 3 years. Fill the Form from the TTD site www.tirumala.org.' });
put('itpo-assistant-steno-2026', { note: 'Only those who sat the SSC JE, CGL or Steno (Grade C) 2024 exam but were not selected; GATE for the architecture post. Age up to 27-28 years. The address of the Form portal is not printed in the ITPO notices; ask ITPO before you fill it.' });
put('gmdc-pwbd-special-drive-2027', { note: 'Only candidates with 40% or more disability; the posts for 10th and 12th pass also have conditions such as ITI or a vehicle licence. Form from the Career Opportunities page of www.gmdcltd.com.' });
put('sha-kerala-assistant-medical-auditor-2027', { note: '9 of the 17 posts are for B.Sc. Nursing holders registered in Kerala. Every post needs experience. Papers are to be given through Google Form, not by post; the Form address is not printed in the notice, see arogyakeralam.gov.in.' });
put('aniims-tarang-ai-project-staff-2026', { mode: 'offline', note: 'One post is for those who have 10th with a computer diploma or ITI and 2 years of experience. Only the Form attached to the notice is valid, but the notice does not say how or where to send it; ask the ANIIMS office first.' });
put('aiims-delhi-project-research-scientist-ii-2026', { note: 'A PG in occupational therapy (neurology) with 3 years of research experience, or a PhD, is needed. Two things are required by 31 December, 10 am: fill the Form from the QR code in the notice and send the CV by e-mail.' });
const dom = JSON.parse(readFileSync(D, 'utf8')), S2 = { domain: 'samarth.edu.in', note: 'Samarth portal (the NMEICT scheme of the Ministry of Education), on which universities and NITs take their Forms; its link was found on svnit.ac.in, jammuuniversity.ac.in and clujammu.ac.in', addedOn: today };
if (!dom.domains.some((d) => d.domain === S2.domain)) { dom.domains.push(S2); dom.domains.sort((a, b) => (a.domain < b.domain ? -1 : 1)); }
const post = JSON.parse(readFileSync(P, 'utf8')); // BPSC: the notice, page 2 (5), page 3 (B note, note ii, C note i)
const f = post.faq[0]; if (!f.a.includes('main exam will be descriptive')) throw new Error('faq changed already');
f.a = f.a.replace(/ The main exam will be descriptive \(written answers\)\./, '');
post.faq.push({ q: 'What kind of questions will the main exam have?', a: 'The notice says the main exam is descriptive (written answers). But in both art papers, that is “History of Art and the Art Tradition of Bihar” and “Art Management”, there will be four kinds of questions: objective, short answer, long answer and one essay.' });
const i = post.selection.indexOf('Main exam (table above)'); if (i < 0) throw new Error('selection changed already');
post.selection[i] = 'Main exam (table above). The same minimum marks as in the preliminary exam are required here too: General 40%, BC 36.5%, EBC 34%, SC/ST, women and persons with disabilities 32%.';
post.selection[i + 1] = 'Interview: 100 marks. Candidates numbering two and a half times the posts will be called on the basis of main exam marks.'; post.updatedOn = today;
list.updatedOn = today;
for (const [id, o, x] of log) console.log(id, '\n   ', o.apply || '-', '|', o.note.slice(-70), '\n  =>', x.apply ?? '', '|', x.note.slice(-110));
console.log(log.length, 'changes');
if (write) { writeFileSync(L, JSON.stringify(list, null, 1) + (raw.endsWith('\n') ? '\n' : '')); writeFileSync(D, JSON.stringify(dom, null, 2) + '\n'); writeFileSync(P, JSON.stringify(post, null, 2) + '\n'); console.log('written'); }
