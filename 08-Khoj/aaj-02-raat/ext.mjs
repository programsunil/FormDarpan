import fs from 'node:fs';
const W='../../02-Website/',j=JSON.parse(fs.readFileSync(W+'data/notices.json','utf8')),v=JSON.parse(fs.readFileSync(W+'content/vacancies.json','utf8')).items;
const re=/extend|extension|corrigend|cancel|postpone|revised|addend|तिथि.{0,20}(विस्तार|बढ़)|विस्तार|शुद्धि|संशोध|रद्द|स्थगित|मुदतवाढ|શુદ્ધિ|મુદત/i;
for(const i of j.items.filter(i=>i.found>='2026-12-29'&&re.test(i.title+' '+(i.more||''))))console.log(i.found,i.host,'|',i.start,i.down,'|',i.title.slice(0,190),'|',(i.urls||[])[0]);
