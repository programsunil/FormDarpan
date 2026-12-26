# टेक्नोलॉजी, domain और hosting: क्या चुनें, कितना खर्च, कैसे चालू करें

तारीख: 26 दिसंबर 2026। सारे दाम और limits इसी दिन खोलकर देखे गए हैं। दाम बदलते रहते हैं, इसलिए पैसे देने से पहले वही पेज दोबारा खोलकर देख लें।

पढ़ने का तरीका: [1], [2] जैसे नंबर सबसे नीचे `## स्रोत` की लिस्ट से जुड़े हैं। जहाँ "हमारा हिसाब" या "हमारी राय" लिखा है, वह हमने 26 दिसंबर 2026 को निकाला है; वह किसी कंपनी का दावा नहीं है।

रुपये में बदलने के लिए 1 डॉलर = ₹92.95 लिया है (25 दिसंबर 2026 का रेट [94])। भारतीय दुकानों के दाम में GST 18% मानकर जोड़ा है। **Cloudflare भी अक्टूबर 2023 से भारत में GST के लिए registered है और कहता है कि GST ID न देने पर extra charge लग सकता है [95]।** इसलिए उसके दाम जहाँ ज़रूरी हैं वहाँ GST के साथ भी लिखे हैं। आपका असली bill थोड़ा अलग आ सकता है।

> **आखिरी फैसला (रिपोर्टों के बाद):** हमने **Cloudflare Pages + निजी GitHub repository** चुना है, और मुख्य पता **`.com`** (साथ में `.in` उसी पर भेजा हुआ)। वजह: इसमें कंप्यूटर पर Cloudflare की कोई चाबी (token) नहीं रखनी पड़ती, GitHub पर हर बदलाव का इतिहास रहता है, और `.in` को registry रोक भी सकती है। Cloudflare नई साइट के लिए Workers की सलाह देता है; वही `live` फोल्डर आगे वहाँ भी चलेगा। कदम: [03-Hosting](../03-Hosting/02-site-live-karne-ke-kadam.md)

## सीधी बात

- **सबसे अच्छा रास्ता:** अपना छोटा Node.js program, जो पहले से बने HTML पेज निकाले (इसे static site कहते हैं), और उन्हें **Cloudflare Workers Static Assets** पर रखना। Cloudflare खुद नई static साइट के लिए अब Pages की जगह Workers से शुरू करने को कहता है [1][2]।
- **Hosting ₹0 से शुरू हो सकती है।** Static फाइलों की requests मुफ्त और बिना गिनती की सीमा के हैं [5], और bandwidth (कितना data गया) का अलग पैसा नहीं है [6]। Result वाले दिन की भीड़ में यही सबसे बड़ा फायदा है।
- **GitHub Pages और Vercel का मुफ्त plan मत लो।** Vercel का Hobby plan सिर्फ गैर-कमाई के लिए है [42]। GitHub Pages online business चलाने से मना करता है [39][40]; सिर्फ ऐड वाली जानकारी-साइट पर नियम साफ नहीं है, इसलिए जोखिम मत लो। Netlify और Firebase के मुफ्त plan भीड़ वाले दिन जल्दी भर जाएँगे (हिसाब नीचे है)।
- **मुफ्त plan में 20,000 फाइलों की सीमा है** [4]। 5,000 पोस्ट आराम से आएँगी। 20,000 पोस्ट पर $5 महीने वाला plan लगेगा, जिसमें 1,00,000 फाइलें हैं [4][6]।
- **पहले साल का कम-से-कम खर्च लगभग ₹650** (सिर्फ एक `.in` नाम)। हमारा सुझाव लगभग ₹3,200 से ₹3,350 का है (`.in` तीन साल के लिए और साथ में `.com`; ऊपर वाला अंक Cloudflare के GST के साथ है)।
- **`.in` के नियम सख्त हैं।** असली नाम-पता और KYC चाहिए, मालिक का नाम छिपाने वाली सेवा मना है [68][69][70]। नाम में India, Bharat, Bihar, Sansad, Gov, National जैसे शब्द मत रखो।
- **इस PC पर Windows 10 है, जबकि Cloudflare का पुराना command tool Wrangler Windows पर सिर्फ Windows 11 को support करता है** [13]। इसलिए admin panel में अपना "Publish" बटन बेहतर है, जो सीधे Cloudflare की API से बात करे।
- **शुरुआत में update सिर्फ अपने PC से करो।** फोन से update और web push (browser वाली सूचना) दूसरे चरण में जोड़ो। Telegram channel पहले दिन से मुफ्त में चल सकता है।

## 1. कौन-सी टेक्नोलॉजी

### 1.1 असली मोबाइल पर कौन कितना तेज़ है (भारत, नवंबर 2026)

HTTP Archive हर महीने असली Chrome users का data जोड़ता है। नीचे वह हिस्सा है जिसमें किसी टेक्नोलॉजी की साइटें Google की तीनों speed जाँच (Core Web Vitals) में "अच्छी" निकलीं [49]। ये तीन जाँचें हैं: मुख्य सामग्री 2.5 सेकंड में दिखे, छूने पर 200 मिलीसेकंड में जवाब मिले, और पेज कूदे नहीं (0.1 या कम) [59]।

| टेक्नोलॉजी | भारत, मोबाइल: "अच्छी" साइटें | कितनी साइटें जाँची गईं |
|---|---|---|
| Hugo (static) | 66% | 745 |
| Astro (static) | 55% | 6,994 |
| PHP वाली सब साइटें | 37% | 2,60,076 |
| Django | 36% | 2,418 |
| WordPress | 34% | 1,66,959 |
| Next.js | 28% | 67,727 |
| Blogger | 7% | 16,196 |

ध्यान रहे: यह सिर्फ मेल दिखाता है, कारण साबित नहीं करता। अच्छी साइट बनाने वाले लोग अक्सर static चुनते हैं, यह भी एक वजह हो सकती है। Eleventy की भारत में सिर्फ 13 साइटें थीं, इसलिए उसका प्रतिशत यहाँ नहीं दिया। हमारी असली speed ऐड पर सबसे ज़्यादा निर्भर करेगी।

हमारे पढ़ने वाले किस फोन पर हैं: भारत के मोबाइल में 94.75% Android है [51]। Android के अंदर version 16 का हिस्सा 38.03%, 15 का 19.14% और 11 का 6.12% है [50]। मोबाइल browser में 90.71% Chrome है [52]। यानी पुराने फोन भी हैं, इसलिए पेज पर कम JavaScript (browser में चलने वाला कोड) रखना ज़रूरी है।

### 1.2 तुलना

नीचे की राय हमारी है; जहाँ नंबर लगा है वह तथ्य है।

| विकल्प | सुरक्षा | सस्ते फोन पर speed | 5,000 से 20,000 पोस्ट | ऐड |
|---|---|---|---|---|
| **अपना Node.js generator (बिना package)** | सबसे मज़बूत: इंटरनेट पर न login, न database, न दूसरों का कोड | सबसे हल्का पेज मुमकिन | ठीक; फाइलों की सीमा देखनी होगी | पूरी छूट |
| Hugo | मज़बूत; एक ही program | बहुत अच्छा | Hugo बड़ी साइट सेकंडों में बनाने का दावा करता है [57] | पूरी छूट |
| Eleventy | अच्छा, पर npm packages (दूसरों के कोड के टुकड़े) आते हैं; Node.js चाहिए [58] | बहुत अच्छा | ठीक | पूरी छूट |
| Astro | अच्छा, पर npm packages आते हैं | अच्छा | ठीक | पूरी छूट |
| Next.js | दिसंबर 2025 में React Server Components में ऐसी खराबी मिली जिससे बिना login server पर कोड चल सकता था (गंभीरता 10 में 10); Next.js भी प्रभावित था [54] | भारी JavaScript | ठीक | पूरी छूट |
| WordPress | 2025 में 11,334 नई कमज़ोरियाँ, 91% plugins में [53] | theme और plugin पर निर्भर | आराम से | आसान plugins |
| PHP + MySQL (अपना) | server, database और login खुद बचाना पड़ेगा | अच्छा हो सकता है | आराम से | पूरी छूट |
| Python/Django | server खुद सँभालना पड़ेगा | अच्छा हो सकता है | आराम से | पूरी छूट |
| Blogger | Google सँभालता है | भारत में सबसे कमज़ोर नतीजा (ऊपर देखें) | पोस्ट की आधिकारिक सीमा नहीं मिली | अपना ads.txt डाल सकते हैं [56] |

| विकल्प | खर्च | गैर-programmer के लिए | फोन से update |
|---|---|---|---|
| **अपना Node.js generator** | hosting ₹0 से | admin panel बन जाए तो आसान; पर कोड में खराबी आए तो ठीक करवाना पड़ेगा | पहले चरण में नहीं |
| Hugo, Eleventy, Astro | hosting ₹0 से | फाइलें और command सीखनी पड़ेंगी | Git के रास्ते |
| Next.js | static निकालें तो ₹0 | कठिन | Git के रास्ते |
| WordPress | hosting हर साल; PHP 8.3+ और MySQL 8.4+/MariaDB 10.11+ चाहिए [55] | लिखना सबसे आसान, सुरक्षित रखना सबसे कठिन | सबसे आसान |
| PHP या Django | server का खर्च | कठिन | खुद बनाना पड़ेगा |
| Blogger | ₹0 | सबसे आसान | आसान |

**Blogger क्यों नहीं:** नाम `www` या किसी subdomain पर ही चलता है, खाली `aapkanaam.in` पर सीधे नहीं; वहाँ से सिर्फ redirect होता है [56]। डिज़ाइन और header पर पूरा काबू नहीं। साइट Google के खाते से बँधी रहती है। आपने "सिर्फ coding से" कहा है, वह भी इससे पूरा नहीं होता।

**Hugo या Astro क्यों नहीं:** दोनों अच्छे हैं। Hugo हमारा दूसरा विकल्प है। पर हमें form वाला admin, तारीख जाँच और SEO data चाहिए, जो वैसे भी खुद लिखना पड़ेगा। npm packages का खतरा असली है: सितंबर 2025 में एक अपने-आप फैलने वाले कीड़े ने 500 से ज़्यादा npm packages में घुसकर cloud और GitHub की चाबियाँ खोजीं [60]। Package शून्य हों तो यह रास्ता बंद रहता है।

**ईमानदार कमी:** अपने generator के पीछे कोई community नहीं है। इसलिए कोड छोटा, साफ और automatic tests वाला होना चाहिए, और पोस्ट सादी JSON फाइलों (data रखने का सरल format) में रहें, ताकि कभी Hugo या WordPress में ले जा सकें।

## 2. Hosting की तुलना

### 2.1 Cloudflare: Pages या Workers

| बात | Workers Static Assets (सुझाव) | Pages |
|---|---|---|
| Cloudflare अभी क्या कहता है | नई साइट यहीं से शुरू करो [1][2] | चालू है, documentation भी है [1] |
| फाइलें, मुफ्त plan | 20,000 हर version में [4] | 20,000 [3] |
| फाइलें, paid plan | 1,00,000 [4] | 1,00,000 [3] |
| एक फाइल का अधिकतम size | 25 MiB [4] | 25 MiB [3] |
| Static requests | मुफ्त, बिना सीमा [5] | अलग से नहीं जाँचा |
| Bandwidth | अलग charge नहीं [6] | अलग से नहीं जाँचा |
| Git से build | महीने के 3,000 build मिनट, एक बार में 1 [12] | महीने के 500 builds, एक बार में 1 [3] |
| Dashboard में फाइलें खींचकर छोड़ना | इसका documentation नहीं मिला | हाँ, पर अधिकतम 1,000 फाइलें [2] |
| `_headers` (सुरक्षा header की फाइल) | 100 नियम, हर लाइन 2,000 अक्षर [7] | वही [3] |
| `_redirects` (पुराने link को नए पर भेजना) | 2,000 सीधे + 100 pattern वाले [8] | वही [3] |
| अपना domain | domain का DNS Cloudflare पर होना ज़रूरी [9] | मुख्य domain के लिए ज़रूरी [3] |
| पुराने version पर लौटना | पिछले 100 versions में से [10] | पुराने deployments से |

**दो settings जो कभी चालू मत करना:**

1. `run_worker_first`: इससे हर पेज खुलने पर कोड चलेगा और मुफ्त plan की 1,00,000 requests रोज़ वाली सीमा लागू हो जाएगी। सीमा पार होते ही पाठक को error दिखेगा [4][5]।
2. "Workers Caching": इसके चालू होने पर static requests का भी पैसा गिना जाता है [6]।

### 2.2 क्या Cloudflare के मुफ्त plan पर ऐड लगा सकते हैं?

- उनकी शर्तों में ऐड या कमाई वाली साइट पर रोक नहीं मिली। रोक card की जानकारी लेने, limit को चकमा देने और बहुत ज़्यादा बोझ डालने जैसी चीज़ों पर है [21]।
- 15 जनवरी 2027 से नई शर्तें लागू होंगी। हमने उन्हें भी मिलाकर देखा; उनमें भी ऐड पर रोक नहीं है [22]।
- **पर दो चेतावनियाँ हैं।** Plans वाला पेज Free को निजी और शौकिया project के लिए बताता है [23]। और Cloudflare मुफ्त सेवा अपनी मर्ज़ी से बंद कर सकता है [21]। Free और Pro पर uptime की गारंटी भी नहीं है [23]।
- Video या बहुत बड़ी फाइलें उनके CDN (दुनिया भर में फैले server) से बाँटना मना है, जब तक उसका paid product न लो [24]। इसलिए PDF और video हमेशा सरकारी साइट पर ही link करो।

**हमारी राय:** शुरुआत Free से ठीक है। कमाई शुरू होते ही $5 महीने वाला Workers Paid ले लो। वह सस्ता है और फाइलों की सीमा भी बढ़ाता है।

### 2.3 बाकी hosts

| Host | मुफ्त plan में क्या | कमाई वाली साइट | हमारा फैसला |
|---|---|---|---|
| GitHub Pages | साइट 1 GB तक, लगभग 100 GB महीना (नरम सीमा) [39] | online business चलाने के लिए मुफ्त hosting की तरह इस्तेमाल मना [39][40] | नहीं |
| Netlify Free | 300 credits महीना। हर publish 15 credits, हर GB 20 credits, हर 10,000 requests 2 credits [41] | साफ नियम नहीं मिला | नहीं |
| Vercel Hobby | 100 GB महीना [43] | सिर्फ निजी, गैर-कमाई [42] | नहीं |
| Firebase Hosting (Spark) | 10 GB जगह, रोज़ 360 MB transfer [44] | रोक नहीं दिखी | नहीं; सीमा पार होने पर साइट अगले महीने तक बंद हो सकती है [45] |
| AWS CloudFront Free plan | 10 लाख requests और 100 GB महीना, extra bill नहीं [46][47] | रोक नहीं दिखी | backup के लिए सोच सकते हैं; setup कठिन |
| AWS CloudFront Pro | $15 महीना: 1 करोड़ requests, 50 TB [46] | हाँ | बहुत बड़े होने पर |
| Hostinger Premium (भारत) | मुफ्त नहीं। ₹149 महीना, पर 48 महीने का ₹7,152 एक साथ; फिर ₹449 महीना; GST अलग [48] | हाँ | WordPress चाहिए तभी |
| Hostinger Unlimited (भारत) | ₹249 महीना, 48 महीने का ₹11,952 एक साथ; फिर ₹649 महीना; GST अलग [48] | हाँ | वही |

Hostinger का सस्ता दाम 4 साल का पैसा पहले देने पर है। Renewal (दोबारा लेने) का दाम ढाई से तीन गुना है, इसलिए विज्ञापन वाला दाम देखकर फैसला मत करो।

### 2.4 Result वाले दिन क्या होगा

मान लो हमारा एक पेज 100 KB का है और पहली बार खुलने पर 5 फाइलें माँगता है। यह हमारा मान लिया हुआ आँकड़ा है; साइट बनने पर असली नापेंगे। ऐड की फाइलें Google के server से आती हैं, हमारे से नहीं।

| Host | उस हिसाब से कितने पेज खुलेंगे | सीमा पार होने पर |
|---|---|---|
| Firebase मुफ्त | लगभग 3,600 रोज़ | साइट बंद हो सकती है [45] |
| Netlify मुफ्त | लगभग 1,00,000 महीना (data और requests दोनों के credits गिनकर), वह भी एक भी publish न करें तब | मुफ्त सीमा पक्की है, आगे नहीं बढ़ती [41] |
| Netlify मुफ्त, सिर्फ publish गिनें | महीने में 20 publish में ही credits खत्म | वही |
| AWS CloudFront मुफ्त | लगभग 2,00,000 महीना (requests की सीमा पहले आएगी) | extra bill नहीं। पहली बार सीमा के 3 गुना तक की भीड़ पर कोई असर नहीं; बार-बार या बहुत ज़्यादा पार करने पर speed घट सकती है [47] |
| **Cloudflare Workers static** | requests की कोई घोषित सीमा नहीं [5] | - |

Cloudflare हर plan पर, Free पर भी, नकली traffic की बाढ़ (DDoS) से बिना मीटर वाला बचाव देता है [26]।

**भीड़ वाले दिन के लिए तैयारी:**

1. Result आने से पहले ही उसका पेज बनाकर रखो, "अभी नहीं आया" लिखकर। Result आते ही सिर्फ link और स्थिति बदलो। पेज का पता वही रहे।
2. उस दिन design या कोड का कोई बदलाव publish मत करो।
3. CSS और JS फाइल के नाम में उसकी पहचान जुड़ी हो, और पिछले version की फाइलें भी साथ रहें। Publish के कुछ सेकंड में नया HTML और पुरानी CSS टकरा सकती है [11]।
4. सरकारी साइट ही ठप हो सकती है। हमारे पेज पर दूसरा सरकारी link, SMS या DigiLocker जैसा रास्ता भी लिखो, अगर सरकार ने दिया हो।
5. Publish फेल हो तो घबराओ मत। Cloudflare के अपने status पेज पर 24 दिसंबर 2026 को static assets वाले Workers बनाने में और 9 दिसंबर 2026 को upload में छोटी दिक्कत दर्ज है [25]। Admin थोड़ी देर बाद खुद दोबारा कोशिश करे। पुरानी साइट तब भी चलती रहनी चाहिए।

**भारत से दूरी:** इस PC से 26 दिसंबर 2026 को जाँचा तो Cloudflare की साइटों का जवाब भारत के ही शहरों (मुंबई, दिल्ली, हैदराबाद, नागपुर, पटना) से आया। यह एक इंटरनेट connection का एक बार का नतीजा है। हमारी साइट live होने पर `https://aapkanaam.in/cdn-cgi/trace` खोलकर `colo=` वाली लाइन Jio और Airtel दोनों से देखना।

## 3. साइट चालू करने के कदम (Windows)

"aapkanaam" की जगह आपका चुना हुआ नाम आएगा। खाता बनाना, password डालना, शर्तें मानना और पैसे देना हमेशा आप खुद करेंगे।

### 3.1 पहले एक बार: खाता और ताला

1. साइट के काम के लिए एक अलग email बनाओ। यह email आपके domain पर निर्भर न हो, वरना domain रुका तो email भी जाएगा।
2. Cloudflare का मुफ्त खाता बनाओ और तुरंत 2FA (दूसरा ताला) चालू करो। कम-से-कम दो तरीके और backup codes रखो। Windows Hello और फोन का fingerprint भी चलता है [20]।
3. इस Cloudflare खाते में सिर्फ यही साइट रखो। चाबी चोरी हो तो नुकसान यहीं तक रहे।

### 3.2 रास्ता क: बिना कोड, dashboard से (Pages)

यह सबसे आसान है, पर इसमें **अधिकतम 1,000 फाइलें** जाती हैं [2]। पहली जाँच या emergency के लिए ठीक है।

1. हमारे program से `dist` folder बनवाओ (तैयार साइट इसी में होती है)।
2. Cloudflare dashboard में **Workers & Pages** खोलो, फिर **Create application**, फिर Pages वाला **Get started**।
3. **Drag and drop your files** चुनो, project का नाम लिखो, `dist` folder या उसकी zip खींचकर छोड़ो।
4. **Deploy site** दबाओ। एक `pages.dev` वाला पता मिलेगा।
5. अगली बार उसी project में **Create a new deployment** और **production** चुनो।

सावधानी: ऐसे बना project बाद में Git वाले रास्ते पर नहीं बदला जा सकता; नया project बनाना पड़ेगा [2]।

### 3.3 रास्ता ख: admin panel का "Publish" बटन (हमारा सुझाव)

Cloudflare की एक direct upload API है (program से सीधे फाइल भेजने का रास्ता)। इसमें तीन कदम हैं: फाइलों की सूची भेजो, सिर्फ बदली हुई फाइलें भेजो, फिर नया version चालू करो [17]। यह Node.js के अपने पुर्ज़ों (`fetch` और `crypto`) से हो जाता है, कोई npm package नहीं चाहिए। Cloudflare इसे advanced रास्ता कहता है और ज़्यादातर लोगों को Wrangler की सलाह देता है [17], इसलिए इसे अच्छी तरह test करना होगा।

**API token (program की सीमित चाबी) बनाना** [20]:

1. Dashboard में profile icon, फिर **Settings**, फिर **Account settings**, फिर **Access management**, फिर **Account API tokens**, फिर **Create token**।
2. **Start from scratch** चुनो और account policy लो।
3. सिर्फ Workers का अधिकार दो, और कुछ नहीं। DNS, email, domain या billing का अधिकार कभी मत देना।
4. **Token expiration** में **90 days** चुनो। वरना token कभी खत्म नहीं होता।
5. Token एक ही बार दिखता है। उसे admin panel में डालो, जो उसे encrypt करके (ताला लगाकर) website folder के बाहर रखे। WhatsApp, email या notepad में कभी मत रखो।

अधिकार का नाम: Cloudflare ने अब नई भूमिकाएँ बनाई हैं। **Workers Editor** भूमिका एक ही Worker तक सीमित की जा सकती है और बनी हुई साइट को update कर सकती है। नया Worker बनाने के लिए **Workers Admin** चाहिए [19]। पर upload वाली API का पेज अभी सिर्फ **Workers Admin** या पुराना **Workers Scripts Write** लिखता है [18]। इसलिए पहले "Editor, सिर्फ इसी Worker पर" आज़माओ। न चले तो "Workers Scripts Write", सिर्फ इसी खाते पर।

### 3.4 रास्ता ग: command से

| काम | नया tool `cf` | पुराना tool Wrangler |
|---|---|---|
| लगाना | `npm install --global cf` | `npm i -D wrangler@latest` |
| Login | `cf auth login` | `npx wrangler login` |
| भेजना | `cf deploy` | `npx wrangler deploy` |
| बिना भेजे जाँच | `cf deploy --dry-run` | - |
| पुराने पर लौटना | dashboard से | `npx wrangler rollback` |

- Cloudflare नए और पुराने दोनों projects के लिए अब `cf` की सलाह देता है [14]। यह 28 सितंबर 2026 को beta में आया था [15]।
- पर सादे static folder के लिए `cf` अभी भी अंदर से Wrangler वाली setting पर टिका है [16]।
- Wrangler आधिकारिक रूप से macOS 13.5+, Windows 11 और नए Linux पर support होता है [13]। **इस PC पर Windows 10 है।** चल सकता है, पर हमने test नहीं किया और support नहीं मिलेगा।
- दोनों npm packages हैं, यानी शून्य-package नीति टूटती है। इसलिए इसे सिर्फ emergency के लिए रखो।

Wrangler के लिए सबसे छोटी setting फाइल `wrangler.jsonc`:

```json
{
  "name": "meri-site",
  "compatibility_date": "2026-12-25",
  "assets": { "directory": "./dist", "not_found_handling": "404-page" }
}
```

अपना domain जुड़ जाने के बाद इसमें `"workers_dev": false` भी जोड़ो। पहले जोड़ोगे तो साइट खोलने का कोई पता ही नहीं रहेगा।

### 3.5 रास्ता घ: Git से अपने-आप

Git यानी हर बदलाव का इतिहास रखने वाला tool। GitHub की private repository (बंद folder) को Cloudflare से जोड़ दो तो हर बदलाव पर साइट खुद publish होती है। Dashboard में: **Workers & Pages**, **Create application**, **GitHub**, repository चुनो, **Save and Deploy** [12]। ध्यान रहे: default में Cloudflare अपने कंप्यूटर पर Wrangler चलाकर publish करता है [12]; आपके PC पर कुछ install नहीं होता।

सुरक्षा वाली रिपोर्ट (`06-security-research.md`) इसी रास्ते को पसंद करती है, क्योंकि इतिहास और backup साथ मिलते हैं। रास्ता ख में एक खाता कम सँभालना पड़ता है और GitHub ठप हो तो भी publish चलता है। **हमारी राय:** रोज़ का publish रास्ता ख से, और हर दिन की copy private GitHub में backup की तरह। बाद में फोन वाला काम चाहिए तो रास्ता घ तैयार मिलेगा।

### 3.6 अपना domain जोड़ना

1. Cloudflare dashboard में **Domains**, फिर **Onboard a domain**, अपना नाम लिखो, **Free** plan चुनो [27]।
2. Cloudflare दो nameserver (domain की दिशा बताने वाले server) देगा। Registrar (जहाँ से domain खरीदा) की वेबसाइट में पुराने हटाकर ये दो डालो [27]।
3. Domain "Active" होने का इंतज़ार करो।
4. **Workers & Pages**, अपना Worker, **Settings**, **Domains & Routes**, **Add**, **Custom Domain**। `aapkanaam.in` लिखो। DNS record और HTTPS का certificate Cloudflare खुद बनाता है [9]।
5. `www` को मुख्य नाम पर भेजने का redirect rule बनाओ: `http*://www.*` से `https://${2}`, code 301 [28]।
6. **SSL/TLS**, **Edge Certificates**, **Always Use HTTPS** चालू करो [29]।
7. `workers.dev` वाला पता बंद करो, ताकि Google को साइट दो जगह न दिखे।

### 3.7 contact@aapkanaam.in (मुफ्त email forwarding)

1. **Compute**, **Email Service**, **Email Routing**, **Onboard Domain**, **Done** [30]।
2. **Destination Addresses** में अपना email जोड़ो और verify करो।
3. **Routing Rules**, **Create routing rule**, `contact`, "Send to an email", **Save**।
4. किसी दूसरे email से test भेजो।

मुफ्त plan में आने वाली mail की सीमा नहीं है [31]। **ध्यान रहे:** यह सिर्फ mail आने का रास्ता है। जवाब दोगे तो आपका असली Gmail पता दिखेगा। इसलिए 3.1 वाला अलग email ही इस्तेमाल करो। बाहर किसी को भी mail भेजना हो तो Workers Paid चाहिए [31]।

### 3.8 बिना cookie के analytics

Cloudflare Web Analytics मुफ्त है और Cloudflare कहता है कि वह visitors की निजी जानकारी नहीं जुटाता [32]। चालू करना: **Web Analytics**, **Add a site**, अपना domain, **Done** [33]। पेज पर `Cache-Control: no-transform` हो तो यह अपने-आप नहीं जुड़ता [33]। Ad-blocker इसे रोकते हैं [33], इसलिए असली पाठक दिखाई गई संख्या से ज़्यादा होंगे।

ऐड आने पर AdSense की cookies अलग बात है; उसकी सहमति और privacy policy दूसरी रिपोर्ट में है।

### 3.9 Google और Bing में साइट जोड़ना

1. **Google Search Console:** "Domain" वाली property चुनो। यह http, https और सारे subdomain एक साथ दिखाती है, और सिर्फ DNS record से verify होती है [88]। Google जो TXT record दे, उसे Cloudflare के DNS में डाल दो।
2. **Sitemap:** Sitemaps report में `https://aapkanaam.in/sitemap.xml` डालकर **Submit** दबाओ [89]।
3. **Bing Webmaster Tools:** **My Sites**, **Import**, और Search Console से साइट ले आओ। अलग verify नहीं करना पड़ता [90]।
4. **IndexNow** (नया पेज बनते ही Bing जैसे search engines को बताने का तरीका): साइट की जड़ में एक key फाइल रखो और publish के बाद बदले हुए पते भेज दो। एक बार में 10,000 पते तक [91]।
5. **Google Indexing API** सिर्फ उन पेजों के लिए है जिनमें JobPosting (नौकरी का खास data) या live video हो [92]। Result, admit card और answer key के लिए इसका इस्तेमाल मत करो।

## 4. Domain: `.in` या `.com`

### 4.1 दाम (26 दिसंबर 2026)

| Registrar | `.in` पहली बार | `.in` renewal | `.com` पहली बार | `.com` renewal |
|---|---|---|---|---|
| BigRock [63][66] | 1 साल ₹549; या 3 साल ₹1,799 | ₹899 | 1 साल ₹749 | ₹1,479 |
| Hostinger [61][65] | 3 साल ₹1,799 (पहला साल ₹1) | ₹899 | 3 साल ₹2,999 (पहला साल ₹1) | ₹1,499 |
| GoDaddy [62][64] | पहला साल ₹1, पर 3 साल लेने पर | ₹899 हर अतिरिक्त साल | पहला साल ₹1, पर 3 साल लेने पर | ₹1,699 हर अतिरिक्त साल |
| Namecheap [67] | $9.98 (करीब ₹928) | $11.98 (करीब ₹1,114) | - | - |
| Cloudflare [71][72] | नहीं बेचता | - | $11.17 (करीब ₹1,038) | वही दाम |

- **"₹1 में domain" का सच:** यह सिर्फ 3 साल एक साथ लेने पर है। असली bill ₹1,799 है।
- Hostinger के दाम में GST अलग से जुड़ता है [61]।
- Cloudflare का `.com` दाम एक दूसरी वेबसाइट के tracker से है [72]; Cloudflare सिर्फ इतना कहता है कि वह लागत के दाम पर बेचता है। खरीदते समय जाँच लेना।
- Registrar का चुनाव दाम से ज़्यादा इन बातों पर करो: 2FA मिले, transfer lock हो, auto-renew हो, और nameserver बदलने दे।

### 4.2 `.in` के नियम

| नियम | मतलब |
|---|---|
| सही नाम, पता, फोन और email ज़रूरी [68] | गलत जानकारी पर domain तुरंत रुक या रद्द हो सकता है |
| नाम छिपाने वाली proxy/privacy सेवा मना [68][70] | छिपाया तो आपको मालिक नहीं माना जाएगा |
| KYC (पहचान की जाँच) ज़रूरी [69] | नाम ID card से बिल्कुल मिलना चाहिए [75] |
| Registry अपनी समझ से domain रोक या रद्द कर सकती है [68] | लंबी सूचना की गारंटी नहीं |
| महँगा बेचने के लिए domain जमा करना मना [70] | सिर्फ अपने इस्तेमाल का नाम लो |

- एक law firm के अनुसार 2026 से registration या renewal के 7 दिन के अंदर KYC पूरा करना है [76]। Hostinger फोन और email verify करवाता है; 7 दिन में email verify न हो तो domain रुक सकता है [74]।
- **क्या मेरा पता सबको दिखेगा?** हमने `google.in` का सार्वजनिक record देखा: नाम, email, फोन, गली और शहर छिपे थे; संस्था का नाम, राज्य और देश दिख रहे थे [79]। यानी आम आदमी को सब नहीं दिखता, पर registry और कानून के पास पूरी जानकारी रहती है। "Organisation" वाले खाने में सोच-समझकर लिखना, वह दिख सकता है।

### 4.3 नाम चुनने में सबसे बड़ा जोखिम

- Hostinger बताता है कि Fin, Tax, Digital, India, National जैसे शब्दों वाले `.in` नाम registry हाथ से जाँचती है और यह सूची बढ़ सकती है [74]।
- **असली उदाहरण:** जुलाई 2026 में `chalosansad.in` बनने के 3 दिन बाद रोक दिया गया। पहले WHOIS (मालिक की जानकारी) की गलती बताई गई, फिर "critical keyword", और सितंबर में राष्ट्रीय चिह्न और नाम वाले कानून का हवाला दिया गया [77][96]। यह बात मालिक की मदद कर रही संस्था की तरफ से है; दूसरा पक्ष इसे नियम का पालन मानता है और बताता है कि `.com` वाला पता चलता रहा [78]।
- सरकार ने इसी नियम से `mygov.in`, `newindia.in` और `govts.in` जैसे नाम वापस लिए हैं [73]।
- Registry की पुरानी आरक्षित सूची (2004-05) में gov, india और bihar जैसे नाम हैं। उसमें sarkari, rojgar, naukri और result नहीं मिले [80]। पर यह गारंटी नहीं है, क्योंकि "critical keyword" की कोई सार्वजनिक सूची नहीं मिली।

**सुझाव:** एक नया, अपना गढ़ा हुआ brand नाम लो। उसमें India, Bharat, Bihar, Gov, Sansad, Ministry, National, Board या किसी आयोग का नाम न हो। "Sarkari Result" या "Rojgar Bihar" से मिलता-जुलता नाम भी मत लो। `.in` मुख्य रखो और वही नाम `.com` में भी खरीदो। `.in` रुक जाए तो `.com` पर साइट कुछ मिनट में चालू हो सकती है।

### 4.4 नाम खाली है या नहीं, खुद जाँचो

RDAP registry का आधिकारिक record खोजने का तरीका है। Browser में ये पते खोलो:

- `.in` के लिए: `https://rdap.nixiregistry.in/rdap/domain/aapkanaam.in` [79]
- `.com` के लिए: `https://rdap.verisign.com/com/v1/domain/aapkanaam.com` [81]

Record खुले तो नाम बिक चुका है। "404" या "not found" आए तो शायद खाली है। हमने आज दोनों तरह के नाम से जाँचा और यह सही चला। आरक्षित नाम यहाँ खाली दिख सकता है, इसलिए आखिरी पुष्टि registrar पर होगी। किसी अनजान "domain checker" साइट पर अपना पसंदीदा नाम मत खोजो।

## 5. पहले साल का खर्च

| चीज़ | कम-से-कम | सुझाव | बढ़ने पर |
|---|---|---|---|
| `.in` domain | 1 साल ₹549 + GST = करीब ₹648 | 3 साल ₹1,799 + GST = करीब ₹2,123 | वही |
| `.com` domain | - | करीब ₹1,038 (Cloudflare, $11.17) | वही |
| Hosting | ₹0 | ₹0 | Workers Paid $60 साल = करीब ₹5,577 |
| HTTPS, DDoS बचाव | ₹0 | ₹0 | ₹0 |
| contact@ email forwarding | ₹0 | ₹0 | ₹0 |
| Analytics | ₹0 | ₹0 | ₹0 |
| Telegram channel और bot | ₹0 | ₹0 | ₹0 |
| **कुल (हमारा हिसाब), Cloudflare पर GST न लगे तो** | **करीब ₹650** | **करीब ₹3,200** | **करीब ₹8,700** |
| **कुल, Cloudflare पर भी 18% GST लगे तो [95]** | **करीब ₹650** | **करीब ₹3,350** | **करीब ₹9,950** |

Cloudflare के पेज पर GST की दर नहीं लिखी; 18% हमारा अनुमान है। पैसे देने से पहले bill में "Tax" वाली लाइन देख लेना।

**ज़रूरत पड़ने पर अलग से:**

- Cloudflare Pro (ज़्यादा firewall नियम): सालाना लेने पर $20 महीना, यानी करीब ₹22,300 साल (18% GST लगे तो करीब ₹26,300) [23][95]। महीने-महीने लेने पर $25। शुरू में ज़रूरी नहीं।
- Web push सेवा: नीचे भाग 7 देखें।
- दूसरे साल सिर्फ domain renewal: `.in` ₹899 + GST = करीब ₹1,061, अगर 1 साल वाला लिया था।

तुलना के लिए: WordPress वाला Hostinger Premium 48 महीने का ₹7,152 + GST = करीब ₹8,439 एक साथ माँगता है [48]।

डॉलर में भुगतान पर बैंक अपनी फीस या tax जोड़ सकता है; वह हमने नहीं जोड़ा।

## 6. बाद में फोन से update कैसे करें

| तरीका | कैसे चलता है | फायदा | नुकसान |
|---|---|---|---|
| **1. सिर्फ PC** (शुरुआत) | Admin सिर्फ अपने कंप्यूटर के अंदर खुलता है | सबसे सुरक्षित; इंटरनेट पर कोई login पेज नहीं | बाहर रहो तो update नहीं |
| **2. GitHub से** | फोन के browser से private repository की फाइल बदलो, Cloudflare खुद publish करे | PC बंद हो तब भी चलेगा; पूरा इतिहास | फाइल का format बिगड़ सकता है; form नहीं मिलता; GitHub खाता नई चाबी बन जाता है |
| **3. Cloudflare Tunnel + Access** | फोन से admin का पता खोलो, पहले Cloudflare पहचान जाँचे, फिर PC वाला admin खुले | वही पूरा form; router में कोई port (दरवाज़ा) नहीं खुलता [35] | PC और इंटरनेट चालू रहना चाहिए; admin का रास्ता इंटरनेट से जुड़ जाता है |
| **4. Cloud में admin** | Admin खुद Cloudflare पर चले, Access के पीछे | PC की ज़रूरत नहीं | सबसे ज़्यादा नया कोड और सबसे बड़ा खतरा |

- **Access** Cloudflare का चौकीदार है। यह default में सबको रोकता है; सिर्फ आपकी सूची वाला email अंदर जाता है [34]। ऊपर से फोन के fingerprint या authenticator app की जाँच भी लगा सकते हैं [36]।
- यह 50 लोगों तक मुफ्त है [23]। पर मुफ्त plan चुनने पर भी setup में payment की जानकारी माँगी जाती है [37]। वह आप खुद भरोगे।

**सुझाव:** पहले 2-3 महीने तरीका 1। फिर ज़रूरत लगे तो तरीका 3, इन शर्तों के साथ:

1. Access में सिर्फ आपका एक email, और passkey/fingerprint ज़रूरी।
2. हमारे admin का अपना password और TOTP (6 अंक का कोड) भी बना रहे। दो अलग ताले।
3. Session 30 मिनट से 1 घंटे का।
4. फोन वाले रास्ते से सिर्फ पोस्ट लिखना और publish करना हो। Token देखना, setting बदलना और backup उतारना सिर्फ PC पर।

## 7. पाठकों तक सूचना: Web Push और Telegram

### 7.1 Web Push

Web push यानी साइट बंद हो तब भी browser में आने वाली सूचना।

| विकल्प | दाम | मेहनत | निजता |
|---|---|---|---|
| **अपना (VAPID)** | Cloudflare की मुफ्त सीमा में शुरू हो सकता है | सबसे ज़्यादा: encryption, database और कतार खुद बनानी होगी | सबसे अच्छी; data अपने पास |
| **Firebase Cloud Messaging** | भेजने का पैसा नहीं; default सीमा 6,00,000 संदेश प्रति मिनट [85] | मध्यम | Google की script जुड़ती है |
| **OneSignal** | मुफ्त में एक बार में 10,000 लोगों तक; Growth $19 महीना + हर web push subscriber $0.004 [82] | कम | data बाहरी कंपनी के पास |
| **Webpushr** | 10,000 तक मुफ्त; 50,000 तक $29 महीना; 1,00,000 तक $49 महीना [84] | कम | data बाहरी कंपनी के पास |
| **LaraPush** (sarkariresult.com पर यही है) | एक बार $499 या $799, tax अलग [83] | मध्यम | कंपनी unlimited subscribers का दावा करती है |

- VAPID वह मानक है जिससे push server पहचानता है कि सूचना असली साइट ने भेजी है। हर सूचना को encrypt करना पड़ता है और दस्तखत 24 घंटे से ज़्यादा नहीं चल सकता [86]।
- अपना push बनाने की मुफ्त सीमाएँ: D1 database में रोज़ 1,00,000 rows लिखना [38], और एक बार में एक Worker से सीमित बाहरी requests [4]। इसलिए हज़ारों लोगों को टुकड़ों में भेजना पड़ेगा।
- iPhone पर web push तभी चलता है जब पाठक साइट को Home Screen पर जोड़े [87]। भारत के मोबाइल में iPhone सिर्फ 5.2% हैं [51], इसलिए यह बड़ी दिक्कत नहीं।

**सुझाव:** पहले दिन push मत लगाओ। यह साइट का पहला online database होगा, यानी सुरक्षा का नया बोझ। जब रोज़ के पाठक पक्के हो जाएँ तब अपना VAPID वाला बनाओ। पेज खुलते ही अनुमति मत माँगो; "इस भर्ती की सूचना चाहिए" बटन दबाने पर ही माँगो।

### 7.2 Telegram

Telegram channel मुफ्त है और bot (अपने-आप post करने वाला खाता) से जुड़ सकता है। Bot की आधिकारिक सीमाएँ [93]:

- एक chat में 1 सेकंड में 1 से ज़्यादा संदेश मत भेजो।
- Group में 1 मिनट में 20 से ज़्यादा नहीं।
- अलग-अलग लोगों को कुल मिलाकर लगभग 30 प्रति सेकंड (पैसे देकर यह सीमा बढ़ती है; हमें ज़रूरत नहीं)।
- सीमा पार हो तो error 429 आता है और रुकने का समय बताया जाता है।

Channel में एक post सारे सदस्यों तक जाती है, इसलिए ये सीमाएँ हमारे लिए बहुत हैं। Bot का token भी चाबी है; उसे Cloudflare token जैसा ही सुरक्षित रखो, और bot को channel में सिर्फ post करने का अधिकार दो।

## हमारी वेबसाइट के लिए सुझाव

**अभी (साइट live होने से पहले):**

1. अपना Node.js generator, शून्य npm package। Output सिर्फ `dist` folder में।
2. Hosting: Cloudflare Workers Static Assets, मुफ्त plan।
3. Admin में एक "Publish" बटन: पहले जाँच, फिर backup, फिर upload, फिर live साइट खोलकर मिलान।
4. फाइलों का मीटर admin में दिखे: 18,000 पर चेतावनी, 20,000 पर रोक। 10 नई पोस्ट रोज़ हों तो साल में करीब 3,650 पेज बनेंगे (हमारा अनुमान), यानी सीमा आने में 4-5 साल लग सकते हैं।
5. हर भर्ती का एक ही पेज रखो और उसी पर admit card, result और answer key जोड़ते जाओ। इससे फाइलें कम रहेंगी और पाठक को एक ही पता याद रहेगा।
6. अपने HTML, CSS और JS का वज़न 100 KB से नीचे रखो (ऐड छोड़कर)। दोनों बड़ी साइटों के जाँचे गए पेज करीब 1,053 KB और 1,809 KB के थे (`00-dono-website-ki-seedhi-jaanch.md`)।
7. नाम चुनो, RDAP से जाँचो, फिर `.in` 3 साल + `.com` 1 साल लो। दोनों पर auto-renew और transfer lock।
8. Email forwarding, Web Analytics, Search Console, Bing और Telegram channel चालू करो। सब मुफ्त।

**कमाई शुरू होने पर:**

9. Workers Paid ($5 महीना) लो।
10. एक दूसरे host पर साइट की तैयार copy डालने का अभ्यास करो, ताकि Cloudflare खाता बंद हो तो भी साइट लौट आए।

**बाद में (3-6 महीने):**

11. फोन से update: Tunnel + Access।
12. अपना web push, सिर्फ बटन दबाने पर अनुमति माँगकर।

**मत करो:** WordPress plugin वाला रास्ता, GitHub Pages या Vercel Hobby पर ऐड वाली साइट, 48 महीने की hosting का एक साथ पैसा, सरकारी जैसा दिखने वाला domain, और token को chat में भेजना।

## जो पता नहीं चल सका

- Wrangler या `cf` इस Windows 10 PC पर सच में चलता है या नहीं। हमने install नहीं किया।
- एक ही Worker तक सीमित "Editor" token direct upload API पर पूरा चलता है या नहीं। Cloudflare के दो पेज अलग बात लिखते हैं [18][19]। असली खाते पर test करना होगा।
- "Critical keyword" वाले `.in` शब्दों की पूरी सूची। कोई सार्वजनिक सूची नहीं मिली।
- `.in` KYC किस तारीख से हर registrar पर लागू हुआ। स्रोतों में अलग तारीखें मिलीं।
- Cloudflare ने कहीं साफ लिखकर नहीं कहा कि मुफ्त plan पर ऐड चलेंगे। हमने सिर्फ यह देखा कि मनाही नहीं है।
- Netlify के मुफ्त plan का कमाई वाला नियम।
- Cloudflare Registrar का `.com` दाम उसके अपने पेज से। दाम दूसरी साइट के tracker से लिया है [72]।
- Cloudflare के मुफ्त plan का traffic Jio और Airtel पर हमेशा भारत से ही आता है या नहीं। Cloudflare community में अप्रैल 2026 की एक शिकायत search में दिखी कि मुफ्त plan का traffic यूरोप से आ रहा था, पर वह पेज खुला नहीं। Live होने पर जाँचना होगा।
- 5,000 या 20,000 पेज बनाने और upload करने में हमारा program कितना समय लेगा। Program बनने पर नापेंगे।
- Blogger की पोस्ट-संख्या की आधिकारिक सीमा।

## स्रोत

सभी 26 दिसंबर 2026 को खोले गए।

### Cloudflare

1. https://developers.cloudflare.com/pages/ : नई साइट के लिए Workers की सलाह
2. https://developers.cloudflare.com/pages/get-started/direct-upload/ : Pages में फाइल खींचकर डालना, 1,000 फाइल की सीमा
3. https://developers.cloudflare.com/pages/platform/limits/ : Pages की सीमाएँ
4. https://developers.cloudflare.com/workers/platform/limits/ : Workers की सीमाएँ
5. https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/ : static requests मुफ्त
6. https://developers.cloudflare.com/workers/platform/pricing/ : $5 plan, bandwidth का charge नहीं, caching की टिप्पणी
7. https://developers.cloudflare.com/workers/static-assets/headers/ : `_headers`
8. https://developers.cloudflare.com/workers/static-assets/redirects/ : `_redirects`
9. https://developers.cloudflare.com/workers/configuration/routing/custom-domains/ : अपना domain
10. https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/ : पुराने version पर लौटना
11. https://developers.cloudflare.com/workers/versions-and-deployments/version-skew/ : publish के समय नई-पुरानी फाइलों का टकराव
12. https://developers.cloudflare.com/workers/ci-cd/builds/ और https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/ : Git से publish और उसकी सीमा
13. https://developers.cloudflare.com/workers/wrangler/install-and-update/ : Wrangler किन systems पर support है
14. https://developers.cloudflare.com/cf/get-started/ : नया `cf` tool और commands
15. https://blog.cloudflare.com/cloudflare-cf-cli-launch/ : `cf` की घोषणा
16. https://developers.cloudflare.com/cf/projects/ : static folder और Wrangler setting
17. https://developers.cloudflare.com/workers/static-assets/direct-upload/ : तीन कदम वाली upload API
18. https://developers.cloudflare.com/api/workers/assets/upload/methods/create-session/ : upload API कौन-से अधिकार मानती है
19. https://developers.cloudflare.com/workers/authorization/workers/ : Workers Editor और Admin भूमिकाएँ
20. https://developers.cloudflare.com/fundamentals/api/get-started/create-token/ और https://developers.cloudflare.com/fundamentals/user-profiles/2fa/ : token बनाना और 2FA
21. https://www.cloudflare.com/terms/ : मौजूदा शर्तें
22. https://www.cloudflare.com/terms-update/ : 15 जनवरी 2027 से लागू शर्तें
23. https://www.cloudflare.com/plans/ : Free, Pro और Zero Trust के दाम
24. https://www.cloudflare.com/service-specific-terms-application-services/ : video और बड़ी फाइलों का नियम
25. https://www.cloudflarestatus.com/api/v2/incidents.json : दिसंबर 2026 की दर्ज दिक्कतें
26. https://developers.cloudflare.com/ddos-protection/ : हर plan पर DDoS बचाव
27. https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/ : domain को Cloudflare पर लाना
28. https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/ : www का redirect
29. https://developers.cloudflare.com/ssl/edge-certificates/additional-options/always-use-https/ : हमेशा HTTPS
30. https://developers.cloudflare.com/email-service/get-started/route-emails/ : email forwarding के कदम
31. https://developers.cloudflare.com/email-service/platform/pricing/ : email के दाम
32. https://developers.cloudflare.com/web-analytics/about/ : Web Analytics और निजता
33. https://developers.cloudflare.com/web-analytics/get-started/ और https://developers.cloudflare.com/web-analytics/faq/ : चालू करना और कमियाँ
34. https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/ : Access
35. https://developers.cloudflare.com/tunnel/ : Tunnel
36. https://developers.cloudflare.com/cloudflare-one/access-controls/access-settings/independent-mfa/ : Access में दूसरा ताला
37. https://developers.cloudflare.com/cloudflare-one/setup/ : मुफ्त plan में भी payment की जानकारी
38. https://developers.cloudflare.com/d1/platform/pricing/ : D1 की मुफ्त सीमा

### दूसरे hosts

39. https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits : GitHub Pages की सीमाएँ
40. https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features : कमाई वाली साइट का नियम
41. https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/ : Netlify credits
42. https://vercel.com/legal/terms : Hobby सिर्फ गैर-कमाई के लिए
43. https://vercel.com/docs/limits/fair-use-guidelines : Vercel की सीमा
44. https://firebase.google.com/pricing : Firebase के दाम
45. https://firebase.google.com/docs/hosting/usage-quotas-pricing : सीमा पार होने पर क्या होता है
46. https://aws.amazon.com/cloudfront/pricing/ : CloudFront के plans
47. https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/flat-rate-pricing-plan.html : सीमा पार होने पर क्या होता है
48. https://www.hostinger.com/in/pricing : Hostinger भारत के दाम

### टेक्नोलॉजी, speed और सुरक्षा

49. https://cdn.httparchive.org/v1/cwv?technology=WordPress&geo=India&rank=ALL&start=latest : HTTP Archive का data, 1 नवंबर 2026; `technology=` बदलकर बाकी देखे
50. https://gs.statcounter.com/android-version-market-share/mobile/india : Android versions, नवंबर 2026
51. https://gs.statcounter.com/os-market-share/mobile/india : Android और iPhone का हिस्सा, नवंबर 2026
52. https://gs.statcounter.com/browser-market-share/mobile/india : मोबाइल browser, नवंबर 2026
53. https://patchstack.com/whitepaper/state-of-wordpress-security-in-2026/ : WordPress की कमज़ोरियाँ, साल 2025
54. https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components : React/Next.js की खराबी
55. https://wordpress.org/about/requirements/ : WordPress की ज़रूरतें
56. https://support.google.com/blogger/answer/9691230?hl=en : Blogger का domain और ads.txt
57. https://gohugo.io/about/introduction/ : Hugo
58. https://www.11ty.dev/docs/ : Eleventy को Node.js चाहिए
59. https://web.dev/articles/vitals : Core Web Vitals की सीमाएँ
60. https://www.cisa.gov/news-events/alerts/2025/09/23/widespread-supply-chain-compromise-impacting-npm-ecosystem : npm का कीड़ा

### Domain

61. https://www.hostinger.com/in/tld/in-domain : Hostinger `.in`
62. https://www.godaddy.com/en-in/tlds/in-domain : GoDaddy `.in`
63. https://www.bigrock.in/tld/in-domain : BigRock `.in`
64. https://www.godaddy.com/en-in/tlds/com-domain : GoDaddy `.com`
65. https://www.hostinger.com/in/tld/com-domain : Hostinger `.com`
66. https://www.bigrock.in/tld/com-domain : BigRock `.com`
67. https://www.namecheap.com/domains/registration/cctld/in/ : Namecheap `.in`
68. https://www.registry.in/system/files/Terms_and_Conditions_for_Registrants.pdf : `.in` की शर्तें
69. https://www.registry.in/kyc-mandatory : KYC ज़रूरी
70. https://www.registry.in/advisories : privacy सेवा और नाम जमा करने पर रोक
71. https://www.cloudflare.com/tld-policies/ : Cloudflare कौन-से नाम बेचता है (`.in` नहीं)
72. https://cfdomainpricing.com/ : Cloudflare के `.com` दाम का बाहरी tracker, 25 दिसंबर 2026 का
73. https://www.registry.in/system/files/acquisitions-of-domain-name-for-govt-04-08-2025.pdf : सरकार ने जो नाम लिए
74. https://www.hostinger.com/support/requirements-to-register-in-domains-at-hostinger/ : `.in` की जाँच और रुकने वाले शब्द
75. https://domainindia.com/support/kb/mandatory-kyc-for-in-domains : KYC कैसे होता है
76. https://hlc.com/en/publications/nixi-nixes-domain-investing : 7 दिन वाला KYC नियम
77. https://internetfreedom.in/nixi-drops-its-critical-keyword-reaches-for-the-emblems-act-instead/ : `chalosansad.in` का मामला, मालिक का पक्ष
78. https://www.techpolicylaw.org/posts/chalosansad-in-suspension-by-nixi-censorship-story-or-compliance-story-registration-dispute : उसी मामले पर दूसरी राय
79. https://rdap.nixiregistry.in/rdap/domain/google.in : `.in` का सार्वजनिक record
80. https://www.registry.in/system/files/Reserved_Names_0.pdf : आरक्षित नामों की पुरानी सूची
81. https://data.iana.org/rdap/dns.json : `.com` और `.in` के आधिकारिक RDAP server

### सूचना भेजना

82. https://onesignal.com/pricing : OneSignal
83. https://larapush.com/pricing/ : LaraPush
84. https://www.webpushr.com/pricing : Webpushr
85. https://firebase.google.com/docs/cloud-messaging/throttling-and-quotas : FCM की सीमा
86. https://web.dev/articles/push-notifications-web-push-protocol : VAPID और encryption
87. https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/ : iPhone पर web push

### Search engines, Telegram और रेट

88. https://support.google.com/webmasters/answer/9008080 : Search Console में मालिकाना साबित करना
89. https://support.google.com/webmasters/answer/7451001 : sitemap जमा करना
90. https://blogs.bing.com/webmaster/2019/9/Import-sites-from-Search-Console-to-Bing-Webmaster-Tools/ : Bing में import, जून 2025 में update
91. https://www.indexnow.org/documentation : IndexNow
92. https://developers.google.com/search/apis/indexing-api/v3/using-api : Indexing API किन पेजों के लिए है
93. https://core.telegram.org/bots/faq : Telegram bot की सीमाएँ
94. https://open.er-api.com/v6/latest/USD : डॉलर का रेट, 25 दिसंबर 2026

### तथ्य-जाँच में जुड़े स्रोत

95. https://developers.cloudflare.com/billing/understand/sales-tax/ : Cloudflare और भारत का GST
96. https://internetfreedom.in/first-invalid-whois-then-a-critical-keyword-iff-gives-legal-assistance-over-nixis-suspension-of-chalosansad-in/ : `chalosansad.in` का पहला लेख, तारीखों के साथ

## तथ्य-जाँच (26 दिसंबर 2026)

यह जाँच दूसरे व्यक्ति (independent fact-checker) ने हर स्रोत खुद दोबारा खोलकर की। दाम और सीमाएँ उसी दिन के हैं।

| दावा | नतीजा | स्रोत |
|---|---|---|
| Cloudflare नई static साइट के लिए Workers की सलाह देता है | सही | [1] |
| मुफ्त 20,000 और paid 1,00,000 फाइलें; एक फाइल 25 MiB | सही | [3][4] |
| Static requests मुफ्त, बिना सीमा; bandwidth का पैसा नहीं; paid plan $5 महीना | सही | [5][6] |
| `run_worker_first` और Workers Caching से खर्च या सीमा लगना | सही | [5][6] |
| Pages में खींचकर 1,000 फाइलें; बाद में Git पर नहीं बदलता | सही | [2] |
| `_headers` 100 नियम / 2,000 अक्षर; `_redirects` 2,000 + 100; rollback 100 versions | सही | [7][8][10] |
| Wrangler Windows पर सिर्फ Windows 11 को support करता है | सही | [13] |
| Upload API तीन कदम में; दो पेज अधिकार अलग लिखते हैं | सही | [17][18][19] |
| Cloudflare की शर्तें: ऐड पर रोक नहीं मिली; सेवा बिना सूचना बंद हो सकती है; नई शर्तें 15-01-2027 से | सही; "ऐड चलेंगे" ऐसा साफ लिखा भी नहीं मिला | [21][22][23] |
| 9 और 24 दिसंबर 2026 की upload वाली दिक्कतें | सही | [25] |
| GitHub Pages, Vercel Hobby, Firebase, CloudFront की सीमाएँ | सही; CloudFront पर "पहली भीड़ में असर नहीं" जोड़ा | [39]-[47] |
| Netlify मुफ्त में 1,50,000 पेज महीना | गलत निकला: requests के credits नहीं गिने थे; सही करीब 1,00,000 | [41] |
| Hostinger भारत के दाम (₹149 / ₹249; 48 महीने; GST अलग) | सही | [48] |
| Speed वाली table (भारत, नवंबर 2026) | सही; सातों प्रतिशत दोबारा निकाले | [49] |
| Android 94.75%, iPhone 5.2%, Chrome 90.71% | सही | [50][51][52] |
| BigRock, Hostinger, GoDaddy, Namecheap के domain दाम | सही; पेज browser में खोलकर देखे | [61]-[67] |
| Cloudflare पर `.com` $11.17 | पक्का नहीं हो सका: सिर्फ बाहरी tracker पर मिला, Cloudflare के अपने पेज पर नहीं | [72] |
| Cloudflare के दाम में GST नहीं जोड़ा था | सुधारा गया: GST वाला दूसरा कुल जोड़ा | [95] |
| `.in`: सही जानकारी, proxy मना, KYC ज़रूरी | सही | [68][69][70] |
| KYC 7 दिन में | सही कि law firm यही लिखती है; registry के अपने पेज पर 7 दिन लिखा नहीं मिला | [69][76] |
| `chalosansad.in` जुलाई 2026 में 3 दिन बाद रुका | सही; वजहों का क्रम पूरा किया | [77][96] |
| RDAP से नाम जाँचना; न मिले तो 404 | सही; दोनों पर चलाकर देखा | [79][81] |
| OneSignal, Webpushr, LaraPush, FCM के दाम और सीमाएँ | सही | [82]-[85] |
| IndexNow 10,000 पते; Indexing API सिर्फ JobPosting और live video | सही | [91][92] |
| Telegram bot की सीमाएँ | सही | [93] |
| डॉलर ₹92.95 और रिपोर्ट का जोड़-घटाव | सही | [94] |
