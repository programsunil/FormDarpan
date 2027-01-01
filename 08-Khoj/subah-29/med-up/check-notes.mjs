import { pathToFileURL } from 'node:url';
const { noteFaults, cleanVacancy } = await import(pathToFileURL('D:/Research Website/.claude/worktrees/shart/02-Website/src/lib/vacancies.mjs'));
const N = {
 sult: ['The last date was extended from 22 December to 1 January. The Form must reach the college by then, only by Speed Post or registered post. MD, MS or DNB is needed. Age 26 to 65 years on 1 July. The Fee is a draft of ₹500.'],
 spec: ['The skin post is for OBC, the physician post general, the psychiatry post for SC. Age up to 40 years (relaxation SC 5, OBC 3 years). Form by e-mail by 5 pm on 15 January, paper copy must arrive by post by 20 January. Both are required. Fee general ₹5000, SC/OBC/EWS ₹3500.'],
 mln: ['List (kha), 4 posts: submit the Form at the college by 5 pm on 15 January, Interview on 16 January at 1 pm. For 25 more posts of list (ka) there is an Interview every Saturday except holidays. Age up to 60 years for assistant professor, 64 for associate professor.'],
 abv: ['Posts by contract or deputation. A PG medical degree and teaching experience are needed. Condition in the short advertisement: the candidate should be working in a government or autonomous institution or a state university now. Form only by e-mail. Interview on 4 January.'],
};
for (const [k, [note]] of Object.entries(N)) console.log(k, note.length, noteFaults(cleanVacancy({ note })));
