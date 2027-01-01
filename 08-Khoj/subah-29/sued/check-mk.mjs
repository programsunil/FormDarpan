import fs from "node:fs";
const r=JSON.parse(fs.readFileSync("rows.json","utf8"));
const s=r.find(x=>x.id.startsWith("slprb"));
s.note="Communications (50): ECE/EEE/Computer/IT diploma, B.Tech or B.Sc Electronics. PTO (10): only men who are local candidates of the zone, Electrical/Mechanical/Automobile diploma. Age 21 or more and below 29. The dates of the Form have not come yet.";
r.find(x=>x.id.startsWith("nhm")).place="Malappuram";
fs.writeFileSync("check-fix.json",JSON.stringify(r,null,1));
