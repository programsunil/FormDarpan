# Hostinger पर साइट लाने के कदम

**हाल:** 29 दिसंबर 2026। प्लान अभी नहीं खरीदा गया, और यह रास्ता असली Hostinger पर चलाकर नहीं देखा गया। नियम उसी दिन Hostinger के अपने पन्नों से पढ़े गए, और दूसरे पाठक ने उन्हें दोबारा मिलाया। बटनों के नाम थोड़े अलग मिल सकते हैं।

मुफ्त रास्ता [कदम 2](02-site-live-karne-ke-kadam.md) (Cloudflare) पहले जैसा ही है। **दोनों में से एक ही चुनना है।**

## खरीदने से पहले

| देखें | क्यों |
|---|---|
| कुल दाम **₹** में हो | खाता अंतरराष्ट्रीय साइट पर बना हो तो दाम $ में आता है। वही प्लान करीब ₹2,150 महँगा पड़ता है, UPI नहीं चलता, और खाते की करेंसी बाद में नहीं बदलती। |
| Period **12 months** | पेज अपने-आप 48 months दिखाता है, यानी चार साल का पैसा एक साथ। |
| Premium, 12 महीने: **₹3,101** (टैक्स सहित, 29 दिसंबर का दाम) | अगले साल करीब ₹6,360 हो जाता है। |
| Hostinger Reach और बाकी जोड़ी गई चीज़ें हटाएँ | इनका अलग पैसा लगता है। |
| डोमेन का नाम अभी **मत भरें** | पहले Cloudflare वाला पुराना ऑर्डर साफ हो। मुफ्त नाम 12 महीने के अंदर कभी भी ले सकते हैं, पर लेने के बाद बदला नहीं जा सकता। |

पैसे 30 दिन के अंदर वापस माँगे जा सकते हैं। मुफ्त डोमेन ले लिया हो तो उसका दाम कट सकता है।

## कदम, इसी क्रम में

**"आप"** मतलब पासवर्ड, कोड, पैसा और हाँ आपकी। **"Claude"** मतलब मैं करूँगा।

1. **आप:** प्लान खरीदें और बिल सहेजें।
2. **आप:** दो-स्तर वाला लॉगिन चालू करें: *Profile → Security → Two-factor authentication → Authentication app*। Backup code कागज़ पर लिखें, वे एक ही बार दिखते हैं।
3. **आप:** पहचान (KYC) की चिट्ठी आए तो उसी दिन पूरी करें। 7 दिन में न हो तो खाता रुक जाता है। खाते का नाम पहचान पत्र वाला ही हो।
4. **आप:** Cloudflare का पुराना डोमेन ऑर्डर और ट्रेडमार्क की खोज निपटाएँ ([कदम 1](01-naam-aur-domain.md))।
5. **आप:** मुफ्त `.com` लें: *Home → Claim*। पक्का करने वाले पन्ने पर आज का दाम **0** हो तभी दबाएँ। स्पेलिंग दो बार मिलाएँ। नाम, पता और फोन असली और पहली बार में सही भरें; बाद में बदलने पर डोमेन 60 दिन कहीं और नहीं जा सकता।
6. **आप:** डोमेन वाली कंपनी का ईमेल आए तो उसका लिंक **उसी दिन** दबाएँ। भारत में 7 दिन की सीमा है, फिर साइट और मेल दोनों रुक जाते हैं। संपर्क वाला ईमेल इसी डोमेन का न हो।
7. **आप:** *Domain portfolio → Manage → Privacy Settings* में देखें कि आपका पता और फोन छिपा है।
8. **आप:** सर्वर की जगह **India** हो: *Plan details → Server Details*। यह साइट बनाने से पहले देखें।
9. **आप:** `contact@` वाला मेलबॉक्स बनाएँ, और किसी दूसरे ईमेल से चिट्ठी भेजकर और जवाब देकर देखें। यह डोमेन को साइट से जोड़ने से **पहले** हो, नहीं तो पाठकों की चिट्ठियाँ खो जाएँगी।
10. **Claude:** प्राइवेसी वाले पन्ने में Hostinger, उसके रिकॉर्ड और मेल की बात लिखना, "पिछला रूप वापस भेजो" वाला तरीका बनाना, "हैक हो जाए तो" वाली गाइड बदलना, पूरे टेस्ट और USB वाली कॉपी।
11. **आप:** GitHub पर `site-live` नाम की खाली **Private** जगह बनाएँ ([कदम 2, भाग ख](02-site-live-karne-ke-kadam.md))। फिर पैनल से **लाइव भेजें**, और हर लाइन पढ़कर आखिरी हाँ दें।
12. **आप:** Hostinger में खाली साइट बनाएँ: *Set up manually → Create a new site → Upload your PHP or HTML → Use temporary domain → Start empty*। AI Builder, WordPress और Node.js न चुनें।
13. **आप:** *Advanced → Git → Connect with GitHub*। GitHub पूछे तो **Only select repositories** और सिर्फ `site-live` दें, क्योंकि यह ऐप बहुत बड़े अधिकार माँगता है। Branch `main`, Source `./`, फोल्डर `public_html`।
14. **Claude:** परीक्षण वाले पते (`...hostingersite.com`) की पूरी जाँच, और एक बार पिछला रूप वापस लाने का अभ्यास।
15. **आप:** *Advanced → Cache Manager* में Automatic cache बंद। *Performance → CDN* में **Opt out of automatic CDN** दिखे तो उसमें भी अपनी साइट चुनकर **Save changes** दबाएँ; न दिखे तो आगे बढ़ें।
16. **आप:** असली डोमेन जोड़ें: *Websites → साइट → Domains → Connect domain*। जुड़ते ही *Performance → CDN* में `formdarpan.com` के आगे **Disable** दबाएँ। हर पते का बटन अलग है, और Hostinger CDN खुद चालू कर देता है। CDN पाठक को "Checking your browser" पन्ना दिखाकर Cookie रख सकता है, जबकि हमारी साइट कहती है कि वह कोई Cookie नहीं रखती।
17. **रुकें** जब तक *Security → SSL* में मुख्य पता और `www`, दोनों Active न दिखें। इसमें एक-दो दिन लग सकते हैं। तब तक पता किसी को न बताएँ।
18. **आप:** *Performance → CDN* फिर खोलें; `formdarpan.com` के आगे CDN बंद ही दिखे। **Claude:** देखना कि GitHub वाला जोड़ अब भी बना है, फिर असली पते की पूरी जाँच। सब ठीक आने पर ही साइट "लाइव" मानी जाए।
19. **आप:** मोबाइल डेटा पर होम पेज और एक पोस्ट पढ़ें। उसके बाद ही Google Search Console और चैनल।
20. **आप:** मेल वाले हिस्से में डोमेन की *Domain settings* खोलें: MX, SPF, DKIM और DMARC, चारों ठीक दिखें। फिर [साइट बंद होने की घंटी](03-live-hone-ke-baad.md) लगाएँ। DMARC क्यों चाहिए: [ईमेल की सुरक्षा](05-email-dns-aur-nigrani.md)।

डोमेन जुड़ जाने के बाद **हर "लाइव भेजें" तुरंत सबको दिखता है**, बीच में कोई परीक्षण नहीं रहता।

## साइट तुरंत बंद करनी हो

1. *Advanced → Git* में Auto-deployment बंद करें।
2. *Websites → साइट के तीन बिंदु → Change domain → Use temporary domain*। असली पते से साइट हट जाती है, मेलबॉक्स बने रहते हैं।
3. फिर [हैक हो जाए तो](../06-Security/03-hack-ho-jaye-to.md) खोलें।

## पैसे की तीन अलग तारीखें

*Billing → Subscriptions* में होस्टिंग, डोमेन और मेल की **तीन अलग लाइनें** होती हैं। मुफ्त मेल एक साल बाद अपने-आप पैसे वाला हो जाता है। तीनों के लिए अलग तय करें कि आगे चलाना है या नहीं, और फोन के कैलेंडर में एक महीना पहले की याद लगाएँ। डोमेन का पैसा 27 दिन और होस्टिंग का 14 दिन पहले कट सकता है।

## हमारी तरफ क्या तैयार है

| चीज़ | हाल |
|---|---|
| सर्वर की फाइल `.htaccess`: https, `www` से मुख्य पता, सुरक्षा हेडर, छिपी फाइलें और PHP बंद | तैयार, टेस्ट: `tests/hosting.test.mjs`; असली सर्वर पर देखना बाकी |
| लाइव जाँच Hostinger के परीक्षण वाले पते पर | तैयार: `node tools/check-live.mjs --base https://कुछ-नाम.hostingersite.com` |
| प्राइवेसी का पन्ना, "हैक हो जाए तो", पिछला रूप वापस भेजना | कदम 10 में, प्लान खरीदने के बाद |

**कदम 10 के लिए लिखा हुआ** (`content/pages/privacy-policy.md`): होस्टिंग कंपनी हर बार खुले Page का समय, IP address, देश, ब्राउज़र और पता 7 दिन तक रखती है; हम वह सूची देख सकते हैं और सिर्फ गड़बड़ी या हमले की जाँच में देखते हैं। चिट्ठियाँ Hostinger के मेलबॉक्स में रहती हैं, जिसके सर्वर फ्रांस और जर्मनी में हैं। नीति का लिंक: `https://www.hostinger.com/in/legal/privacy-policy`। साथ में अंग्रेज़ी वाला सार, `05-Legal/04-data-ka-naksha.md` और नीति की तारीख बदलें।

## स्रोत

Hostinger के पन्ने, 29 दिसंबर 2026 को पढ़े गए: [Git](https://docs.hostinger.com/websites/git.md), [करेंसी](https://www.hostinger.com/support/why-cant-i-change-my-account-currency/), [मुफ्त डोमेन](https://www.hostinger.com/support/1583407-how-to-register-a-domain-for-free-at-hostinger/), [ईमेल की पुष्टि](https://www.hostinger.com/support/1583442-how-to-fix-a-domain-suspended-due-to-pending-icann-verification-at-hostinger/), [CDN](https://docs.hostinger.com/websites/cdn.md), [मेल का मुफ्त साल](https://www.hostinger.com/support/how-the-hostinger-mail-trial-works/), [पहली सेटिंग](https://www.hostinger.com/support/6926920-how-to-set-up-a-hosting-plan-in-hostinger/), [सर्वर की जगह](https://www.hostinger.com/support/5577027), [पैसे वापसी](https://www.hostinger.com/support/9088216-what-is-hostinger-refund-policy/), [रिकॉर्ड कितने दिन](https://www.hostinger.com/support/how-long-hostinger-keeps-website-access-logs/), [सीमाएँ](https://www.hostinger.com/support/6976044-parameters-and-limits-of-hosting-plans-in-hostinger/)।
