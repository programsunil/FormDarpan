import json,sys,re
sys.stdout.reconfigure(encoding="utf-8")
L=json.load(open("../list-short-2.json",encoding="utf-8"))
print(len(L))
for r in L:
    s=json.dumps(r,ensure_ascii=False)
    if re.search(r'house.?staff|house.?surgeon|deben|dmgmch|jgmch|jhargram|purulia|1510|/1950|1958',s,re.I) or (r['state']=='west-bengal' and (r['posts'],r['last']) in [(17,'2026-12-31'),(6,'2026-12-30')]): print(s)
N=["MBBS और पूरी इंटर्नशिप; उम्र 31 मार्च 2026 को 35 साल तक। पहले इसी कॉलेज का 2020-25 बैच, फिर दूसरे। Form दफ्तर के Drop Box में शाम 5:15 तक। Counselling 5 जनवरी। काम 30 अप्रैल 2027 तक।","MBBS with completed internship. Age up to 35 years on 31 March 2026. First the 2020-25 batch of this college, then others. Put the Form in the drop box at the office by 5:15 pm. Counselling on 5 January. The work lasts until 30 April 2027.","BDS, इंटर्नशिप और Council Registration ज़रूरी। काम 6 महीने का, stipend नहीं मिलेगा। पहले वे जिन्होंने 1 साल की हाउस स्टाफशिप नहीं की। Form प्रिंसिपल दफ्तर में शाम 4 बजे तक। Interview 6 जनवरी।","BDS, internship and Council Registration required. The work lasts 6 months and no stipend is paid. First those who have not done 1 year of house staffship. The Form must reach the principal's office by 4 pm. Interview on 6 January."]
print([len(n) for n in N])
