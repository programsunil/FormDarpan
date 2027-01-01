import { noteFaults, LIM } from 'file:///D:/Research%20Website/.claude/worktrees/shart/02-Website/src/lib/vacancies.mjs';
const N = {
 baroda: ['MTS: 10th. Data entry: graduate. Technician: graduate with 3 years of experience, or PG. Nurse: BSc Nursing or GNM. Scientist: MBBS, BDS or BVSc, or PG. Age up to 35, relaxation of 5 years for women. The form must arrive by 2 January, 12 noon, by hand or by post.'],
 bhopal: ['Only for persons with disabilities (more than 40%, UDID) with domicile of Madhya Pradesh. Each post is for a fixed kind of disability. Peon: 8th, other posts: from 12th. Age 18 to 45, SC, ST and OBC up to 50. Fee ₹500. The form must arrive by 12 January, 6 pm, by hand or by post.'],
};
for (const [k, [e]] of Object.entries(N)) console.log(k, e.length, LIM.note, noteFaults({ note: e }));
