![फॉर्म दर्पण: सरकारी भर्ती, एडमिट कार्ड, रिजल्ट](03-Hosting/brand/x-header-1500x500.png)

# फॉर्म दर्पण · FormDarpan

**सरकारी भर्ती, एडमिट कार्ड और रिजल्ट, असली नोटिस से मिलाकर, सरल हिंदी में।**
A Hindi and English static portal for Indian government vacancies, checked against the official notices. Plain Node.js (24.7 or newer), zero packages, no reader login, no trackers.

| शुरू यहाँ से · Start here | |
|---|---|
| अभी की हालत · Status | [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md) |
| बनावट · Architecture | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| सुरक्षा · Security | [docs/SECURITY.md](docs/SECURITY.md) |
| AI के नियम · Rules for AI sessions | [CLAUDE.md](CLAUDE.md) |
| दूसरे AI औज़ारों के नियम · Other AI tools | [AGENTS.md](AGENTS.md), [HANDOFF.md](HANDOFF.md) |
| बदलाव · Changes | [CHANGELOG.md](CHANGELOG.md) |

## सब कुछ कहाँ है

इस फोल्डर में रिसर्च, पूरी वेबसाइट का कोड और हर काम की हिंदी गाइड है। वेबसाइट अभी **इसी कंप्यूटर पर चलती है, इंटरनेट पर नहीं है**।

## GitHub पर क्या नहीं है

लॉगिन, चाबियाँ और बैकअप (`02-Website/data`), निजी नोट (`09-Niji`), और `08-Khoj` का उतारा हुआ कच्चा डेटा। इनकी कॉपी **8-poori-copy-USB.bat** और अलग बैकअप से रखें।

## अभी देखना हो तो

`02-Website` फोल्डर में:

| दबाएँ | क्या होगा |
|---|---|
| **2-site-dekhen.bat** | वेबसाइट आपके ब्राउज़र में खुलेगी |
| **1-admin-kholen.bat** | एडमिन पैनल खुलेगा, जहाँ से आप पोस्ट डालेंगे |
| **8-poori-copy-USB.bat** | पेन ड्राइव पर ताले वाली पूरी कॉपी बनेगी, हफ्ते में एक बार ([कैसे](06-Security/04-backup-aur-wapsi.md)) |

## फोल्डर

| फोल्डर | क्या है | कब पढ़ें |
|---|---|---|
| [00-Yojana](00-Yojana/01-kya-bana-rahe-hain.md) | साइट किसके लिए और क्या, 21 बिंदुओं की [जाँच-सूची](00-Yojana/02-jaanch-soochi.md), [पूरे भारत की भर्ती रिपोर्ट](00-Yojana/07-pure-bharat-ki-report.md), [खातों की सूची](00-Yojana/03-khaton-ki-suchi.md) | **पहले यही** |
| [01-Research](01-Research/) | बाज़ार, कमाई, SEO, कानून, सुरक्षा, होस्टिंग की रिसर्च और स्रोत | कोई बात गहराई से जाननी हो |
| [02-Website](02-Website/README.md) | वेबसाइट और एडमिन पैनल का कोड | रोज़ का काम यहीं से |
| [03-Hosting](03-Hosting/01-naam-aur-domain.md) | नाम, डोमेन, साइट को लाइव करना | लॉन्च करते समय |
| [04-Updates](04-Updates/01-roz-ka-kaam.md) | रोज़ नई सूचना कैसे डालें। **[पहली पोस्ट यहाँ से छापें](04-Updates/00-pehli-post-chhapen.md)**। [तैयार ड्राफ्ट](04-Updates/03-taiyar-draft.md) और [सभी भर्तियों की सूची](04-Updates/05-bharti-suchi.md) की गाइड भी यहीं है | रोज़ |
| [05-Legal](05-Legal/01-launch-se-pehle.md) | कानून की सूची, शिकायत के तैयार जवाब | लॉन्च से पहले |
| [06-Security](06-Security/01-shuruaati-suraksha.md) | कंप्यूटर और खातों की सुरक्षा, बैकअप, हैक होने पर क्या करें | **सबसे पहले** |
| [07-Suggestions](07-Suggestions/01-mere-sujhav.md) | मेरे सुझाव और अगले कदम | एक बार ज़रूर |
| [08-Khoj](08-Khoj/README.md) | भर्ती खोजने के औज़ार और कच्चा डेटा | पढ़ने की ज़रूरत नहीं, यह Claude के काम का है |

## लॉन्च तक के कदम, इसी क्रम में

1. [ ] Windows अपडेट और खातों की सुरक्षा: [06-Security](06-Security/01-shuruaati-suraksha.md)
2. [ ] नाम पक्का करें (ट्रेडमार्क वकील से भी जँचवाएँ), फिर डोमेन लें: [03-Hosting कदम 1](03-Hosting/01-naam-aur-domain.md)
3. [x] एडमिन में अपना नाम, शहर और ईमेल भरें (27 दिसंबर 2026 को भर गए; ईमेल डोमेन मिलने पर चालू होगा)
4. [ ] वकील से "लॉन्च से पहले" वाली बातें पूछें, सूची यहाँ है: [05-Legal](05-Legal/01-launch-se-pehle.md)
5. [ ] साइट लाइव करें: [03-Hosting कदम 2](03-Hosting/02-site-live-karne-ke-kadam.md)
6. [ ] Google में जोड़ें: [03-Hosting कदम 3](03-Hosting/03-live-hone-ke-baad.md)
7. [ ] रोज़ 2 से 5 सही पोस्ट: [04-Updates](04-Updates/01-roz-ka-kaam.md)
8. [ ] 30-50 पूरी, जाँची हुई पोस्ट होने पर AdSense के लिए आवेदन
