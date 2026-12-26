# सुरक्षा रिसर्च: ऐसी वेबसाइट कैसे हैक होती है और उसे बहुत मुश्किल निशाना कैसे बनाएँ

तारीख: 26 दिसंबर 2026। यह रिपोर्ट सिर्फ बचाव के लिए है। इसमें हमला करने का तरीका नहीं सिखाया गया है।

पढ़ने का तरीका: [1], [2] जैसे नंबर नीचे `## स्रोत` की लिस्ट से जुड़े हैं। [जाँच-1] से [जाँच-7] वे टेस्ट हैं जो हमने खुद इसी कंप्यूटर से किए; उनका ब्योरा भी वहीं है। जहाँ "हमारी राय" लिखा है, वह हमारा निष्कर्ष है, किसी स्रोत का दावा नहीं।

## सीधी बात

- **सबसे बड़ा फैसला सही है: static site रखो।** Static site यानी पहले से बने HTML पेज, जिनके पीछे इंटरनेट पर न कोई login पेज है, न database। 2025 में WordPress की दुनिया में 11,334 नई कमज़ोरियाँ मिलीं, जिनमें 91% plugins (ऊपर से जोड़े गए पुर्ज़े) में थीं [1]। हमारे पास plugin ही नहीं होंगे, इसलिए यह पूरा रास्ता बंद हो जाता है।
- **अब सबसे कमज़ोर कड़ी वेबसाइट नहीं, मालिक का कंप्यूटर और उसके खाते हैं।** 2025 के कई बड़े अभियानों में हमलावर ने कुछ तोड़ा नहीं, चोरी के असली password से login किया [4]। Password चुराने वाले Lumma malware से सबसे ज़्यादा संक्रमित Windows कंप्यूटर भारत में मिले [11]। **और इसी PC का Windows 10 अभी मई 2026 के update पर रुका है** [जाँच-7]। यह launch से पहले ठीक करने वाला पहला काम है।
- **Domain, Cloudflare, GitHub और Google खाते पर passkey या hardware key लगाओ।** SMS OTP सबसे कमज़ोर तरीका है और phishing (नकली पेज से ठगी) को सिर्फ passkey/security key ठीक से रोकती है [14]।
- **SEO spam हैक होने के सबसे आम नतीजों में दूसरे नंबर पर है (35.2%); पहले नंबर पर malware है (41.5%) [4]।** SEO spam यानी आपकी साइट में छिपे जुए जैसे पेज। 2025 में GoDaddy को 3,28,490 साइटों पर SEO spam मिला, और जुए का spam पहली बार जापानी spam से आगे निकला [4]। भारत के सरकारी portals भी इसके शिकार हुए हैं [5][6][7]।
- **AdSense के साथ सख्त CSP की एक असली दिक्कत है।** CSP वह header है जो browser को बताता है कि कौन-सी script चलेगी। Google सिर्फ nonce वाली सख्त CSP को support करता है [30], और nonce हर बार नया चाहिए [32], जो सादी static फाइल में नहीं हो सकता। इसलिए ऐड वाले और बिना ऐड वाले पेजों की policy अलग रहेगी (नीचे पूरी values हैं)।
- **`.in` domain पर मालिक का नाम छिपाने वाली proxy सेवा मना है, और registry बिना लंबी सूचना के domain रोक सकती है** [78][81]। नाम चुनने से पहले यह जोखिम समझ लो।
- **हैक होने पर पहले 6 घंटे अहम हैं।** CERT-In (भारत की सरकारी cyber सुरक्षा टीम) का 6 घंटे में सूचना देने का नियम कमाई करने वाली छोटी साइट पर भी लागू हो सकता है [86][87]।
- **100% सुरक्षित कुछ भी नहीं है।** इस plan से ज़्यादातर आम हमले बेकार हो जाते हैं, पर संक्रमित कंप्यूटर, खाता चोरी, गलत ऐड, नकली साइट और supplier के बंद होने का जोखिम बचा रहता है। पूरी लिस्ट नीचे है।

## 1. ऐसी साइटें असल में कैसे हैक होती हैं

### 1.1 WordPress के ताज़ा आँकड़े

| रिपोर्ट | मुख्य आँकड़े |
|---|---|
| Patchstack, फरवरी 2026 (साल 2025 का हिसाब) [1] | 11,334 नई कमज़ोरियाँ, 2024 से 42% ज़्यादा। 91% plugins में, 9% themes में, WordPress के अपने कोड में सिर्फ 6। 46% का इलाज सार्वजनिक होने तक नहीं आया था। |
| Patchstack, हमले की रफ्तार [1] | ज़्यादा निशाने वाली कमज़ोरियों पर पहला बड़ा हमला आने का weighted median समय 5 घंटे। करीब आधी गंभीर कमज़ोरियों पर 24 घंटे में हमला शुरू। |
| Patchstack, hosting की सुरक्षा [1] | Hosting कंपनियों की अपनी सुरक्षा ने टेस्ट में सिर्फ 26% हमले रोके। |
| Wordfence, 2026 की दूसरी तिमाही [2] | 2,073 नई कमज़ोरियाँ, 18.2 अरब password-guess हमले रोके, 5,73,000 संक्रमित साइटें (पिछली तिमाही से 21% ज़्यादा)। |
| Wordfence, साल 2024 [3] | 8,223 कमज़ोरियाँ, 96% plugins में, 35% बिना इलाज के। |
| GoDaddy/Sucuri, जून 2026 (साल 2025) [4] | 8,34,661 संक्रमित साइटें: malware 41.5%, SEO spam 35.2%, ज़बरदस्ती redirect 21.7%। |

ये कंपनियाँ सुरक्षा का सामान बेचती हैं और हर एक का गिनने का तरीका अलग है। इसलिए इन आँकड़ों को आपस में जोड़ना या सीधे तुलना करना ठीक नहीं।

**हमारे लिए मतलब:** "WordPress को update रखो" काफी नहीं है, क्योंकि 5 घंटे में हमला आ सकता है और कई कमज़ोरियाँ सार्वजनिक होने तक update आया ही नहीं होता (Patchstack: 46% [1])। इनमें से ज़्यादातर का इलाज बाद में आ जाता है: Wordfence के हिसाब से 2024 की 35% कमज़ोरियाँ बिना इलाज रहीं [3], और 2026 की दूसरी तिमाही के अंत में 2,073 में से 149 [2]। जो अकेला आदमी दिन में कई पोस्ट डालता है, वह इस दौड़ में हार सकता है। WordPress न रखना इस दौड़ से बाहर निकलना है।

### 1.2 चोरी के password और cookies

- **Infostealer** वह malware है जो browser में रखे password और cookies चुरा ले जाता है। Cookie वह छोटी फाइल है जिससे website को याद रहता है कि आप login हैं।
- GoDaddy ने server logs में देखा कि हमलावर ने सही password से login किया और लगभग 30 सेकंड में नकली plugin चालू कर दिया। उनका अनुमान है कि password admin के कंप्यूटर से Vidar या Lumma जैसे infostealer ने चुराए। 2FA (दूसरा ताला) होता तो यह हमला रुक जाता [4]।
- Microsoft के अनुसार 16 मार्च से 16 मई 2025 के बीच Lumma से संक्रमित Windows कंप्यूटरों में भारत पहले नंबर पर था: 44,197 [11]।
- **2FA भी पूरा बचाव नहीं है।** Cookie चोरी हो जाए तो password और OTP दोनों की ज़रूरत नहीं पड़ती। Google साफ कहता है कि कंप्यूटर में malware आ जाने के बाद सिर्फ software से cookie चोरी रोकना भरोसेमंद नहीं है। इसी के लिए Windows Chrome में DBSC आया, जो session को उसी मशीन की चिप से बाँध देता है [12]। यह तभी काम करता है जब website भी इसे अपनाए।
- नकली "browser update करो" या "CAPTCHA के लिए Windows key दबाओ" वाले पेज इसी चोरी का बड़ा रास्ता हैं। **नियम: कोई website आपसे Windows key दबाकर कुछ paste करने को कहे तो वह ठगी है** [4]।

### 1.3 SEO spam: जुए और जापानी पेज

| घटना | क्या हुआ |
|---|---|
| सरकारी links, जनवरी 2025 [5] | 90 से ज़्यादा gov.in links लोगों को सट्टे और निवेश-ठगी की साइटों पर भेज रहे थे। |
| CloudSEK, फरवरी 2025 [6] | 150 से ज़्यादा सरकारी portals प्रभावित। Redirect सिर्फ तब होता था जब आदमी mobile पर search से आए। मालिक कंप्यूटर पर सीधे खोले तो सब ठीक दिखता था। |
| Infoblox, अक्टूबर 2026 [7] | maharashtra.gov.in और online.esic.gov.in के नीचे DNS में जुए के नाम जोड़े गए। Server नहीं, DNS का इस्तेमाल हुआ। घुसने का तरीका पता नहीं चला। |
| जापानी keyword hack [8] | हज़ारों नकली जापानी पेज बन जाते हैं। हमलावर अक्सर खुद को Search Console का owner भी बना लेता है। |

**सीख:** मालिक को अपनी साइट ठीक दिखे, इसका मतलब यह नहीं कि सबको ठीक दिख रही है। जाँच mobile से, Google search के रास्ते, और `site:` search से करनी होगी।

### 1.4 ऐड और redirect वाला malware

- 2025 में सिर्फ एक अभियान "AdClick-Injector" ने 9,989 साइटों में ऐसी script डाली जो अपने-आप ऐड पर click कराकर redirect करती थी। उसने AdsTerra जैसे ad networks के links इस्तेमाल किए [4]।
- Google भी खराब ऐड पूरी तरह नहीं रोक पाता। 2025 में उसने 8.3 अरब ऐड रोके या हटाए, 99% से ज़्यादा दिखने से पहले [90]। भारत में 48.37 करोड़ ऐड हटाए गए [91]। यानी थोड़े ऐड दिखने के बाद पकड़े जाते हैं।
- **दुश्मन आपके ऐड पर बार-बार click करके भी नुकसान कर सकता है।** AdSense के नियम में ज़िम्मेदारी publisher की ही रहती है और खाता सीमित या बंद हो सकता है [17]। अपने ऐड पर खुद click करना या दोस्तों से कराना खाता बंद होने की सबसे आम वजहों में है [18]।

### 1.5 Domain, DNS और नकली साइट

- **Domain hijack:** registrar (जहाँ से domain खरीदा) का खाता चोरी हो जाए तो पूरी साइट, email और Google की पहचान दूसरे के हाथ में चली जाती है। हमें इसकी कुल संख्या का भरोसेमंद आँकड़ा नहीं मिला।
- **DNS takeover:** DNS वह फोन-डायरी है जो नाम को server से जोड़ती है। कोई पुराना record किसी बंद सेवा की तरफ इशारा करता रहे तो दूसरा आदमी वही जगह लेकर आपके नाम से साइट चला सकता है। बचाव: बेकार record तुरंत हटाओ, नए NS/CNAME/wildcard record पर नज़र रखो, DNS खाते पर मज़बूत login रखो [7]।
- **नकली भर्ती साइट भारत में असली समस्या है।** जून 2025 में नकली HSSC (हरियाणा कर्मचारी चयन आयोग) साइट QR code से फीस वसूलती पकड़ी गई; छह लोग हिरासत में लिए गए [9]। दिसंबर 2025 में दिल्ली पुलिस ने ASI (पुरातत्व विभाग) की नकली भर्ती साइट बनाने के मामले में दो लोगों को पकड़ा [10]।
- किसी sarkari-result जैसी private साइट की नकल का पुलिस से पक्का मामला हमें नहीं मिला। फिर भी नाम चलने पर नकल होना मुमकिन है।

### 1.6 Scraping और DDoS

- **Scraping** यानी bot से आपकी सारी पोस्ट copy कर लेना। Verizon के अनुसार AI bots का traffic महीने-दर-महीने 21% बढ़ रहा है, इंसानों का 0.3% [13]। Public पेज की copy पूरी तरह नहीं रोकी जा सकती। `robots.txt` की बात मानना bot की मर्ज़ी है; Cloudflare में AI bots को Search, Agent और Training के हिसाब से अलग-अलग रोकने का विकल्प है [93]।
- **DDoS** यानी नकली traffic की बाढ़ से साइट गिराना। 2026 की तीसरी तिमाही में Cloudflare ने network-layer के 1.82 करोड़ हमले गिने, पिछले साल से 208% ज़्यादा। 96% हमले 10 मिनट से कम चले [15]। Cloudflare का DDoS बचाव Free plan में भी unmetered (बिना मात्रा की सीमा) है [16]।

### 1.7 npm और developer tools का ज़हर

npm वह दुकान है जहाँ से Node.js के तैयार पुर्ज़े (packages) मुफ्त मिलते हैं। 2025-2026 में यही दुकान बड़ा रास्ता बनी:

| कब | क्या हुआ |
|---|---|
| सितंबर 2025 [19] | "Shai-Hulud" worm 500 से ज़्यादा packages में फैला और GitHub व cloud की चाबियाँ चुराईं। |
| 31 मार्च 2026 [21] | axios (हफ्ते में 10 करोड़ से ज़्यादा download) के दो ज़हरीले version करीब 2-3 घंटे रहे। Windows, Mac, Linux तीनों पर दूर से control करने वाला malware डाला। |
| अप्रैल से जुलाई 2026 [20] | कई और लहरें, जिनमें नकली Bitwarden CLI, Red Hat और AsyncAPI के packages शामिल थे। |
| 18 मई 2026 [24] | Nx Console नाम का VS Code extension (22 लाख से ज़्यादा install) करीब 11 मिनट ज़हरीला रहा। GitHub ने अगले दिन बताया कि एक कर्मचारी की मशीन ज़हरीले VS Code extension से टूटी और करीब 3,800 internal repositories चोरी हुईं। |
| 29 अक्टूबर 2026 [23] | Cursor की दुकान पर Claude Code extension का मिलावटी version मिला। सही नाम, सही publisher, फिर भी नकली। Anthropic के अपने channel और Microsoft की दुकान प्रभावित नहीं बताई गई। |

**सीख:** हमारी "कोई third-party package नहीं" वाली नीति पुराना ख्याल नहीं, बल्कि सीधा बचाव है। यही नियम editor के extensions पर भी लागू करो। npm ने v12 में packages की install script को default में बंद करने की घोषणा की [22], पर यह सिर्फ एक रास्ता बंद करता है।

### 1.8 AI से होने वाले हमले: असली सबूत क्या कहते हैं

| सबूत | कितना पक्का |
|---|---|
| Google (मई 2026): पहला zero-day exploit (ऐसी कमज़ोरी जिसका इलाज अभी नहीं आया) जिसे Google AI की मदद से बना मानता है [25] | Google का अपना अनुमान, सीधा सबूत सार्वजनिक नहीं |
| Google (17 नवंबर 2026): अपने-आप काम करने वाले AI agents असली घुसपैठ में दिखे। तरीके पुराने ही हैं (चोरी के password, बिना update के system), बस रफ्तार और संख्या बढ़ी [26] | Google की सीधी जाँच |
| Anthropic (नवंबर 2025): एक समूह ने करीब 30 संस्थाओं पर हमले का 80-90% काम AI से कराया; गिनी-चुनी जगह सफलता मिली। AI ने कई बार झूठी कामयाबी भी बताई [27] | कंपनी की अपनी रिपोर्ट |
| CERT-In (25 मई 2026): AI कमज़ोरी ढूँढने से हमले तक का समय घटा रहा है। Internet पर खुली, इस्तेमाल हो रही कमज़ोरी को जहाँ मुमकिन हो 12 घंटे में बंद करने की सलाह; बाकी गंभीर बाहरी कमज़ोरी 1 दिन में [28] | सरकारी सलाह |

**निष्कर्ष (हमारी राय):** AI ने नया जादू नहीं बनाया, पुराने हमले सस्ते और तेज़ किए हैं। सबसे अच्छा जवाब है कि इंटरनेट पर हमला करने लायक चीज़ ही कम रखी जाए। Phishing अब साफ हिंदी में भी आ सकती है, इसलिए "भाषा खराब है तो ठग है" वाला नियम अब काम नहीं करता।

## 2. तीन तरीकों की तुलना (attack surface)

Attack surface यानी वे सारी जगहें जहाँ से हमला हो सकता है। यह table हमारी राय है, ऊपर के सबूतों के आधार पर।

| हमले का रास्ता | WordPress | Online custom admin | Static + सिर्फ अपने PC पर admin (हमारा plan) |
|---|---|---|---|
| Plugin/theme की कमज़ोरी | बहुत ज़्यादा | नहीं | नहीं |
| Login पेज पर password का अंदाज़ा | हाँ, दुनिया भर से | हाँ, दुनिया भर से | नहीं; login इंटरनेट पर है ही नहीं |
| SQL injection / database चोरी | संभव | संभव | नहीं; database नहीं |
| Server पर malware file डालना | संभव | संभव | Host खाते में घुसे बिना नहीं |
| पोस्ट के रास्ते script (stored XSS) | संभव | संभव | संभव, अगर generator साफ न करे |
| Server/PHP/OS का update न होना | मालिक या host पर | मालिक पर | Host/CDN कंपनी पर |
| DDoS | कमज़ोर; हर पेज server बनाता है | मध्यम | मज़बूत; CDN से static फाइल |
| मालिक के PC में malware | बहुत गंभीर | बहुत गंभीर | **बहुत गंभीर, यही सबसे बड़ा बचा जोखिम** |
| Domain/host/Google खाता चोरी | बहुत गंभीर | बहुत गंभीर | **बहुत गंभीर, बराबर** |
| npm/supply chain | Plugins से | ज़्यादा, अगर packages हों | बहुत कम, अगर package शून्य रहें |
| खराब ऐड | बराबर | बराबर | बराबर |
| साफ version पर लौटना | मुश्किल | मुश्किल | आसान; पुराना version वापस चालू या PC से दोबारा build |
| किसी भी जगह से पोस्ट करना | आसान | आसान | कमी: वही PC चाहिए |

दोनों reference साइटों के main page पर हमने HSTS, X-Content-Type-Options, X-Frame-Options और Permissions-Policy headers नहीं पाए। rojgarbihar.com अपना PHP version भी सबको दिखाती है [जाँच-6]। यह हैक होने का सबूत नहीं है, पर हम आसानी से इससे बेहतर हो सकते हैं।

## 3. OWASP Top 10:2025 और हमारा जवाब

OWASP एक गैर-मुनाफा संस्था है जो web की 10 सबसे बड़ी कमज़ोरियों की लिस्ट बनाती है। मौजूदा लिस्ट 2025 की है [29]।

| # | कमज़ोरी | हम क्या करेंगे |
|---|---|---|
| A01 | Broken Access Control (बिना हक के पहुँच) | Admin सिर्फ `127.0.0.1` पर। हर request पर session जाँच, सिर्फ login पेज छोड़कर। Path traversal जाँच। |
| A02 | Security Misconfiguration (गलत setting) | Headers एक ही फाइल में, build के समय test। Preview URL बंद। Error में अंदरूनी जानकारी नहीं। |
| A03 | Software Supply Chain Failures | शून्य npm package। Node का LTS version। Editor extension कम से कम। |
| A04 | Cryptographic Failures | HTTPS + HSTS, argon2id, DPAPI, random सिर्फ `node:crypto` से। |
| A05 | Injection (इसमें XSS भी) | हर field को जगह के हिसाब से escape। पोस्ट में raw HTML मना। CSP। |
| A06 | Insecure Design | Login और database को इंटरनेट पर रखना ही नहीं। Publish से पहले बदलाव दिखाना। |
| A07 | Authentication Failures | लंबा password + TOTP + बढ़ती देरी। बाहर के खातों पर passkey। |
| A08 | Software or Data Integrity Failures | Build की hash सूची, live साइट से मिलान, Git में हर बदलाव। |
| A09 | Logging & Alerting Failures | Tamper पकड़ने वाला audit log, रोज़ की जाँच, email alert। |
| A10 | Mishandling of Exceptional Conditions (गड़बड़ी में गलत बर्ताव) | कोई भी जाँच fail हो तो काम रुके (fail closed)। अधूरा build कभी publish न हो। |

## 4. Public साइट के headers: पक्की values

Header वह छिपा निर्देश है जो server हर पेज के साथ browser को भेजता है।

### 4.1 सब पेजों के लिए

| Header | Value | क्यों |
|---|---|---|
| `Strict-Transport-Security` | शुरू में `max-age=300`, आगे 4.3 देखो | Browser सिर्फ HTTPS से खोले |
| `X-Content-Type-Options` | `nosniff` | Browser file का type अंदाज़े से न बदले [36] |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | दूसरी साइट को पूरा पता न जाए [36] |
| `X-Frame-Options` | `DENY` | पुराने browsers के लिए; नया तरीका CSP का `frame-ancestors` है [36] |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` | फालतू ताकत बंद। हर browser में support नहीं है [41] |
| `Cross-Origin-Opener-Policy` | `same-origin-allow-popups` | दूसरी साइट हमारी window को न छेड़े, ऐड की popup चले [38] |
| `Cross-Origin-Embedder-Policy` | **मत भेजो** | Google के GPT ads COEP वाले पेज पर support नहीं करते [37] |
| `Cross-Origin-Resource-Policy` | HTML और images पर मत लगाओ | WhatsApp/दूसरी साइट पर share की तस्वीर टूट सकती है (हमारी राय) |
| `X-XSS-Protection` | मत भेजो या `0` | पुराना और नुकसानदेह तरीका [36] |
| `Server`, `X-Powered-By` | जहाँ मुमकिन हो हटाओ | Version की जानकारी न दें [36] |

सावधानी: `Permissions-Policy` में autoplay, fullscreen या attribution जैसी चीज़ें बिना test किए बंद मत करो, ऐड की कमाई पर असर हो सकता है। COOP का AdSense पर असर Google ने कहीं लिखा हो, ऐसा हमें नहीं मिला; इसलिए live करने से पहले असली ऐड के साथ देखो।

### 4.2 CSP: AdSense के साथ क्या सही है

**Google क्या कहता है** [30][31]:

- AdSense के लिए CSP ज़रूरी नहीं है।
- CSP लगाओ तो सिर्फ सख्त (nonce वाली) CSP को support है, क्योंकि ऐड के domains बदलते रहते हैं। Domain की लिस्ट वाली CSP कभी भी बिना सूचना के टूट सकती है।
- Google की दी हुई policy के हिस्से: `object-src 'none'; base-uri 'none'; script-src 'nonce-{हर बार नया}' 'unsafe-inline' 'unsafe-eval' 'strict-dynamic' https: http:`
- पहले `Content-Security-Policy-Report-Only` से test करो।

शब्दों का मतलब:

- **nonce:** हर page view पर बना नया random कोड। सिर्फ वही script चलती है जिस पर यह कोड हो। इसे HTML में हमेशा के लिए लिख देना बेकार है, क्योंकि हमलावर भी पढ़ लेगा [32]।
- **hash:** script की उँगली की छाप। Static पेज के लिए web.dev यही तरीका बताता है [32]। Script में एक space बदला तो hash बदल जाएगा, इसलिए build program ही इसे निकाले।
- **'strict-dynamic':** जिस script पर भरोसा है, वह आगे की scripts ला सकती है। इसके साथ domain की लिस्ट, `'self'` और `'unsafe-inline'` को नया browser अनदेखा करता है [33]।

**हमारे पास तीन रास्ते हैं:**

| रास्ता | फायदा | कमी | सलाह |
|---|---|---|---|
| क. ऐड वाले पेज पर script की रोक नहीं, बाकी रोक चालू | ऐड नहीं टूटेंगे, server कोड नहीं | XSS के खिलाफ दूसरी परत नहीं | **शुरुआत इसी से** |
| ख. Cloudflare Pages Function से हर view पर नया nonce | Google का लिखा हुआ रास्ता | Edge पर कोड आ गया; Free plan में दिन की 1,00,000 requests की सीमा [45] | बाद में, traffic और ज़रूरत देखकर |
| ग. hash + 'strict-dynamic' loader | पूरी तरह static | AdSense के लिए Google ने इसे document नहीं किया | सिर्फ Report-Only में test |

हमने रास्ता "ग" का छोटा test किया: Chrome 156 में hash वाली छोटी script ने AdSense की `adsbygoogle.js` बिना किसी CSP शिकायत के load कर ली [जाँच-3]। **इसमें असली ऐड नहीं दिखाए गए थे**, इसलिए इससे यह साबित नहीं होता कि Auto ads या पर्दे वाला ऐड (Offerwall) भी चलेगा।

**Policy A: बिना ऐड वाले पेज** (Privacy, Contact, About, 404)

```
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'; trusted-types 'none'; upgrade-insecure-requests
```

इसके लिए inline script और inline style बिल्कुल नहीं होने चाहिए। Inline script रखनी ही हो तो `'self'` के साथ उसका `'sha256-...'` build के समय जोड़ो।

**Policy B: ऐड वाले पेज, पहले दिन से**

```
Content-Security-Policy: object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
```

**Policy C: ऐड वाले पेज, रास्ता "ख" लगाने पर** (`{N}` हर view पर नया, कम से कम 128 bit random, हर `<script>` tag पर वही)

```
Content-Security-Policy: script-src 'nonce-{N}' 'unsafe-inline' 'unsafe-eval' 'strict-dynamic' https: http:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
```

ध्यान रखने की बातें:

- `frame-ancestors` HTML के `<meta>` tag में काम नहीं करता, header ही चाहिए [34]।
- **Trusted Types** (खतरनाक जगह सीधे text डालने पर browser की रोक) फरवरी 2026 से सभी बड़े browsers में है [35]। हमारे test में इसने साधारण AdSense loader को रोक दिया [जाँच-3], इसलिए ऐड वाले पेज पर मत लगाओ। Admin और बिना ऐड वाले पेज पर लगाओ।
- CSP दूसरी परत है, असली इलाज नहीं [32]। Static साइट में असली बचाव generator का सही escaping है।
- `frame-ancestors 'none'` के साथ AdSense का अपना preview न खुले तो यही वजह हो सकती है। यह हमने test नहीं किया।

### 4.3 HSTS: धीरे-धीरे बढ़ाओ, preload मत करो

HSTS browser को याद दिलाता है कि यह साइट सिर्फ HTTPS से खुलेगी।

| चरण | Value | कब |
|---|---|---|
| 1 | `max-age=300` | पहले दिन |
| 2 | `max-age=604800` | सब ठीक रहे तो अगले दिन से एक हफ्ता |
| 3 | `max-age=2592000; includeSubDomains` | अगला एक महीना |
| 4 | `max-age=63072000; includeSubDomains` | फिर हमेशा (2 साल) |

यह सीढ़ी hstspreload.org की सलाह पर बनी है। फर्क इतना है कि वहाँ पहले चरण से ही `includeSubDomains` है; हमने सावधानी के लिए उसे तीसरे चरण से रखा है (हमारी राय)। वही साइट कहती है कि HSTS लगाओ, पर **preload की सलाह नहीं देती**, और लिस्ट से नाम हटने में महीने लगते हैं [39][40]। `includeSubDomains` तभी लगाओ जब हर subdomain HTTPS पर हो।

### 4.4 `_headers` फाइल (Cloudflare Pages)

```
/*
  Strict-Transport-Security: max-age=300
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin-allow-popups
  Content-Security-Policy: object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests

/privacy-policy/*
  ! Content-Security-Policy
  Content-Security-Policy: <Policy A>
```

- सीमा: 100 rules और हर लाइन 2,000 अक्षर। एक ही header दो rules से आए तो दोनों comma से जुड़ जाते हैं, इसलिए पहले `!` से हटाना पड़ता है [42]।
- यह फाइल Pages Functions के जवाबों पर लागू नहीं होती [42]। रास्ता "ख" लेने पर header कोड से ही भेजने होंगे।
- किसी दूसरे host (जैसे Apache) पर यही values `.htaccess` में `Header always set ...` से जाएँगी।

## 5. Admin panel (सिर्फ अपने PC पर): पक्की settings

### 5.1 Localhost भी अपने-आप सुरक्षित नहीं है

**DNS rebinding:** कोई बुरी website अपने नाम का पता बदलकर `127.0.0.1` कर देती है। तब browser उसे आपके PC के अंदर वाले server से बात करने देता है। जनवरी 2025 में मशहूर tool Vite में यही कमी मिली: Host header की जाँच न होने से कोई भी website local server से पढ़ सकती थी [59]।

बचाव, इसी क्रम में, हर request पर:

1. Server सिर्फ `127.0.0.1` पर सुने, `0.0.0.0` पर कभी नहीं।
2. `Host` header ठीक `127.0.0.1:PORT` या `localhost:PORT` हो, वरना `421`। हमारे test में सही Host को 200 और नकली Host को 421 मिला [जाँच-2]।
3. GET और HEAD के अलावा हर request में `Sec-Fetch-Site` की value `same-origin` हो। यह header न मिले तो `Origin` ठीक अपना होना चाहिए। दोनों न हों तो रोक दो [58]।
4. Session से जुड़ा CSRF token भी जाँचो। CSRF यानी दूसरी साइट का आपके login का फायदा उठाकर काम कराना। GET से कभी कोई बदलाव मत करो [58]।
5. कोई `Access-Control-Allow-Origin` header मत भेजो।

Chrome 142 से public साइट के local network छूने पर इजाज़त माँगता है [60]। यह अच्छी अतिरिक्त परत है, पर हमारी जाँच की जगह नहीं लेती।

### 5.2 Password

| चीज़ | Value |
|---|---|
| तरीका | argon2id, Node का built-in `crypto.argon2()` (v24.7.0 से) [49] |
| OWASP की न्यूनतम | `m=19456` (KiB), `t=2`, `p=1` [48] |
| **हमारी value** | `m=65536, t=3, p=1`, 16 byte random salt, 32 byte नतीजा; इस PC पर करीब 170 ms [जाँच-1] |
| विकल्प | scrypt `N=131072 (2^17), r=8, p=1` [48], साथ में `maxmem: 268435456` |
| लंबाई | कम से कम 15 अक्षर, 128 तक स्वीकार करो [48][52] |
| तुलना | सिर्फ `crypto.timingSafeEqual` |

**Developer के लिए चेतावनी:** scrypt की OWASP वाली value Node की default setting पर error देती है, क्योंकि `maxmem` सिर्फ 32 MiB है। हमने test में यही देखा; `maxmem` बढ़ाने पर चला और 366 ms लगे [जाँच-1]।

### 5.3 TOTP (मोबाइल app का 6 अंक वाला कोड)

| Setting | Value |
|---|---|
| Algorithm | HMAC-SHA-1, 6 अंक, 30 सेकंड (आम authenticator apps के लिए) |
| Secret | 20 byte (160 bit) random; RFC की न्यूनतम 128 bit, सलाह 160 [54] |
| घड़ी का फर्क | सिर्फ एक कदम आगे/पीछे |
| **Replay रोक** | सफल कोड का time-step file में लिखो; वही या उससे पुराना step दोबारा कभी मत मानो। RFC 6238 में यह अनिवार्य है [53] |
| Backup | 10 एक-बार वाले recovery codes, सिर्फ hash रखो, कागज़ पर print |

QR code अपने PC पर ही बने। Secret को किसी online QR website पर कभी मत डालो।

### 5.4 गलत कोशिशों पर देरी

- पहली 3 गलतियाँ सामान्य। उसके बाद 1, 2, 4, 8 सेकंड, यूँ दुगुनी होती देरी, अधिकतम 15 मिनट। OWASP दुगुनी होती देरी का तरीका बताता है [52]; 3 और 15 की संख्या हमारी राय है।
- गिनती खाते की हो, session की नहीं [52]। गिनती file में रहे, ताकि program दोबारा चलाने से शून्य न हो।
- Password और TOTP दोनों जाँचकर एक ही संदेश: "login नहीं हुआ"। कौन-सा गलत था, यह मत बताओ।

### 5.5 Session cookie

```
Set-Cookie: __Host-sid=<32 byte random, base64url>; Path=/; Secure; HttpOnly; SameSite=Strict
```

- हमने जाँचा: `__Host-` वाली cookie `http://127.0.0.1` पर Chrome 156 में चलती है [जाँच-2]। MDN भी localhost को `Secure` के HTTPS नियम से छूट बताता है [56]। दूसरे browsers में test करना बाकी है।
- Server पर token का सिर्फ SHA-256 रखो [55]।
- 15 मिनट खाली रहने पर और कुल 8 घंटे पर logout। दोनों OWASP की बताई सीमा के अंदर हैं [55]।
- Login के बाद नया token दो। Password बदलने पर सारे sessions बंद।
- **Cookie port अलग नहीं देखती** [57]। उसी PC पर `127.0.0.1` के दूसरे port पर चलता program भी यह cookie पा सकता है। इसलिए admin चलते समय दूसरे अनजान local servers मत चलाओ।

### 5.6 Admin के headers

```
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'; trusted-types 'none'
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: same-origin
Cache-Control: no-store
```

`Referrer-Policy` admin में `same-origin` है, `no-referrer` नहीं, क्योंकि `no-referrer` में कुछ POST पर browser `Origin: null` भेज सकता है और हमारी जाँच टूटेगी (हमारी राय, test करो)। Admin में ऐड या कोई बाहरी script कभी नहीं।

### 5.7 पोस्ट के अंदर से आने वाला खतरा (stored XSS)

Official PDF या दूसरी साइट से copy किए text में छिपी script आ सकती है।

- Raw HTML मना। सिर्फ सादा text या छोटा तय markup (heading, list, table, link, bold)।
- हर value को उसकी जगह के हिसाब से escape करो: HTML text, attribute, URL और JSON-LD अलग-अलग [61]। JSON-LD में `<` को `\u003c` लिखो।
- Link में सिर्फ `https:`, `http:`, `mailto:`, `tel:`। `new URL()` से तोड़कर `protocol` मिलाओ। `javascript:`, `data:`, `vbscript:` और control characters को मना करो।
- बाहरी link पर `rel="noopener"`। Paid link पर `rel="sponsored noopener"`।
- "Apply Online" link का domain बड़े अक्षरों में admin को दिखाओ और gov.in / nic.in / पहचाने आयोग न हों तो चेतावनी दो। गलत link डालना भी सुरक्षा की गलती है।

### 5.8 File upload और path

- सिर्फ JPG, PNG, WebP। Extension और file के शुरू के bytes दोनों मिलाओ [62]। Size सीमा 2 MB (हमारी राय)।
- **SVG upload मना।** SVG के अंदर script हो सकती है। Logo और icon सिर्फ developer कोड में रखे।
- PDF अपने यहाँ मत रखो, official link दो। PDF में भी active content हो सकता है [62], और copyright का झंझट भी बचता है।
- नाम हम खुद random बनाएँ। Colon (`:`) या दोहरे extension वाले नाम मना [62]।
- **Path traversal** यानी `../` से दूसरे folder में पहुँचना [63]। Slug सिर्फ `^[a-z0-9]+(-[a-z0-9]+)*$`, अधिकतम 80 अक्षर। Windows के आरक्षित नाम (`con`, `nul`, `aux`, `prn`, `com1`, `lpt1`) मना। `path.resolve()` के बाद जाँचो कि रास्ता तय folder के अंदर ही है। Symlink मत मानो।

### 5.9 Secrets, log और program की सीमा

- **DPAPI** Windows की अपनी तिजोरी है। इससे बंद की गई चीज़ आम तौर पर उसी Windows user और उसी कंप्यूटर पर खुलती है [64]। `CurrentUser` scope लो, `LocalMachine` कभी नहीं, क्योंकि तब PC का हर user खोल सकता है [64]।
- Node से बिना package के यह चलता है: Windows PowerShell का `ProtectedData` बुलाओ और secret को stdin से दो, command line में कभी नहीं। हमारे test में encrypt-decrypt सही हुआ और छेड़ा हुआ data नहीं खुला [जाँच-5]।
- सीमा: उसी user के नाम से चलता malware DPAPI भी खोल सकता है। Windows profile उड़ जाए तो secret भी गया, इसलिए recovery codes कागज़ पर रखो।
- **Audit log:** login, गलत login, हर पोस्ट का बनना/बदलना/हटना, publish और setting बदलना। हर लाइन में पिछली लाइन का SHA-256 हो, ताकि बीच से मिटाना पकड़ा जाए। Password, token या OTP log में कभी नहीं [65]।
- Node की permission सुविधा (`--permission --allow-fs-read=... --allow-fs-write=...`) से program को सिर्फ project folder दो। Node खुद कहता है कि यह गलती से बचाती है, जानबूझकर लिखे बुरे कोड से नहीं [51]।
- Node का LTS version रखो; 26 दिसंबर 2026 को 22, 24 और 26 LTS में हैं, 20 और 25 बंद हो चुके हैं [50]।

## 6. खाते और domain: असली चाबियाँ यहाँ हैं

### 6.1 किस खाते पर क्या

| खाता | ज़रूरी setting |
|---|---|
| **Email (सबसे पहले)** | सिर्फ admin काम के लिए अलग email, जो साइट पर कहीं न छपे। Google का Advanced Protection Program मुफ्त है और passkey या security key अनिवार्य करता है [72]। |
| **Registrar** | Passkey/security key, कम से कम app वाला 2FA। Transfer, update और delete lock। Auto-renew। हो सके तो 3 साल का renewal। |
| **Cloudflare** | दो security keys या passkeys, backup codes कागज़ पर। Security key phishing से बचाती है और Windows Hello भी चलता है [66]। |
| **GitHub** | Passkey। Private repository। Fine-grained token सिर्फ एक repository के लिए [69]। SMS वाला 2FA नहीं [70]। Push protection चालू, ताकि token गलती से upload न हो [71]। |
| **AdSense / Search Console** | वही सुरक्षित Google खाता। Search Console में owners की लिस्ट हर महीने देखो, क्योंकि हमलावर खुद को जोड़ सकता है [8]। |
| **WhatsApp / Telegram channel** | Two-step PIN, एक भरोसेमंद दूसरा admin। Channel चोरी होकर नकली फीस माँगना भी असली खतरा है। |

दो keys क्यों: एक खो जाए तो दूसरी से खाता खुले। Google भी एक मुख्य और कम से कम एक backup key की सलाह देता है [72]।

### 6.2 Publish करने का सबसे सुरक्षित रास्ता

| तरीका | PC पर कौन-सी चाबी रहती है | राय |
|---|---|---|
| Dashboard में folder खींचकर छोड़ना | कोई स्थायी token नहीं | चोरी के खिलाफ सबसे साफ, पर रोज़ कई बार करना थकाऊ |
| **Private GitHub repo से अपने-आप publish** | सिर्फ एक repo वाला token | **सुझाव।** हर बदलाव का इतिहास, backup और rollback साथ मिलते हैं |
| Wrangler (Cloudflare का tool) | Cloudflare API token | Wrangler खुद npm package है, जो हमारी शून्य-package नीति तोड़ता है |

- **ध्यान रहे:** यह रिपोर्ट Cloudflare **Pages** मानकर लिखी गई है। Cloudflare अब नई static साइट **Workers Static Assets** से शुरू करने को कहता है [100]। `_headers`, rollback और मुफ्त static requests वहाँ भी हैं, पर token का अधिकार और menu के नाम अलग हैं; वे `07-technology-aur-hosting.md` में लिखे हैं। Build से पहले दोनों में से एक पक्का कर लो।
- Direct Upload से बना project बाद में Git से नहीं जुड़ सकता [46]। इसलिए पहले दिन ही तय करो।
- Cloudflare token बनाना ही पड़े तो सिर्फ "Cloudflare Pages: Edit", सिर्फ एक account, 90 दिन की expiry [67][68]। Default में expiry नहीं होती [67], इसलिए खुद चुनो। "Global API Key" कभी नहीं।
- Cloudflare की build command खाली रखो। Build अपने PC पर हो और तैयार HTML ही जाए, तो cloud में कोई package install नहीं होगा।
- `*.pages.dev` वाला पता असली domain पर redirect करो और preview को बंद या login के पीछे रखो [47]।

### 6.3 DNS की settings

| चीज़ | क्या करें |
|---|---|
| **DNSSEC** (DNS के जवाब पर digital मुहर) | Cloudflare में चालू करो और DS record registrar में डालो। Nameserver बदलने से पहले बंद करो, वरना साइट गायब हो सकती है [75]। |
| **CAA** (कौन-सी company आपके नाम का HTTPS certificate दे सकती है) | `letsencrypt.org`, `pki.goog`, `ssl.com` को इजाज़त। CAA जोड़ने पर Cloudflare अपने partners के records खुद जोड़ देता है [73]। Pages को custom domain के लिए ये चाहिए [47]। |
| **Certificate alert** | Cloudflare का Certificate Transparency Monitoring चालू करो; default में बंद है और मिलते-जुलते नाम नहीं पकड़ता [74]। |
| **साफ-सफाई** | Wildcard (`*`) record नहीं। बेकार CNAME उसी दिन हटाओ। हर महीने पूरी DNS लिस्ट देखो। |
| **Email न भेजते हों तो** | `v=spf1 -all` और DMARC `p=reject`, ताकि आपके नाम से नकली mail मुश्किल हो (हमारी राय)। |

### 6.4 `.in` domain की सच्चाई

- **Privacy proxy मना है।** Registry के नियम कहते हैं कि असली मालिक की सही जानकारी दो, और proxy/privacy सेवा की इजाज़त नहीं [78]। KYC (पहचान की जाँच) भी अनिवार्य है [80]।
- **पर सब कुछ public नहीं दिखता।** हमने registry के public record में दो बड़ी कंपनियों के `.in` नाम देखे। Email और व्यक्ति का नाम छिपा था; **Organisation, राज्य और देश दिख रहे थे** [जाँच-4][83]। इसलिए Organisation में वही लिखो जो दुनिया को दिखाने में दिक्कत न हो, पर जानकारी झूठी कभी मत दो।
- **Registry lock:** यह registrar lock से ऊपर का, registry का अपना ताला है। Status में "client" लिखा हो तो ताला registrar का है, "server" हो तो registry का [79]। `.in` के लिए आम आदमी के खरीदने लायक ऐसी सेवा हमें नहीं मिली। 11 जाने-माने `.in` नामों में सिर्फ registry की अपनी साइट nixi.in पर registry-स्तर का ताला दिखा; Google, Microsoft, Facebook और Amazon के `.in` नामों पर भी registrar वाले तीन ताले ही थे: transfer, update, delete [जाँच-4]। **इसलिए registrar से यही तीनों माँगो।** सिर्फ transfer lock से nameserver बदलना नहीं रुकता; उसके लिए update lock चाहिए। Registry का FAQ भी transfer और update दोनों locks लगवाने को कहता है [79]।
- **DNSSEC `.in` में चलता है, पर हर registrar नहीं देता।** Registry की अपनी साइट पर यह चालू है [जाँच-4], जबकि Amazon Route 53 `.in` के लिए इसे supported नहीं बताता [77]। खरीदने से पहले registrar से पूछो कि DS record डाल सकते हैं या नहीं।
- **रोक का जोखिम:** Registry कभी भी domain को hold पर डाल सकती है [78]। मई 2026 की सूचना में `.in` की नीलामी या सट्टे वाली बिक्री पर बिना सूचना hold की बात है [81]। जुलाई 2026 में एक civic साइट का `.in` नाम बनने के 3 दिन बाद (22 जुलाई) रोक दिया गया; पहले WHOIS की गलती, फिर नाम में "critical keyword" बताया गया, और सितंबर में registry ने राष्ट्रीय चिह्न और नाम वाले कानून (Emblems Act) का सहारा लिया। यह एक पक्ष (IFF) का बयान है [82][96]। हमारे नाम में "sarkari", "india" या "bihar" जैसे शब्द हों तो यह जोखिम सोचने लायक है।
- Cloudflare Registrar `.com`, `.net`, `.org` बेचता है, `.in` नहीं [76]।

**हमारी राय:** मुख्य नाम `.com` रखो और उसी नाम का `.in` बचाव के लिए खरीदकर `.com` पर redirect करो। तब `.in` रुक भी जाए तो साइट नहीं रुकेगी। सारा कुछ एक ही खाते में रखने से वह खाता इकलौती कमज़ोर जगह बन जाता है; इसलिए या तो registrar अलग रखो, या एक ही रखो तो दो hardware keys लगाओ।

### 6.5 मालिक का कंप्यूटर

1. Admin के लिए अलग Windows user (Standard, Administrator नहीं), और उसमें अलग browser profile, बिना extension के।
2. उस user में cracked software, game mod, अनजान APK/EXE और फालतू browsing बिल्कुल नहीं।
3. **इस PC का Windows ठीक करो (सबसे ज़रूरी)।** नीचे की हालत 26 दिसंबर 2026 को सिर्फ पढ़कर देखी गई, कुछ बदला नहीं गया [जाँच-7]:
   - Windows 10 Home 22H2, build 19045.7291। यह 12 मई 2026 का update है, जबकि सबसे नया 10 दिसंबर 2026 का 19045.7943 है [95]। यानी करीब 7 महीने के सुरक्षा update नहीं लगे।
   - Windows 10 का सामान्य support 14 अक्टूबर 2025 को खत्म हो चुका है। Microsoft का Consumer ESU (अतिरिक्त सुरक्षा update का कार्यक्रम) 12 अक्टूबर 2027 तक चलेगा [94]।
   - **यह PC ESU में शामिल नहीं दिखता, और update रुकने की सबसे मुमकिन वजह यही है।** सितंबर 2026 में इस पर KB5126256 लगा था। Microsoft लिखता है कि यह package सिर्फ उन PC के लिए है जो ESU में नहीं हैं, और यह खुद न नाम लिखाता है, न कोई सुरक्षा update लगाता है [97]। PC की registry में ESU की स्थिति का मान 2 है, जिसे Microsoft के सवाल-जवाब मंच पर "Eligible" (योग्य, पर शामिल नहीं) बताया गया है [98]।
   - करना क्या है: Settings > Update & Security > Windows Update खोलो। PC योग्य हो तो Windows 11 पर जाओ, नहीं तो वहीं ESU में नाम लिखाओ और सारे update लगाओ। Microsoft के अनुसार PC की settings sync करने पर ESU का अलग पैसा नहीं लगता; नहीं तो 1,000 Rewards points या एक बार $30 [99]।
   - Defender चालू था और उसकी virus सूची 25 दिसंबर की थी, यह अच्छी बात है।
4. BitLocker या Device Encryption, screen lock 5 मिनट।
5. Password manager से हर जगह अलग password। Browser में password save मत करो।
6. काम खत्म होते ही Cloudflare, GitHub और registrar से logout। चोरी हुई cookie की उम्र घटती है [4]।
7. Editor में extension कम से कम और auto-update बंद, ताकि ज़हरीला version उसी घंटे न आ जाए।

## 7. Privacy: कम data, कम खतरा

जो data हम लेंगे ही नहीं, वह चोरी नहीं हो सकता। इसलिए पहले version में login, comment, resume, Aadhaar या मोबाइल नंबर का कोई form नहीं। Contact के लिए सिर्फ एक email पता। "मेरे लिए कौन-सी भर्ती" जैसे filter में उम्र और योग्यता browser के अंदर ही रहे, server पर न जाए। Cookie सहमति, DPDP कानून और privacy policy का पूरा ब्योरा कानूनी रिसर्च वाली report का विषय है।

**security.txt** एक छोटी file है जो भले लोगों को बताती है कि कमज़ोरी मिले तो किसे लिखें। पता: `/.well-known/security.txt`। `Contact` और `Expires` ज़रूरी हैं; `Expires` एक साल से कम आगे का हो [84]।

```
Contact: mailto:security@OUR-DOMAIN
Expires: 2027-11-30T00:00:00.000Z
Preferred-Languages: hi, en
Canonical: https://OUR-DOMAIN/.well-known/security.txt
```

Build program 30 दिन से कम बचने पर चेतावनी दे।

## 8. निगरानी और backup

### 8.1 क्या, कब देखना है

| कब | जाँच |
|---|---|
| हर publish से पहले (अपने-आप) | HTML में अनजान `<script>`, `<iframe>`, `on...=` या नया बाहरी domain। जुए के शब्द और जापानी अक्षर। पेजों की संख्या में अजीब उछाल। एक भी मिले तो publish रुके। |
| हर publish के बाद (अपने-आप) | Live पेज को local file से मिलाओ। एक बार सामान्य तरीके से और एक बार mobile + Google referrer बनकर, क्योंकि छिपा redirect इन्हीं को दिखता है [6]। |
| रोज़ | Uptime, Search Console के mail, AdSense में click का उछाल। |
| हफ्ते में | `site:हमारा-domain` search, साथ में "casino", "satta", "rummy" [89]। |
| महीने में | Search Console owners, DNS records, Cloudflare और GitHub के tokens व sessions, audit log की कड़ी। |
| 3 महीने में | Backup से साइट दोबारा बनाकर देखना, recovery codes की जगह जाँचना। |

Live मिलान के लिए Cloudflare के वे features बंद रखो जो HTML बदलते हैं (जैसे email छिपाना या script बदलना), वरना हर बार झूठी चेतावनी आएगी। `ads.txt` का भी मिलान करो; उसमें सिर्फ अपनी लाइन हो।

### 8.2 Backup: 3-2-1

तीन copies, दो अलग तरह के media, एक घर से बाहर [85]। हमारे लिए:

1. PC पर project folder (Git के साथ)।
2. Private GitHub repository।
3. बाहरी USB drive पर हफ्ते की encrypted copy, जो बाकी समय **निकली रहे**। Ransomware (file बंद करके पैसे माँगने वाला malware) जुड़ी हुई drive को भी बंद कर देता है।

Cloudflare Pages पुराने version पर तुरंत लौटा सकता है [44], पर पुराने deployments हमेशा नहीं रहते: 30 दिन के, और सबसे नए 100 [43]। इसलिए यह backup नहीं है।

## 9. हैक हो जाए तो: कागज़ पर print करने लायक plan

**पहले 15 मिनट**

1. घबराकर कुछ delete मत करो। Screenshot लो, समय लिखो।
2. दूसरे साफ device (जैसे अपडेटेड फोन) से काम करो, शक वाले PC से नहीं।
3. Cloudflare Pages में आखिरी साफ version पर rollback करो [44]।

**पहला 1 घंटा**

4. इसी क्रम में: email, registrar, Cloudflare, GitHub, Google। हर जगह सारे sessions बंद, password नया, अनजान passkey/email/फोन हटाओ।
5. सारे API tokens रद्द करो और नए बनाओ।
6. DNS, nameserver, Search Console owners और `ads.txt` देखो।
7. PC में malware का शक हो तो network से हटाओ, और बाद में Windows नए सिरे से install करो।

**6 घंटे के अंदर: CERT-In**

- Email `incident@cert-in.org.in`, फोन `1800-11-4949` [86]।
- नियम service providers, intermediaries, data centres, body corporate और सरकारी संस्थाओं पर है [86]। CERT-In का FAQ कहता है कि आम व्यक्ति इसमें नहीं आता, पर "body corporate" में commercial काम करने वाली sole proprietorship भी आती है [87]। **इसलिए कमाई करने वाली साइट पर नियम लागू हो सकता है।** यह हमारी समझ है, वकील की राय नहीं।
- Website में घुसपैठ, defacement (पेज बिगाड़ना), malicious code, phishing, data leak और social media खाते की चोरी सूची में हैं [86]। पूरी जानकारी न हो तो जितनी है उतनी पहले भेजी जा सकती है [87]।
- नियम 180 दिन के logs रखने की भी बात करता है [86]। Admin audit log कम से कम 180 दिन रखो।
- पैसे की ठगी हुई हो तो पीड़ित 1930 पर call करे।

**अगले दिन**

8. Search Console का Security Issues पेज देखो। **सारे** खराब पेज ठीक करने के बाद ही "Request Review" दबाओ और तीन बातें लिखो: दिक्कत क्या थी, क्या किया, नतीजा क्या है। Security review में कुछ दिन से कुछ हफ्ते लगते हैं; बीच में दोबारा मत भेजो [88]।
9. खराब पेज को सीधे browser में मत खोलो, URL Inspection से देखो [88]।
10. साइट पर छोटा, सच्चा नोटिस डालो: क्या हुआ, किस समय, पाठक क्या करें।
11. लिखो कि रास्ता क्या था और उसे बंद करने का test जोड़ो।

**नकली साइट मिले तो:** screenshot, उसके registrar और host को abuse शिकायत, Google को phishing report, CERT-In को mail, और अपनी साइट व channel पर चेतावनी।

## 10. ईमानदारी से: क्या जोखिम बचा रहेगा

| बचा जोखिम | क्यों पूरी तरह नहीं जाता | असर घटाने का तरीका |
|---|---|---|
| मालिक के PC में malware | वह मालिक बनकर ही काम करेगा; TOTP और DPAPI भी वहीं हैं | अलग Windows user, कोई package नहीं, छोटी उम्र वाले tokens, rollback |
| Registrar या Cloudflare खाते की चोरी | Support कर्मचारी को ठगकर या चोरी हुए session से भी मुमकिन | दो security keys, तीनों locks, alerts |
| खराब ऐड दिखना | ऐड Google और advertiser के हाथ में हैं | सिर्फ AdSense, खराब category और advertiser block, पाठक की शिकायत का email |
| दुश्मन का ऐड पर click करना | बाहर का आदमी कर सकता है | रोज़ CTR देखो, अजीब उछाल पर ऐड रोककर Google को बताओ |
| `.in` नाम का रुकना | Registry का अधिकार है | मुख्य नाम `.com` |
| नकली साइट और copy | Public चीज़ copy हो सकती है | About पेज पर असली पते, "हम कभी फीस या OTP नहीं माँगते" |
| Cloudflare का बंद होना | 18 नवंबर 2025 को उनकी अपनी गलती से दुनिया भर में दिक्कत आई थी [92] | पूरी साइट किसी दूसरे static host पर चढ़ाने की तैयारी |
| नई, अनजान कमज़ोरी | कोई नहीं जानता कब मिलेगी | कम कोड, कम पुर्ज़े, जल्दी update |
| मालिक की अपनी गलती | गलत link या गलत तारीख | Publish से पहले बदलाव की लिस्ट और चेतावनी |

**कोई आपसे कहे कि साइट "100% unhackable" है तो वह सही नहीं कह रहा।** सही लक्ष्य है: हमला महँगा हो, नुकसान छोटा हो, और एक घंटे में साफ version वापस आ जाए।

## हमारी वेबसाइट के लिए सुझाव

**P0: domain खरीदने और launch से पहले**

1. इस PC का Windows update ठीक करो या Windows 11 लो (section 6.5)। इसके बिना बाकी सारे ताले कमज़ोर हैं।
2. अलग admin email और दो security keys (या दो devices पर passkeys)। सारे खाते इसी से।
3. मुख्य नाम `.com`; registrar से पूछो: passkey, transfer/update/delete lock, DS record।
4. Static साइट + local admin का plan पक्का। इंटरनेट पर कोई admin पेज, API या database नहीं।
5. शून्य npm package। `package.json` में `dependencies` खाली; build यह जाँचे और कुछ मिले तो रुके।
6. Admin में section 5 की सारी values: Host जाँच, Sec-Fetch-Site/Origin, CSRF token, argon2id, TOTP replay रोक, देरी, `__Host-` cookie, CSP, no-store।
7. `_headers` में section 4 की values; CSP के लिए Policy B, बिना ऐड वाले पेज पर Policy A।
8. Generator में escaping, URL की allow-list, SVG मना, slug और path की जाँच।
9. Private Git repository से publish, सिर्फ तैयार HTML।

**P1: पहले महीने में**

10. DNSSEC, CAA, Certificate alert, `security.txt`।
11. Publish से पहले का scan और बाद का live मिलान।
12. HSTS को सीढ़ी के हिसाब से 2 साल तक, बिना preload।
13. USB backup और एक बार पूरी तरह restore करके देखना।
14. Section 9 का plan print करके रखना।

**P2: traffic आने पर**

15. Nonce वाली CSP (रास्ता "ख") को Report-Only में आज़माना।
16. दूसरे static host पर तैयार copy।
17. किसी बाहरी जानकार से साल में एक बार सुरक्षा जाँच।

**ये काम मत करो:** WordPress, nulled theme (चोरी का मुफ्त theme), online admin panel, popup/redirect वाले ad networks, `localhost` server को tunnel से इंटरनेट पर खोलना, Global API Key, fixed nonce, HSTS preload, SVG upload, अपने ऐड पर click।

## जो पता नहीं चल सका

- AdSense के साथ hash-वाली CSP, Trusted Types या COOP पर Google का कोई लिखित बयान नहीं मिला। Auto ads और Offerwall पर CSP का असर हमने test नहीं किया।
- `.in` के लिए खरीदी जा सकने वाली registry-lock सेवा नहीं मिली। `.in` की e-KYC की पक्की शुरुआती तारीख और समय-सीमा पर registrars की सूचनाएँ आपस में नहीं मिलतीं, और registry का साफ लिखा आँकड़ा नहीं मिला।
- कौन-सा भारतीय registrar passkey देता है, इसकी पक्की लिस्ट नहीं मिली। खरीदने से पहले पूछना होगा।
- Registrar खाते चोरी होने की कुल संख्या, सिर्फ job-portal साइटों के हैक होने की संख्या, और भारत की ऐसी साइटों पर DDoS के अलग आँकड़े नहीं मिले।
- Wordfence की साल 2025 की पूरी सालाना report नहीं मिली; इसलिए 2026 की दूसरी तिमाही और 2024 की सालाना report ली गई। Sucuri की अलग 2025 report की जगह उसकी मालिक कंपनी GoDaddy की report मिली।
- महाराष्ट्र के सरकारी DNS में घुसने का तरीका Infoblox को भी पता नहीं चला।
- किसी sarkari-result जैसी private साइट के नकली clone का पुलिस से पुष्ट मामला नहीं मिला।
- यह PC Windows 11 के योग्य है या नहीं, यह नहीं जाँचा। Update मई 2026 पर रुकने की सबसे मुमकिन वजह ESU में नाम न होना है (section 6.5), पर यह हमने कुछ बदलकर साबित नहीं किया।
- `__Host-` cookie Firefox और Safari में `http://127.0.0.1` पर कैसे चलती है, यह test नहीं हुआ।

## स्रोत

सब 26 दिसंबर 2026 को खोले गए, जब तक अलग से न लिखा हो।

### हमारी अपनी जाँचें (26 दिसंबर 2026)

- **[जाँच-1]** इसी PC पर Node v26.15.1 में password hash का समय: argon2id `m=65536,t=3,p=1` करीब 170 ms, OWASP न्यूनतम करीब 34 ms; scrypt `N=2^17` default `maxmem` पर `ERR_CRYPTO_INVALID_SCRYPT_PARAMS`, 256 MiB पर 366 ms।
- **[जाँच-2]** अस्थायी local server: सही Host पर 200, नकली Host पर 421; `__Host-` cookie `http://127.0.0.1` पर Chrome 156 में बनी और वापस आई।
- **[जाँच-3]** वही server: `script-src 'sha256-…' 'strict-dynamic'` के साथ `adsbygoogle.js` बिना CSP violation के load; `require-trusted-types-for 'script'` जोड़ने पर loader रुक गया। कोई ऐड खाता या असली ऐड इस्तेमाल नहीं हुआ।
- **[जाँच-4]** Public DNS और `.in` registry RDAP की जाँच: `.in`, registry.in, nixi.in और sbi.bank.in पर DNSSEC मौजूद। Lock के लिए 11 नाम देखे: zoho.in, amazon.in, google.in, google.co.in, microsoft.in, icicibank.co.in, facebook.in, paytm.in, sbi.bank.in, hdfc.bank.in, nixi.in; `server ... prohibited` सिर्फ nixi.in पर। सब पर तीनों ताले नहीं थे (जैसे zoho.in और icicibank.co.in पर सिर्फ transfer)। मालिक की कौन-सी जानकारी दिखती है, यह zoho.in और amazon.in पर देखा।
- **[जाँच-5]** Node से Windows PowerShell `ProtectedData` (CurrentUser): random data का encrypt-decrypt सही, छेड़ा हुआ data नामंज़ूर।
- **[जाँच-6]** sarkariresult.com और rojgarbihar.com के main page के public response headers एक-एक बार देखे।
- **[जाँच-7]** इस PC का Windows version, update इतिहास और Defender की हालत सिर्फ पढ़ी: build 19045.7291; सितंबर 2026 में सिर्फ ESU की तैयारी वाला package लगा, उसके बाद कोई मासिक update नहीं।

### WordPress, spam और चोरी

1. https://patchstack.com/whitepaper/state-of-wordpress-security-in-2026/ : 2025 की WordPress कमज़ोरियाँ, हमले की रफ्तार, hosting बचाव का test
2. https://www.wordfence.com/blog/2026/09/quarterly-wordpress-threat-intelligence-report-q2-2026/ : 2026 की दूसरी तिमाही
3. https://www.wordfence.com/wp-content/uploads/2025/04/2024-Annual-WordPress-Security-Report-by-Wordfence.pdf : साल 2024
4. https://www.godaddy.com/resources/news/godaddy-annual-cybersecurity-report : 2025 की संक्रमित साइटें, SEO spam, चोरी के password, AdClick-Injector
5. https://techcrunch.com/2025/01/07/indian-government-websites-are-still-redirecting-users-to-scam-sites/ : gov.in redirect
6. https://www.cloudsek.com/blog/the-faux-seo-spiderweb-exploring-how-black-hat-seo-has-riddled-the-indian-internet-space : 150+ portals, mobile-only redirect
7. https://www.infoblox.com/blog/threat-intelligence/2026/10/borrowed-reputation-domain-shadowing-and-gambling-seo : सरकारी domain पर DNS का दुरुपयोग
8. https://web.dev/articles/fix-the-japanese-keyword-hack : जापानी keyword hack और Search Console owner
9. https://newsonair.gov.in/haryana-police-crack-down-cybercrime-racket-targeting-job-aspirants/ : नकली HSSC साइट
10. https://www.devdiscourse.com/article/law-order/3736988-fake-recruitment-racket-exposed-delhi-police-nabs-scammers-in-asi-hoax : नकली ASI भर्ती (तथ्य-जाँच में पूरा पेज खोला)
11. https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/msc/documents/presentations/CSR/Microsoft-Digital-Defense-Report-2025.pdf : Lumma में भारत का स्थान, MFA
12. https://blog.google/security/protecting-cookies-with-device-bound-session-credentials/ : cookie चोरी और DBSC
13. https://www.verizon.com/about/news/breach-industry-wide-dbir-finds : DBIR 2026, bot traffic
14. https://www.cisa.gov/sites/default/files/publications/fact-sheet-implementing-phishing-resistant-mfa-508c.pdf : MFA की ताकत का क्रम
15. https://blog.cloudflare.com/ddos-threat-report-2026-q3/ : DDoS के आँकड़े
16. https://developers.cloudflare.com/ddos-protection/about/ : Free plan में बचाव
17. https://support.google.com/adsense/answer/16737?hl=en : invalid traffic की ज़िम्मेदारी
18. https://support.google.com/adsense/answer/2660562?hl=en : खाता बंद होने की आम वजहें

### Supply chain और AI

19. https://www.cisa.gov/news-events/alerts/2025/09/23/widespread-supply-chain-compromise-impacting-npm-ecosystem : Shai-Hulud
20. https://unit42.paloaltonetworks.com/monitoring-npm-supply-chain-attacks/ : 2026 की npm लहरें
21. https://www.sans.org/blog/axios-npm-supply-chain-compromise-malicious-packages-remote-access-trojan : axios
22. https://github.blog/changelog/2026-06-24-upcoming-breaking-changes-for-npm-v12/ : npm v12 के default
23. https://labs.cloudsecurityalliance.org/research/csa-research-note-cursor-marketplace-claude-code-extension-t/ : मिलावटी editor extension
24. https://www.stepsecurity.io/blog/nx-console-vs-code-extension-compromised : Nx Console और GitHub की घटना
25. https://cloud.google.com/blog/topics/threat-intelligence/ai-vulnerability-exploitation-initial-access : AI से बना exploit (Google का अनुमान)
26. https://cloud.google.com/blog/topics/threat-intelligence/agentic-threat-activity-crosses-a-significant-threshold : AI agents से हमले
27. https://assets.anthropic.com/m/ec212e6566a0d47/original/Disrupting-the-first-reported-AI-orchestrated-cyber-espionage-campaign.pdf : AI से चलाया अभियान
28. https://it.delhi.gov.in/sites/default/files/IT/generic_multiple_files/blueprint_defendingai_assisted_exploitataion.pdf : CERT-In की सलाह, इलाज की समय-सीमाएँ

### Browser headers और CSP

29. https://owasp.org/Top10/2025/0x00_2025-Introduction/ : OWASP Top 10:2025
30. https://support.google.com/adsense/answer/16283098?hl=en : AdSense और CSP
31. https://developers.google.com/publisher-tag/guides/content-security-policy : Google Publisher Tag और CSP
32. https://web.dev/articles/strict-csp : nonce और hash कब
33. https://www.w3.org/TR/CSP3/ : 'strict-dynamic' का व्यवहार
34. https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors : meta tag में नहीं चलता
35. https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/require-trusted-types-for : Trusted Types का support
36. https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html : बाकी headers
37. https://developers.google.com/publisher-tag/guides/cross-origin-embedder-policy : COEP के साथ ads support नहीं
38. https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Opener-Policy : COOP की values
39. https://hstspreload.org/ : HSTS की सीढ़ी और preload पर सलाह
40. https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Strict_Transport_Security_Cheat_Sheet.html : HSTS
41. https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy : सीमित support

### Hosting

42. https://developers.cloudflare.com/pages/configuration/headers/ : `_headers` के नियम
43. https://developers.cloudflare.com/pages/platform/limits/ : सीमाएँ, deployments कितने दिन
44. https://developers.cloudflare.com/pages/configuration/rollbacks/ : rollback
45. https://developers.cloudflare.com/pages/functions/pricing/ : Functions की मुफ्त सीमा
46. https://developers.cloudflare.com/pages/get-started/direct-upload/ : Direct Upload की पाबंदी
47. https://developers.cloudflare.com/pages/configuration/custom-domains/ : pages.dev redirect, CAA

### Admin, password और session

48. https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html : argon2id/scrypt values
49. https://nodejs.org/api/crypto.html : argon2, scrypt `maxmem`
50. https://nodejs.org/en/about/previous-releases : Node LTS
51. https://nodejs.org/api/permissions.html : permission model की सीमा
52. https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html : लंबाई, lockout
53. https://www.rfc-editor.org/rfc/rfc6238 : TOTP, replay रोक
54. https://www.rfc-editor.org/rfc/rfc4226 : secret की लंबाई, देरी
55. https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html : session के समय और cookie
56. https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie : `Secure`, `__Host-`, localhost
57. https://www.rfc-editor.org/rfc/rfc6265 : cookie port से अलग नहीं होती
58. https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html : Sec-Fetch-Site, Origin, token
59. https://github.com/vitejs/vite/security/advisories/GHSA-vg6x-rcgg-rjx6 : localhost server का असली उदाहरण
60. https://developer.chrome.com/blog/local-network-access : Chrome की इजाज़त
61. https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html : XSS
62. https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html : upload
63. https://community.owasp.org/attacks/Path_Traversal : path traversal
64. https://learn.microsoft.com/en-us/windows/win32/api/dpapi/nf-dpapi-cryptprotectdata : DPAPI की सीमा
65. https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html : log में क्या न रखें, tamper पकड़ना

### खाते, domain और DNS

66. https://developers.cloudflare.com/fundamentals/user-profiles/2fa/ : Cloudflare 2FA
67. https://developers.cloudflare.com/fundamentals/api/get-started/create-token/ : token बनाना
68. https://developers.cloudflare.com/fundamentals/api/how-to/restrict-tokens/ : IP और समय की सीमा
69. https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens : fine-grained token
70. https://docs.github.com/en/authentication/securing-your-account-with-two-factor-authentication-2fa/configuring-two-factor-authentication : GitHub 2FA
71. https://docs.github.com/en/code-security/concepts/secret-security/push-protection : push protection
72. https://support.google.com/accounts/answer/7539956?hl=en : Advanced Protection
73. https://developers.cloudflare.com/ssl/edge-certificates/caa-records/ : CAA
74. https://developers.cloudflare.com/ssl/edge-certificates/additional-options/certificate-transparency-monitoring/ : certificate alert
75. https://developers.cloudflare.com/dns/dnssec/ : DNSSEC
76. https://www.cloudflare.com/tld-policies/ : Cloudflare कौन-से नाम बेचता है
77. https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/in.html : Route 53 में `.in` की सुविधाएँ
78. https://www.registry.in/system/files/Terms_and_Conditions_for_Registrants.pdf : `.in` के नियम
79. https://www.registry.in/faqs : client/server locks का मतलब
80. https://www.registry.in/kyc-mandatory : KYC
81. https://www.registry.in/registry-advisory-2026-05-11 : नीलामी और hold
82. https://internetfreedom.in/first-invalid-whois-then-a-critical-keyword-iff-gives-legal-assistance-over-nixis-suspension-of-chalosansad-in/ : `.in` रुकने का मामला (एक पक्ष)
83. https://rdap.nixiregistry.in/rdap/domain/amazon.in : `.in` का public record

### कानून, backup और हादसे

84. https://www.rfc-editor.org/rfc/rfc9116 : security.txt
85. https://www.cisa.gov/sites/default/files/publications/data_backup_options.pdf : 3-2-1
86. https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf : 6 घंटे, 180 दिन, संपर्क
87. https://www.cert-in.org.in/PDF/FAQs_on_CyberSecurityDirections_May2022.pdf : किस पर लागू
88. https://support.google.com/webmasters/answer/9044101?hl=en : Security Issues और review
89. https://developers.google.com/search/docs/monitor-debug/security/prevent-malware : निगरानी की सलाह
90. https://services.google.com/fh/files/blogs/global_2025_adssafetyreport.pdf : दुनिया भर के खराब ऐड
91. https://services.google.com/fh/files/blogs/india_2025_adssafetyreport.pdf : भारत के आँकड़े
92. https://blog.cloudflare.com/18-november-2025-outage/ : Cloudflare की खराबी
93. https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/ : AI bots की policy
94. https://support.microsoft.com/en-us/windows/deployment/updates-lifecycle/windows-10-support-has-ended-on-october-14-2025 : Windows 10 का support और ESU की तारीख
95. https://support.microsoft.com/en-us/topic/windows-10-update-history-8127c2c6-6edf-4fdf-8b9f-0f7be1ef3562 : Windows 10 के builds और तारीखें

### तथ्य-जाँच में जुड़े स्रोत

96. https://internetfreedom.in/nixi-drops-its-critical-keyword-reaches-for-the-emblems-act-instead/ : `chalosansad.in` पर सितंबर 2026 का जवाब (एक पक्ष)
97. https://support.microsoft.com/en-us/help/5126256 : KB5126256, ESU की तैयारी वाला package किस PC के लिए है
98. https://learn.microsoft.com/en-us/answers/questions/5612661/how-can-i-verify-my-esu-enrollment : ESU की registry values का मतलब (Microsoft का सवाल-जवाब मंच, आधिकारिक दस्तावेज़ नहीं)
99. https://www.microsoft.com/en-us/windows/extended-security-updates : ESU में शामिल होने के तरीके और दाम
100. https://developers.cloudflare.com/pages/ : नई साइट के लिए Workers की सलाह

## तथ्य-जाँच (26 दिसंबर 2026)

यह जाँच दूसरे व्यक्ति (independent fact-checker) ने हर स्रोत खुद दोबारा खोलकर की। हमारी अपनी जाँचें [जाँच-1] से [जाँच-6] दोबारा नहीं चलाई गईं; [जाँच-7] दोबारा देखी गई।

| दावा | नतीजा | स्रोत |
|---|---|---|
| Patchstack: 11,334 कमज़ोरियाँ, 91% plugins, 46% बिना इलाज, 5 घंटे, 26% | सही | [1] |
| "करीब आधी कमज़ोरियों का update होता ही नहीं" | सुधारा गया: 46% सिर्फ सार्वजनिक होने के दिन तक का आँकड़ा है | [1][2][3] |
| Wordfence 2026 की दूसरी तिमाही: 2,073 / 18.2 अरब / 5,73,000 / +21% | सही | [2] |
| "SEO spam हैक का सबसे आम नतीजा" | सुधारा गया: पहले नंबर पर malware 41.5%, SEO spam 35.2% | [4] |
| GoDaddy: 30 सेकंड में नकली plugin, 2FA से रुक जाता | सही | [4] |
| Lumma से संक्रमित PC में भारत पहला: 44,197 | सही | [11] |
| सरकारी portals पर जुआ-spam: 90+ links, 150+ portals, DNS वाला मामला | सही | [5][6][7] |
| नकली HSSC साइट; नकली ASI साइट | सही; ASI वाली खबर अब पूरी खोलकर देखी | [9][10] |
| Cloudflare DDoS: 1.82 करोड़, +208%, 96% दस मिनट से कम; बचाव मुफ्त plan में भी | सही | [15][16] |
| npm, axios, Nx Console और Cursor वाली घटनाएँ | सही | [19]-[24] |
| Google, Anthropic और CERT-In के AI वाले सबूत | सही; CERT-In की 12 घंटे वाली सलाह "जहाँ मुमकिन हो" के साथ है, यह जोड़ा | [25]-[28] |
| OWASP Top 10:2025 की सूची | सही | [29] |
| AdSense सिर्फ nonce वाली सख्त CSP को support करता है; CSP ज़रूरी नहीं | सही | [30][31] |
| 'strict-dynamic' domain सूची, `'self'` और `'unsafe-inline'` को अनदेखा करता है | सही | [33] |
| HSTS लगाओ, preload मत करो | सही; सीढ़ी और असली सलाह का फर्क लिखा | [39] |
| Password: argon2id 19 MiB/2/1, scrypt 2^17/8/1, Node v24.7.0, maxmem 32 MiB | सही | [48][49] |
| TOTP दोबारा मानना मना; secret 128 bit न्यूनतम, 160 की सलाह | सही | [53][54] |
| Session: 15 मिनट और 8 घंटे OWASP की सीमा में | सही | [55] |
| Vite वाली DNS rebinding कमी; Chrome 142 की इजाज़त | सही | [59][60] |
| Node 22, 24, 26 LTS में; 20 और 25 बंद | सही | [50] |
| `.in`: proxy मना, registry रोक सकती है, नीलामी पर बिना सूचना hold | सही | [78][81] |
| `chalosansad.in` अगस्त 2026 में रुका | गलत निकला: 22 जुलाई 2026 को रुका था; लेख अगस्त का है। सुधारा गया | [82][96] |
| खराब ऐड: दुनिया में 8.3 अरब, भारत में 48.37 करोड़ | सही | [90][91] |
| CERT-In: 6 घंटे, 180 दिन, sole proprietorship शामिल | सही | [86][87] |
| Windows 10 का अंत 14-10-2025; ESU 12-10-2027 तक; builds की तारीखें | सही | [94][95] |
| यह PC ESU में है या नहीं | सुधारा गया: मज़बूत सबूत मिला कि शामिल नहीं है | [97][98] |
