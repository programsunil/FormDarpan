const hi="कम्युनिकेशन (50): ECE/EEE/Computer/IT Diploma, B.Tech या B.Sc Electronics। PTO (10): सिर्फ Zone के स्थानीय पुरुष, Electrical/Mechanical/Automobile Diploma। उम्र 21 पूरी, 29 से कम। Form की तारीखें अभी नहीं आईं, बोर्ड बाद में बताएगा।";
const en="Communications (50): ECE/EEE/Computer/IT diploma, B.Tech or B.Sc Electronics. PTO (10): only men who are local candidates of the zone, Electrical/Mechanical/Automobile diploma. Age 21 or more and below 29. The dates of the Form have not come yet, the board will tell them later.";
const hi2=hi.replace("Form की तारीखें अभी नहीं आईं, बोर्ड बाद में बताएगा।","Form की तारीखें अभी नहीं आईं।");
console.log(hi.length,en.length,hi2.length);
import fs from "node:fs";
for(const r of JSON.parse(fs.readFileSync("rows.json","utf8"))) console.log(r.id,"note",r.note.length,"en",r.noteEn.length,"title",r.title.length,"proof",r.proof.length);
