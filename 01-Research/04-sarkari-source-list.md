# सही जानकारी कहाँ से लें: असली सरकारी साइटें और रोज़ का काम

**तारीख:** 26 दिसंबर 2026. सारे स्रोत इसी दिन खोले गए।

**निशान का मतलब:** [1], [2] = नीचे दिए स्रोत का नंबर। "मेरी राय" या "मेरा अनुमान" = सलाह, किसी सरकारी नियम की बात नहीं।

---

## सीधी बात

- **222 आधिकारिक पते एक-एक करके खोले, 201 खुले।** बिहार के 48 हैं। पूरी सूची नीचे सेक्शन 2 में और Excel में खुलने वाली फाइल `04-Updates/official-sources.csv` में है [1]।
- **सरकारी साइटों के पते बड़ी संख्या में बदल चुके हैं।** रेलवे भर्ती, NTA, CRPF, BSF, CISF, EPFO, SBI, AFCAT सबका नया पता है। पुराना लिंक डालने पर छात्र बंद या गलत साइट पर पहुँचेगा (सेक्शन 3)।
- **`.gov.in` और `.nic.in` सबसे पक्का निशान है, पर हर असली साइट पर नहीं होता।** IBPS, LIC, ज़्यादातर सरकारी कंपनियाँ और बिहार बोर्ड की चालू साइट इस पर नहीं हैं (सेक्शन 4)।
- **सरकारी पेज का लिंक भी आँख बंद करके कॉपी न करें।** SSC की एक क्षेत्रीय साइट और पूर्व रेलवे का पेज आज भी ऐसे पतों पर भेजते हैं जो अब सरकारी नहीं रहे [2][3]।
- **तारीखें बदलती हैं और सरकारी नोटिस में भी गलती होती है।** हाल में CMAT और छत्तीसगढ़ बोर्ड की तारीखें बदली मिलीं (सेक्शन 7)। हर पोस्ट पर "आखिरी जाँच की तारीख" इसीलिए ज़रूरी है।
- **अपने-आप खबर देने वाला RSS (साइट की नई चीज़ों की चालू सूची) सिर्फ UPSC और PIB का काम का निकला।** बाकी साइटें रोज़ खुद खोलनी होंगी (सेक्शन 6)।
- **ज़्यादातर बोर्ड लिंक देने से नहीं रोकते, पर CTET, JAC (झारखंड बोर्ड), ESIC और RRB पहले अनुमति माँगने को कहते हैं** (सेक्शन 5)।
- **बिहार की इन साइटों पर अभी सावधानी रखें:** BPSSC (13 दिसंबर 2026 से), उद्यमी योजना (16 नवंबर 2026 से), BOCW (23 फरवरी 2026 से) और PMS छात्रवृत्ति (25 नवंबर 2026 से) का सुरक्षा प्रमाणपत्र खत्म मिला। बिहार बोर्ड का सरकारी पता और e-Kalyan खुले ही नहीं [1]।

---

## 1. जाँच कैसे हुई

26 दिसंबर 2026 को रात 2:55 से 3:20 के बीच, इसी PC से हर पता खोला गया। पहले `curl` (बिना ब्राउज़र के साइट खोलने वाला program) से, और जो नहीं खुला उसे `Node` नाम के दूसरे program से। कुछ साइटें ब्राउज़र में भी देखीं [1]।

तालिका के "जाँच" वाले खाने का मतलब:

| लिखा है | मतलब |
|---|---|
| खुली | जवाब 200 (सब ठीक) मिला और पेज आया |
| खुली* | एक program से नहीं खुली, दूसरे से खुली। आम ब्राउज़र में खुल जानी चाहिए |
| खुली (ढाँचा) | साइट चल रही है, पर उसकी सामग्री ब्राउज़र में ही बनती है। इसलिए अंदर के नोटिस मैंने नहीं पढ़े |
| मशीन को रोका | साइट ने program को रोक दिया। साइट बंद नहीं है, ब्राउज़र में खुद देखें |
| नहीं: ... | नहीं खुली, साथ में कारण। **इन्हें "जाँची हुई" न मानें** |
| प्रमाणपत्र खत्म | साइट का सुरक्षा प्रमाणपत्र (certificate: ब्राउज़र को साइट की पहचान बताने वाला डिजिटल कागज़) पुराना पड़ गया है। ब्राउज़र लाल चेतावनी देता है |

दो सीमाएँ याद रखें:

- जाँच आधी रात की है। कुछ सरकारी साइटें रात में बंद या धीमी रहती हैं। जो नहीं खुलीं उन्हें दिन में एक बार फिर देखें।
- "क्या छपता है" वाला खाना रास्ता दिखाने के लिए है। किसी भर्ती का नाम वहाँ होने का मतलब यह नहीं कि वह भर्ती अभी चल रही है।

---

## 2. जाँची हुई सूची

संस्था के नाम के आगे **असली पता** (मुख्य साइट) और **सूचना पेज** (जहाँ नया नोटिस पहले आता है) है। जहाँ सूचना पेज खाली है, वहाँ मुख्य पेज से ही देखें।

### केंद्र: आयोग, रेलवे, बैंक, बीमा

| क्र. | संस्था | असली पता | सूचना पेज | क्या छपता है | जाँच | ध्यान दें |
|---|---|---|---|---|---|---|
| 1 | UPSC (संघ लोक सेवा आयोग) | [upsc.gov.in](https://www.upsc.gov.in/) | [खोलें](https://www.upsc.gov.in/advertisements/) | IAS, NDA, CDS, सीधी भर्ती, कैलेंडर, रिजल्ट | खुली | साइट नई बनी है, पुराने गहरे लिंक टूट सकते हैं। RSS: upsc.gov.in/rss-feed/ |
| 2 | UPSC आवेदन पोर्टल | [upsconline.nic.in](https://upsconline.nic.in/) |  | फॉर्म, OTR | खुली | upsconline.gov.in भी खुला |
| 3 | SSC (कर्मचारी चयन आयोग, मुख्य) | [ssc.gov.in](https://ssc.gov.in/) | [खोलें](https://ssc.gov.in/home/notice-board) | CGL, CHSL, MTS, GD, कैलेंडर, रिजल्ट | खुली | JavaScript साइट है: ब्राउज़र में ही पढ़ी जाती है। पुराना ssc.nic.in नहीं खुला |
| 4 | SSC पूर्वी क्षेत्र (ER, कोलकाता) | [sscer.org](https://sscer.org/) | [खोलें](https://sscer.org/notices) | एडमिट कार्ड, क्षेत्र के नोटिस | खुली |  |
| 5 | SSC मध्य क्षेत्र (CR, प्रयागराज: बिहार, UP) | [ssccr.gov.in](https://ssccr.gov.in/) | [खोलें](https://ssccr.gov.in/admit-card) | एडमिट कार्ड, परीक्षा की स्थिति | खुली | बिहार और UP के लिए सबसे काम का। पुराना ssc-cr.org अब 403 देता है |
| 6 | SSC पूर्वोत्तर (NER, गुवाहाटी) | [sscner.org.in](https://sscner.org.in/) |  | एडमिट कार्ड, नोटिस | नहीं: प्रमाणपत्र खत्म | अभी इसका लिंक न दें |
| 7 | SSC उत्तरी क्षेत्र (NR, दिल्ली) | [sscnr.nic.in](https://sscnr.nic.in/) |  | एडमिट कार्ड, नोटिस | नहीं: कनेक्शन टूटा | sscnr.net.in असली नहीं, निजी ब्लॉग है |
| 8 | SSC पश्चिमी क्षेत्र (WR, मुंबई) | [sscwr.net](https://www.sscwr.net/) | [खोलें](https://www.sscwr.net/notice_board.php) | एडमिट कार्ड, नोटिस | खुली |  |
| 9 | SSC दक्षिणी क्षेत्र (SR, चेन्नई) | [sscsr.gov.in](https://sscsr.gov.in/) | [खोलें](https://sscsr.gov.in/Indexes/notice) | एडमिट कार्ड, नोटिस | खुली |  |
| 10 | SSC कर्नाटक-केरल (KKR, बेंगलुरु) | [ssckkr.gov.in](https://ssckkr.gov.in/) | [खोलें](https://ssckkr.gov.in/Notifications/Index) | एडमिट कार्ड, नोटिस | खुली | पुराना ssckkr.kar.nic.in यहीं भेजता है |
| 11 | SSC मध्य प्रदेश क्षेत्र (MPR, रायपुर) | [sscmpr.gov.in](https://sscmpr.gov.in/newlook/site/index.html) |  | एडमिट कार्ड, नोटिस | खुली | पुराना sscmpr.org अब सीमेंट कंपनी का नमूना पेज है |
| 12 | SSC उत्तर-पश्चिम (NWR, चंडीगढ़) | [sscnwr.org](https://www.sscnwr.org/) | [खोलें](https://www.sscnwr.org/archive-notice.php) | एडमिट कार्ड, नोटिस | खुली |  |
| 13 | RRB (सभी रेलवे भर्ती बोर्ड, नई साझा साइट) | [rrb.indianrailways.gov.in](https://rrb.indianrailways.gov.in/) |  | NTPC, Group D, ALP, JE: CEN, परीक्षा तारीख, रिजल्ट | खुली | पुरानी 21 RRB साइटें बंद होने वाली हैं |
| 14 | RRB पटना | [rrb.indianrailways.gov.in](https://rrb.indianrailways.gov.in/patna) |  | पटना के CEN नोटिस, रिजल्ट | खुली | पुराना rrbpatna.gov.in अब यहीं भेजता है |
| 15 | RRB मुज़फ्फरपुर | [rrb.indianrailways.gov.in](https://rrb.indianrailways.gov.in/muzaffarpur) |  | मुज़फ्फरपुर के CEN नोटिस | खुली |  |
| 16 | RRB आवेदन पोर्टल | [rrbapply.gov.in](https://www.rrbapply.gov.in/) |  | फॉर्म, आधार जाँच, लॉगिन | खुली |  |
| 17 | RRC पूर्व मध्य रेलवे (ECR, हाजीपुर) | [ecr.indianrailways.gov.in](https://ecr.indianrailways.gov.in/) |  | अप्रेंटिस, खेल कोटा, विभागीय भर्ती | खुली* | rrcecr.gov.in नहीं खुला |
| 18 | RRC पश्चिम रेलवे (WR) | [rrc-wr.com](https://www.rrc-wr.com/) | [खोलें](https://www.rrc-wr.com/Home/Notifications) | अप्रेंटिस, खेल कोटा | खुली |  |
| 19 | RRC मध्य रेलवे (CR) | [rrccr.com](https://www.rrccr.com/) |  | अप्रेंटिस, खेल कोटा | खुली |  |
| 20 | RRC पूर्व रेलवे (ER) | [rrcer.org](https://www.rrcer.org/) |  | अप्रेंटिस | नहीं: 406 | पूर्व रेलवे के अपने पेज का भर्ती लिंक ww38.rrcer.com पर जाता है: न खोलें |
| 21 | RRC उत्तर रेलवे (NR) | [rrcnr.org](https://www.rrcnr.org/) |  | अप्रेंटिस, Group D | मशीन को रोका (403) | ब्राउज़र में खुद देखें |
| 22 | RRC उत्तर मध्य रेलवे (प्रयागराज) | [rrcpryj.org](https://www.rrcpryj.org/) |  | अप्रेंटिस | मशीन को रोका (403) | ब्राउज़र में खुद देखें |
| 23 | IBPS | [ibps.in](https://www.ibps.in/) | [खोलें](https://www.ibps.in/index.php/recruitment/) | PO, Clerk, SO, RRB (ग्रामीण बैंक), कैलेंडर | खुली | फॉर्म ibpsreg.ibps.in पर भरते हैं। इसका RSS बेकार है |
| 24 | SBI Careers | [sbi.bank.in](https://sbi.bank.in/web/careers) | [खोलें](https://sbi.bank.in/web/careers/current-openings) | PO, Clerk, SO, अप्रेंटिस | खुली | sbi.co.in अब यहीं भेजता है |
| 25 | RBI (मुख्य) | [rbi.org.in](https://www.rbi.org.in/) |  | नियम, प्रेस विज्ञप्ति | खुली |  |
| 26 | RBI भर्ती | [opportunities.rbi.org.in](https://opportunities.rbi.org.in/) | [खोलें](https://opportunities.rbi.org.in/Scripts/Vacancies.aspx) | Grade B, Assistant, रिजल्ट | खुली |  |
| 27 | NABARD | [nabard.org](https://www.nabard.org/) |  | Grade A/B, Development Assistant | नहीं: जवाब नहीं आया | ब्राउज़र में भी नहीं खुली |
| 28 | SIDBI | [sidbi.in](https://www.sidbi.in/en/careers) |  | Grade A/B | खुली |  |
| 29 | IPPB (इंडिया पोस्ट पेमेंट्स बैंक) | [ippbonline.bank.in](https://ippbonline.bank.in/) |  | Executive भर्ती | खुली | पुराना ippbonline.com अब नहीं खुलता |
| 30 | LIC | [licindia.in](https://licindia.in/web/guest/careers) |  | AAO, ADO, Assistant | खुली |  |

### केंद्र: NTA और राष्ट्रीय प्रवेश परीक्षाएँ

| क्र. | संस्था | असली पता | सूचना पेज | क्या छपता है | जाँच | ध्यान दें |
|---|---|---|---|---|---|---|
| 31 | NTA (नई मुख्य साइट) | [nta.gov.in](https://nta.gov.in/) | [खोलें](https://nta.gov.in/notices/) | सभी परीक्षाएँ, नोटिस, तारीखें | खुली | गलत पता डालने पर भी मुख्य पेज 200 के साथ दिखता है, इसलिए पेज आँख से देखें |
| 32 | NTA (पुरानी साइट) | [nta.ac.in](https://nta.ac.in/) |  | पुराने नोटिस और PDF | खुली | अभी भी खुली है, नए नोटिस PDF यहाँ भी मिले |
| 33 | NTA प्रोफाइल और परीक्षा पोर्टल | [exams.nta.gov.in](https://exams.nta.gov.in/) |  | My NTA Profile, फॉर्म | खुली (ढाँचा) | दिसंबर 2026 में शुरू |
| 34 | JEE Main | [jeemain.nta.nic.in](https://jeemain.nta.nic.in/) | [खोलें](https://nta.gov.in/exams/jee-main) | इंजीनियरिंग प्रवेश | खुली |  |
| 35 | NEET UG | [neet.nta.nic.in](https://neet.nta.nic.in/) | [खोलें](https://nta.gov.in/exams/neet-ug) | मेडिकल प्रवेश | खुली | 2027 की तारीख अभी नहीं आई |
| 36 | CUET UG | [cuet.nta.nic.in](https://cuet.nta.nic.in/) |  | स्नातक प्रवेश | खुली | पेज का शीर्षक अब भी 2025 का है |
| 37 | CUET PG | [exams.nta.nic.in](https://exams.nta.nic.in/cuet-pg/) | [खोलें](https://nta.gov.in/exams/cuet-pg) | PG प्रवेश | खुली |  |
| 38 | UGC-NET | [ugcnet.nta.nic.in](https://ugcnet.nta.nic.in/) |  | JRF, Assistant Professor | खुली |  |
| 39 | CSIR-NET | [csirnet.nta.nic.in](https://csirnet.nta.nic.in/) |  | विज्ञान विषयों का NET | खुली |  |
| 40 | CMAT | [nta.gov.in](https://nta.gov.in/exams/cmat/) |  | MBA प्रवेश | खुली | पुराना exams.nta.nic.in/cmat/ 404 है |
| 41 | सैनिक स्कूल (AISSEE) | [exams.nta.nic.in](https://exams.nta.nic.in/sainik-school-society/) |  | कक्षा 6 और 9 | खुली |  |
| 42 | GATE 2027 (IIT मद्रास) | [gate2027.iitm.ac.in](https://gate2027.iitm.ac.in/) | [खोलें](https://gate2027.iitm.ac.in/notifications) | M.Tech और PSU भर्ती | खुली | पता हर साल बदलता है |
| 43 | JEE Advanced 2027 (IIT दिल्ली) | [jeeadv.ac.in](https://jeeadv.ac.in/) |  | IIT प्रवेश | खुली |  |
| 44 | CLAT | [consortiumofnlus.ac.in](https://consortiumofnlus.ac.in/) |  | कानून (LLB/LLM) | खुली |  |
| 45 | JoSAA | [josaa.nic.in](https://josaa.nic.in/) |  | IIT/NIT सीट आवंटन | खुली |  |
| 46 | MCC | [mcc.nic.in](https://mcc.nic.in/) |  | मेडिकल काउंसलिंग | खुली |  |
| 47 | AIIMS परीक्षा | [aiimsexams.ac.in](https://www.aiimsexams.ac.in/) | [खोलें](https://www.aiimsexams.ac.in/landingpage/key-dates) | NORCET, INI-CET, स्टाफ भर्ती | खुली |  |
| 48 | AIIMS पटना | [aiimspatna.edu.in](https://aiimspatna.edu.in/) |  | नर्सिंग, फैकल्टी, टेक्नीशियन | मशीन को रोका (307) | ब्राउज़र में खुद देखें |
| 49 | NBEMS | [natboard.edu.in](https://natboard.edu.in/) |  | NEET PG, FMGE | मशीन को रोका (403) | ब्राउज़र में खुद देखें |
| 50 | UGC | [ugc.gov.in](https://www.ugc.gov.in/) |  | नियम, फर्जी विश्वविद्यालय सूची | खुली* |  |
| 51 | IGNOU | [ignou.ac.in](https://www.ignou.ac.in/) |  | प्रवेश, date sheet, रिजल्ट | खुली |  |
| 52 | NIOS | [nios.ac.in](https://www.nios.ac.in/) |  | ओपन स्कूल 10वीं/12वीं | खुली |  |
| 53 | CTET | [ctet.nic.in](https://ctet.nic.in/) |  | शिक्षक पात्रता | खुली | लिंक देने से पहले अनुमति माँगता है |
| 54 | CBSE (मुख्य) | [cbse.gov.in](https://www.cbse.gov.in/) | [खोलें](https://www.cbse.gov.in/cbsenew/cbse.html) | date sheet, सर्कुलर, भर्ती | खुली | results.cbse.nic.in उस रात नहीं खुला |
| 55 | CBSE Academic | [cbseacademic.nic.in](https://cbseacademic.nic.in/) |  | सिलेबस, सैंपल पेपर | खुली |  |
| 56 | NCERT | [ncert.nic.in](https://ncert.nic.in/) | [खोलें](https://ncert.nic.in/vacancies.php) | किताब PDF, भर्ती | खुली |  |

### केंद्र: सेना, सशस्त्र बल, डाक, विज्ञान, स्कूल

| क्र. | संस्था | असली पता | सूचना पेज | क्या छपता है | जाँच | ध्यान दें |
|---|---|---|---|---|---|---|
| 57 | भारतीय सेना | [joinindianarmy.nic.in](https://joinindianarmy.nic.in/) | [खोलें](https://joinindianarmy.nic.in/whats_new_jco_or_agniveer.htm) | अग्निवीर, JCO/OR, अफसर, रिजल्ट | खुली |  |
| 58 | भारतीय नौसेना | [joinindiannavy.gov.in](https://www.joinindiannavy.gov.in/) |  | अग्निवीर SSR/MR, अफसर | खुली | agniveernavy.cdac.in 503 था |
| 59 | वायु सेना: अग्निवीरवायु | [iafrecruitment.edcil.co.in](https://iafrecruitment.edcil.co.in/) | [खोलें](https://iafrecruitment.edcil.co.in/agniveervayu/) | अग्निवीरवायु, Airmen | खुली | पुराना agnipathvayu.cdac.in अब नहीं खुलता |
| 60 | वायु सेना: AFCAT | [afcat.edcil.co.in](https://afcat.edcil.co.in/) |  | अफसर भर्ती | खुली | पुराना afcat.cdac.in अब नहीं खुलता |
| 61 | तटरक्षक (Coast Guard) भर्ती | [joinindiancoastguard.cdac.in](https://joinindiancoastguard.cdac.in/) | [खोलें](https://indiancoastguard.gov.in/recruitment) | नाविक, यांत्रिक, AC | खुली |  |
| 62 | CRPF भर्ती | [rect.crpf.gov.in](https://rect.crpf.gov.in/) | [खोलें](https://crpf.mha.gov.in/hi/Important-Notification) | Constable, HC, SI | खुली | मुख्य साइट अब crpf.mha.gov.in |
| 63 | BSF भर्ती | [rectt.bsf.gov.in](https://rectt.bsf.gov.in/) | [खोलें](https://rectt.bsf.gov.in/updates) | Constable, HC, ट्रेड्समैन | खुली | मुख्य साइट अब bsf.mha.gov.in |
| 64 | CISF भर्ती | [cisfrectt.cisf.gov.in](https://cisfrectt.cisf.gov.in/) |  | Constable, HC, ASI | खुली | मुख्य साइट अब cisf.mha.gov.in |
| 65 | ITBP भर्ती | [recruitment.itbpolice.nic.in](https://recruitment.itbpolice.nic.in/) |  | Constable, SI | खुली |  |
| 66 | SSB भर्ती | [recruitment.ssb.gov.in](https://recruitment.ssb.gov.in/) | [खोलें](https://ssb.mha.gov.in/recruitment) | Constable, HC, SI | खुली | पुराना ssbrectt.gov.in अब नहीं खुलता |
| 67 | असम राइफल्स | [assamrifles.mha.gov.in](https://assamrifles.mha.gov.in/) |  | Technical/Tradesman | खुली (ढाँचा) |  |
| 68 | गृह मंत्रालय (IB की भर्ती भी) | [mha.gov.in](https://www.mha.gov.in/) |  | IB ACIO, SA, MTS | खुली |  |
| 69 | इंडिया पोस्ट | [indiapost.gov.in](https://www.indiapost.gov.in/) |  | डाक भर्ती, नोटिस | नहीं: 503 | ब्राउज़र में भी बंद मिली |
| 70 | इंडिया पोस्ट GDS | [indiapostgdsonline.gov.in](https://indiapostgdsonline.gov.in/) |  | ग्रामीण डाक सेवक, मेरिट सूची | खुली |  |
| 71 | DRDO | [drdo.gov.in](https://www.drdo.gov.in/) | [खोलें](https://www.drdo.gov.in/drdo/en/offerings/vacancies) | CEPTAM, JRF, अप्रेंटिस | खुली | हिंदी पता डीआरडीओ.सरकार.भारत भी असली है |
| 72 | DRDO-RAC | [rac.gov.in](https://rac.gov.in/) |  | Scientist B | खुली |  |
| 73 | ISRO | [isro.gov.in](https://www.isro.gov.in/Careers.html) | [खोलें](https://www.isro.gov.in/CareerOpportunities.html) | Scientist, Technician | खुली |  |
| 74 | BARC | [barc.gov.in](https://www.barc.gov.in/) | [खोलें](https://www.barc.gov.in/careers/recruitment.html) | OCES/DGFS, Stipendiary Trainee | खुली | फॉर्म: recruit.barc.gov.in |
| 75 | NPCIL | [npcilcareers.co.in](https://www.npcilcareers.co.in/) |  | Executive Trainee, Technician | खुली |  |
| 76 | ESIC | [esic.gov.in](https://esic.gov.in/recruitments) |  | UDC, Nursing Officer, डॉक्टर | खुली | लिंक के लिए ई-मेल से अनुमति माँगता है |
| 77 | EPFO | [epfo.gov.in](https://www.epfo.gov.in/) | [खोलें](https://www.epfo.gov.in/recruitments/) | SSA, EO/AO, PF सेवा | खुली | पुराना epfindia.gov.in अब यहीं आता है |
| 78 | FCI | [fci.gov.in](https://fci.gov.in/) | [खोलें](https://fci.gov.in/whatsnewdetails) | AG-III, Manager | खुली | पुराना recruitmentfci.in बंद (410) |
| 79 | NVS (नवोदय) | [navodaya.gov.in](https://navodaya.gov.in/nvs/) |  | TGT/PGT, गैर-शिक्षण, नोटिस | खुली (ढाँचा) | सिर्फ ढाँचा मिला, नोटिस ब्राउज़र में देखें |
| 80 | NVS कक्षा 6/9 प्रवेश | [cbseitms.rcil.gov.in](https://cbseitms.rcil.gov.in/nvs/) |  | JNVST फॉर्म, एडमिट कार्ड | खुली |  |
| 81 | KVS (केंद्रीय विद्यालय) | [kvs.gov.in](https://kvs.gov.in/) |  | PRT/TGT/PGT, प्रवेश | खुली | kvsangathan.nic.in यहीं भेजता है |
| 82 | EMRS / NESTS | [nests.tribal.gov.in](https://nests.tribal.gov.in/) |  | एकलव्य स्कूल भर्ती | खुली | इसका अपना "Fake Alerts" पेज है |
| 83 | NHM (राष्ट्रीय) | [nhm.gov.in](https://nhm.gov.in/) |  | संविदा भर्ती | खुली |  |
| 84 | सुप्रीम कोर्ट | [sci.gov.in](https://www.sci.gov.in/recruitments/) |  | JCA, Law Clerk | खुली |  |
| 85 | NIC | [nic.gov.in](https://www.nic.gov.in/) |  | Scientist B, Scientific Officer | खुली |  |
| 86 | NIELIT | [nielit.gov.in](https://www.nielit.gov.in/) |  | O Level, CCC, भर्ती | खुली |  |
| 87 | ICMR | [icmr.gov.in](https://www.icmr.gov.in/employment-opportunities) |  | Project, Technical | खुली |  |
| 88 | CSIR | [csir.res.in](https://www.csir.res.in/) |  | JSA, SO/ASO | खुली |  |

### केंद्र: PSU (सरकारी कंपनियाँ)

| क्र. | संस्था | असली पता | सूचना पेज | क्या छपता है | जाँच | ध्यान दें |
|---|---|---|---|---|---|---|
| 89 | NTPC | [careers.ntpc.co.in](https://careers.ntpc.co.in/recruitment/) |  | इंजीनियर, डिप्लोमा ट्रेनी | खुली | यह बिजली कंपनी है, रेलवे का NTPC नहीं |
| 90 | ONGC | [ongcindia.com](https://ongcindia.com/web/eng/career) | [खोलें](https://ongcindia.com/web/eng/career/recruitment-notice) | Executive, अप्रेंटिस | खुली |  |
| 91 | SAIL | [sailcareers.com](https://sailcareers.com/) |  | Management Trainee, OCT/ACT | खुली |  |
| 92 | BEL | [bel-india.in](https://bel-india.in/job-notifications/) |  | Probationary/Project Engineer | खुली |  |
| 93 | HAL | [hal-india.co.in](https://hal-india.co.in/career) |  | Trainee, अप्रेंटिस | खुली |  |
| 94 | कोल इंडिया | [coalindia.in](https://www.coalindia.in/career-cil/) | [खोलें](https://www.coalindia.in/career-cil/jobs-coal-india/) | Management Trainee | खुली |  |
| 95 | HPCL | [hindustanpetroleum.com](https://www.hindustanpetroleum.com/careers) | [खोलें](https://www.hindustanpetroleum.com/job-openings) | इंजीनियर, टेक्नीशियन | खुली |  |
| 96 | BPCL | [bharatpetroleum.in](https://www.bharatpetroleum.in/) |  | भर्ती | खुली | careers पेज पर error था, सिर्फ मुख्य पेज खुला |
| 97 | IOCL | [iocl.com](https://iocl.com/latest-job-opening) |  | अप्रेंटिस, इंजीनियर | मशीन को रोका (307) | ब्राउज़र में खुद देखें |
| 98 | GAIL | [gailonline.com](https://www.gailonline.com/) | [खोलें](https://www.gailonline.com/vacancies.html) | Executive Trainee | खुली |  |
| 99 | POWERGRID | [powergrid.in](https://www.powergrid.in/) |  | Engineer/Diploma Trainee | खुली | careers.powergrid.in ने खाली जवाब दिया |
| 100 | BHEL | [careers.bhel.in](https://careers.bhel.in/) |  | Engineer/Supervisor Trainee | अधूरी | लगभग खाली पेज मिला |
| 101 | AAI (हवाई अड्डा प्राधिकरण) | [aai.aero.in](https://aai.aero.in/) |  | ATC, Junior Executive | खुली | पुराना aai.aero यहीं भेजता है |
| 102 | DFCCIL | [dfccil.com](https://dfccil.com/Home/DynemicPages?MenuId=78) |  | MTS, Executive | खुली |  |
| 103 | DMRC | [delhimetrorail.com](https://www.delhimetrorail.com/career) |  | मेट्रो भर्ती | खुली* |  |
| 104 | NHPC | [nhpcindia.com](https://www.nhpcindia.com/welcome/job) |  | Trainee Engineer | खुली |  |
| 105 | RITES | [rites.com](https://www.rites.com/Career) |  | संविदा इंजीनियर | खुली |  |
| 106 | NHAI | [nhai.gov.in](https://nhai.gov.in/) |  | Deputy Manager | खुली |  |
| 107 | ECIL | [ecil.co.in](https://www.ecil.co.in/jobopenings) |  | GET, ITI ट्रेड | खुली |  |

### केंद्र: पोर्टल, योजना, जाँच के स्रोत

| क्र. | संस्था | असली पता | सूचना पेज | क्या छपता है | जाँच | ध्यान दें |
|---|---|---|---|---|---|---|
| 108 | रोज़गार समाचार (Employment News) | [employmentnews.gov.in](https://employmentnews.gov.in/) |  | हर हफ्ते की भर्ती सूची | खुली (ढाँचा) | www वाला पता प्रमाणपत्र की गलती देता है, बिना www के खोलें |
| 109 | NCS (राष्ट्रीय करियर सेवा) | [ncs.gov.in](https://ncs.gov.in/) | [खोलें](https://ncs.gov.in/job-listing) | नौकरी सूची, रोज़गार मेले | खुली | निजी कंपनियों की नौकरियाँ भी हैं |
| 110 | अप्रेंटिस पोर्टल (NAPS) | [apprenticeshipindia.gov.in](https://www.apprenticeshipindia.gov.in/) |  | ITI अप्रेंटिस | खुली |  |
| 111 | NATS | [nats.education.gov.in](https://nats.education.gov.in/) |  | डिप्लोमा/डिग्री अप्रेंटिस | खुली |  |
| 112 | Skill India Digital | [skillindiadigital.gov.in](https://www.skillindiadigital.gov.in/) |  | मुफ्त कोर्स | खुली |  |
| 113 | DGT (ITI) | [dgt.gov.in](https://dgt.gov.in/) |  | ITI, CTS/CITS | खुली |  |
| 114 | myScheme | [myscheme.gov.in](https://www.myscheme.gov.in/) |  | सरकारी योजनाओं की पात्रता | खुली* |  |
| 115 | PIB | [pib.gov.in](https://www.pib.gov.in/) | [खोलें](https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=2&Regid=3) | सरकार की प्रेस विज्ञप्ति | खुली | दूसरा लिंक हिंदी RSS है, चालू मिला |
| 116 | PIB Fact Check | [pib.gov.in](https://www.pib.gov.in/factcheck.aspx) |  | फर्जी खबर और साइट की चेतावनी | खुली |  |
| 117 | e-Gazette (भारत का राजपत्र) | [egazette.gov.in](https://egazette.gov.in/) |  | नियम, भर्ती नियमावली | खुली |  |
| 118 | NSP (राष्ट्रीय छात्रवृत्ति) | [scholarships.gov.in](https://scholarships.gov.in/) |  | छात्रवृत्ति फॉर्म | खुली |  |
| 119 | DigiLocker | [digilocker.gov.in](https://www.digilocker.gov.in/) |  | मार्कशीट, प्रमाणपत्र | खुली* |  |
| 120 | UMANG | [web.umang.gov.in](https://web.umang.gov.in/) |  | सरकारी सेवाएँ | खुली* |  |
| 121 | e-Shram | [eshram.gov.in](https://eshram.gov.in/) |  | श्रमिक पंजीकरण | खुली |  |
| 122 | PM-Kisan | [pmkisan.gov.in](https://pmkisan.gov.in/) |  | किसान किस्त | खुली |  |
| 123 | आयुष्मान (लाभार्थी) | [beneficiary.nha.gov.in](https://beneficiary.nha.gov.in/) |  | आयुष्मान कार्ड | खुली (ढाँचा) | pmjay.gov.in नहीं खुला |
| 124 | UIDAI (आधार) | [uidai.gov.in](https://uidai.gov.in/) |  | आधार सेवाएँ | खुली |  |

### बिहार: भर्ती आयोग और बोर्ड

| क्र. | संस्था | असली पता | सूचना पेज | क्या छपता है | जाँच | ध्यान दें |
|---|---|---|---|---|---|---|
| 125 | BPSC | [bpsc.bihar.gov.in](https://bpsc.bihar.gov.in/) | [खोलें](https://bpsc.bihar.gov.in/exam-calendar/) | CCE, TRE (शिक्षक), AEDO, कैलेंडर, रिजल्ट | खुली | TRE भी यहीं छपती है |
| 126 | BPSC आवेदन पोर्टल | [bpsconline.bihar.gov.in](https://bpsconline.bihar.gov.in/) |  | OTR, फॉर्म, एडमिट कार्ड | खुली (ढाँचा) |  |
| 127 | BSSC | [bssc.bihar.gov.in](https://bssc.bihar.gov.in/) | [खोलें](https://bssc.bihar.gov.in/NoticeBoard.htm) | CGL, Inter Level, Stenographer | खुली | onlinebssc.com अब नहीं खुलता |
| 128 | CSBC (सिपाही) | [csbc.bihar.gov.in](https://csbc.bihar.gov.in/) | [खोलें](https://csbc.bihar.gov.in/Notices.htm) | सिपाही, चालक, मद्यनिषेध | खुली | इसी सूची में फर्जी खबर का खंडन भी छपता है |
| 129 | BPSSC (दारोगा) | [bpssc.bihar.gov.in](https://bpssc.bihar.gov.in/) | [खोलें](https://bpssc.bihar.gov.in/Notices.htm) | SI, ASI, Range Officer | नहीं: प्रमाणपत्र खत्म | सूचना पेज: प्रमाणपत्र खत्म; ब्राउज़र चेतावनी देगा; चेतावनी पार करने को न कहें |
| 130 | BTSC | [btsc.bihar.gov.in](https://btsc.bihar.gov.in/) | [खोलें](https://btsc.bihar.gov.in/notice-board) | JE, Staff Nurse, डॉक्टर, कीट संग्रहकर्ता | खुली |  |
| 131 | BSUSC (विश्वविद्यालय सेवा आयोग) | [bsusc.bihar.gov.in](https://bsusc.bihar.gov.in/) | [खोलें](https://bsusc.bihar.gov.in/Home/Notifications) | Assistant Professor | खुली |  |
| 132 | पटना हाई कोर्ट | [patnahighcourt.gov.in](https://patnahighcourt.gov.in/) | [खोलें](https://patnahighcourt.gov.in/notices/recruitments) | Assistant, Stenographer, District Judge | खुली |  |
| 133 | BSPHCL (बिजली) | [bsphcl.co.in](https://bsphcl.co.in/) |  | Technician, JE, Clerk | खुली (ढाँचा) | सिर्फ ढाँचा मिला, नोटिस ब्राउज़र में देखें |
| 134 | SHS बिहार (NHM) | [shs.bihar.gov.in](https://shs.bihar.gov.in/) | [खोलें](https://shs.bihar.gov.in/Advertisement.php) | CHO, ANM, लैब टेक्नीशियन | खुली |  |
| 135 | बिहार पुलिस (मुख्य) | [police.bihar.gov.in](https://police.bihar.gov.in/) |  | सूचना, सीधी भर्ती (खेल) | खुली (ढाँचा) | सिर्फ ढाँचा मिला |
| 136 | विधान सभा | [vidhansabha.bihar.gov.in](https://vidhansabha.bihar.gov.in/) | [खोलें](https://vidhansabha.bihar.gov.in/Recruitment%20Notice.html) | सचिवालय भर्ती | खुली |  |
| 137 | WCDC (महिला एवं बाल विकास) | [wcdc.bihar.gov.in](https://wcdc.bihar.gov.in/) | [खोलें](https://wcdc.bihar.gov.in/Careers) | ज़िला स्तर की संविदा भर्ती | खुली |  |
| 138 | JEEViKA (BRLPS) | [brlps.in](https://brlps.in/) | [खोलें](https://brlps.in/Career) | Block Manager, Area Coordinator | खुली |  |

### बिहार: बोर्ड, प्रवेश, विश्वविद्यालय

| क्र. | संस्था | असली पता | सूचना पेज | क्या छपता है | जाँच | ध्यान दें |
|---|---|---|---|---|---|---|
| 139 | BSEB (सरकारी पता) | [biharboardonline.bihar.gov.in](https://biharboardonline.bihar.gov.in/) |  | मैट्रिक, इंटर, STET | नहीं: कनेक्शन टूटा | ब्राउज़र में भी नहीं खुली |
| 140 | BSEB (चालू पता) | [biharboardonline.com](https://biharboardonline.com/) |  | मैट्रिक, इंटर, रजिस्ट्रेशन, डमी कार्ड | खुली | रूटीन वाला लिंक अब भी 2026 का है |
| 141 | BSEB इंटर | [intermediate.biharboardonline.com](https://intermediate.biharboardonline.com/) |  | 2027 का दूसरा डमी कार्ड, रजिस्ट्रेशन | खुली |  |
| 142 | OFSS (इंटर/डिग्री प्रवेश) | [ofssbihar.net](https://www.ofssbihar.net/) |  | 11वीं में प्रवेश, मेरिट सूची | खुली | ofssbihar.in पर सिर्फ परीक्षण संदेश दिखा |
| 143 | BCECEB | [bceceboard.bihar.gov.in](https://bceceboard.bihar.gov.in/) | [खोलें](https://bceceboard.bihar.gov.in/NoticeBoard.php) | पॉलिटेक्निक, ITI, पारा-मेडिकल, UGEAC | खुली |  |
| 144 | शिक्षा विभाग | [state.bihar.gov.in](https://state.bihar.gov.in/educationbihar/CitizenHome.html) |  | आदेश, शिक्षक नियुक्ति | खुली | cookies बंद हों तो पेज घूमता रहता है |
| 145 | पटना विश्वविद्यालय | [pup.ac.in](https://pup.ac.in/) |  | प्रवेश, रिजल्ट | खुली | www वाला पता TLS में रुका |
| 146 | पाटलिपुत्र विश्वविद्यालय | [ppup.ac.in](https://ppup.ac.in/) | [खोलें](https://ppup.ac.in/notice) | प्रवेश, रिजल्ट | खुली |  |
| 147 | BRABU मुज़फ्फरपुर | [brabu.ac.in](https://brabu.ac.in/) |  | प्रवेश, रिजल्ट | खुली |  |
| 148 | मगध विश्वविद्यालय | [magadhuniversity.ac.in](https://www.magadhuniversity.ac.in/) |  | प्रवेश, रिजल्ट | खुली (ढाँचा) |  |
| 149 | VKSU आरा | [vksu.ac.in](https://vksu.ac.in/) |  | प्रवेश, रिजल्ट | खुली |  |
| 150 | LNMU दरभंगा | [lnmu.ac.in](https://lnmu.ac.in/) |  | प्रवेश, रिजल्ट, B.Ed CET | मशीन को रोका (403) |  |
| 151 | BNMU मधेपुरा | [bnmu.ac.in](https://bnmu.ac.in/) |  | प्रवेश, रिजल्ट | खुली (ढाँचा) |  |
| 152 | मुंगेर विश्वविद्यालय | [mungeruniversity.ac.in](https://www.mungeruniversity.ac.in/) |  | प्रवेश, रिजल्ट | खुली |  |
| 153 | जय प्रकाश विश्वविद्यालय छपरा | [jpv.ac.in](https://jpv.ac.in/) |  | प्रवेश, रिजल्ट | खुली* |  |
| 154 | नालंदा खुला विश्वविद्यालय | [nalandaopenuniversity.com](https://www.nalandaopenuniversity.com/) |  | प्रवेश, रिजल्ट | खुली |  |

### बिहार: योजना, छात्रवृत्ति, सेवाएँ

| क्र. | संस्था | असली पता | सूचना पेज | क्या छपता है | जाँच | ध्यान दें |
|---|---|---|---|---|---|---|
| 155 | RTPS / ServicePlus | [serviceonline.bihar.gov.in](https://serviceonline.bihar.gov.in/) |  | जाति, आय, निवास प्रमाणपत्र | खुली | rtps.bihar.gov.in पर खाली सर्वर पेज है, उसका लिंक न दें |
| 156 | 7 निश्चय (MNSSBY) | [7nishchay-yuvaupmission.bihar.gov.in](https://www.7nishchay-yuvaupmission.bihar.gov.in/) | [खोलें](https://www.7nishchay-yuvaupmission.bihar.gov.in/notifications) | Student Credit Card, स्वयं सहायता भत्ता, कुशल युवा | खुली |  |
| 157 | e-Kalyan | [ekalyan.bih.nic.in](https://ekalyan.bih.nic.in/) |  | कन्या उत्थान, प्रोत्साहन राशि | नहीं: जवाब नहीं आया | नया पता तय नहीं कर सका |
| 158 | Medhasoft | [medhasoft.bihar.gov.in](https://medhasoft.bihar.gov.in/) |  | प्रोत्साहन राशि, DBT | खुली* | पुराना medhasoft.bih.nic.in नहीं खुला |
| 159 | PMS छात्रवृत्ति | [pmsonline.bihar.gov.in](https://pmsonline.bihar.gov.in/) |  | पोस्ट-मैट्रिक छात्रवृत्ति (SC/ST/BC/EBC) | नहीं: प्रमाणपत्र खत्म | लिंक देने से पहले दोबारा जाँचें |
| 160 | श्रम संसाधन विभाग | [state.bihar.gov.in](https://state.bihar.gov.in/labour/CitizenHome.html) |  | रोज़गार मेला, श्रम योजनाएँ | खुली | मुझे राज्य का सामान्य पेज मिला, विभाग की सामग्री नहीं पढ़ सका |
| 161 | BOCW (निर्माण श्रमिक) | [bocwscheme.bihar.gov.in](https://bocwscheme.bihar.gov.in/) |  | श्रमिक पंजीकरण, सहायता | नहीं: प्रमाणपत्र खत्म | चेतावनी हटाकर भी पेज नहीं आया |
| 162 | उद्यमी योजना | [udyami.bihar.gov.in](https://udyami.bihar.gov.in/) |  | मुख्यमंत्री उद्यमी, लघु उद्यमी | नहीं: प्रमाणपत्र खत्म | लिंक देने से पहले दोबारा जाँचें |
| 163 | SSPMIS (पेंशन) | [sspmis.bihar.gov.in](https://www.sspmis.bihar.gov.in/) |  | वृद्धा, विधवा, दिव्यांग पेंशन | खुली |  |
| 164 | DBT कृषि | [dbtagriculture.bihar.gov.in](https://dbtagriculture.bihar.gov.in/) |  | किसान पंजीकरण, अनुदान | खुली |  |
| 165 | ई-सुविधा (समाज कल्याण) | [esuvidha.bihar.gov.in](https://esuvidha.bihar.gov.in/) |  | दिव्यांग, विवाह सहायता वगैरह | खुली |  |
| 166 | बिहार कौशल विकास मिशन | [biharskilldevelopmentmission.in](https://www.biharskilldevelopmentmission.in/) |  | कौशल कोर्स | खुली | पुराना skillmissionbihar.org यहीं भेजता है |
| 167 | बिहार सरकार (मुख्य पोर्टल) | [state.bihar.gov.in](https://state.bihar.gov.in/main/CitizenHome.html) |  | सभी विभागों के लिंक | खुली | www.bihar.gov.in नहीं खुला |
| 168 | बिहार गज़ट | [egazette.bihar.gov.in](https://egazette.bihar.gov.in/GazettePrinting/) |  | नियमावली, अधिसूचना | खुली |  |

### उत्तर प्रदेश

| क्र. | संस्था | असली पता | सूचना पेज | क्या छपता है | जाँच | ध्यान दें |
|---|---|---|---|---|---|---|
| 169 | UPPSC | [uppsc.up.nic.in](https://uppsc.up.nic.in/) | [खोलें](https://uppsc.up.nic.in/CandidatePages/Notifications.aspx) | PCS, RO/ARO, कैलेंडर | खुली | uppsc.gov.in जैसा पता नहीं खुलता |
| 170 | UPSSSC | [upsssc.gov.in](https://upsssc.gov.in/) | [खोलें](https://upsssc.gov.in/AllNotifications.aspx) | PET, लेखपाल, VDO | खुली |  |
| 171 | UP पुलिस भर्ती बोर्ड | [uppbpb.gov.in](https://uppbpb.gov.in/) | [खोलें](https://uppbpb.gov.in/Home/Notice) | सिपाही, SI | खुली |  |
| 172 | UPESSC (शिक्षा सेवा चयन आयोग) | [upessc.up.gov.in](https://www.upessc.up.gov.in/) | [खोलें](https://www.upessc.up.gov.in/Home/Advertisment) | TGT, PGT, UPTET | खुली |  |
| 173 | UP बोर्ड (UPMSP) | [upmsp.edu.in](https://upmsp.edu.in/) |  | 10वीं/12वीं, date sheet | खुली | रिजल्ट: results.upmsp.edu.in |
| 174 | UP छात्रवृत्ति | [scholarship.up.gov.in](https://scholarship.up.gov.in/) |  | Pre/Post Matric | खुली |  |
| 175 | इलाहाबाद हाई कोर्ट | [allahabadhighcourt.in](https://www.allahabadhighcourt.in/) |  | RO, ARO, Group C/D | खुली |  |

### झारखंड

| क्र. | संस्था | असली पता | सूचना पेज | क्या छपता है | जाँच | ध्यान दें |
|---|---|---|---|---|---|---|
| 176 | JPSC | [jpsc.gov.in](https://www.jpsc.gov.in/) | [खोलें](https://www.jpsc.gov.in/advertisement.php) | राज्य सिविल सेवा | खुली |  |
| 177 | JSSC | [jssc.jharkhand.gov.in](https://jssc.jharkhand.gov.in/) | [खोलें](https://jssc.jharkhand.gov.in/whats-new) | CGL, सिपाही, शिक्षक | खुली | पुराना jssc.nic.in नहीं खुला |
| 178 | JAC (बोर्ड) | [jac.jharkhand.gov.in](https://jac.jharkhand.gov.in/jac/) | [खोलें](https://jac.jharkhand.gov.in/jac/notice.html) | 10वीं/12वीं, JTET | खुली | लिंक से पहले अनुमति माँगता है। रिजल्ट: jacresults.com |
| 179 | JCECEB | [jceceb.jharkhand.gov.in](https://jceceb.jharkhand.gov.in/) |  | इंजीनियरिंग, पॉलिटेक्निक | खुली |  |

### मध्य प्रदेश और छत्तीसगढ़

| क्र. | संस्था | असली पता | सूचना पेज | क्या छपता है | जाँच | ध्यान दें |
|---|---|---|---|---|---|---|
| 180 | MPPSC | [mppsc.mp.gov.in](https://mppsc.mp.gov.in/) | [खोलें](https://mppsc.mp.gov.in/Advertisement) | राज्य सेवा, वन सेवा | खुली |  |
| 181 | MPESB (कर्मचारी चयन मंडल) | [esb.mp.gov.in](https://esb.mp.gov.in/) |  | पटवारी, पुलिस, शिक्षक | खुली |  |
| 182 | MP बोर्ड (MPBSE) | [mpbse.mp.gov.in](https://mpbse.mp.gov.in/) |  | 10वीं/12वीं, date sheet | खुली | पुराना mpbse.nic.in नहीं खुला |
| 183 | CGPSC | [psc.cg.gov.in](https://psc.cg.gov.in/) |  | राज्य सेवा | खुली |  |
| 184 | CG व्यापम | [vyapamcg.cgstate.gov.in](https://vyapamcg.cgstate.gov.in/) |  | पटवारी, शिक्षक, TET | खुली | पुराना vyapam.cgstate.gov.in नहीं खुला |
| 185 | CG बोर्ड (CGBSE) | [cgbse.nic.in](https://cgbse.nic.in/) |  | 10वीं/12वीं, date sheet | खुली |  |

### राजस्थान, दिल्ली, हरियाणा, पंजाब

| क्र. | संस्था | असली पता | सूचना पेज | क्या छपता है | जाँच | ध्यान दें |
|---|---|---|---|---|---|---|
| 186 | RPSC | [rpsc.rajasthan.gov.in](https://rpsc.rajasthan.gov.in/) | [खोलें](https://rpsc.rajasthan.gov.in/news) | RAS, शिक्षक ग्रेड 1/2 | खुली |  |
| 187 | RSSB (राजस्थान कर्मचारी चयन बोर्ड) | [rssb.rajasthan.gov.in](https://rssb.rajasthan.gov.in/) |  | पटवारी, LDC, CET | नहीं: 500 | पुराना rsmssb.rajasthan.gov.in खुला |
| 188 | राजस्थान भर्ती पोर्टल | [recruitment.rajasthan.gov.in](https://recruitment.rajasthan.gov.in/) |  | RPSC/RSSB फॉर्म | खुली* | पहली बार 503, दूसरी बार Node से खुली |
| 189 | राजस्थान पुलिस | [police.rajasthan.gov.in](https://police.rajasthan.gov.in/) |  | सिपाही | खुली |  |
| 190 | राजस्थान बोर्ड (RBSE) | [rajeduboard.rajasthan.gov.in](https://rajeduboard.rajasthan.gov.in/) |  | 10वीं/12वीं, REET | खुली, पर पेज पर Error | मुख्य पेज दोबारा जाँचें |
| 191 | DSSSB | [dsssb.delhi.gov.in](https://dsssb.delhi.gov.in/) | [खोलें](https://dsssb.delhi.gov.in/dsssb-vacancies) | TGT/PGT, क्लर्क, जेल वार्डर | खुली | dsssbonline.nic.in पर प्रमाणपत्र की गड़बड़ी |
| 192 | दिल्ली पुलिस | [delhipolice.gov.in](https://delhipolice.gov.in/) |  | Constable, HC (भर्ती SSC से) | खुली* |  |
| 193 | HPSC | [hpsc.gov.in](https://hpsc.gov.in/en-us/) |  | HCS, PGT | खुली |  |
| 194 | HSSC | [hssc.gov.in](https://hssc.gov.in/) | [खोलें](https://hssc.gov.in/advertisement) | CET, सिपाही, Group C/D | खुली |  |
| 195 | हरियाणा बोर्ड (BSEH) | [bseh.org.in](https://bseh.org.in/home) |  | 10वीं/12वीं, HTET | खुली |  |
| 196 | PPSC | [ppsc.gov.in](https://ppsc.gov.in/) |  | राज्य सिविल सेवा | खुली |  |
| 197 | PSSSB | [sssb.punjab.gov.in](https://sssb.punjab.gov.in/) |  | क्लर्क, पटवारी | खुली |  |
| 198 | पंजाब बोर्ड (PSEB) | [pseb.ac.in](https://www.pseb.ac.in/) |  | 10वीं/12वीं, PSTET | मशीन को रोका (403) | ब्राउज़र में खुद देखें |

### उत्तराखंड, बंगाल, महाराष्ट्र, गुजरात, ओडिशा

| क्र. | संस्था | असली पता | सूचना पेज | क्या छपता है | जाँच | ध्यान दें |
|---|---|---|---|---|---|---|
| 199 | UKPSC | [psc.uk.gov.in](https://psc.uk.gov.in/) | [खोलें](https://psc.uk.gov.in/exam%20calendar) | PCS और दूसरी राज्य परीक्षाएँ | खुली |  |
| 200 | UKSSSC | [sssc.uk.gov.in](https://sssc.uk.gov.in/) | [खोलें](https://sssc.uk.gov.in/exam-calender/) | समूह-ग, सिपाही | खुली |  |
| 201 | उत्तराखंड बोर्ड (UBSE) | [ubse.uk.gov.in](https://ubse.uk.gov.in/) |  | 10वीं/12वीं, UTET | खुली |  |
| 202 | WBPSC | [psc.wb.gov.in](https://psc.wb.gov.in/) |  | WBCS, Clerkship | खुली | पुराना wbpsc.gov.in नहीं खुला; wbpsc.in बिकाऊ डोमेन है |
| 203 | WBSSC | [westbengalssc.com](https://www.westbengalssc.com/) |  | शिक्षक (SLST) | खुली |  |
| 204 | WB पुलिस भर्ती बोर्ड | [prb.wb.gov.in](https://prb.wb.gov.in/) |  | Constable, SI | खुली |  |
| 205 | WB माध्यमिक बोर्ड | [wbbse.wb.gov.in](https://wbbse.wb.gov.in/) |  | माध्यमिक (10वीं) | खुली |  |
| 206 | WB उच्च माध्यमिक परिषद् | [wbchse.wb.gov.in](https://wbchse.wb.gov.in/) |  | 12वीं | खुली |  |
| 207 | WB स्वास्थ्य भर्ती बोर्ड | [hrb.wb.gov.in](https://www.hrb.wb.gov.in/) |  | Staff Nurse, डॉक्टर | खुली |  |
| 208 | MPSC | [mpsc.gov.in](https://mpsc.gov.in/) |  | राज्य सेवा, Group B/C | खुली | फॉर्म: mpsconline.gov.in |
| 209 | महाराष्ट्र बोर्ड (MSBSHSE) | [mahahsscboard.in](https://mahahsscboard.in/) |  | SSC/HSC | खुली (ढाँचा) |  |
| 210 | GPSC | [gpsc.gujarat.gov.in](https://gpsc.gujarat.gov.in/) |  | Class 1/2 | खुली* |  |
| 211 | GSSSB | [gsssb.gujarat.gov.in](https://gsssb.gujarat.gov.in/) |  | Class 3 | खुली |  |
| 212 | OJAS | [ojas.gujarat.gov.in](https://ojas.gujarat.gov.in/) |  | गुजरात के सभी फॉर्म | खुली | मुख्य पेज नहीं खुला, विज्ञापन सूची वाला पेज खुला |
| 213 | OPSC | [opsc.gov.in](https://opsc.gov.in/) | [खोलें](https://opsc.gov.in/recruitment_calendar/) | OCS, ASO, डॉक्टर | खुली |  |
| 214 | OSSC | [ossc.gov.in](https://www.ossc.gov.in/) |  | CGL, शिक्षक | खुली |  |
| 215 | OSSSC | [osssc.gov.in](https://www.osssc.gov.in/) |  | RI, ARI, नर्सिंग | खुली |  |

### दूसरे राज्य

| क्र. | संस्था | असली पता | सूचना पेज | क्या छपता है | जाँच | ध्यान दें |
|---|---|---|---|---|---|---|
| 216 | HPPSC | [hppsc.hp.gov.in](https://hppsc.hp.gov.in/) |  | HAS | खुली | www वाला पता प्रमाणपत्र की गलती देता है |
| 217 | JKSSB | [jkssb.nic.in](https://jkssb.nic.in/) |  | क्लर्क, SI | खुली |  |
| 218 | APSC | [apsc.nic.in](https://apsc.nic.in/) |  | CCE | खुली |  |
| 219 | TNPSC | [tnpsc.gov.in](https://www.tnpsc.gov.in/) |  | Group 1, 2, 4 | खुली |  |
| 220 | केरल PSC | [keralapsc.gov.in](https://www.keralapsc.gov.in/) |  | सभी राज्य भर्ती | खुली |  |
| 221 | TGPSC | [tgpsc.gov.in](https://www.tgpsc.gov.in/) |  | Group 1 से 4 | खुली |  |
| 222 | APPSC | [psc.ap.gov.in](https://psc.ap.gov.in/) |  | Group 1, 2 | खुली |  |

---

## 3. पते जो बदल गए

पुराने पते अब भी हज़ारों वेबसाइटों, PDF और WhatsApp संदेशों में घूम रहे हैं। नीचे बाएँ वाला पता कभी न डालें।

| संस्था | पुराना पता | नया पता | पुराने का हाल |
|---|---|---|---|
| सभी RRB | rrbpatna.gov.in, rrbmuzaffarpur.gov.in, rrbcdg.gov.in, rrbkolkata.gov.in वगैरह | rrb.indianrailways.gov.in/patna (आगे शहर का नाम) | प्रमाणपत्र की चेतावनी, फिर नई साइट। रेलवे ने लिखा है कि पुरानी 21 साइटें जल्द बंद होंगी [4] |
| NTA | nta.ac.in | nta.gov.in | पुरानी अभी चालू |
| SSC मुख्य | ssc.nic.in | ssc.gov.in | नहीं खुला |
| SSC मध्य क्षेत्र | ssc-cr.org | ssccr.gov.in | 403 |
| SSC कर्नाटक-केरल | ssckkr.kar.nic.in | ssckkr.gov.in | नई पर भेजता है |
| SSC MP क्षेत्र | sscmpr.org | sscmpr.gov.in | **अब सरकारी नहीं**, सीमेंट कंपनी का नमूना पेज |
| CRPF, BSF, CISF, SSB, असम राइफल्स | crpf.gov.in, bsf.gov.in वगैरह | crpf.mha.gov.in, bsf.mha.gov.in वगैरह | नई पर भेजता है |
| SSB भर्ती | ssbrectt.gov.in | recruitment.ssb.gov.in | नहीं खुलता |
| AFCAT | afcat.cdac.in | afcat.edcil.co.in | नहीं खुलता |
| अग्निवीरवायु | agnipathvayu.cdac.in | iafrecruitment.edcil.co.in | नहीं खुलता |
| EPFO | epfindia.gov.in | epfo.gov.in | नई पर भेजता है |
| KVS | kvsangathan.nic.in | kvs.gov.in | नई पर भेजता है |
| FCI भर्ती | recruitmentfci.in | fci.gov.in | बंद (410) |
| AAI | aai.aero | aai.aero.in | नई पर भेजता है |
| SBI | sbi.co.in | sbi.bank.in | नई पर भेजता है |
| IPPB | ippbonline.com | ippbonline.bank.in | नहीं खुलता |
| CSBC, BPSSC, BTSC | csbc.bih.nic.in, bpssc.bih.nic.in, btsc.bih.nic.in | csbc.bihar.gov.in, bpssc.bihar.gov.in, btsc.bihar.gov.in | नहीं खुला |
| BSSC फॉर्म | onlinebssc.com | bssc.bihar.gov.in से लिंक लें | नहीं खुलता |
| JSSC | jssc.nic.in | jssc.jharkhand.gov.in | नहीं खुला |
| MP बोर्ड | mpbse.nic.in | mpbse.mp.gov.in | नहीं खुला, जबकि बोर्ड के अपने पत्र पर यही छपा है |
| CG व्यापम | vyapam.cgstate.gov.in | vyapamcg.cgstate.gov.in | नहीं खुला |
| WBPSC | wbpsc.gov.in | psc.wb.gov.in | नहीं खुला |
| राजस्थान चयन बोर्ड | rsmssb.rajasthan.gov.in | rssb.rajasthan.gov.in | **उलटा हाल:** नई 500 दे रही थी, पुरानी खुली |

सारे हाल हमारी जाँच के हैं [1]।

---

## 4. असली और नकली पता कैसे पहचानें

### 4.1 पते का आखिरी हिस्सा क्या बताता है

| आखिरी हिस्सा | किसे मिलता है | कितना भरोसा |
|---|---|---|
| `.gov.in` | सरकारी विभाग, आयोग, न्यायालय। बैंक, सरकारी कंपनियाँ और स्वायत्त संस्थाएँ आम तौर पर इसके लायक नहीं मानी जातीं [5] | सबसे ज़्यादा |
| `.nic.in` | NIC (सरकार की IT संस्था) की पुरानी साइटें | सबसे ज़्यादा, पर कई पते बंद हो रहे हैं |
| `.सरकार.भारत` | सरकारी साइट का हिंदी पता [6] | `.gov.in` जैसा। DRDO अब इसी पर खुलता है |
| `.bank.in` | सिर्फ बैंक। पंजीकरण अकेला IDRBT करता है; बैंकों को 31 अक्टूबर 2025 तक आना था [7] | बैंक होने का पक्का निशान |
| `.ac.in`, `.edu.in`, `.res.in` | शिक्षा और शोध संस्थाएँ। पंजीकरण अकेला ERNET करता है [6][8] | संस्था असली, पर **निजी कॉलेज भी** हो सकता है |
| `.in`, `.com`, `.org`, `.net` | कोई भी खरीद सकता है | अपने आप में कोई भरोसा नहीं |

`.gov.in` हमेशा **सबसे आखिर में** होना चाहिए। `bpsc-gov.in`, `gov.in.example.com` और `bpscgov.in` तीनों असली नहीं हैं।

### 4.2 असली हैं, पर `.gov.in` पर नहीं

IBPS (ibps.in), LIC (licindia.in), RBI (rbi.org.in), ज़्यादातर सरकारी कंपनियाँ और कई बोर्ड। इनमें से जिन्हें मैंने **किसी सरकारी साइट के पेज पर जुड़ा हुआ देखा** [1]:

| असली पता | किस सरकारी पेज पर इसका लिंक मिला |
|---|---|
| sscer.org, sscner.org.in, sscwr.net, sscnwr.org | sscmpr.gov.in |
| nta.ac.in, jeeadv.ac.in | jeemain.nta.nic.in |
| nios.ac.in | cbse.gov.in |
| ignou.ac.in | jac.jharkhand.gov.in |
| bel-india.in, hal-india.co.in | ddpmod.gov.in (रक्षा उत्पादन विभाग) |
| biharboardonline.com, bsphcl.co.in | state.bihar.gov.in |
| westbengalssc.com | wbbse.wb.gov.in |
| mahahsscboard.in | education.maharashtra.gov.in |

बाकी बिना `.gov.in` वाले पतों के लिए मुझे ऐसा दूसरा सबूत नहीं मिला। उनमें से जो खुलीं वे अपनी संस्था की ही लगीं, फिर भी हमारी वेबसाइट की भरोसे वाली सूची में डालने से पहले एक बार उस संस्था के **छपे विज्ञापन** या मंत्रालय के पेज से मिला लें।

रेलवे का अलग मामला है। RRB का नया नोटिस कहता है कि रेलवे की असली साइटें `.gov.in` पर ही हैं और बाकी नकली हो सकती हैं [4]। पर RRC (रेलवे भर्ती सेल) के कई पते `.com` और `.org` पर चल रहे हैं। इसलिए RRC की हर भर्ती उस ज़ोन की `indianrailways.gov.in` साइट से मिलाकर ही डालें।

### 4.3 बाहर की कंपनी के पते, जो फॉर्म भरते समय असली होते हैं

कई बोर्ड फॉर्म और एडमिट कार्ड किसी ठेके वाली कंपनी के पते पर रखते हैं: `digialm.com` (TCS), `ibpsreg.ibps.in`, `edcil.co.in`, `cdac.in`, और सरकारी फाइलों वाला `cdnbbsr.s3waas.gov.in`। **नियम:** ऐसे पते पर तभी भरोसा करें जब आप आधिकारिक साइट के बटन से वहाँ पहुँचे हों। उसे सीधे कहीं और से कॉपी न करें।

### 4.4 नकली साइटों के असली उदाहरण

PIB Fact Check (सरकार की फर्जी खबर जाँचने वाली इकाई) की चेतावनियाँ [9]:

| नकली या भ्रामक | दावा | चेतावनी |
|---|---|---|
| sarvashikshaabhiyan.com | "सर्व शिक्षा अभियान" की भर्ती, पैसे माँगे | [9 मार्च 2026](https://t.me/PIB_FactCheck/1607) |
| viksitbharatrozgaryojana.org | "विकसित भारत रोज़गार योजना" | [3 सितंबर 2025](https://t.me/PIB_FactCheck/1343) |
| ddcil.org.in | सरकारी संस्था जैसा नाम, भर्ती | [29 मई 2025](https://t.me/PIB_FactCheck/1236) |
| nbcfdm.com, nbcfdmvacancy.com | भर्ती, ₹299/₹399 फीस | [19 मार्च 2025](https://t.me/PIB_FactCheck/1091) |
| nrrms.com, nrrmsvacancy.in | 10,000 से ज़्यादा पद | [20 फरवरी 2025](https://t.me/PIB_FactCheck/1071) |
| rashtriyavikasyojna.org | "राष्ट्रीय विकास योजना", ₹1,675 फीस | [14 जुलाई 2024](https://t.me/PIB_FactCheck/791) |
| sarvashikshaedu.org | "सर्व शिक्षा" की भर्ती | [7 मार्च 2024](https://t.me/PIB_FactCheck/704) |
| territorialarmy.in | टेरिटोरियल आर्मी; असली पता jointerritorialarmy.gov.in | [7 सितंबर 2022](https://t.me/PIB_FactCheck/401) |

अपने आप मिली गड़बड़ियाँ [1]:

| पता | असल में क्या है |
|---|---|
| sscnr.net.in | शीर्षक "SSC NR" है, पर यह निजी ब्लॉग है: gmail पता और WhatsApp चैनल। एक बड़ी कोचिंग साइट की पुरानी सूची में इसे ही SSC उत्तरी क्षेत्र बताया गया है [10] |
| ww38.rrcer.com | पूर्व रेलवे के आधिकारिक पेज का "Railway Recruitment Cell" लिंक यहीं जाता है। यहाँ रेलवे का कुछ नहीं। पेज तुरंत "lander" नाम के पन्ने पर भेजता है, जो खाली छोड़े गए डोमेन की आम पहचान है (मेरी समझ) [3] |
| sscmpr.org | पुराना SSC पता, अब सीमेंट कंपनी का नमूना पेज। SSC की नई साइट के पेज पर इसके लिंक अब भी हैं [2] |
| wbpsc.in | पश्चिम बंगाल PSC जैसा नाम, "डोमेन बिकाऊ है" वाला पेज |
| interresult2026.com, bsebinteredu.in | बिहार बोर्ड जैसा नाम, पर सट्टे (betting) के पेज खुले। ये नाम मैंने अंदाज़े से जाँचे थे; ये कभी बोर्ड के थे या नहीं, यह पक्का नहीं |

**सबक:** सरकारी संस्था पुराना नाम छोड़ देती है और कोई दूसरा उसे खरीद लेता है। इसलिए एक बार जाँचा हुआ लिंक भी हमेशा सही नहीं रहता।

संस्थाएँ खुद भी चेतावनी देती हैं: CISF लिखता है कि उसका कोई एजेंट नहीं और तय फीस सिर्फ पोर्टल पर लगती है [11]; CSBC की नोटिस सूची में फर्जी खबर के खंडन छपते हैं [12]; NESTS का अलग "Fake Alerts" पेज है [13]। आवास मंत्रालय ने मई 2026 में "JG Building Group" नाम की फर्जी भर्ती पर चेताया [14]।

### 4.5 नया पता मिले तो पाँच सवाल

1. आखिरी हिस्सा क्या है? `.gov.in`, `.nic.in` या `.सरकार.भारत` है तो अगले सवाल पर जाएँ, नहीं है तो और सख्ती करें।
2. क्या किसी **दूसरी** सरकारी साइट पर इसका लिंक है?
3. क्या छपे विज्ञापन या PDF के अंदर यही पता लिखा है?
4. क्या पेज अपना नाम, पता और पुराने नोटिस दिखाता है, या सिर्फ "Apply Now" और पैसे की माँग है?
5. क्या gmail पता, WhatsApp नंबर, UPI ID या "सीट पक्की" जैसा वादा है? इनमें से एक भी हो तो **छोड़ दें**।

दो पक्के सबूत मिलें, तभी सूची में जोड़ें।

---

## 5. लिंक देने और सामग्री इस्तेमाल करने के नियम

कॉपीराइट का कानून [05-kanoon-copyright-privacy.md](05-kanoon-copyright-privacy.md) में है। यहाँ सिर्फ वह है जो इन साइटों के अपने नीति पेज कहते हैं।

| साइट | लिंक देना | सामग्री दोबारा छापना |
|---|---|---|
| UPSC | सीधे लिंक की छूट, पर चाहता है कि लिंक लगाने की खबर उसे दें; अपने पेज के अंदर (frame में) न दिखाएँ, नई खिड़की में खोलें [15] | अनुमति चाहिए [15] |
| NTA | अनुमति नहीं चाहिए, पर लिंक लगाने की खबर देने को कहता है; frame मना, नई खिड़की [16] | मुफ्त, पर तय श्रेय लाइन के साथ; राजचिह्न नहीं; प्रश्नपत्र पढ़ाई के लिए ठीक, बेचना मना [17] |
| SSC | लिंक का कोई साफ नियम नहीं मिला | मुफ्त: सही-सही छापें और स्रोत साफ लिखें [18] |
| UPSSSC | छूट, frame मना [19] | मुफ्त, श्रेय के साथ [20] |
| MPPSC | छूट, frame मना, लिंक लगाने की खबर चाहता है [21] | इस पेज पर नहीं था |
| JSSC | छूट, frame मना, लिंक लगाने की खबर चाहता है [22] | ई-मेल से अनुमति [22] |
| **CTET** | **पहले अनुमति** [23] | नहीं देखा |
| **JAC** | **पहले अनुमति** [24] | नहीं देखा |
| **ESIC** | **पहले ई-मेल से अनुमति** [25] | अनुमति चाहिए [26] |
| **RRB** | साइट का पता भेजकर अनुमति लें; रेलवे मना भी कर सकता है [27] | अनुमति चाहिए [27] |
| DSSSB, भारतीय नौसेना | नहीं देखा | अनुमति चाहिए [28][29] |
| PIB | नहीं देखा | मुफ्त, पहले पूछना ज़रूरी नहीं [30] |

**सबके लिए एक ही सुरक्षित तरीका (मेरी राय):**

- जानकारी अपने शब्दों में लिखें, PDF अपने सर्वर पर न रखें, असली PDF का लिंक दें।
- लिंक नई खिड़की में खुले, हमारे पेज के अंदर कभी नहीं।
- हर पोस्ट के नीचे "स्रोत: संस्था का नाम, नोटिस नंबर, तारीख" लिखें।
- CTET, JAC, ESIC और RRB को एक छोटा ई-मेल भेजकर अनुमति माँगें और जवाब सँभालकर रखें। जवाब आने तक क्या करें, यह वकील वाले सवालों में जोड़ें।

---

## 6. रोज़ का काम

पोस्ट बनाने, छापने और लाइव भेजने के कदम [04-Updates/01-roz-ka-kaam.md](../04-Updates/01-roz-ka-kaam.md) में हैं। यहाँ यह है कि **कब, कौन-सी साइट, किस क्रम में** देखें। समय मेरा अनुमान है।

### सुबह 8 बजे: क्या नया आया (20 मिनट)

इसी क्रम में खोलें, हर एक का **सूचना पेज**:

1. BPSC, BSSC, CSBC, BPSSC, BTSC
2. बिहार बोर्ड (biharboardonline.com) और BCECEB
3. SSC मुख्य, फिर SSC मध्य क्षेत्र (एडमिट कार्ड यहीं आता है)
4. RRB पटना
5. NTA के नोटिस
6. UPSC का RSS और IBPS

सिर्फ सूची बनाएँ: क्या आया, नोटिस नंबर, PDF का लिंक। अभी लिखना शुरू न करें।

**किसे पहले छापें:** (1) आज या कल की आखिरी तारीख या परीक्षा में बदलाव, (2) एडमिट कार्ड और रिजल्ट, (3) नई भर्ती, (4) बाकी।

### दोपहर 1 बजे: बनाना और मिलाना (40-60 मिनट)

1. असली PDF खोलकर पोस्ट भरें।
2. 10 मिनट का अंतर रखें, फिर सेक्शन 7 की सूची से दोबारा मिलाएँ। तुरंत मिलाने पर अपनी ही गलती नहीं दिखती।
3. छापें और लाइव साइट पर पोस्ट खोलकर हर लिंक दबाएँ।

### शाम 7 बजे: बदलाव पकड़ना (20 मिनट)

1. सुबह वाली सूची की साइटें एक बार फिर। नोटिस देर शाम भी आते हैं: NTA के पिछले पाँच नोटिसों की फाइल के नाम में शाम 4:47 से रात 10:44 तक का समय दिखा (फाइल के नाम से मेरा अनुमान) [31]।
2. जिन भर्तियों की आखिरी तारीख अगले तीन दिन में है, उनका नोटिस पेज देखें कि तारीख बढ़ी या नहीं।
3. PIB Fact Check देखें। हमारी किसी पोस्ट से जुड़ी चेतावनी हो तो तुरंत जोड़ें।
4. पाठकों की बताई गलतियाँ पढ़ें और उसी दिन निपटाएँ।

### हफ्ते में एक दिन, एक समूह

| दिन | क्या देखें |
|---|---|
| सोमवार | बैंक और बीमा: SBI, RBI, SIDBI, LIC, NABARD |
| मंगलवार | सेना और सशस्त्र बल: थल, जल, वायु, तटरक्षक, CRPF, BSF, CISF, ITBP, SSB |
| बुधवार | उत्तर प्रदेश और झारखंड |
| गुरुवार | MP, राजस्थान, दिल्ली, हरियाणा, छत्तीसगढ़, उत्तराखंड |
| शुक्रवार | सरकारी कंपनियाँ, ISRO, DRDO, BARC, AIIMS |
| शनिवार | रोज़गार समाचार, NCS, बिहार की योजनाएँ और विश्वविद्यालय |
| रविवार | लिंक जाँच: सूची के सारे पते एक बार, और नकली साइट की चेतावनियाँ |

### RSS का हाल

| साइट | हाल |
|---|---|
| [UPSC](https://www.upsc.gov.in/rss-feed/) | **काम का।** 24 दिसंबर 2026 का विज्ञापन इसमें था। दो एंट्री में तारीख गलत (1970) है, इसलिए तारीख PDF से लें [32] |
| [PIB हिंदी](https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=2&Regid=3) | **काम का।** 20 नई विज्ञप्तियाँ मिलीं [33] |
| BPSC | पता चलता है पर सूची खाली है [1] |
| IBPS | 2024 की बेकार परीक्षण एंट्री, इस्तेमाल न करें [1] |
| OPSC, EPFO, BEL | पुरानी चीज़ें, भर्ती नहीं [1] |
| SSC, RRB, NTA, बिहार के बाकी बोर्ड | चालू RSS नहीं मिला |

---

## 7. हर पोस्ट की दो बार जाँच

[02-notice-kaise-padhen.md](../04-Updates/02-notice-kaise-padhen.md) में वे सात जगह हैं जहाँ नोटिस पढ़ने में गलती होती है। छापने से पहले यह पूरी सूची चलाएँ:

**स्रोत**
- [ ] PDF आधिकारिक साइट से खुद खोली है, WhatsApp या दूसरी वेबसाइट से नहीं
- [ ] नोटिस नंबर और तारीख PDF से लिखी
- [ ] सूचना पेज पर **इसी नोटिस का शुद्धिपत्र (corrigendum: बाद में छपा सुधार)** ढूँढा

**तारीखें**
- [ ] फॉर्म शुरू, फॉर्म की आखिरी तारीख, फीस की आखिरी तारीख, सुधार की तारीख: चारों अलग-अलग मिलाईं
- [ ] तारीख के साथ दिन (सोम, मंगल) भी मिलता है
- [ ] साल सही है (दिसंबर-जनवरी में सबसे ज़्यादा गलती)
- [ ] "संभावित" लिखा है तो पोस्ट में भी "संभावित" लिखा

**पैसा, उम्र, पद**
- [ ] फीस हर वर्ग के सामने सही है, और लेट फीस अलग लिखी
- [ ] उम्र किस तारीख से गिनी जाएगी, लिखा है
- [ ] पदों का जोड़ खुद किया
- [ ] योग्यता में "अंतिम वर्ष वाले भर सकते हैं या नहीं" लिखा है

**लिंक**
- [ ] हर बटन दबाकर देखा, और आखिर में खुलने वाला पता सेक्शन 2 की सूची का है
- [ ] पेज का शीर्षक उसी संस्था का है। nta.gov.in पर गलत पता डालने पर भी मुख्य पेज खुल जाता है [1]
- [ ] लॉगिन, फीस और रिजल्ट का लिंक सीधे सरकारी साइट पर जाता है

**आखिर में**
- [ ] "आखिरी जाँच की तारीख" आज की डाली
- [ ] नंबर किसी दूसरे व्यक्ति से या थोड़ी देर बाद खुद दोबारा मिलाए

### इतनी सख्ती क्यों: हाल के असली उदाहरण

| क्या हुआ | कहाँ |
|---|---|
| CMAT की तारीख NTA के कैलेंडर PDF में 7 फरवरी है, NTA के CMAT पेज पर 11 फरवरी 2027 | [34] और [35] |
| उसी CMAT पेज पर सुधार की तारीख ऊपर कुछ और, नीचे की सूची में कुछ और लिखी थी | [35] |
| छत्तीसगढ़ 12वीं का कार्यक्रम 22 दिसंबर को बदला, क्योंकि JEE Main से टकरा रहा था | [36] |
| UKSSSC ने नोटिस में साल 2027 की जगह 2026 छाप दिया, बाद में खुद सुधारा | [37] |
| 23 दिसंबर की RRB NTPC परीक्षा पटना के एक केंद्र की तीसरी पाली में दोबारा होगी। यह सिर्फ उस पाली में बैठे उम्मीदवारों के लिए है | [38] |

---

## 8. गलती हो जाए तो

| कितनी बड़ी | उदाहरण | कब तक ठीक करें (मेरी राय) |
|---|---|---|
| बहुत बड़ी | गलत आखिरी तारीख, गलत फीस, नकली या मरा हुआ लिंक | दिखते ही, सब काम छोड़कर |
| बीच की | गलत पद संख्या, गलत उम्र | उसी दिन |
| छोटी | वर्तनी, सजावट | अगली बार |

**कदम:**

1. असली नोटिस दोबारा खोलें। पक्का करें कि गलती सच में है।
2. गलत लिंक हो तो पहले उसे हटाएँ, सुधार बाद में लिखें।
3. **पुरानी पोस्ट में ही** सुधार करें। नई पोस्ट न बनाएँ, और पुरानी चुपचाप न मिटाएँ।
4. "क्या बदला" में साफ लिखें: तारीख, पहले क्या लिखा था, अब क्या है, किस नोटिस से।
5. "आखिरी जाँच" की तारीख बदलें और साइट लाइव भेजें।
6. वही गलती Telegram या WhatsApp पर गई हो तो वहाँ भी "सुधार" लिखकर डालें। पुराना संदेश हटाकर चुप न रहें।
7. जिस पाठक ने बताया, उसे धन्यवाद दें, पर उसका नाम न छापें।
8. एक कॉपी में लिखें कि गलती **क्यों** हुई। वही गलती दोबारा हो तो सेक्शन 7 की सूची में एक लाइन जोड़ें।

अगर गलती सरकारी नोटिस की ही है, तो अपनी तरफ से "सही" न करें। दोनों बातें लिखें: "नोटिस में यह छपा है, जोड़ यह बनता है, आयोग के शुद्धिपत्र का इंतज़ार करें।"

---

## 9. क्या कभी न छापें

| चीज़ | क्यों |
|---|---|
| लीक, "वायरल" या परीक्षा के दिन बँटा पेपर | कानून में कड़ी सज़ा है, पूरा ब्योरा [रिपोर्ट 05](05-kanoon-copyright-privacy.md) में। NTA के अनुसार ठग "लीक पेपर" के नाम पर ₹14,000 से ₹25,000 माँगते पाए गए [39] |
| कोचिंग या यूट्यूब की आंसर की को "Answer Key" कहना | छात्र उसी पर आपत्ति या फैसला ले लेते हैं। सिर्फ बोर्ड की आंसर की डालें |
| उम्मीदवार का नाम, रोल नंबर, फोटो, मार्कशीट, एडमिट कार्ड | निजी जानकारी है। रिजल्ट की PDF का **लिंक** दें, नामों की सूची अपने पेज पर न रखें |
| रिजल्ट देखने या रोल नंबर भरने का बॉक्स अपनी साइट पर | लोग निजी जानकारी हमारी साइट में डालने लगेंगे, और चोरों का निशाना भी बनेगी |
| "रिजल्ट आज आएगा" या "रिजल्ट में घोटाला" जैसी अपुष्ट बात | दिल्ली पुलिस Constable 2025 का अंतिम रिजल्ट आने के बाद दो झूठे दावे फैले: तीनों टॉपर एक ही केंद्र के थे, और cut-off से ऊपर वालों को छोड़ दिया गया। PIB ने 23 दिसंबर 2026 को दोनों का खंडन किया [40] |
| नियुक्ति पत्र की तस्वीर, "सीट पक्की" वाले एजेंट, फीस के बदले नौकरी | PNB के नाम के फर्जी नियुक्ति पत्र पर 16 दिसंबर 2026 को ही चेतावनी आई [41] |
| सरकारी राजचिह्न, बोर्ड का logo, "Official" शब्द | साइट सरकारी होने का धोखा देगी |
| छोटा किया हुआ लिंक (bit.ly जैसा) | असली पता छिप जाता है |

---

## 10. परीक्षा कैलेंडर: जनवरी से जून 2027

**सिर्फ आधिकारिक कागज़ या साइट से।** UPSC और NTA दोनों अपने कैलेंडर में लिखते हैं कि तारीख बदल सकती है [42][34]। इसलिए पोस्ट बनाते समय स्रोत दोबारा खोलें।

### 10.1 परीक्षा की तारीखें

| तारीख | परीक्षा | संस्था | स्रोत |
|---|---|---|---|
| 28-31 दिसंबर 2026 (चल रही) | NTPC Graduate CBT-1, CEN 06/2026 | RRB | [38] |
| 2, 4 से 9 और 11 जनवरी (संभावित) | NTPC Under Graduate CBT-1, CEN 07/2026 | RRB | [43] |
| 3-4 जनवरी | Lecturer, Physical Education | OPSC (ओडिशा) | [44] |
| 4 जनवरी | Army Cadet College | NTA | [34] |
| 10 जनवरी | Combined Geo-Scientist Prelims | UPSC | [42] |
| 10 जनवरी | SHRESHTA; NIFT | NTA | [34] |
| 11-12 जनवरी (संभावित) | Isolated Categories, CEN 09/2026 | RRB | [45] |
| **17 जनवरी** | **72वीं संयुक्त (CCE) प्रारंभिक, 12 से 2 बजे, 1189 पद** | **BPSC** | [46][47] |
| 17 जनवरी | Assistant Section Officer | OPSC | [44] |
| 17 जनवरी | विज्ञान योग्यता वाले पद | UKSSSC (उत्तराखंड) | [37] |
| 19 जनवरी (संभावित) | JE/DMS/CMA CBT-2, CEN 04/2026 | RRB | [48] |
| 20 से 24 और 28 जनवरी | JEE Main सत्र 1 | NTA | [34] |
| 31 जनवरी | Engineering Services Prelims | UPSC | [42] |
| 31 जनवरी | AISSEE (सैनिक स्कूल) | NTA | [34] |
| जनवरी से मार्च (संभावित) | Constable GD 2027 | SSC | [49] |
| फरवरी का पहला हफ्ता (संभावित) | Station Master, CEN 08/2026 | RRB | [50] |
| 5 से 24 फरवरी | 10वीं और 12वीं | UP बोर्ड | [51] |
| 6, 7, 13, 14, 20, 21 फरवरी | GATE 2027 (रिजल्ट 19 मार्च) | IIT मद्रास | [52] |
| 7 फरवरी | राज्य सेवा और राज्य वन सेवा प्रारंभिक | MPPSC | [53] |
| 7 फरवरी | Scientific Officer | OPSC | [44] |
| 11 फरवरी | CMAT (पुराने कैलेंडर में 7 फरवरी था) | NTA | [35] |
| 16 फरवरी से 9 मार्च | 10वीं | CBSE | [54] |
| 16 फरवरी से 9 अप्रैल | 12वीं | CBSE | [54] |
| 17 फरवरी से 19 मार्च | 12वीं | MP बोर्ड | [55] |
| 24 फरवरी से 18 मार्च | 10वीं | MP बोर्ड | [55] |
| 18 फरवरी | Language Officer | OPSC | [44] |
| 21 फरवरी | Insurance Medical Officer | OPSC | [44] |
| 27 फरवरी | CBI (DSP) LDCE | UPSC | [42] |
| 2 से 31 मार्च (बीच की तय तारीखों पर) | CUET PG | NTA | [34] |
| 12 मार्च से 8 अप्रैल | 12वीं (बदला हुआ कार्यक्रम) | CG बोर्ड | [36] |
| 13 मार्च से 5 अप्रैल | 10वीं | CG बोर्ड | [56] |
| 14 मार्च | CISF AC (EXE) LDCE | UPSC | [42] |
| 2 से 7 अप्रैल | JEE Main सत्र 2 | NTA | [34] |
| 11 अप्रैल | NDA/NA (I) और CDS (I) | UPSC | [42] |
| 23 मई | Civil Services Prelims और Forest Service Prelims | UPSC | [42] |
| 23 मई | JEE Advanced | IIT दिल्ली | [57] |
| 18 जून से | Engineering Services Mains; IES/ISS | UPSC | [42] |
| 19 जून से | Geo-Scientist Mains | UPSC | [42] |

### 10.2 इस दौरान खुलने वाले फॉर्म

| फॉर्म | कब से कब तक | परीक्षा | स्रोत |
|---|---|---|---|
| MPPSC राज्य सेवा 2027 | 26 दिसंबर से 8 जनवरी; लेट फीस ₹3,000 के साथ 9 से 12 जनवरी | 7 फरवरी | [53] |
| CUET PG 2027 | 21 दिसंबर से 11 जनवरी; लेट फीस ₹500 के साथ 12 से 15 जनवरी; सुधार 16 से 18 जनवरी | मार्च | [31] |
| UPSC Civil Services 2027 | 13 जनवरी से 2 फरवरी | 23 मई | [42] |
| UPSC IES/ISS | 10 फरवरी से 2 मार्च | 18 जून | [42] |
| UPSC CAPF (AC) | 17 फरवरी से 9 मार्च | 4 जुलाई | [42] |
| UPSC CMS | 3 से 23 मार्च | 18 जुलाई | [42] |
| UPSC NDA (II), CDS (II) | 12 मई से 1 जून | 19 सितंबर | [42] |

### 10.3 अभी न छापें: पहले पक्का करें

- **बिहार बोर्ड 2027:** खबरों में इंटर 1 से 12 फरवरी और मैट्रिक 17 से 26 फरवरी बताया गया है। मैं इसे बोर्ड की साइट से नहीं मिला सका, क्योंकि सरकारी पता नहीं खुला और चालू साइट का रूटीन लिंक 2026 का ही था [1]। **बोर्ड का कार्यक्रम खुद देखे बिना न छापें।**
- **NEET UG और CUET UG 2027:** NTA के अनुसार तारीख अभी घोषित नहीं [58]।
- **BPSC TRE 4.0 (15/2026, 33,320 पद):** आयोग के कैलेंडर में परीक्षा की तारीख नहीं है [46]।
- **IBPS 2027-28, SSC 2027-28, CTET 2027, JPSC, UPPSC और UKPSC 2027:** नया कैलेंडर नहीं मिला।

---

## हमारी वेबसाइट के लिए सुझाव

**अभी, साइट लाइव करने से पहले**

1. **`01-roz-ka-kaam.md` की सुबह वाली सूची ठीक करें।** उसमें `rrbcdg.gov.in` है जो अब बंद होने वाला है; उसकी जगह `rrb.indianrailways.gov.in/patna` डालें। NTA का पता `nta.gov.in/notices/` करें। बिहार बोर्ड का `.bihar.gov.in` वाला पता नहीं खुला, साथ में `biharboardonline.com` लिखें। SSC GD की मेडिकल/DV वाली पोस्ट में `crpf.gov.in` का लिंक है, उसे `crpf.mha.gov.in` करें।
2. **भरोसे वाली सूची बनाएँ।** हमारी साइट बिना `.gov.in` वाले पते तभी मानती है जब वे `official-domains.json` में हों, और 26 दिसंबर को यह फाइल फोल्डर में नहीं थी। पहले सेक्शन 4.2 की तालिका वाले पते डालें, फिर IBPS, SBI, RBI और LIC, हर एक को छपे विज्ञापन से मिलाकर।
3. **`digialm.com`, `edcil.co.in`, `cdac.in` जैसे पूरे पते सूची में न डालें।** इन पर कई ग्राहकों के पेज होते हैं। सिर्फ सही उप-पता डालें, जैसे `afcat.edcil.co.in`।
4. **हिंदी सरकारी पता भी सरकारी मानें।** अभी program में सिर्फ `.gov.in`, `.nic.in` और `.mil.in` हैं। `.सरकार.भारत` (computer के रूप में `.xn--11b7cb3a6a.xn--h2brj9c`) जोड़ें, नहीं तो DRDO का असली लिंक रुक जाएगा।
5. **"मरे हुए पते" की सूची रखें।** सेक्शन 3 का कोई पुराना पता डालते ही admin रोके और नया पता सुझाए। अभी `ssc.nic.in` जैसा बंद पता भी `.nic.in` होने से पास हो जाएगा।

**पहले महीने में**

6. **हर रविवार अपने-आप लिंक जाँच।** program हर लिंक खोले और बताए: बंद है, प्रमाणपत्र खराब है, आखिरी पता किसी और डोमेन का है, या पेज का शीर्षक बदल गया है। दो बार, अलग समय पर नहीं खुले तभी "खराब" माने। अकेला 200 काफी नहीं है।
7. **पोस्ट पर तीन चीज़ें साफ दिखें:** स्रोत का नाम और नोटिस नंबर, आखिरी जाँच की तारीख, और "क्या बदला"।
8. **"संभावित" का अलग निशान।** RRB और SSC की तारीखें ज़्यादातर संभावित होती हैं। उन्हें पक्की तारीख जैसा न दिखाएँ।
9. **प्रमाणपत्र खत्म वाली साइट पर चेतावनी लाइन।** जैसे "BPSSC की साइट का प्रमाणपत्र 26 दिसंबर को खत्म मिला। अभी वहाँ पासवर्ड या पैसा न डालें।" छात्र को कभी न कहें कि चेतावनी पार कर लो।

**बाद में, ट्रैफिक बढ़ाने वाले पेज**

10. **"असली साइट पहचानें" पेज:** सेक्शन 2, 3 और 4 से। यह छात्रों के सच में काम आएगा और दूसरी साइटों से अलग दिखेगा।
11. **"परीक्षा कैलेंडर 2027" पेज:** सेक्शन 10 से, हर लाइन के साथ आधिकारिक स्रोत और जाँच की तारीख।
12. **CTET, JAC, ESIC, RRB को अनुमति का ई-मेल, और UPSC, NTA, MPPSC व JSSC को सिर्फ सूचना का ई-मेल** कि हमारी साइट पर उनके लिंक हैं। भेजने की तारीख और जवाब CSV के "notes" में लिखें।

---

## जो पता नहीं चल सका

- **बिहार बोर्ड 2027 का आधिकारिक कार्यक्रम।** ऊपर 10.3 देखें।
- **e-Kalyan बिहार का चालू पता।** पुराना `.bih.nic.in` नहीं खुला और `.bihar.gov.in` वाला नाम मौजूद नहीं है।
- **श्रम विभाग और BOCW बिहार।** श्रम विभाग के पते पर राज्य का सामान्य पेज आया; BOCW का पेज नहीं आया।
- **SSC उत्तरी क्षेत्र, NABARD, इंडिया पोस्ट की मुख्य साइट।** उस रात नहीं खुलीं। इंडिया पोस्ट 503 दे रही थी, यानी शायद थोड़ी देर के लिए बंद।
- **जिन साइटों ने मशीन को रोका** (RRC उत्तर और उत्तर मध्य, NBEMS, AIIMS पटना, IOCL, LNMU, पंजाब बोर्ड)। इनके पते चालू हैं, पर अंदर का पेज मैंने नहीं देखा।
- **बिहार विधान परिषद्, JAM 2027 और AFCAT 01/2027 की परीक्षा तारीख** नहीं मिली।
- **UGC-NET और CSIR-NET, जून 2027 सत्र** की तारीख NTA के कैलेंडर PDF में नहीं है।
- **PIB Fact Check का Telegram चैनल** मैंने PIB के अपने पेज से जुड़ा नहीं पाया; PIB के पेज उसका X खाता दिखाते हैं। चैनल की चेतावनियाँ PIB की ही लगीं, फिर भी किसी एक चेतावनी को छापने से पहले PIB की साइट पर मिला लें।
- **लिंक की अनुमति न लेने का कानूनी असर।** नीति पेज सिर्फ अनुमति माँगने को कहते हैं; न लेने पर क्या होगा, यह उनमें नहीं मिला।

---

## स्रोत

सब 26 दिसंबर 2026 को खोले गए।

1. हमारी अपनी जाँच: हर पते को curl और Node से खोला, कुछ को ब्राउज़र में। नतीजे: `04-Updates/official-sources.csv`
2. SSC मध्य प्रदेश क्षेत्र की नई साइट: दूसरी क्षेत्रीय साइटों के लिंक, और पुराने sscmpr.org के लिंक अब भी मौजूद: <https://sscmpr.gov.in/newlook/site/index.html>
3. पूर्व रेलवे का मुख्य पेज: भर्ती सेल का लिंक ww38.rrcer.com पर: <https://er.indianrailways.gov.in/>
4. RRB की घोषणा: नई साझा साइट, पुरानी 21 साइटें बंद होंगी, `.gov.in` जाँचने की सलाह: <https://rrb.indianrailways.gov.in/-/image/1790253798904HeadLinesImages.pdf/HeadLinesImages>
5. .gov.in पंजीकरण पोर्टल: कौन लायक है, कौन नहीं: <https://registry.gov.in/>
6. .gov.in पंजीकरण के सवाल-जवाब: शिक्षा संस्थाओं के लिए ERNET, हिंदी पता: <https://registry.gov.in/faq>
7. RBI का आदेश: बैंकों के लिए .bank.in, पंजीकरण IDRBT से, 31 अक्टूबर 2025 तक: <https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=12837>
8. ERNET: .ac.in, .edu.in, .res.in का पंजीकरण: <https://registry.ernet.in/>
9. PIB Fact Check का Telegram चैनल (हर चेतावनी का सीधा लिंक तालिका में): <https://t.me/s/PIB_FactCheck>
10. कोचिंग साइट की सूची, जिसमें sscnr.net.in को SSC उत्तरी क्षेत्र बताया गया (गलत जानकारी का उदाहरण): <https://testbook.com/blog/ssc-regions-and-websites-check-list-of-headquarters-here/>
11. CISF भर्ती पोर्टल: एजेंटों से सावधान रहने की सूचना: <https://cisfrectt.cisf.gov.in/>
12. CSBC की नोटिस सूची: फर्जी खबरों के खंडन: <https://csbc.bihar.gov.in/Notices.htm>
13. NESTS (एकलव्य स्कूल): "Fake Alerts" पेज का लिंक: <https://nests.tribal.gov.in/>
14. आवास मंत्रालय, 14 मई 2026: फर्जी भर्ती पर प्रेस सूचना: <https://www.mohua.gov.in/static/uploads/2026/05/1fb1f267abb084183619719cf17c699c.pdf>
15. UPSC की वेबसाइट नीति: लिंक और कॉपीराइट: <https://www.upsc.gov.in/website-policies/>
16. NTA की लिंक नीति: <https://nta.gov.in/policies/hyperlinking/>
17. NTA की कॉपीराइट नीति: <https://nta.gov.in/policies/copyright/>
18. SSC की कॉपीराइट नीति: <https://ssc.gov.in/home/copyright-policies>
19. UPSSSC की लिंक नीति: <https://upsssc.gov.in/OuterPages/HyperlinkingPolicy.aspx>
20. UPSSSC की कॉपीराइट नीति: <https://upsssc.gov.in/OuterPages/CopyrightStatement.aspx>
21. MPPSC की लिंक नीति: <https://mppsc.mp.gov.in/hyperlink-policy>
22. JSSC की वेबसाइट नीति: <https://jssc.jharkhand.gov.in/website-policy>
23. CTET की लिंक नीति: पहले अनुमति: <https://ctet.nic.in/hyperlink-policy/>
24. JAC की लिंक नीति: पहले अनुमति: <https://jac.jharkhand.gov.in/jac/hyperlink-policy.html>
25. ESIC की लिंक नीति: ई-मेल से अनुमति: <https://esic.gov.in/hyperlinking-policy>
26. ESIC की कॉपीराइट नीति: <https://esic.gov.in/copyright-policy>
27. RRB की वेबसाइट नीति: <https://rrb.indianrailways.gov.in/patna/footer/websitepolicies>
28. DSSSB की कॉपीराइट नीति: <https://dsssb.delhi.gov.in/dsssb/copyright-policy>
29. भारतीय नौसेना भर्ती की कॉपीराइट नीति: <https://www.joinindiannavy.gov.in/en/page/copyright-policy.html>
30. PIB की कॉपीराइट नीति: <https://www.pib.gov.in/content/137_2_CopyrightPolicy.aspx>
31. NTA का CUET PG 2027 फॉर्म वाला नोटिस: <https://nta.ac.in/Download/Notice/Notice_20261221224400.pdf>
32. UPSC का RSS: <https://www.upsc.gov.in/rss-feed/>
33. PIB की हिंदी विज्ञप्तियों का RSS: <https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=2&Regid=3>
34. NTA का परीक्षा कैलेंडर, दिसंबर 2026 से आगे (तारीखें "प्रस्तावित" लिखी हैं): <https://nta.ac.in/Download/Notice/ExamcalendarRevised.pdf>
35. NTA का CMAT 2027 पेज (23 दिसंबर 2026 को अद्यतन): <https://nta.gov.in/exams/cmat/>
36. CG बोर्ड 12वीं का कार्यक्रम, 22 दिसंबर 2026 को बदला: <https://cgbse.nic.in/Documents/2026/hr_27_timetable.PDF>
37. UKSSSC का परीक्षा कार्यक्रम और साल का सुधार: <https://cdnbbsr.s3waas.gov.in/s34ffd0e19d2069412274bd3025b0e176c/uploads/2026/09/20260908350060826.pdf>
38. RRB पटना: CEN 06/2026 (NTPC Graduate, पटना केंद्र की दोबारा परीक्षा भी) की तारीख वाले नोटिस: <https://rrb.indianrailways.gov.in/getdata?cennum=06/2026&loc=patna&category=Special%20Notice%20on%20Examination>
39. आकाशवाणी समाचार: लीक पेपर के नाम पर ठगी पर NTA की चेतावनी: <https://newsonair.gov.in/nta-warns-candidates-against-fake-neet-re-exam-paper-leak-claims/>
40. PIB Fact Check, 23 दिसंबर 2026: दिल्ली पुलिस Constable 2025 के अंतिम रिजल्ट पर गड़बड़ी के झूठे दावे: <https://t.me/PIB_FactCheck/2060>
41. PIB Fact Check, 16 दिसंबर 2026: PNB के फर्जी नियुक्ति पत्र: <https://t.me/PIB_FactCheck/2053>
42. UPSC का 2027 कैलेंडर (20 मई 2026 तक): <https://www.upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf>
43. RRB पटना: CEN 07/2026 (NTPC Under Graduate) की तारीख वाले नोटिस: <https://rrb.indianrailways.gov.in/getdata?cennum=07/2026&loc=patna&category=Exam%20Schedule>
44. OPSC का भर्ती कैलेंडर: <https://opsc.gov.in/recruitment_calendar/>
45. RRB पटना: CEN 09/2026 (Isolated Categories) की तारीख वाले नोटिस: <https://rrb.indianrailways.gov.in/getdata?cennum=09/2026&loc=patna&category=Exam%20Schedule>
46. BPSC का परीक्षा कैलेंडर (20 नवंबर 2026): <https://bpsc.bihar.gov.in/exam-calendar/>
47. BPSC का 72वीं प्रारंभिक परीक्षा वाला नोटिस, 22 दिसंबर 2026: <https://bpsc.bihar.gov.in/wp-content/uploads/BPSC_content/Notices/Important-Notice-Integrated-72nd-Pre-CCE-Exam_BPSC-20261222-3umnvi.pdf>
48. RRB पटना: CEN 04/2026 (JE/DMS/CMA) की तारीख वाले नोटिस: <https://rrb.indianrailways.gov.in/getdata?cennum=04/2026&loc=patna&category=Exam%20Schedule>
49. SSC का 2026-27 का संभावित कैलेंडर: <https://ssc.gov.in/for-candidates/examination-calendar>
50. RRB पटना: CEN 08/2026 (Station Master) की तारीख वाले नोटिस: <https://rrb.indianrailways.gov.in/getdata?cennum=08/2026&loc=patna&category=Exam%20Schedule>
51. UP बोर्ड 2027 का कार्यक्रम: <https://upmsp.edu.in/Downloads/TimeTable_2027_Vigyapti.pdf>
52. GATE 2027, IIT मद्रास: <https://gate2027.iitm.ac.in/>
53. MPPSC राज्य सेवा परीक्षा 2027, विज्ञापन 15/2026 (राज्य वन सेवा का विज्ञापन 16/2026 भी पढ़ा): <https://mppsc.mp.gov.in/uploads/files/Advt_State_Service_Exam_2027_Dated_24_12_2026.pdf>
54. CBSE की 2027 की date sheet, 6 नवंबर 2026: <https://www.cbse.gov.in/cbsenew/documents/Datesheet_ClassX%20_XII_2027_Main_06112026.pdf>
55. MP बोर्ड 10वीं और 12वीं का 2027 का कार्यक्रम: <https://mpbse.mp.gov.in/uploads/files/Bse_4723_4724-Time-Table_20271.pdf>
56. CG बोर्ड 10वीं का कार्यक्रम: <https://cgbse.nic.in/Documents/2026/TIME_TABLE_2027.PDF>
57. JEE Advanced 2027: <https://jeeadv.ac.in/>
58. NTA की सभी परीक्षाओं की सूची: <https://nta.gov.in/exams/>

## तथ्य-जाँच (26 दिसंबर 2026)

एक अलग जाँचकर्ता ने मूल स्रोत खुद खोलकर ये दावे मिलाए। "सुधारा गया" वाली बातें ऊपर रिपोर्ट में बदल दी गई हैं।

| दावा | नतीजा | स्रोत और टिप्पणी |
|---|---|---|
| RRB की नई साझा साइट, पुरानी 21 साइटें बंद होंगी | सही | [4] |
| पूर्व रेलवे का भर्ती लिंक ww38.rrcer.com पर | सही | [3] |
| SSC मध्य प्रदेश की साइट पर sscmpr.org के लिंक, जो अब सीमेंट कंपनी का पेज है | सही | [2] में 16 लिंक मिले; पेज का शीर्षक भी सीमेंट कंपनी का है |
| `.gov.in` किसे मिलता है, `.bank.in` का नियम | सही | [5] और RBI का 22 अप्रैल 2025 का circular |
| चार बिहार साइटों का प्रमाणपत्र खत्म | सही, तारीख जोड़ी | certificate खुद पढ़ा; आखिरी जाँच 26 दिसंबर, सुबह 3:50 के आसपास |
| PIB की आठ फर्जी साइट वाली चेतावनियाँ, नाम, फीस, तारीख | सही | [9] के हर संदेश का लिंक खोला |
| "रिजल्ट आज आएगा" वाले दावे का PIB ने खंडन किया | गलत निकला, सुधारा | संदेश अंतिम रिजल्ट में गड़बड़ी के आरोपों पर था [40] |
| PNB के फर्जी नियुक्ति पत्र, 16 दिसंबर 2026; "JG Building Group", मई 2026 | सही | [41][14] |
| UPSC, NTA, MPPSC और JSSC लिंक की छूट देते हैं | सुधारा गया | चारों लिंक लगाने की खबर भी चाहते हैं [15][16][21][22] |
| CTET, JAC, ESIC पहले अनुमति; RRB मना कर सकता है | सही | [23][24][25][27] |
| NTA की सामग्री मुफ्त, श्रेय के साथ, राजचिह्न नहीं | सही | [17] |
| BPSC 72वीं: 17 जनवरी 2027, 12 से 2 बजे, 1189 पद | सही | [46][47] |
| UPSC 2027 कैलेंडर की सब पंक्तियाँ | सही | [42] |
| CMAT: कैलेंडर में 7 फरवरी, पेज पर 11 फरवरी | सही | [34][35] |
| RRB CEN 06/2026 और 07/2026, पटना की दोबारा परीक्षा | सही | [38][43] |
| CBSE, UP, MP और CG बोर्ड 2027 | सही | [36][51][54][55][56] |
| UKSSSC में साल की गलती | सही | [37] |
| MPPSC और CUET PG के फॉर्म की तारीखें, लेट फीस | सही | [53][31]; CUET PG की तारीखें NTA ने संभावित लिखी हैं |
| JEE Advanced 23 मई, GATE रिजल्ट 19 मार्च, OPSC | सही | [57][52][44] |
| RRB CEN 04, 08, 09/2026 और SSC GD की संभावित तारीखें | सही | [48][50][45][49]; नोटिस और SSC का कैलेंडर ब्राउज़र में पढ़े |
| UPSSSC, SSC, DSSSB, नौसेना की नीति | सही | [18][19][20][28][29] |
| Telegram चैनल PIB का अपना है | पक्का नहीं हो सका | PIB के पेज से सीधा लिंक नहीं मिला; रिपोर्ट भी यही कहती है |
| बाकी सब पते चालू हैं (222 में 201) | पक्का नहीं हो सका | गिनती CSV से मिलती है, पर सब दोबारा नहीं खोले |
