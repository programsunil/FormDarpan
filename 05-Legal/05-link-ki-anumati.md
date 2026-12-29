# लिंक लगाने से पहले पूछने वाली सरकारी साइटें

ज़्यादातर सरकारी साइटें लिखती हैं कि उनका लिंक कोई भी लगा सकता है। पर **49 साइटों की नीति में लिखा है: पहले हमसे पूछें।** 27 दिसंबर 2026 को इनके नीति वाले पन्ने पढ़कर यह सूची बनी।

## अभी क्या होता है

- इनमें से तीन साइटों (हरियाणा SSC, त्रिपुरा बोर्ड, त्रिपुरा PSC) की **16 परीक्षाएँ** Exam Calendar में हैं; वे भी इजाज़त तक लाइव साइट पर नहीं जाएँगी।
- इन साइटों की **122 भर्तियाँ** (29 दिसंबर 2026 को खुली) पैनल में और इस कंप्यूटर वाली साइट में दिखती हैं, पर **लाइव साइट पर नहीं जाएँगी**, जब तक इजाज़त न मिले।
- रेलवे (RRB) की पोस्ट भी इसी वजह से ड्राफ्ट हैं ([उनका ईमेल](03-rrb-anumati-email.md))।
- यह सावधानी मैंने रखी है। दूसरी सूचना साइटें ऐसे लिंक बिना पूछे लगाती हैं, और सिर्फ लिंक लगाना कानूनन कितना मना है, यह **वकील से पूछने की बात है**।

## आपके तीन रास्ते

| रास्ता | क्या करना है |
|---|---|
| **1. इजाज़त माँगें** (मेरी सलाह) | साइट खुलने के बाद नीचे वाला ईमेल सबसे ऊपर की 6 साइटों को भेजें। "हाँ" आए तो मुझे बताएँ, या `02-Website\ask-first.json` में उस साइट के आगे `allowedOn` में तारीख लिखें, जैसे `"2027-01-15"`। उसकी भर्तियाँ अगली बार भेजते ही दिखने लगेंगी |
| 2. वकील कहे कि ज़रूरत नहीं | `02-Website\site.config.json` में `"askFirst": "show"` लिखें, या मुझसे कहें। सब एक साथ दिखेंगी |
| 3. कुछ न करें | ये भर्तियाँ लाइव साइट पर नहीं दिखेंगी, बाकी सब दिखेंगी |

## तैयार ईमेल

चिट्ठी वाले ईमेल से भेजें ([कौन सा](../03-Hosting/02-site-live-karne-ke-kadam.md)), निजी या गुप्त ईमेल से नहीं। `contact@formdarpan.com` सिर्फ चिट्ठी पाता है, उससे भेजी नहीं जाती। `[ ]` वाली जगह भरें। पता उसी साइट के "Contact" या "Web Information Manager" पन्ने से लें।

```
Subject: Request for permission to link to your website / लिंक लगाने की अनुमति हेतु अनुरोध

Sir/Madam,

FormDarpan (formdarpan.com) is a private website that explains official recruitment notices in simple Hindi. It is not a government website, and every page says so.

Your hyperlinking policy asks for permission before linking. We request permission to link to the recruitment notices on [साइट का पता].

- The link opens your own page in a new window. We never show your page inside a frame.
- We do not copy your PDF files, logo or emblem.
- We collect no fee and no personal data from candidates.
- We remove the link the same day if you ask us to.

Our page with the links: https://formdarpan.com/sabhi-bharti/

Yours faithfully,
[आपका नाम], FormDarpan, [शहर]
contact@formdarpan.com
```

## सूची

| साइट | हमारी भर्तियाँ | उनका नियम | ईमेल कब भेजा | जवाब |
|---|---:|---|---|---|
| hssc.gov.in | 12 परीक्षाएँ | [नीति](https://hssc.gov.in/hyperlinkingPolicy) | | |
| tbse.tripura.gov.in | 2 परीक्षाएँ | [नीति](https://tbse.tripura.gov.in/hyperlink-policy) | | |
| tpsc.tripura.gov.in | 2 परीक्षाएँ | [नीति](https://tpsc.tripura.gov.in/hyperlink-policy) | | |
| keralapsc.gov.in | 30 | [नीति](https://keralapsc.gov.in/hyperlinking-policy) | | |
| aiims.edu | 16 | [नीति](https://aiims.edu/index.php/en/disclaimer?id=6921) | | |
| esic.gov.in | 11 | [नीति](https://esic.gov.in/hyperlinking-policy) | | |
| rites.com | 6 | [नीति](https://rites.com/HyperlinkingPolicy) | | |
| aiimsnagpur.edu.in | 5 | [नीति](https://aiimsnagpur.edu.in/hyperlinkingpolicy) | | |
| lkouniv.ac.in | 5 | [नीति](https://lkouniv.ac.in/en/page/hyperlinking-policy) | | |
| aiimsbhopal.edu.in | 3 | [नीति](https://www.aiimsbhopal.edu.in/index_controller/footerDetail?id=30) | | |
| icar-crri.in | 3 | [नीति](https://icar-crri.in/linking-policies/) | | |
| iiml.ac.in | 3 | [नीति](https://iiml.ac.in/hyperlinking-policy) | | |
| uppbpb.gov.in | 3 | [नीति](https://uppbpb.gov.in/Home/Hyperlink_Policy) | | |
| upsrtc.up.gov.in | 2 | [नीति](https://upsrtc.up.gov.in/en/page/hyperlinking-policy) | | |
| aiimsraipur.edu.in | 1 | [नीति](https://aiimsraipur.edu.in/user/hyperlinkingpolicy.php) | | |
| clujammu.ac.in | 1 | [नीति](https://clujammu.ac.in/v1/hyperlinkpolicy.php) | | |
| epi.gov.in | 1 | [नीति](https://epi.gov.in/hyperlinking-policy) | | |
| ignca.gov.in | 3 | [नीति](https://ignca.gov.in/hyper-linking-policy/) | | |
| iimkashipur.ac.in | 2 | [नीति](https://iimkashipur.ac.in/terms-and-conditions) | | |
| kamdhenuuni.edu.in | 2 | [नीति](https://kamdhenuuni.edu.in/Hyperlinking-Policy) | | |
| acsm.kerala.gov.in | 1 | [नीति](https://acsm.kerala.gov.in/index.php/hyperlink-policy) | | |
| aiimsmangalagiri.edu.in | 1 | [नीति](https://www.aiimsmangalagiri.edu.in/website-policy/) | | |
| amdaindia.org | 1 | [नीति](https://amdaindia.org/hyper-linking-policy/) | | |
| bujhansi.ac.in | 1 | [नीति](https://bujhansi.ac.in/policies/hyperlinking-policy/) | | |
| cimfr.res.in | 1 | [नीति](https://cimfr.res.in/website-policies.html) | | |
| csjmu.ac.in | 1 | [नीति](https://csjmu.ac.in/frontpage/hyperlinking-policy/) | | |
| dfccil.com | 1 | [नीति](https://dfccil.com/Home/DynemicPages?MenuId=155) | | |
| dor.gov.in | 1 | [नीति](https://dor.gov.in/website-policies) | | |
| edc-goa.com | 1 | [नीति](https://edc-goa.com/hyperlinking-policy/) | | |
| ediindia.org | 1 | [नीति](https://ediindia.org/disclaimer/) | | |
| enforcementdirectorate.gov.in | 1 | [नीति](https://enforcementdirectorate.gov.in/site-footer-links/hyperlink-policy/) | | |
| gmdcltd.com | 1 | [नीति](https://www.gmdcltd.com/hyperlinking-policy) | | |
| iimv.ac.in | 1 | [नीति](https://iimv.ac.in/qlinks/toe) | | |
| indiannavy.gov.in | 1 | [नीति](https://indiannavy.gov.in/content/hyperlinking-policy) | | |
| kmclu.ac.in | 1 | [नीति](https://kmclu.ac.in/pages/hyperlinking-policy) | | |
| mahapreit.in | 1 | [नीति](https://mahapreit.in/page/terms-and-conditions) | | |
| nabi.res.in | 1 | [नीति](https://nabi.res.in/site/cms-page?slug=website-policies) | | |
| ncpcr.gov.in | 2 | [नीति](https://ncpcr.gov.in/public/website-policies) | | |
| niper.gov.in | 1 | [नीति](https://www.niper.gov.in/website-policy) | | |
| niperahm.ac.in | 0 | [नीति](https://niperahm.ac.in/hyperlinking-policy/) | | |
| nsic.co.in | 0 | [नीति](https://www.nsic.co.in/Info/HyperlinkPolicies) | | |
| optcl.co.in | 2 | [नीति](https://optcl.co.in/hyper_policy.aspx) | | |
| orissahighcourt.nic.in | 1 | [नीति](https://orissahighcourt.nic.in/website-policy/) | | |
| rgniyd.gov.in | 1 | [नीति](https://www.rgniyd.gov.in/content/website-policy/) | | |
| chanda.nic.in | 0 | [नीति](https://chanda.nic.in/en/website-policies/) | | |
| ctet.nic.in | 0 | [नीति](https://ctet.nic.in/hyperlink-policy/) | | |
| jac.jharkhand.gov.in | 0 | [नीति](https://jac.jharkhand.gov.in/hyperlink-policy.html) | | |
| rrb.indianrailways.gov.in | 0 | [नीति](https://rrb.indianrailways.gov.in/patna/footer/websitepolicies) | | |

## जिनकी नीति में दो उलटी बातें हैं

एक जगह लिखा है कि पूछें, दूसरी जगह लिखा है कि ज़रूरत नहीं। इनकी भर्तियाँ दिखाई जाती हैं।

| साइट | हमारी भर्तियाँ | उनका नियम | ईमेल कब भेजा | जवाब |
|---|---:|---|---|---|
| ilbs.in | 4 | [नीति](https://www.ilbs.in/?page=internal&itemid=176) | | |
| cmfri.org.in | 2 | [नीति](https://cmfri.org.in/hyper-linking-policy) | | |
| wii.gov.in | 2 | [नीति](https://wii.gov.in/hyperlinking-policy) | | |
| colart.delhi.gov.in | 1 | [नीति](https://colart.delhi.gov.in/colart/hyperlink-policy) | | |
| goashipyard.in | 0 | [नीति](https://goashipyard.in/website-policies) | | |
| health.tripura.gov.in | 1 | [नीति](https://health.tripura.gov.in/hyperlink-policy) | | |
| igrua.gov.in | 2 | [नीति](https://igrua.gov.in/hyperlink-policy) | | |
| iiita.ac.in | 1 | [नीति](https://iiita.ac.in/hyperlink-policy) | | |
| maids.delhi.gov.in | 1 | [नीति](https://maids.delhi.gov.in/maids/hyperlink-policy) | | |
| py.gov.in | 1 | [नीति](https://py.gov.in/hyperlink-policy) | | |
| rect.crpf.gov.in | 1 | [नीति](https://crpf.mha.gov.in/Hyperlinking-Policy) | | |
| vmmc-sjh.mohfw.gov.in | 1 | [नीति](https://vmmc-sjh.mohfw.gov.in/hyperlink-policy) | | |
| wcd.delhi.gov.in | 1 | [नीति](https://wcd.delhi.gov.in/wcd/hyperlink-policy) | | |
| crpf.mha.gov.in | 0 | [नीति](https://crpf.mha.gov.in/hi/Hyperlinking-Policy) | | |
| ccmb.res.in | 1 | [नीति](https://www.ccmb.res.in/website-policies/) | | |

## इस सूची की सीमा

27 दिसंबर 2026 की सुबह भर्ती सूची की सभी 850 साइटें देखी गईं: 436 का नीति वाला पन्ना या पहला पन्ना पढ़ा गया, 365 पर ऐसा कोई पन्ना नहीं दिखा, 49 उस समय नहीं खुलीं। यानी ऐसी कुछ और साइटें हो सकती हैं। कोई साइट लिंक हटाने को कहे तो [उसी दिन हटाएँ](02-shikayat-aaye-to.md)।
