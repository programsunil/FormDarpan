const en="Communications (50): ECE/EEE/Computer/IT diploma, B.Tech or B.Sc Electronics. PTO (10): only men who are local candidates of the zone, Electrical/Mechanical/Automobile diploma. Age 21 or more and below 29. The dates of the Form have not come yet, the board will tell them later.";
console.log(en.length);
import fs from "node:fs";
for(const r of JSON.parse(fs.readFileSync("rows.json","utf8"))) console.log(r.id,"note",r.note.length,"title",r.title.length,"proof",r.proof.length);
