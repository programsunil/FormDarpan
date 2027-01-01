import { noteFaults, LIM } from 'file:///D:/Research%20Website/.claude/worktrees/shart/02-Website/src/lib/vacancies.mjs';
const N = {
 surat: ['Interview on 5 January, be there at 9:30 am, Microbiology department. Nurse: 4-year nursing course, age up to 35. Technical Support: 12th in Science, a diploma in MLT, DMLT or Engineering and 5 years of experience, or a graduate degree and 2 years. Age up to 30.'],
 baroda: ['MTS: 10th. Data entry: graduate. Technician: graduate with 3 years of experience, or PG. Nurse: BSc Nursing or GNM. Scientist: MBBS, BDS or BVSc, or PG. Age up to 35, relaxation of 5 years for women. The form must arrive by 2 January, 12 noon, by hand or by post.'],
 cardiac: ['BSc Nursing (also Post Basic) with at least 6 months, or GNM with at least 1 year of experience, in a hospital with more than 100 beds. Pay ₹24,500. Interviews on 8, 22 and 29 January, 11 am to 1 pm, in Asarwa. Arrive 1 hour before.'],
 bhopal: ['Only for persons with disabilities (more than 40%, UDID) with domicile of Madhya Pradesh. Each post is for a fixed kind of disability, see the notice. Peon: 8th, other posts: from 12th. Age 18 to 45, SC, ST and OBC up to 50. Fee ₹500. The form must arrive by 12 January, 6 pm, by hand or by post.'],
};
for (const [k, [e]] of Object.entries(N)) console.log(k, e.length, LIM.note, noteFaults({ note: e }));
