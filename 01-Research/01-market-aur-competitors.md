# बाज़ार का नक्शा और मुकाबले वाली वेबसाइटें

*जाँच की तारीख: 26 दिसंबर 2026। ट्रैफिक का हर आँकड़ा किसी बाहरी कंपनी का **अनुमान** है, असली गिनती नहीं। [1], [2] जैसे नंबर सबसे नीचे "स्रोत" की सूची से जुड़े हैं।*

## सीधी बात

1. **"Sarkari Result" नाम पर मुकाबला मत कीजिए।** इस नाम पर दो बड़े समूहों का मुकदमा अभी चल रहा है। इससे मिलते नाम का एक डोमेन अक्टूबर 2026 में पुराने मालिक से लेकर दूसरे पक्ष को देने का आदेश हुआ, और ₹10,000 भी लगाए गए [19][20]। अपना बिल्कुल अलग नाम रखिए।
2. **बाज़ार बहुत बड़ा है, पर मुट्ठी भर साइटों के पास है।** sarkariresult.com पर नवंबर 2026 में करीब 1.13 करोड़ (Semrush) या 1.66 करोड़ (Similarweb) विज़िट का अनुमान है [2][3]। rojgarbihar.com पर उसी महीने करीब 65 हज़ार का अनुमान है [4]।
3. **बड़ी साइटों पर लोग नाम याद करके सीधे आते हैं।** Similarweb के अनुसार sarkariresult.com के करीब 60% विज़िट सीधे (direct) हैं [3]। इसलिए नई साइट को शुरू से WhatsApp, Telegram और YouTube पर अपने लोग बनाने होंगे।
4. **Google पर ऊपर आना कठिन और धीमा है।** Ahrefs के अध्ययन में सब तरह के नए पेजों में से सिर्फ 1.74%, और भरे हुए अंग्रेज़ी पेजों में से 6.11%, एक साल के अंदर Google के पहले 10 नतीजों में पहुँचे [14]। पहले साल कमाई कम रहेगी, यह मानकर चलिए।
5. **जीतने की सबसे अच्छी जगह बिहार है।** यहाँ मुकाबले की साइटें छोटी हैं। हमने 13 बिहार साइटें देखीं, जिनमें से 4 सुस्त, अधूरी या पुरानी दिखीं [1]।
6. **लोगों की सबसे बड़ी शिकायत ज़्यादा ऐड और झूठे alert हैं।** इन्हीं दो बातों पर हमारी साइट तुरंत बेहतर हो सकती है [24]-[29]।
7. **"मेरे लिए कौन-सी भर्ती है" वाला फिल्टर अच्छा मौका है, पर अनोखा नहीं।** दो नई साइटों पर यह आ चुका है [1]। हमें इसे ज़्यादा आसान और हिंदी में बनाना होगा।
8. **ऐसी कुल कितनी वेबसाइटें हैं, इसकी कोई सरकारी या पक्की गिनती नहीं मिली।** हमने 329 डोमेन जाँचे और 123 की पूरी सूची नीचे दी है। "अरबों वेबसाइट" जैसी बात इस क्षेत्र के लिए सही नहीं है।

## 1. हमने क्या जाँचा और क्या मिला

हमने 329 डोमेन (वेबसाइट के पते) एक-एक करके खोले [1]।

| नतीजा | कितने |
|---|---|
| सीधे खुले (HTTP 200, यानी "पेज मिल गया") | 190 |
| 403, ज़्यादातर अपने-आप होने वाली bot-जाँच | 45 |
| बिल्कुल नहीं खुले (बंद, या पता मर चुका) | 74 |
| बाकी (दूसरी जगह भेजना, सर्वर की गड़बड़ी आदि) | 20 |

403 वाली 17 साइटें हमने सामान्य browser में खोलकर देखीं और सब चालू थीं।

**जिन 154 साइटों का असली पेज पढ़ा जा सका, वे किससे बनी हैं:**

| किससे बनी | कितनी | मतलब |
|---|---|---|
| WordPress | 76 | तैयार सॉफ्टवेयर, जिसमें plugin जोड़कर साइट बनती है |
| Blogger | 17 | Google की मुफ्त ब्लॉग सेवा |
| Next.js | 14 | आधुनिक JavaScript कोड |
| Drupal | 3 | WordPress जैसा दूसरा सॉफ्टवेयर |
| अपना कोड, या साफ पता नहीं चला | 44 | |

- 154 में से 105 पर Google AdSense (Google की विज्ञापन सेवा) का कोड मिला।
- 79 साइटों की ads.txt फाइल में सिर्फ एक लाइन है। **ads.txt** वह छोटी फाइल है जिसमें लिखा होता है कि आपकी साइट पर विज्ञापन कौन बेच सकता है। एक लाइन का मतलब आम तौर पर सिर्फ AdSense है।
- 28 साइटों की ads.txt में 300 से ज़्यादा लाइनें हैं। ये कई विज्ञापन कंपनियों के साथ काम करती हैं।

**इससे सीख:** छोटी साइटें ज़्यादातर WordPress और AdSense पर हैं। बिना WordPress वाली हल्की साइट में हैक होने के रास्ते कम रहते हैं, क्योंकि उसमें plugin और खुला login पेज होता ही नहीं।

### छोड़े हुए डोमेन की चेतावनी

- जाँच में 5 पुराने job डोमेन अब सट्टे या slot-game की साइटों पर जाते मिले: exambaaz.com, mpjobalert.in, haryanaalert.in, wbjobs.in और govinfo.me [1]। **इन्हें खोलिए मत।**
- jobbihar.in, biharvacancy.com, thesarkariresult.com, mprojgar.com जैसे कई डोमेन expired, parked (खाली पड़े) या बिकाऊ मिले [1]।
- यानी एक बार डोमेन का नवीनीकरण छूटा, तो आपका नाम और भरोसा किसी और के हाथ जा सकता है।

## 2. ट्रैफिक कितना है

**विज़िट** का मतलब है एक बार साइट पर आना। एक आदमी महीने में कई विज़िट कर सकता है।

### Semrush का अनुमान, नवंबर 2026

| साइट | कुल विज़िट (अनुमान) | किस तरह की |
|---|---|---|
| testbook.com | 2.60 करोड़ | mock test कंपनी |
| sarkariresult.com | 1.13 करोड़ | job पोर्टल |
| adda247.com | 94.8 लाख | online coaching |
| freejobalert.com | 73.8 लाख | job पोर्टल |
| jagranjosh.com | 61.3 लाख | अख़बार समूह |
| resultbharat.com | 17.6 लाख | job पोर्टल |
| rojgarresult.com | 16.6 लाख | job पोर्टल |
| sarkariexam.com | 15.6 लाख | job पोर्टल |
| govtjobsalert.in | 8.6 लाख | job पोर्टल |
| haryanajobs.in | 4.2 लाख | राज्य पोर्टल |
| biharhelp.in | 2.1 लाख | बिहार |
| rojgarbihar.com | 65 हज़ार | बिहार |
| biharjobportal.com | 50 हज़ार | बिहार |

हर संख्या उस साइट के अपने Semrush पेज से है [2][4][5]। छोटी साइटों का Semrush पेज अक्सर मिला ही नहीं।

### अनुमान आपस में कितने अलग हैं

| साइट | कंपनी और महीना | क्या मापा | अनुमान |
|---|---|---|---|
| sarkariresult.com | Semrush, नवंबर 2026 | कुल विज़िट | 1.13 करोड़ [2] |
| sarkariresult.com | Similarweb, नवंबर 2026 | कुल विज़िट | 1.66 करोड़ [3] |
| sarkariresult.com | Ahrefs, दिसंबर 2026 | सिर्फ Google से | 79 लाख [6] |
| freejobalert.com | Semrush, नवंबर 2026 | कुल विज़िट | 73.8 लाख [2] |
| freejobalert.com | Similarweb, नवंबर 2026 | कुल विज़िट | 89 लाख [7] |

**ये आँकड़े पक्के क्यों नहीं हैं:** ये कंपनियाँ साइट का असली मीटर नहीं देखतीं। वे कुछ लोगों के नमूने और Google की स्थिति से हिसाब लगाती हैं।

- 86 साइटों के एक वैज्ञानिक अध्ययन (2022) में Similarweb का कुल विज़िट अनुमान Google Analytics (साइट के अपने मीटर) से औसतन 19.4% कम निकला। साइटों का ऊपर-नीचे क्रम मोटे तौर पर सही था [11]।
- OWOX के अध्ययन (787 साइटें, जनवरी 2020) में "नौकरी और शिक्षा" वाली साइटों पर Semrush का फर्क 113% निकला [12]। ये साइटें ऑस्ट्रेलिया, कनाडा, अमेरिका, ब्रिटेन और जर्मनी की थीं, भारत की नहीं, और सब पर महीने में 1 लाख से ज़्यादा लोग आते थे।
- 1,787 ऑनलाइन दुकानों के अध्ययन में Similarweb ने उल्टा करीब 94% ज़्यादा बताया, और छोटी साइटों पर गलती सबसे बड़ी थी [13]।

**इसलिए:** इन आँकड़ों से सिर्फ यह देखिए कि कौन बड़ा है और कौन छोटा। इनसे कमाई का हिसाब मत लगाइए।

### sarkariresult.com का उतार-चढ़ाव

Semrush के पुराने पेजों की archive (सहेजी हुई) copies से यह तस्वीर बनती है:

| महीना | विज़िट (Semrush अनुमान) |
|---|---|
| फरवरी 2024 | 8.11 करोड़ [8] |
| मार्च 2024 | 6.72 करोड़ [8] |
| अप्रैल 2024 | 4.68 करोड़ [8] |
| जनवरी 2025 | 5.66 करोड़ [9] |
| मार्च 2025 | 8.72 करोड़ [9] |
| अगस्त 2025 | 30 लाख [10] |
| नवंबर 2025 | 11 लाख [10] |
| सितंबर 2026 | 1.34 करोड़ [2] |
| नवंबर 2026 | 1.13 करोड़ [2] |

2025 के बीच में ट्रैफिक लगभग खत्म हो गया। समय उस अदालती रोक से मेल खाता है जो जून 2025 में लगी और जनवरी 2026 में सुप्रीम कोर्ट ने रोक दी (भाग 6)। यह हमारा अंदाज़ा है, साबित बात नहीं।

**सीख:** एक नाम का झगड़ा देश की सबसे बड़ी साइट को भी गिरा सकता है।

## 3. कौन-से महीने में भीड़ होती है

- ऊपर की तालिका में 2024 और 2025, दोनों साल फरवरी-मार्च सबसे ऊँचे हैं [8][9]। यह एक ही साइट का अनुमान है।
- बिहार बोर्ड का मैट्रिक रिज़ल्ट 2026 में 29 मार्च को आया। परीक्षा 17 से 25 फरवरी तक थी और 15,12,687 छात्र बैठे थे [30]।
- ख़बरों के अनुसार SSC का tentative (संभावित) calendar मई 2026 से मार्च 2027 तक का है, और GD Constable परीक्षा जनवरी से मार्च 2027 में रखी गई है। आखिरी तारीख ssc.gov.in पर देखिए [31]।

| समय | क्या तैयार रखें |
|---|---|
| जनवरी-फरवरी | बोर्ड admit card, model paper, SSC GD की परीक्षा तारीख |
| मार्च-अप्रैल | बोर्ड रिज़ल्ट, scholarship, अगली कक्षा का admission |
| मई-जुलाई | कॉलेज admission, ITI/Polytechnic, SSC के नए फॉर्म |
| अगस्त-दिसंबर | SSC/रेलवे/बैंक की परीक्षा, answer key और रिज़ल्ट |

यह तालिका हमारी योजना है। असली तारीखें हर साल सरकारी calendar से भरनी होंगी।

**सुझाव:** बोर्ड रिज़ल्ट वाला पेज फरवरी में ही बना दीजिए। रिज़ल्ट वाले दिन बनाया पेज Google में देर से दिख सकता है।

## 4. लोग कहाँ से आते हैं

| साइट | सबसे बड़ा रास्ता | दूसरा | स्रोत |
|---|---|---|---|
| sarkariresult.com | सीधे, 60.24% | Google जैसी खोज | Similarweb, नवंबर 2026 [3] |
| sarkariresult.com (desktop) | सीधे, 35.79% | google.com, 18.81% | Semrush, नवंबर 2026 [2] |
| govtjobsalert.in (desktop) | सीधे, 53.93% | Telegram web, 7.55% | Semrush, नवंबर 2026 [5] |
| haryanajobs.in (desktop) | सीधे, 50.42% | WhatsApp web, 6.33% | Semrush, नवंबर 2026 [5] |
| resultbharat.com (desktop) | Google खोज, 35.08% | सीधे, 21.99% | Semrush, नवंबर 2026 [5] |
| rojgarbihar.com (desktop) | Google खोज, 42.43% | सीधे, 28.62% | Semrush, नवंबर 2026 [4] |

**सावधानी:** Semrush की मुफ्त पंक्तियाँ सिर्फ desktop (कंप्यूटर) की हैं। rojgarbihar.com पर करीब 82% लोग मोबाइल से आते हैं [4], इसलिए उसकी पंक्ति बाकी करीब 18% लोगों की ही तस्वीर है।

तीन बड़ी बातें:

1. **"सीधे" में बहुत कुछ छिपा है।** app या WhatsApp से खुला लिंक भी अक्सर "सीधे" में गिना जाता है।
2. **अपना नाम ही सबसे बड़ी संपत्ति है।** Semrush के अनुसार rojgarbihar.com के Google ट्रैफिक का करीब 43% सिर्फ "rojgar bihar" लिखने से आता है [4]। marugujarat.in में यह हिस्सा करीब 87% है [5]।
3. **लोग सरकारी लिंक के लिए आते हैं।** sarkariresult.com से निकलकर लोग सबसे ज़्यादा rrbapply.gov.in और up.nic.in पर जाते हैं [2]। rojgarbihar.com से bihar.gov.in पर [4]। यह भी सिर्फ desktop का हिस्सा है। इसलिए सरकारी लिंक पोस्ट में सबसे ऊपर होना चाहिए।

**मोबाइल:** rojgarbihar.com पर करीब 82% और biharhelp.in पर करीब 76% लोग मोबाइल से आते हैं (Semrush, नवंबर 2026) [4][5]। हमारी साइट पहले मोबाइल के लिए बनेगी।

**छोटी साइट के लिए अच्छी खबर:** biharhelp.in को "naps" और "otet admit card" जैसे खास शब्दों से भी Google ट्रैफिक मिलता है [5]। यानी एक भर्ती या एक परीक्षा के नाम पर छोटी साइट ऊपर आ सकती है।

## 5. साइट के अलावा बड़ी साइटें क्या चलाती हैं

26 दिसंबर 2026 को सार्वजनिक पेजों पर दिखी गिनती [1][23]:

| साइट | WhatsApp channel | Telegram | YouTube | Android app |
|---|---|---|---|---|
| sarkariresult.com | 58 लाख | 14.9 लाख | 2.65 लाख | 50 लाख+ install |
| govtjobsalert.in | 16 लाख | 2.03 लाख | 13.6 हज़ार | नहीं देखा |
| freejobalert.com | 3.56 लाख | 2.66 लाख | 14.4 हज़ार | 10 लाख+ install |
| rojgarresult.com | 1.89 लाख | 1.49 लाख | 8.77 लाख | नहीं देखा |
| indgovtjobs.in | 2.04 लाख | 89 हज़ार | नहीं देखा | नहीं देखा |
| biharjobportal.com | 70 हज़ार | 89 हज़ार | 11.7 हज़ार | नहीं देखा |
| rojgarbihar.com | 11 हज़ार | नहीं देखा | 4.3 लाख | नहीं देखा |
| biharhelp.in | नहीं देखा | नहीं देखा | 5.23 लाख | 1 लाख+ install |

**बिहार की दो बड़ी साइटों की ताकत YouTube है, Google नहीं।** rojgarbihar.com के YouTube पर 4.3 लाख लोग हैं, पर साइट पर महीने में करीब 65 हज़ार विज़िट का ही अनुमान है।

**दूसरी सुविधाएँ जो मिलीं [1]:**

| सुविधा | कहाँ मिली |
|---|---|
| फोटो/signature छोटा करने का tool | freejobalert, sarkariexam, sarkariresult.app, mysarkarinaukri, uttarakhandjobs |
| उम्र निकालने का tool | sarkariexam, sarkariresult.app, resultbharat, biharhelp, sarkarinateeja |
| PDF tools | freejobalert, sarkariexam, sarkariresultportal |
| CV/resume बनाना | sarkariexam, mysarkarinaukri |
| mock test या quiz | freejobalert, mysarkarinaukri, uttarakhandjobs |
| rank predictor (अनुमानित rank) | freejobalert |
| योग्यता से भर्ती छाँटना (eligibility finder) | uttarakhandjobs, sarkarinateeja |
| पसंद की भर्ती save करना | uttarakhandjobs |

uttarakhandjobs.in का डोमेन जून 2025 का और sarkarinateeja.com का 12 नवंबर 2026 का है [21]। यानी नई साइटें तेज़ी से अच्छी सुविधाएँ ला रही हैं। देर करने से मौका छोटा होगा।

## 6. sarkariresult.com किसकी है और झगड़ा क्या है

### जो अदालत के कागज़ों में है

- डोमेन sarkariresult.com 1 जनवरी 2012 को लिया गया था [21]। मुकदमे में मालिक पक्ष ने कहा कि साइट 21 जून 2012 को शुरू हुई [16]।
- दिल्ली हाई कोर्ट के जुलाई 2025 के आदेश में LMC Computers नाम की पारिवारिक partnership firm का यह कथन दर्ज है कि साइट वही चलाती है। उसी कथन में **rojgarresult.com** भी इसी firm की साइट बताई गई है [17]। यह मुकदमा करने वाले पक्ष की बात है, अदालत का फैसला नहीं।
- दूसरा पक्ष वाराणसी की I Think Apps कंपनी है, जो **sarkariexam.com** चलाती है। sarkariresult.com.cm और sarkariresulttools.net भी इसी से जुड़ी बताई गई हैं [17]।

यानी जो चार-पाँच नाम अलग-अलग दिखते हैं, उनमें से कई दो ही समूहों के हैं।

### क्या-क्या हुआ

| कब | क्या हुआ |
|---|---|
| जुलाई 2022 | दिल्ली हाई कोर्ट ने sarkariresult.info जैसे मिलते नाम पर अंतरिम रोक लगाई। शिकायत में बनावट (layout) की नकल का आरोप भी था [16] |
| जून 2025 | वाराणसी की अदालत ने sarkariresult.com वाले पक्ष को ही यह नाम इस्तेमाल करने से अस्थायी रूप से रोका [18] |
| सितंबर 2025 | इलाहाबाद हाई कोर्ट ने वह रोक बनाए रखी [18] |
| जनवरी 2026 | सुप्रीम कोर्ट ने दोनों आदेशों पर रोक लगाई [19] |
| अक्टूबर 2026 | इलाहाबाद हाई कोर्ट ने कहा कि पहले यह तय हो कि मुकदमा किस अदालत में चलेगा। **मामला अब भी खुला है** [19] |
| अक्टूबर 2026 | डोमेन विवाद में sarkariresult.in को I Think Apps को देने का आदेश हुआ और पुराने मालिक पर ₹10,000 लगे [20] |

2022 और 2025 के आदेशों में अलग-अलग पक्ष को राहत मिली थी। इसलिए "असली मालिक कौन" का अंतिम जवाब अभी नहीं है।

### मिलते-जुलते नाम वाली साइटें

- sarkariresult.app, .study, .com.de, .com.ai, sarkariresultfuture.com और sarkariresults.org.in जैसे कई नाम चालू मिले [1]। sarkariresults.org.in खुद LMC Computers की बताई गई है [17]।
- sarkariresults.info, sarkariresult.net, sarkari-resultt.com और sarkariresulter.com बंद मिले [1]।
- **sarkariresult.com.cm का सबक:** Ahrefs के अनुसार दिसंबर 2026 में इसे Google से 3.75 करोड़ विज़िट मिले [15]। फिर भी 26 दिसंबर की रात हमारी पहली जाँच में यह पता खुला ही नहीं, क्योंकि पूरे .com.cm के name server (पता बताने वाली मशीनें) जवाब नहीं दे रहे थे [22]। उसी रात 3:33 बजे तक यह फिर खुलने लगा। यानी खराबी थोड़ी देर की थी, पर ऐसी खराबी में साइट का मालिक खुद कुछ नहीं कर सकता। इसलिए .in या .com ही लीजिए।
- **हमशक्ल नाम छिन भी सकता है:** I Think Apps ने डोमेन वाले मामले में बताया कि वाराणसी की अदालत ने 22 दिसंबर 2025 को sarkariresultem.in, sarkariresult.com.im, sarkari-resultt.com और sarkariresulter.com पर भी रोक लगाई। वह मुकदमा Google LLC के नाम से है [20]। मूल आदेश हमने नहीं देखा।
- पुदुचेरी सरकार की एक साइट पर किसी ने form के रास्ते "Sarkari Result" वाली spam PDF चढ़ा रखी है [32]। इससे दो बातें दिखती हैं। यह keyword spam से भरा है, और फाइल upload वाला form खतरनाक होता है। **हमारी साइट पर जनता के लिए upload form नहीं होगा।**

### कमाई के पुराने आँकड़े

दिल्ली के मुकदमे में sarkariresult.com के पक्ष ने अपनी विज्ञापन कमाई 2018-19 में करीब ₹5.09 करोड़ और 2019-20 में करीब ₹4.19 करोड़ बताई थी [16]।

इसे अपना लक्ष्य मत मानिए:
- यह उनका अपना दावा है और 6-7 साल पुराना है।
- तब उन्होंने जनवरी 2018 से सितंबर 2020 के बीच 210 करोड़ से ज़्यादा visitors का दावा किया था [16]।
- दूसरे पक्ष के आँकड़े भी एक जैसे नहीं हैं। 2017-18 की कमाई एक कागज़ में ₹8.90 करोड़ और दूसरे में ₹1.12 करोड़ लिखी है [18][20]।
- उसी दूसरे पक्ष (sarkariexam.com वाले) ने नए सालों की कमाई बहुत कम बताई है: 2023-24 में करीब ₹65.7 लाख और 20 मार्च 2025 तक 2024-25 में करीब ₹51.4 लाख [20]। यह भी उनका अपना दावा है। हिसाब report 03 के सेक्शन 8 में है।

## 7. लोग किस बात से परेशान हैं

ये बातें Google Play पर app के नीचे लिखे reviews से ली गई हैं। ये कुछ लोगों की राय हैं, पूरा survey नहीं। सब नई भी नहीं हैं: sarkariexam.com वाले app की झूठे alert वाली शिकायत अक्टूबर 2022 की है और job save करने की एक माँग जून 2022 की।

| App | Rating | शिकायत या माँग |
|---|---|---|
| Sarkari Result (sarkariresult.com) | 4.2 | लेख के बीच ऐड और ऐड देखने की मजबूरी। लोग job save करना और UPSC/SSC/राज्य अलग-अलग चाहते हैं [24] |
| Sarkari Result (sarkariexam.com) | 4.5 | रिज़ल्ट आए बिना ही "रिज़ल्ट आ गया" जैसा alert। job save करने की माँग [25] |
| FreeJobAlert | 3.6 | ऐड पूरी स्क्रीन ढक लेते हैं। सिर्फ अपनी पढ़ाई वाली भर्ती का alert चाहिए [26] |
| Sarkari Job Find | 4.2 | ऐड देखने पर भी ताला नहीं खुलता [27] |
| MahaBharti | 2.5 | बहुत ज़्यादा ऐड [28] |
| Fast Job Searchers | 4.2 | बोर्ड के हिसाब से छाँटने और बेहतर खोज की माँग [29] |

हमारी अपनी जाँच में भी ये कमियाँ दिखीं [1]:
- sarkariresult.com की एक पोस्ट में परीक्षा की तारीख फॉर्म भरने की तारीख से पहले की लिखी थी।
- rojgarbihar.com की एक पोस्ट में फॉर्म और नोटिस के बटन WhatsApp से जुड़ने को कह रहे थे।
- दोनों पर यह नहीं दिखा कि जानकारी किस सरकारी कागज़ से आई और कब जाँची गई।
- sarkariexam.com वाला app अपने Play पेज पर लिखता है कि वह accessibility service की अनुमति लेता है [25]। यह बहुत ताकतवर अनुमति है: ऐसा app screen पर लिखी चीज़ें पढ़ सकता है। भर्ती की सूचना के लिए इसकी ज़रूरत नहीं। हम कभी app बनाएँ तो ऐसी कोई अनुमति न माँगें।

**भरोसे की ज़रूरत बढ़ रही है।** PIB Fact Check ने फर्ज़ी भर्ती नोटिस और वेबसाइटों से सावधान किया है। उसकी सलाह है कि जानकारी सरकारी साइट से मिलाइए और पैसे माँगने वालों से बचिए [33]।

## 8. Google पर ऊपर आना कितना कठिन है

- Ahrefs के 2025 के अध्ययन में 10 लाख नए पतों में से सिर्फ 1.74% एक साल में पहले 10 नतीजों में आए। खाली पेज हटाकर सिर्फ अंग्रेज़ी पेज गिने तो 6.11% निकले, और Ahrefs इसी को ज़्यादा सही पैमाना मानता है। हिंदी का अलग आँकड़ा नहीं है [14]। पहले 10 में से 72.9% पेज 3 साल से ज़्यादा पुराने थे [14]।
- उसी अध्ययन में जो पेज ऊपर पहुँचे, उनमें से 40.82% एक महीने के अंदर पहुँच गए [14]। यानी सही विषय पर नई साइट भी जल्दी दिख सकती है।
- Google ने नवंबर और दिसंबर 2026 में दो बड़े core update (रैंकिंग के नियमों में बदलाव) और एक spam update किया। दिसंबर वाला core update 2 से 18 दिसंबर तक चला। 16 दिसंबर को सिर्फ यह घोषणा हुई कि अगला core update जनवरी 2027 में आएगा; 26 दिसंबर तक वह शुरू नहीं हुआ था [34]। हर update में रैंक ऊपर-नीचे हो सकती है।
- "sarkari result" शब्द की महीने की खोज करीब 8.6 करोड़ (Ahrefs) या 10.1 करोड़ (Semrush) बताई जाती है [2][6]। पर यह नाम वाली खोज है। लोग एक खास साइट ढूँढ रहे होते हैं, इसलिए यह हमारे काम की नहीं।

| किस पर कोशिश करें | कितना कठिन | क्यों |
|---|---|---|
| "sarkari result", "free job alert" | लगभग असंभव | दूसरों के नाम हैं, मुकदमे का खतरा भी |
| "SSC CGL result" जैसी बड़ी परीक्षा | बहुत कठिन | सरकारी साइट, अख़बार और coaching कंपनियाँ सामने हैं |
| "BPSC / BSSC / बिहार पुलिस" की भर्ती | कठिन, पर संभव | कम साइटें गहराई से लिखती हैं |
| एक जिला, एक विभाग या एक यूनिवर्सिटी की भर्ती | सबसे आसान | मुकाबला कम, ज़रूरत सीधी |
| अपना नाम | आपके हाथ में | WhatsApp, YouTube से लोग नाम याद करते हैं |

"कितना कठिन" वाला खाना हमारा आकलन है, किसी tool का score नहीं।

## 9. नई साइट कहाँ जीत सकती है

| खाली जगह | सबूत | हम क्या करें |
|---|---|---|
| बिहार पर गहरा काम | सबसे बड़ी बिहार साइटें भी 50 हज़ार से 2.1 लाख विज़िट के अनुमान पर हैं [4][5] | बोर्ड, आयोग, जिला और यूनिवर्सिटी के अलग पेज |
| सही तारीख | बड़ी साइट पर भी तारीख की गलती मिली [1] | admin panel गलत तारीख छापने ही न दे |
| साफ स्रोत | दोनों साइटों पर स्रोत और जाँच की तारीख नहीं दिखी [1] | हर पोस्ट पर सरकारी लिंक और "कब जाँचा" |
| आसान हिंदी | ज़्यादातर बड़ी साइटों का होम पेज अंग्रेज़ी में है [1] | शीर्षक हिंदी + English, जानकारी सरल हिंदी में |
| कम ऐड | लगभग हर app पर यही शिकायत [24]-[28] | पूरी स्क्रीन वाला ऐड कभी नहीं |
| सही alert | झूठे alert की शिकायत [25] | सरकारी लिंक चालू होने पर ही "जारी" लिखें |
| अपनी योग्यता की भर्ती | दो नई साइटों पर ही मिला [1] | उम्र, पढ़ाई, राज्य, category से छाँटना |
| बिना login के save | बहुत लोगों की माँग [24][25] | जानकारी सिर्फ उसी के फोन में रहे |

**ईमानदार बात:** इनमें से कोई चीज़ अकेली जीत नहीं दिलाएगी। sarkariresult.com 14 साल से ज़्यादा और rojgarbihar.com 5 साल से ज़्यादा पुराने डोमेन पर हैं [21]। रोज़ सही और समय पर पोस्ट करना ही असली मुकाबला है।

## 10. 123 साइटों की पूरी सूची

सूची लंबी है। इसके बाद सुझाव वाला भाग है।

- **HTTP:** 200 = सीधे खुली। "403 → browser में खुली" = जाँच वाले program को रोका, पर सामान्य browser में चालू थी। "403 (bot-जाँच)" = जवाब आया, पर अंदर का पेज नहीं देखा।
- **डोमेन कब लिया:** सार्वजनिक registry (RDAP) में दर्ज साल। यह साइट शुरू होने का साल हो, ज़रूरी नहीं।
- **ट्रैफिक:** S = Semrush, कुल विज़िट, नवंबर 2026। A = Ahrefs, सिर्फ खोज से, दिसंबर 2026। "नहीं मिला" = हमें सार्वजनिक अनुमान नहीं मिला।
- **ads.txt** के आगे की संख्या उस फाइल की लाइनें हैं।
- भाषा होम पेज के शब्दों से देखी गई है। अंदर की पोस्ट अलग हो सकती हैं।

#### राष्ट्रीय: "Sarkari Result / Rojgar Result" नाम वाले

| # | डोमेन | HTTP | डोमेन कब लिया | फोकस | भाषा | किससे बनी | विज्ञापन | ट्रैफिक अनुमान | एक अलग बात |
|---|---|---|---|---|---|---|---|---|---|
| 1 | sarkariresult.com | 200 | 2012 | पूरा भारत, UP की ओर झुकाव | English | WordPress (GeneratePress) | AdSense, ads.txt 1028 | S: 1.13 करोड़; A: 79.0 लाख | WhatsApp चैनल पर 58 लाख followers; सबसे जाना-पहचाना नाम |
| 2 | sarkariexam.com | 403 → browser में खुली | 2009 | पूरा भारत, UP ज़्यादा | English | browser जाँच के पीछे | ads.txt 1 | S: 15.6 लाख; A: 17.0 लाख | 2009 से; image resizer, CV maker जैसे 8+ tools; sarkariresult.com के साथ ट्रेडमार्क मुकदमा |
| 3 | rojgarresult.com | 200 | 2014 | पूरा भारत, UP ज़्यादा | English | WordPress (GeneratePress) | AdSense, ads.txt 1 | S: 16.6 लाख | अदालत के रिकॉर्ड के अनुसार sarkariresult.com वाले परिवार की ही दूसरी साइट |
| 4 | sarkariresults.org.in | 200 | 2016 | PDF और नोटिस | English | अपना कोड / साफ नहीं | AdSense, ads.txt 1 | नहीं मिला | उसी परिवार की साइट; sarkariresult.com को ट्रैफिक भेजती है |
| 5 | sarkariresultportal.com | 200 | 2013 | PDF tools | English | Next.js | AdSense, ads.txt 1 | नहीं मिला | उसी परिवार की साइट; PDF/फोटो tools |
| 6 | sarkariresulttools.net | 200 | 2023 | फोटो/PDF tools | English | WordPress | AdSense, ads.txt 1 | S: 1.1 लाख | sarkariexam.com वाली कंपनी की tools साइट |
| 7 | sarkariresult.app | 200 | 2019 | पूरा भारत | English | WordPress (GeneratePress) | AdSense, ads.txt 683 | S: 2.0 लाख | WhatsApp पर 4.5 लाख followers, age calculator, image resizer |
| 8 | sarkarialert.net | 200 | 2019 | पूरा भारत | English | WordPress (GeneratePress) | AdSense, ads.txt 1 | नहीं मिला | होम पेज पर लंबे लेख; Telegram 22 हज़ार |
| 9 | sarkariresultfuture.com | 200 | 2025 | पूरा भारत | English | WordPress (GeneratePress) | AdSense, ads.txt 1 | S: 66 हज़ार | मिलता-जुलता नाम, छोटा होम पेज |
| 10 | sarkariresult.study | 200 | 2020 | पूरा भारत | English | अपना कोड / साफ नहीं | AdSense, ads.txt 1 | नहीं मिला | मिलता-जुलता नाम, custom HTML |
| 11 | sarkariresult.com.ai | 200 | 2025 | पूरा भारत | हिंदी + English | WordPress | ads.txt 1 | नहीं मिला | नाम बदलकर jobmarg.in पर भेजती है |
| 12 | sarkariresult.com.de | 403 → browser में खुली | ? | पूरा भारत | English | browser जाँच के पीछे | कोड नहीं देख सका | नहीं मिला | मिलता-जुलता नाम, .com.de जैसे अनजान पते पर |
| 13 | sarkariupdate.com | 200 | 2015 | पूरा भारत | English | WordPress | AdSense | नहीं मिला | 2022 के दिल्ली हाई कोर्ट आदेश में प्रतिवादी पक्ष की साइट बताई गई; title में अब भी 2022-23 |
| 14 | rojgarresult.info | 403 → browser में खुली | 2026 | पूरा भारत | English | browser जाँच के पीछे | कोड नहीं देख सका | नहीं मिला | मिलता-जुलता नाम |

#### राष्ट्रीय: अपने नाम वाले पोर्टल

| # | डोमेन | HTTP | डोमेन कब लिया | फोकस | भाषा | किससे बनी | विज्ञापन | ट्रैफिक अनुमान | एक अलग बात |
|---|---|---|---|---|---|---|---|---|---|
| 15 | freejobalert.com | 200 | 2010 | पूरा भारत, सब राज्य | English | अपना कोड / साफ नहीं | AdSense, ads.txt 810 | S: 73.8 लाख; A: 25.0 लाख | फ्री mock test, rank predictor, image/PDF tools; Similarweb के अनुसार 51-200 कर्मचारी |
| 16 | resultbharat.com | 200 | 2017 | पूरा भारत, UP/बिहार | English | अपना कोड / साफ नहीं | AdSense, ads.txt 1 | S: 17.6 लाख; A: 22.0 लाख | हल्का custom HTML, age calculator; WhatsApp 79 हज़ार |
| 17 | sarkarinetwork.com | 403 → browser में खुली | 2018 | पूरा भारत | English | browser जाँच के पीछे | कोड नहीं देख सका | S: 9.0 लाख | हर अपडेट पर तारीख के साथ घंटा-मिनट दिखाती है |
| 18 | sarkarijobfind.com | 200 | 2017 | पूरा भारत | English | WordPress (Astra) | AdSense, ads.txt 1 | S: 8.5 लाख | app + अलग test-series app; Telegram 54 हज़ार |
| 19 | govtjobsalert.in | 200 | 2017 | पूरा भारत, राज्यवार | English | WordPress (GeneratePress) | AdSense, ads.txt 2 | S: 8.6 लाख | WhatsApp 16 लाख + Telegram 2 लाख; Google पर बहुत कम निर्भर |
| 20 | indgovtjobs.in | 200 | 2013 | पूरा भारत, राज्यवार | English | Blogger | AdSense, ads.txt 561 | नहीं मिला | Blogger पर चलती बड़ी साइट; WhatsApp 2 लाख |
| 21 | fastjobsearchers.com | 200 | 2017 | पूरा भारत | English | अपना कोड / साफ नहीं | AdSense, ads.txt 1 | नहीं मिला | app में smart filter की माँग खुद users ने की |
| 22 | fastjob.in | 200 | 2025 | पूरा भारत | English | WordPress (GeneratePress) | AdSense, ads.txt 1 | नहीं मिला | 2025 का नया डोमेन; push notification |
| 23 | sarkarijob.com | 200 | 2007 | पूरा भारत, राज्यवार | English | WordPress | AdSense, ads.txt 1 | नहीं मिला | 2007 का डोमेन, नया बना; app सिर्फ 100+ install |
| 24 | sarkarijobs.com | 403 → browser में खुली | 2007 | पूरा भारत, राज्यों के subdomain | English | browser जाँच के पीछे | कोड नहीं देख सका | नहीं मिला | up. / mp. जैसे राज्यवार subdomain |
| 25 | sarkarinaukri.com | 200 | 2005 | पूरा भारत | English | WordPress | नहीं दिखा | नहीं मिला | 2005 का डोमेन, सबसे पुराने नामों में |
| 26 | mysarkarinaukri.com | 200 | 2009 | पूरा भारत | English | अपना कोड / साफ नहीं | AdSense, ads.txt 1 | S: 2.0 लाख | राज्यवार/योग्यतावार पेज, mock test, resume tool |
| 27 | sarkarinaukriblog.com | 200 | 2009 | पूरा भारत | English | Blogger | AdSense, ads.txt 1 | नहीं मिला | Blogger पर, 2009 से |
| 28 | sarkari-naukri.in | 200 | 2010 | पूरा भारत | English, थोड़ी हिंदी | WordPress | AdSense, ads.txt 1 | नहीं मिला | आधिकारिक नोटिस से जाँचा का दावा |
| 29 | indiasarkarinaukri.com | 200 | 2022 | पूरा भारत | English | Next.js | AdSense, ads.txt 1 | नहीं मिला | तेज़ Next.js साइट, राज्यवार jobs + admission, app |
| 30 | jobyaari.com | 200 | 2023 | पूरा भारत | English | अपना कोड / साफ नहीं | AdSense, ads.txt 1 | नहीं मिला | 2023 में बनी, custom साइट; WhatsApp 14 हज़ार |
| 31 | projobalert.com | 200 | 2025 | पूरा भारत | English | अपना कोड / साफ नहीं | नहीं दिखा | नहीं मिला | योग्यता और राज्य के अलग पेज; 2025 का डोमेन |
| 32 | sarkarinateeja.com | 200 | 2026 | पूरा भारत | English | Next.js | नहीं दिखा | नहीं मिला | नवंबर 2026 में बनी; eligibility finder, deadline countdown, A4 print पेज |
| 33 | centralstatejobs.in | 200 | 2025 | केंद्र + राज्य | English | अपना कोड / साफ नहीं | AdSense, ads.txt 1 | नहीं मिला | नवंबर 2025 का डोमेन, custom साइट |
| 34 | jobalertshub.com | 200 | 2017 | सरकारी + IT | English | WordPress | AdSense, ads.txt 1 | नहीं मिला | push notification |
| 35 | rojgarlive.com | 200 | 2015 | पूरा भारत | English | अपना कोड / साफ नहीं | AdSense, ads.txt 1328 | नहीं मिला | ads.txt में बहुत सारी विज्ञापन कंपनियाँ |
| 36 | govtjobguru.in | 200 | 2017 | पूरा भारत | English | WordPress (GeneratePress) | AdSense, ads.txt 1 | नहीं मिला | WordPress, Truepush notification |
| 37 | govtjobs.co.in | 200 | 2008 | पूरा भारत | English | WordPress | AdSense, ads.txt 68 | नहीं मिला | सादी सूची |
| 38 | govtjobsportal.in | 200 | 2013 | पूरा भारत | English | Blogger | AdSense, ads.txt 1 | नहीं मिला | Blogger पर |
| 39 | govtresultinfo.com | 200 | 2025 | पूरा भारत | English | WordPress (GeneratePress) | AdSense, ads.txt 1 | नहीं मिला | छोटी WordPress साइट |
| 40 | bharatjobresult.com | 200 | 2021 | पूरा भारत | English + हिंदी | WordPress (Astra) | AdSense, ads.txt 1 | नहीं मिला | jobs के साथ scholarship; tools app |
| 41 | allgovernmentjobs.in | 200 | 2015 | पूरा भारत | English | अपना कोड / साफ नहीं | AdSense, ads.txt 353 | नहीं मिला | exam forum और SMS alert |
| 42 | recruitment.guru | 200 | 2023 | केंद्र + राज्य | English | अपना कोड / साफ नहीं | AdSense, ads.txt 361 | नहीं मिला | WhatsApp/Telegram + push notification |
| 43 | recruitmentresult.com | 200 | 2012 | पूरा भारत | हिंदी + English | WordPress (Astra) | AdSense, ads.txt 347 | नहीं मिला | syllabus और result पर ज़ोर |
| 44 | jobsgyan.in | 200 | 2019 | पूरा भारत | English | WordPress | AdSense, ads.txt 1 | नहीं मिला | WordPress news थीम, OneSignal push |
| 45 | sarkariprep.in | 200 | 2021 | पूरा भारत | English | Blogger | AdSense, ads.txt 1 | नहीं मिला | Blogger पर, अपना app |
| 46 | sarkariujala.com | 403 → browser में खुली | 2019 | पूरा भारत, UP | English | browser जाँच के पीछे | कोड नहीं देख सका | नहीं मिला | sarkariresult जैसी box बनावट |
| 47 | sarkaridisha.com | 403 → browser में खुली | 2015 | पूरा भारत | English + हिंदी | browser जाँच के पीछे | कोड नहीं देख सका | नहीं मिला | सबसे तेज़ के दावे वाली सादी सूची |
| 48 | helpstudentpoint.com | 200 | 2016 | शिक्षा + करियर | हिंदी + English | WordPress (GeneratePress) | AdSense, ads.txt 4 | नहीं मिला | scholarship/admission ज़्यादा |
| 49 | sharmajobs.com | 200 | 2022 | पूरा भारत | English | WordPress (GeneratePress) | AdSense, ads.txt 8 | नहीं मिला | विभागवार (company) पेज |
| 50 | dailyrecruitment.in | 200 | 2016 | पूरा भारत | English | WordPress (GeneratePress) | AdSense, ads.txt 1 | नहीं मिला | हफ़्ते की employment news वाली शैली |
| 51 | sarkarinaukriexams.com | 200 | 2017 | नौकरी + salary + test | English | अपना कोड / साफ नहीं | AdSense, Taboola, ads.txt 874 | नहीं मिला | tools, Taboola जैसे कई विज्ञापन |
| 52 | placementstore.com | 200 | 2017 | सरकारी + private | English | WordPress | AdSense, ads.txt 683 | नहीं मिला | दोनों तरह की नौकरी एक जगह |
| 53 | freshersnow.com | 200 | 2017 | freshers + सरकारी | English | WordPress | AdSense, ads.txt 1 | S: 1.2 लाख | off-campus + सरकारी |
| 54 | freshersvoice.com | 200 | 2012 | freshers + सरकारी | English | WordPress (GeneratePress) | AdSense, ads.txt 160 | नहीं मिला | off-campus drive पर ज़ोर |
| 55 | fresherslive.com | 200 | 2010 | freshers + सरकारी | English | अपना कोड / साफ नहीं | AdSense, ads.txt 1273 | नहीं मिला | 1273 लाइन का ads.txt |
| 56 | rkalert.in | 403 → browser में खुली | 2016 | बोर्ड/यूनिवर्सिटी, राजस्थान | हिंदी + English | browser जाँच के पीछे | कोड नहीं देख सका | नहीं मिला | model paper और time table |

#### बड़ी exam-prep और media कंपनियाँ

| # | डोमेन | HTTP | डोमेन कब लिया | फोकस | भाषा | किससे बनी | विज्ञापन | ट्रैफिक अनुमान | एक अलग बात |
|---|---|---|---|---|---|---|---|---|---|
| 57 | testbook.com | 200 | 2004 | exam तैयारी | English + हिंदी | अपना कोड / साफ नहीं | ads.txt 1 | S: 2.60 करोड़; A: 1.48 करोड़ | mock test मुख्य; app 5 करोड़+ install |
| 58 | adda247.com | 200 | 2016 | exam तैयारी | कई भाषाएँ | WordPress | ads.txt 1 | S: 94.8 लाख; A: 30.0 लाख | online course बेचती है, साथ में jobs पेज |
| 59 | careerpower.in | 200 | 2013 | exam तैयारी | English | WordPress | Google Ad Manager, ads.txt 40 | S: 33.4 लाख; A: 18.0 लाख | coaching + job updates |
| 60 | jagranjosh.com | 200 | 2009 | शिक्षा + jobs | English + हिंदी | Next.js | Taboola, ads.txt 953 | S: 61.3 लाख; A: 14.0 लाख | अख़बार समूह; 953 लाइन का ads.txt |
| 61 | shiksha.com | 403 (bot-जाँच) | 1997 | कॉलेज + exam | English | browser जाँच के पीछे | कोड नहीं देख सका | S: 80.8 लाख; A: 26.0 लाख | कॉलेज तुलना, exam जानकारी |
| 62 | collegedunia.com | 200 | 2013 | कॉलेज + exam | English | Next.js | Google Ad Manager, Adpushup, ads.txt 1745 | S: 28.1 लाख; A: 7.9 लाख | कॉलेज तुलना और admission |
| 63 | careerindia.com | 200 | 1997 | शिक्षा + jobs | English | अपना कोड / साफ नहीं | AdSense, Mgid, Taboola, Adpushup, ads.txt 15006 | नहीं मिला | 15 हज़ार से ज़्यादा लाइन का ads.txt |
| 64 | oliveboard.in | 200 | 2012 | exam तैयारी | English | अपना कोड / साफ नहीं | नहीं दिखा | A: 7.5 लाख | bank/SSC mock test |
| 65 | sscadda.com | 200 | 2014 | SSC | English | WordPress | AdSense, ads.txt 116 | नहीं मिला | सिर्फ SSC पर केंद्रित ब्लॉग |
| 66 | prepp.in | 200 | 2020 | exam तैयारी | English | Next.js | AdSense, ads.txt 17 | नहीं मिला | पुराने पेपर + mock test |
| 67 | gktoday.in | 200 | 2009 | current affairs | English + हिंदी | WordPress | AdSense, ads.txt 1 | S: 7.5 लाख | GK क्विज़ app |
| 68 | affairscloud.com | 200 | 2014 | current affairs + jobs | English | WordPress | नहीं दिखा | नहीं मिला | रोज़ का current affairs |
| 69 | freshersworld.com | 200 | 2000 | freshers jobs | English | अपना कोड / साफ नहीं | Google Ad Manager, ads.txt 1103 | S: 93 हज़ार | private jobs मुख्य |
| 70 | aglasem.com | 403 (bot-जाँच) | 2009 | बोर्ड + entrance | English | browser जाँच के पीछे | ads.txt 131 | नहीं मिला | answer key और result |

#### बिहार पर केंद्रित

| # | डोमेन | HTTP | डोमेन कब लिया | फोकस | भाषा | किससे बनी | विज्ञापन | ट्रैफिक अनुमान | एक अलग बात |
|---|---|---|---|---|---|---|---|---|---|
| 71 | rojgarbihar.com | 200 | 2021 | बिहार jobs + योजना | हिंदी + English | WordPress (Astra) | AdSense, ads.txt 1 | S: 65 हज़ार | YouTube पर 4.3 लाख subscribers |
| 72 | biharhelp.in | 200 | 2020 | बिहार + भारत: jobs, scholarship, योजना | English, थोड़ी हिंदी | WordPress | AdSense, ads.txt 1 | S: 2.1 लाख | YouTube पर 5.2 लाख subscribers; age calculator; app |
| 73 | onlineupdatestm.in | 403 → browser में खुली | 2021 | बिहार jobs + योजना | हिंदी | browser जाँच के पीछे | कोड नहीं देख सका | नहीं मिला | नया रूप; आख़िरी job पोस्ट अक्टूबर, योजना पोस्ट दिसंबर 2026 |
| 74 | biharjobportal.com | 200 | 2018 | बिहार jobs, मेरिट लिस्ट, योजना | English शीर्षक | WordPress (GeneratePress) | AdSense, ads.txt 1 | S: 50 हज़ार | Telegram 89 हज़ार, WhatsApp 70 हज़ार |
| 75 | biharonlineportal.com | 200 | 2019 | बिहार online सेवाएँ + jobs | हिंदी + English | WordPress (GeneratePress) | ads.txt 1 | नहीं मिला | ज़मीन, प्रमाणपत्र, राशन कार्ड; फोटो compress tool |
| 76 | onlineprosess.com | 200 | 2019 | jobs + योजना | हिंदी + English | WordPress (GeneratePress) | ads.txt 976 | नहीं मिला | अब onlineprocess.co.in पर जाती है; YouTube 2 लाख |
| 77 | sarkariresultbihar.com | 200 | 2018 | बिहार jobs, सेना रैली | हिंदी + English | Blogger | AdSense, ads.txt 1 | नहीं मिला | Blogger पर, ढीला रख-रखाव |
| 78 | bsebresult.in | 200 | 2018 | बिहार बोर्ड | English | WordPress (GeneratePress) | AdSense, ads.txt 1 | नहीं मिला | model paper, syllabus, result |
| 79 | onlinebihar.in | 200 | 2020 | बिहार jobs + योजना + भूमि | हिंदी + English | अपना कोड / साफ नहीं | AdSense, ads.txt 1 | नहीं मिला | विषयवार menu; WhatsApp सिर्फ 381 |
| 80 | biharinfo.in | 403 → browser में खुली | 2020 | बिहार यूनिवर्सिटी | हिंदी + English | browser जाँच के पीछे | कोड नहीं देख सका | नहीं मिला | VKSU जैसी यूनिवर्सिटी अपडेट, video |
| 81 | biharexam.in | 403 → browser में खुली | 2026 | बिहार exam | हिंदी + English | browser जाँच के पीछे | कोड नहीं देख सका | नहीं मिला | 1 दिसंबर 2026 का नया डोमेन |
| 82 | sarkarijobbihar.com | 403 → browser में खुली | 2026 | बिहार jobs | English | browser जाँच के पीछे | कोड नहीं देख सका | नहीं मिला | अगस्त 2026 का नया डोमेन; कई खाने खाली |
| 83 | bihar24.in | 403 → browser में खुली | 2025 | बिहार योजना/प्रशिक्षण | हिंदी | browser जाँच के पीछे | कोड नहीं देख सका | नहीं मिला | ऊपर दिसंबर 2025 की पोस्ट, यानी सुस्त |

#### UP

| # | डोमेन | HTTP | डोमेन कब लिया | फोकस | भाषा | किससे बनी | विज्ञापन | ट्रैफिक अनुमान | एक अलग बात |
|---|---|---|---|---|---|---|---|---|---|
| 84 | upsarkarinaukri.com | 403 → browser में खुली | 2024 | UP + भारत | English | browser जाँच के पीछे | कोड नहीं देख सका | नहीं मिला | हर category में पोस्ट की गिनती दिखाती है (कुल 266) |
| 85 | updatemarts.com | 200 | 2013 | UP शिक्षक/बेसिक शिक्षा | हिंदी + English | Blogger | AdSense, ads.txt 586 | नहीं मिला | Blogger पर; शिक्षकों का niche |
| 86 | primarykamaster.com | 200 | 2013 | UP प्राथमिक शिक्षक | हिंदी + English | Blogger | AdSense, ads.txt 1 | नहीं मिला | Blogger पर; शिक्षकों का niche |
| 87 | basicshikshakhabar.com | 200 | 2020 | UP बेसिक शिक्षा | हिंदी + English | Blogger | AdSense, ads.txt 1 | नहीं मिला | Blogger पर; शासनादेश/समाचार |

#### राजस्थान, MP, छत्तीसगढ़

| # | डोमेन | HTTP | डोमेन कब लिया | फोकस | भाषा | किससे बनी | विज्ञापन | ट्रैफिक अनुमान | एक अलग बात |
|---|---|---|---|---|---|---|---|---|---|
| 88 | rajasthanrojgar.in | 200 | 2024 | राजस्थान jobs | हिंदी + English | WordPress (GeneratePress) | ads.txt 1 | नहीं मिला | Telegram सिर्फ 51 subscribers |
| 89 | rajasthangyan.com | 200 | 2015 | राजस्थान GK | English, थोड़ी हिंदी | अपना कोड / साफ नहीं | AdSense, ads.txt 1 | नहीं मिला | exam तैयारी, app |
| 90 | jobriya.in | 200 | 2025 | राजस्थान + भारत | English | WordPress | नहीं दिखा | नहीं मिला | विज्ञापन कोड नहीं दिखा |
| 91 | mpcareer.in | 200 | 2010 | MP सरकारी + private | हिंदी + English | WordPress | AdSense, ads.txt 1 | नहीं मिला | Jabalpur जैसे शहरों की private jobs भी |
| 92 | mpnaukri.in | 200 | 2026 | MP + भारत | Hinglish + English | WordPress | नहीं दिखा | नहीं मिला | official source से cross-check का दावा |
| 93 | cgrojgar.in | 403 → browser में खुली | 2026 | CG रोजगार पंजीयन | हिंदी | browser जाँच के पीछे | कोड नहीं देख सका | नहीं मिला | एक ही सेवा की गाइड |

#### झारखंड

| # | डोमेन | HTTP | डोमेन कब लिया | फोकस | भाषा | किससे बनी | विज्ञापन | ट्रैफिक अनुमान | एक अलग बात |
|---|---|---|---|---|---|---|---|---|---|
| 94 | jharkhandlab.com | 200 | 2021 | JAC बोर्ड + jobs | English, थोड़ी हिंदी | WordPress (GeneratePress) | AdSense, ads.txt 1 | नहीं मिला | MYJAC app, Telegram 12 हज़ार |
| 95 | jobjharkhand.in | 200 | 2019 | झारखंड jobs | English | WordPress (GeneratePress) | ads.txt 1 | नहीं मिला | title में 2021-22, यानी पुरानी पड़ी |

#### हरियाणा, पंजाब, हिमाचल, उत्तराखंड

| # | डोमेन | HTTP | डोमेन कब लिया | फोकस | भाषा | किससे बनी | विज्ञापन | ट्रैफिक अनुमान | एक अलग बात |
|---|---|---|---|---|---|---|---|---|---|
| 96 | haryanajobs.in | 200 | 2020 | हरियाणा + भारत | English | WordPress (GeneratePress) | AdSense, ads.txt 2 | S: 4.2 लाख | WhatsApp 55 हज़ार; आधा ट्रैफिक सीधा |
| 97 | hryjobs.com | 200 | 2026 | हरियाणा + भारत | English | WordPress (Astra) | AdSense, Adsterra, ads.txt 1 | नहीं मिला | AdSense के साथ Adsterra |
| 98 | punjabjobportal.com | 200 | 2014 | पंजाब jobs | English | WordPress | AdSense, ads.txt 1 | नहीं मिला | पंजाब + हरियाणा की भर्ती |
| 99 | himexam.com | 200 | 2019 | हिमाचल jobs + GK | English | WordPress (GeneratePress) | AdSense, ads.txt 1 | S: 1.6 लाख | HP GK और पुराने पेपर, app |
| 100 | himachaljobs.in | 403 → browser में खुली | 2023 | हिमाचल jobs | English | browser जाँच के पीछे | कोड नहीं देख सका | नहीं मिला | HIM IQ quiz app |
| 101 | uttarakhandjobs.in | 200 | 2025 | उत्तराखंड + भारत | English | Next.js | AdSense, ads.txt 1 | नहीं मिला | eligibility finder, saved jobs, exam calendar, quiz; 2025 का डोमेन |

#### बाकी राज्य

| # | डोमेन | HTTP | डोमेन कब लिया | फोकस | भाषा | किससे बनी | विज्ञापन | ट्रैफिक अनुमान | एक अलग बात |
|---|---|---|---|---|---|---|---|---|---|
| 102 | majhinaukri.in | 403 → browser में खुली | 2014 | महाराष्ट्र | मराठी | browser जाँच के पीछे | ads.txt 157 | A: 18.0 लाख | मराठी की बड़ी साइटों में (Ahrefs अनुमान) |
| 103 | mahabharti.in | 200 | 2018 | महाराष्ट्र | मराठी | WordPress (GeneratePress) | AdSense, ads.txt 349 | नहीं मिला | WhatsApp 1.2 लाख; app पर ऐड की शिकायत (2.5 star) |
| 104 | nmk.co.in | 200 | 2012 | महाराष्ट्र | मराठी | WordPress | AdSense, ads.txt 1014 | नहीं मिला | लगभग पूरी मराठी में |
| 105 | mahanmk.com | 200 | 2015 | महाराष्ट्र | मराठी + English | अपना कोड / साफ नहीं | AdSense, ads.txt 1 | नहीं मिला | current affairs, पुराने पेपर |
| 106 | mahasarkar.co.in | 200 | 2017 | महाराष्ट्र | मराठी + English | WordPress | AdSense, ads.txt 1 | नहीं मिला | app |
| 107 | marugujarat.in | 200 | 2011 | गुजरात | English + गुजराती | WordPress | AdSense, ads.txt 3 | S: 3.0 लाख | Telegram 98 हज़ार, app 5 लाख+ install |
| 108 | jobgujarat.in | 200 | 2022 | गुजरात | English | Blogger | AdSense, ads.txt 1 | नहीं मिला | Blogger पर |
| 109 | karnatakacareers.org | 200 | 2020 | कर्नाटक | English | WordPress (GeneratePress) | AdSense, ads.txt 8 | S: 1.3 लाख | राज्य-केंद्रित WordPress |
| 110 | kpscvaani.com | 200 | 2017 | कर्नाटक | English + कन्नड़ | अपना कोड / साफ नहीं | AdSense, ads.txt 1 | नहीं मिला | कन्नड़ online test |
| 111 | tngovernmentjobs.in | 200 | 2012 | तमिलनाडु | English | Blogger | AdSense, ads.txt 1 | नहीं मिला | Blogger पर, बहुत लंबा होम पेज |
| 112 | tnpscportal.in | 200 | 2013 | तमिलनाडु | English | Blogger | ads.txt 1 | नहीं मिला | TNPSC mock test |
| 113 | winmeen.com | 200 | 2014 | तमिलनाडु | English | WordPress | AdSense, ads.txt 1 | नहीं मिला | TNPSC study material |
| 114 | manabadi.co.in | 200 | 2005 | आंध्र/तेलंगाना | English | अपना कोड / साफ नहीं | AdSense, ads.txt 1 | S: 5.7 लाख | बोर्ड/यूनिवर्सिटी result मुख्य |
| 115 | karmasandhan.com | 200 | 2010 | बंगाल + भारत | English | WordPress (GeneratePress) | AdSense, ads.txt 142 | S: 4.4 लाख | WhatsApp 1.2 लाख |
| 116 | assamcareer.com | 200 | 2012 | असम | English | Blogger | AdSense, ads.txt 62 | A: 8.3 लाख | Blogger पर, 2012 से |
| 117 | jobassam.in | 200 | 2017 | असम | English | WordPress (GeneratePress) | AdSense, ads.txt 16 | नहीं मिला | app |
| 118 | assamjobz.com | 200 | 2019 | असम | English | WordPress (GeneratePress) | नहीं दिखा | नहीं मिला | quiz |
| 119 | northeastjobs.in | 200 | 2026 | पूर्वोत्तर | English | Blogger | ads.txt 1 | नहीं मिला | Blogger पर |
| 120 | odishagovtjob.in | 200 | 2021 | ओडिशा | English | Blogger | AdSense, ads.txt 1 | नहीं मिला | Blogger पर |

#### सरकारी (तुलना के लिए, ये मूल स्रोत हैं)

| # | डोमेन | HTTP | डोमेन कब लिया | फोकस | भाषा | किससे बनी | विज्ञापन | ट्रैफिक अनुमान | एक अलग बात |
|---|---|---|---|---|---|---|---|---|---|
| 121 | ncs.gov.in | 200 | 2014 | राष्ट्रीय करियर सेवा | English + हिंदी | अपना कोड / साफ नहीं | नहीं दिखा | S: 9.7 लाख | सरकार का job portal |
| 122 | employmentnews.gov.in | 200 | 2005 | रोजगार समाचार | English | अपना कोड / साफ नहीं | नहीं दिखा | नहीं मिला | सरकारी साप्ताहिक अख़बार की साइट |
| 123 | rojgarsamachar.gov.in | 200 | 2007 | रोजगार समाचार | हिंदी | अपना कोड / साफ नहीं | नहीं दिखा | नहीं मिला | उसी अख़बार का हिंदी रूप |

**सूची से दिखने वाली बातें:**
- 123 में से 57 WordPress और 14 Blogger पर हैं। 80 पर AdSense का कोड मिला।
- 2026 में लिए गए डोमेन 8 और 2025 के 9 हैं। नई साइटें लगातार आ रही हैं।
- मराठी की majhinaukri.in पर Ahrefs खोज से 18 लाख विज़िट का अनुमान देता है। यानी राज्य की भाषा में भी बड़ी साइट बन सकती है।

## हमारी वेबसाइट के लिए सुझाव

### पहले करें (साइट खुलने से पहले)

1. **अलग नाम लीजिए।** नाम में "Sarkari Result", "Sarkari Exam", "Rojgar Result", "Rojgar Bihar" या "Free Job Alert" जैसा कुछ न हो। logo, रंग और बनावट भी अपनी हो। लेने से पहले सरकारी trademark खोज (ipindia) पर नाम देखिए।
2. **.in या .com डोमेन, कई साल के लिए।** auto-renew चालू, registrar (जहाँ से डोमेन लिया) पर 2FA (password के साथ दूसरा कोड) और transfer lock चालू।
3. **बिहार पहले, भारत बाद में।** शुरुआत BPSC, BSSC, BTSC, CSBC, BPSSC, BSEB (बिहार के आयोग और बोर्ड) और जिला भर्ती से। साथ में SSC, रेलवे और बैंक की बड़ी भर्तियाँ।
4. **गलत तारीख रोकने वाला admin panel।** परीक्षा की तारीख फॉर्म से पहले हो, या आखिरी तारीख शुरू की तारीख से पहले हो, तो पोस्ट छपे ही नहीं।
5. **हर पोस्ट पर तीन चीज़ें ज़रूरी:** सरकारी स्रोत का लिंक, "आखिरी बार कब जाँचा", और साफ स्थिति (फॉर्म चालू / आने वाला / जारी / बंद)।
6. **सरकारी लिंक सीधे।** WhatsApp या ऐड के पीछे कभी नहीं।
7. **साफ सूचना हर पेज पर:** यह निजी वेबसाइट है, सरकारी नहीं।

### फिर करें (पहले 1-3 महीने)

8. **"मेरे लिए भर्ती" फिल्टर।** उम्र, पढ़ाई, राज्य और category। हिसाब user के फोन में ही हो, कुछ भी सर्वर पर न जाए।
9. **बिना login के save।** login नहीं, तो चोरी होने वाला user data भी नहीं।
10. **दो आसान tools:** उम्र calculator और फोटो/signature छोटा करना। फोटो फोन से बाहर न जाए, और यह बात tool पर लिखी हो।
11. **WhatsApp channel और Telegram channel** पहले दिन से। हर पोस्ट का छोटा, सही message।
12. **बोर्ड रिज़ल्ट का पेज फरवरी तक तैयार।** मार्च के आखिर की भीड़ के लिए।

### बाद में करें

13. **YouTube।** बिहार की दोनों बड़ी साइटों की सबसे बड़ी audience यहीं है। छोटे "फॉर्म कैसे भरें" video से शुरू कीजिए।
14. **mock test या quiz** तब, जब रोज़ की पोस्टिंग जम जाए।
15. **Android app** सबसे बाद में। पहले मोबाइल साइट अच्छी हो।

### क्या नहीं करना है

- पूरी स्क्रीन ढकने वाला ऐड या "ऐड देखो तब खुलेगा" वाला पर्दा।
- बिना सरकारी लिंक के "Result Out" लिखना।
- दूसरी साइट की पोस्ट, तालिका या शब्द copy करना।
- user से Aadhaar, OTP, बैंक जानकारी या फीस माँगना।
- .com.cm जैसे अनजान पते लेना।

### अपने लिए लक्ष्य कैसे रखें

Semrush के अनुमान पर 5 साल पुरानी rojgarbihar.com करीब 65 हज़ार और biharhelp.in करीब 2.1 लाख विज़िट पर हैं [4][5]। इसलिए पहले साल का लक्ष्य विज़िट की संख्या नहीं, बल्कि ये काम रखिए: रोज़ की सही पोस्ट, शून्य गलत तारीख, और WhatsApp/Telegram पर बढ़ते लोग। असली विज़िट Google Search Console (Google का मुफ्त मीटर) से देखिए।

## जो पता नहीं चल सका

- **कुल कितनी ऐसी साइटें हैं:** कोई सरकारी या भरोसेमंद गिनती नहीं मिली। हमारी 329 की सूची पूरी नहीं है।
- **असली ट्रैफिक:** किसी साइट का अपना मीटर (Analytics) हमने नहीं देखा।
- **Similarweb:** सिर्फ दो साइटों का पेज खुला, फिर मुफ्त सीमा खत्म हो गई।
- **Google Trends:** खुला नहीं (HTTP 429, यानी "बहुत ज़्यादा request")। इसलिए महीनों वाली बात एक साइट के अनुमान और परीक्षा की तारीखों पर टिकी है।
- **Reddit, Quora, Trustpilot:** काम की शिकायतें पढ़ी नहीं जा सकीं।
- **2025 की गिरावट का पक्का कारण:** समय मेल खाता है, सबूत नहीं है।
- **सुप्रीम कोर्ट का जनवरी 2026 का आदेश:** मूल कागज़ नहीं मिला, जानकारी LiveLawBiz की खबर से है।
- **"Sarkari Result" trademark की आज की स्थिति:** ipindia पर हमने नहीं देखी। sarkariresult.com अपने registered trademark का दावा करती है [35], और दूसरा पक्ष भी।
- **rojgarbihar.com के मालिक का नाम:** भरोसेमंद सार्वजनिक स्रोत नहीं मिला।
- **आज की कमाई:** किसी साइट की 2026 की कमाई का भरोसेमंद आँकड़ा नहीं मिला।
- **BSEB 2027 और रेलवे 2027 की तारीखें:** इस जाँच में पक्की नहीं हो सकीं।

## स्रोत

सभी स्रोत 26 दिसंबर 2026 को देखे गए।

1. हमारी अपनी जाँच: 329 डोमेन पर curl (पेज खोलने का program), 17 साइटें browser में, और दोनों मुख्य साइटों की जाँच `D:/Research Website/01-Research/00-dono-website-ki-seedhi-jaanch.md`। साइटों की स्थिति, सॉफ्टवेयर, ads.txt और tools इसी से।
2. https://www.semrush.com/website/sarkariresult.com/overview/ : विज़िट, रास्ते, अगली साइटें, keyword। freejobalert.com और बाकी साइटों का पता इसी तरह, सिर्फ डोमेन बदलकर।
3. https://www.similarweb.com/website/sarkariresult.com/ : नवंबर 2026 के विज़िट और सीधे आने वालों का हिस्सा।
4. https://www.semrush.com/website/rojgarbihar.com/overview/ : rojgarbihar.com के विज़िट, मोबाइल, रास्ते, keyword।
5. https://www.semrush.com/website/biharhelp.in/overview/ : biharhelp.in। इसी तरह के पेज biharjobportal.com, govtjobsalert.in, haryanajobs.in, resultbharat.com और marugujarat.in के लिए भी देखे।
6. https://ahrefs.com/websites/sarkariresult.com : Google से आने वाला ट्रैफिक और keyword की खोज।
7. https://www.similarweb.com/website/freejobalert.com/ : freejobalert.com, नवंबर 2026।
8. https://web.archive.org/web/20240529064045/https://www.semrush.com/website/sarkariresult.com/overview/ : फरवरी-अप्रैल 2024।
9. https://web.archive.org/web/20250424210515/https://www.semrush.com/website/sarkariresult.com/overview/ : जनवरी-मार्च 2025।
10. https://web.archive.org/web/20251215093942/https://www.semrush.com/website/sarkariresult.com/overview/ और https://web.archive.org/web/20251128161454/https://www.semrush.com/website/sarkariresult.com/overview/ : अगस्त-नवंबर 2025।
11. https://pmc.ncbi.nlm.nih.gov/articles/PMC9140287 : Similarweb और Google Analytics की तुलना, 86 साइटें, PLOS ONE 2022।
12. https://www.owox.com/blog/articles/semrush-vs-similarweb : Semrush और Similarweb की गलती, 787 साइटें, 2020।
13. https://www.omniconvert.com/blog/we-analyzed-1787-ecommerce-websites-similarweb-google-analytics-thats-we-learned/ : 1,787 ऑनलाइन दुकानें।
14. https://ahrefs.com/blog/how-long-does-it-take-to-rank/ : नए पेज कितनी जल्दी ऊपर आते हैं, 2025।
15. https://ahrefs.com/websites/sarkariresult.com.cm : इस साइट का Google ट्रैफिक अनुमान, दिसंबर 2026।
16. https://www.livelaw.in/pdf_upload/nac05072022sc4222020182855-425068.pdf : दिल्ली हाई कोर्ट, 5 जुलाई 2022, CS(COMM) 422/2020।
17. https://indiankanoon.org/doc/80095656/ : दिल्ली हाई कोर्ट, 24 जुलाई 2025, CS(COMM) 729/2025। दोनों पक्ष की साइटों की सूची।
18. https://lawtrend.in/wp-content/uploads/2025/09/COPLA_24_2025_250923_170241.pdf : इलाहाबाद हाई कोर्ट, 23 सितंबर 2025।
19. https://www.livelawbiz.com/trademark/sarkari-result-trademark-suit-allahabad-high-court-says-jurisdiction-objection-must-be-decided-before-plaint-amendment-553954 : सुप्रीम कोर्ट की रोक और अक्टूबर 2026 की स्थिति (खबर)।
20. https://web.nixiregistry.in/s3-assets/award,-case-no.-2155.pdf : INDRP (.in डोमेन विवाद) मामला 2155, 8 अक्टूबर 2026।
21. https://rdap.verisign.com/com/v1/domain/sarkariresult.com : डोमेन लेने की तारीख। .in और बाकी के लिए https://rdap.org/domain/ के आगे डोमेन लिखकर।
22. https://dns.google/resolve?name=sarkariresult.com.cm&type=A : पहली जाँच में इस पते के name server जवाब नहीं दे रहे थे; 26 दिसंबर को 3:33 बजे सुबह की दूसरी जाँच में पता मिला और साइट खुली।
23. https://t.me/SarkariResult2012 : Telegram की गिनती। बाकी साइटों की गिनती उनके होम पेज पर दिए WhatsApp, Telegram और YouTube लिंक से।
24. https://play.google.com/store/apps/details?id=com.app.app14f269771c01 : sarkariresult.com का app, install, rating और reviews।
25. https://play.google.com/store/apps/details?id=com.vinod.sarkarinaukri : sarkariexam.com का app।
26. https://play.google.com/store/apps/details?id=com.freejobalert : FreeJobAlert app।
27. https://play.google.com/store/apps/details?id=com.mo.sarkarijobfind : Sarkari Job Find app।
28. https://play.google.com/store/apps/details?id=com.daftarirn.mahabhartiapp : MahaBharti app।
29. https://play.google.com/store/apps/details?id=searchers.jobs.fast : Fast Job Searchers app।
30. https://www.indiatvnews.com/education/exam-results/bseb-class-10-result-2026-official-websites-to-check-bihar-matric-result-2026-03-29-1035157 : बिहार मैट्रिक 2026 की तारीख और छात्रों की संख्या।
31. https://www.freepressjournal.in/education/ssc-exam-calendar-202627-out-at-sscgovin-check-notification-and-application-dates-for-cgl-chsl-mts-gd-more : SSC calendar 2026-27 की खबर। पूरा पेज नहीं खुला, जानकारी खोज-परिणाम के सार से है।
32. https://electricity.py.gov.in/sites/default/files/webform/Sarkari_Result_2026_Official_SEO_Guide.pdf : सरकारी साइट पर चढ़ी spam PDF। इसके अंदर के लिंक मत खोलिए।
33. https://www.outlookmoney.com/news/govt-cautions-job-seekers-against-fake-recruitment-notices-and-websites : PIB Fact Check की चेतावनी की खबर।
34. https://status.search.google.com/products/rGHU1u87FJnkP6W2GwMi/history : Google के update की सूची।
35. https://www.sarkariresult.com/about-us/ : trademark का उनका अपना दावा।

## तथ्य-जाँच (26 दिसंबर 2026)

एक अलग जाँचकर्ता ने मूल स्रोत खुद खोलकर ये दावे मिलाए। "सुधारा गया" वाली बातें ऊपर रिपोर्ट में बदल दी गई हैं।

| दावा | नतीजा | स्रोत और टिप्पणी |
|---|---|---|
| sarkariresult.com: Semrush पर नवंबर में 1.13 करोड़ विज़िट, सितंबर से गिरावट | सही | [2] में 1.132 करोड़ (अक्टूबर 1.267, सितंबर 1.342) |
| Similarweb: 1.66 करोड़ विज़िट, 60.24% सीधे; freejobalert 89 लाख | पक्का नहीं हो सका | [3][7] पर मुफ्त खोज की सीमा का संदेश आया, आँकड़े नहीं दिखे |
| Ahrefs: sarkariresult.com 79 लाख, .com.cm 3.75 करोड़ | सही (अनुमान) | [6][15] |
| rojgarbihar.com 64.8 हज़ार, biharhelp.in 2.06 लाख, बाकी छोटी साइटों के आँकड़े | सही (अनुमान) | [4][5] |
| लोग कहाँ से आते हैं (सेक्शन 4) | सुधारा गया | Semrush के रास्ते सिर्फ desktop के हैं; अब लिख दिया है |
| Semrush की गलती 113% (OWOX) | सुधारा गया | आँकड़ा सही, पर नमूने में भारत नहीं था [12] |
| Similarweb की गलती: 19.4% कम (86 साइटें), 94% ज़्यादा (1,787 दुकानें) | सही | [11][13] |
| 1.74% नए पेज पहले 10 में | सुधारा गया | भरे हुए अंग्रेज़ी पेजों में 6.11% [14] |
| "16 दिसंबर वाला core update चल रहा है" | गलत निकला | वह सिर्फ जनवरी 2027 की पहले से घोषणा है [34] |
| LMC Computers और rojgarresult.com का रिश्ता | सुधारा गया | यह वादी का कथन है, अदालत का निष्कर्ष नहीं [17] |
| दिल्ली 2022, इलाहाबाद 2025, सुप्रीम कोर्ट जनवरी 2026 की रोक, इलाहाबाद अक्टूबर 2026 | सही | [16][18][19]; सुप्रीम कोर्ट वाली बात खबर से है, मूल आदेश नहीं मिला |
| INDRP 2155: डोमेन देने का आदेश और ₹10,000 | सही | [20]; रकम .IN Registry को देनी है और पुराने मालिक ने जवाब नहीं दिया था |
| 2017-18 की कमाई ₹8.90 करोड़ बनाम ₹1.12 करोड़ | सही | [18] की तालिका और [20] की तालिका |
| sarkariresult.com.cm बंद है | सुधारा गया | खराबी थोड़ी देर की थी; 3:33 और 3:44 बजे साइट खुली [22] |
| Play Store की rating और शिकायतें | सही, तारीख जोड़ी गई | [24] से [29] |
| बिहार मैट्रिक 2026: 29 मार्च को रिज़ल्ट, 15.13 लाख छात्र | सही (खबर) | [30] |
| SSC calendar और PIB वाली खबर | पक्का नहीं हो सका | [31][33] ने पेज नहीं खोलने दिया (403) |
| 329 डोमेन की पूरी गिनती | पक्का नहीं हो सका | सब दोबारा नहीं खोले; सिर्फ चुनी हुई साइटें मिलाईं |
