![फॉर्म दर्पण: सरकारी भर्ती, एडमिट कार्ड, रिजल्ट](03-Hosting/brand/x-header-1500x500.png)

# फॉर्म दर्पण · FormDarpan

[![Tests](https://github.com/programsunil/FormDarpan/actions/workflows/tests.yml/badge.svg)](https://github.com/programsunil/FormDarpan/actions/workflows/tests.yml)

**सरकारी भर्ती, एडमिट कार्ड और रिजल्ट, असली नोटिस से मिलाकर, सरल हिंदी में।**
A Hindi and English static portal for Indian government vacancies, checked against the official notices. Plain Node.js (24.7 or newer), zero packages, no reader login, no trackers.

**[डेवलपर यहाँ से शुरू करें · Developers start here](CONTRIBUTING.md)** · [Architecture](docs/ARCHITECTURE.md) · [Status](docs/PROJECT_STATUS.md) · [Security](docs/SECURITY.md) · [Changes](CHANGELOG.md)

## वेबसाइट · Website

| Home | All jobs |
|---|---|
| ![Home page with the number of open jobs and last dates](docs/screens/home.png) | ![List of all open jobs with filters](docs/screens/jobs.png) |

| Phone | Phone, jobs | Phone, dark |
|---|---|---|
| ![Home page on a phone](docs/screens/phone-home.jpg) | ![Job list on a phone](docs/screens/phone-jobs.jpg) | ![Home page on a phone in dark colours](docs/screens/phone-dark.jpg) |

## एडमिन पैनल · Admin panel

सिर्फ अपने कंप्यूटर पर चलता है, इंटरनेट पर नहीं। Runs on the owner's computer only. The pictures show test data.

| Sign in | Today | Posts |
|---|---|---|
| ![Sign-in page of the panel](docs/screens/admin-login.jpg) | ![Today page with counts](docs/screens/admin-today.jpg) | ![List of posts](docs/screens/admin-posts.jpg) |

## चलाकर देखें · Run it

Node.js 24.7 or newer. Nothing to install.

```sh
git clone https://github.com/programsunil/FormDarpan.git
cd FormDarpan/02-Website
node build.mjs
node preview.mjs
```

Website: <http://127.0.0.1:4701>. Admin panel: `node admin/server.mjs`, then open the address it prints. All tests: `node tools/run-tests.mjs`.

## क्या-क्या है · What is inside

- **Frontend:** static pages in Hindi and English, search and filters in the browser that remember the last choice, marks for new vacancies, light and dark, visited pages open offline
- **Backend:** site generator and local admin panel in plain Node.js, sign-in with password and phone code
- **Data:** 2,674 vacancies and full posts, each with its official source
- **Quality:** 416 tests, checks for accessibility, links and security headers

AI औज़ारों के नियम · Rules for AI tools: [CLAUDE.md](CLAUDE.md), [AGENTS.md](AGENTS.md), [HANDOFF.md](HANDOFF.md)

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
