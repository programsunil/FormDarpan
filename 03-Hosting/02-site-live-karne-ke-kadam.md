# कदम 2: साइट को इंटरनेट पर लाना

रास्ता: **एडमिन पैनल → `live` फोल्डर → आपकी निजी GitHub जगह → Cloudflare → दुनिया**

GitHub पर सिर्फ तैयार पेज जाते हैं। एडमिन पैनल, पासवर्ड और बैकअप आपके कंप्यूटर से बाहर नहीं जाते।

इस रास्ते में होस्टिंग का खर्च ₹0 से शुरू होता है। मैंने अभी तक कोई खाता नहीं बनाया और कुछ लाइव नहीं किया है।

## पहले से तैयार रखें

- [ ] डोमेन ([कदम 1](01-naam-aur-domain.md))
- [ ] Windows के सारे अपडेट ([सुरक्षा की पहली सूची](../06-Security/01-shuruaati-suraksha.md))। **इसके बिना आगे मत बढ़ें।**
- [ ] **गुप्त ईमेल:** सिर्फ GitHub, Cloudflare और डोमेन के लॉगिन के लिए एक नया ईमेल, जो कहीं नहीं छपेगा और जिससे किसी को जवाब नहीं देंगे। यह बाकी सब खातों की चाबी है, इसलिए खाता खोलने से पहले इसमें recovery फोन और recovery ईमेल डालकर **एक बार जाँच लें** ([कैसे](../06-Security/01-shuruaati-suraksha.md))
- [ ] **चिट्ठी वाला ईमेल:** पाठकों को जवाब देने के लिए दूसरा नया ईमेल

## भाग क: साइट का ईमेल पता

साइट पर एक ईमेल छपेगा। आपका निजी ईमेल और ऊपर वाला गुप्त ईमेल वहाँ **न लिखें**। उसकी जगह `contact@formdarpan.com` बनाएँ। यह मुफ्त है और आई हुई चिट्ठी आपके अपने ईमेल पर पहुँचा देता है।

1. dash.cloudflare.com पर गुप्त ईमेल से खाता बनाएँ (`.com` वहीं से लिया है तो खाता पहले से है, दूसरा न बनाएँ)। दो-स्तर वाला लॉगिन लगाएँ और backup code कागज़ पर लिखें।
2. `.com` Cloudflare से लिया है तो वह सूची में दिखेगा। कहीं और से लिया है तो पहले **Domains → Onboard a domain**, Free plan, और मिले हुए दो nameserver डोमेन वाली कंपनी में डालें।
3. **Compute → Email Service → Email Routing → Onboard Domain** दबाएँ और अपना डोमेन चुनें।
4. **Destination address** में चिट्ठी वाला ईमेल दें। उस पर आए लिंक को दबाकर पक्का करें।
5. **Routing Rules → Create routing rule**: `contact` → वही ईमेल।
6. किसी दूसरे ईमेल से `contact@formdarpan.com` पर चिट्ठी भेजकर देखें कि पहुँची।

आप जवाब देंगे तो सामने वाले को destination वाला ईमेल दिखेगा। इसलिए वहाँ **न निजी ईमेल रखें, न गुप्त ईमेल**, सिर्फ चिट्ठी वाला।

## भाग ख: सेटिंग और GitHub (एक बार)

**सेटिंग**

1. `02-Website` फोल्डर में **`1-admin-kholen.bat`** पर दो बार दबाएँ।
2. पहली बार पासवर्ड बनेगा और मोबाइल के Authenticator ऐप से QR जुड़ेगा।
3. **सेटिंग** में भरें: वेबसाइट का पता (`https://` के साथ), आपका नाम, शहर, और तीनों ईमेल वाले खानों में `contact@formdarpan.com`।

**GitHub**

1. git-scm.com से **Git for Windows** डालें। इस कंप्यूटर पर यह पहले से है; नए कंप्यूटर पर डालना होगा।
2. github.com पर गुप्त ईमेल से खाता बनाएँ। **Settings → Password and authentication** में passkey या authenticator ऐप लगाएँ। SMS वाला तरीका मत चुनें।
3. **New repository** दबाएँ। नाम `site-live`, **Private** चुनें। README या कोई और फाइल मत जोड़ें।
4. `02-Website` में `live` नाम का फोल्डर पहले से हो तो उसका नाम बदलकर `live-purana` कर दें।
5. PowerShell खोलकर ये तीन लाइनें एक-एक करके चलाएँ। `AAPKA-NAAM` की जगह अपना GitHub नाम लिखें। पहली लाइन पर ब्राउज़र में GitHub का लॉगिन खुलेगा; उसे आप खुद पूरा करें।

```powershell
git clone --no-checkout https://github.com/AAPKA-NAAM/site-live.git "D:\Research Website\02-Website\live"
```

```powershell
git -C "D:\Research Website\02-Website\live" config user.name "site"
```

```powershell
git -C "D:\Research Website\02-Website\live" config user.email "AAPKA-NAAM@users.noreply.github.com"
```

"empty repository" वाली चेतावनी आए तो ठीक है, पहली बार ऐसा ही होता है।

6. पहले `3-sab-test-chalayen.bat` चलाएँ और आखिर में **सब ठीक है** लिखा आने दें। इसके बिना भेजते समय प्रोग्राम टोकेगा। फिर एडमिन का पेज दोबारा खोलें। **साइट बनाएँ और भेजें** में अब **लाइव भेजें** बटन दिखेगा। उसे दबाएँ।
7. पहली बार नीचे "नतीजा" वाले डिब्बे में आपका पता, ईमेल और सारी पोस्ट के नाम दिखेंगे। हर लाइन पढ़ें। सब सही हो तभी **सब पढ़ लिया, आगे बढ़ें** दबाएँ; एक भी चीज़ अनजान लगे तो **रुकें**। `.gov.in` के बाहर की जाँची हुई साइटों (IBPS, LIC, बिहार बोर्ड…) की गिनती भी दिखेगी; पूरी सूची पैनल में है और हर एक के आगे लिखा है कि उसे कहाँ से पक्का किया।

GitHub पर `site-live` खोलकर देखें: वहाँ `index.html` और बाकी फाइलें दिखनी चाहिए।

## भाग ग: Cloudflare (एक बार)

1. उसी Cloudflare खाते में लॉगिन करें जो भाग क में बनाया था।
2. **Workers & Pages → Create application → Continue to Pages (या Get started) → Import an existing Git repository → GitHub**
3. GitHub पूछे तो **Only select repositories** चुनें और सिर्फ `site-live` दें।
4. **Begin setup** के बाद ये भरें:

| खाना | क्या भरें |
|---|---|
| Production branch | `main` |
| Framework preset | None (या जैसा है वैसा छोड़ दें) |
| Build command | **खाली छोड़ें** |
| Build output directory | `/` |

5. **Save and Deploy** दबाएँ। थोड़ी देर में `कुछ-नाम.pages.dev` पता मिलेगा। उसे खोलकर देखें।

Cloudflare नई साइटों के लिए अब "Workers" की भी सलाह देता है। Pages अभी चालू है और हमारे काम में इसके कदम कम हैं, इसलिए यही चुना है। आगे बदलना पड़े तो यही `live` फोल्डर वहाँ भी चलेगा।

### पूर्वाभ्यास: असली पता जोड़ने से पहले

अभी साइट सिर्फ `कुछ-नाम.pages.dev` पर है और किसी को पता नहीं है। गलती पकड़ने का यही सबसे सस्ता समय है।

1. **project → Settings → General → Enable access policy** चालू करें। Pages हर भेजी गई साइट का एक अलग जाँच वाला पता भी बनाता है, जैसे `373f31e2.कुछ-नाम.pages.dev`। अब वे सिर्फ आपको खुलेंगे। मुख्य पता `कुछ-नाम.pages.dev` सबके लिए खुला ही रहता है ([Cloudflare की गाइड](https://developers.cloudflare.com/pages/configuration/preview-deployments/))।
2. `02-Website` फोल्डर खोलें, ऊपर पते वाली पट्टी में `powershell` लिखकर Enter दबाएँ। खुली खिड़की में यह चलाएँ, `कुछ-नाम` की जगह अपना नाम डालकर:

```powershell
node --import ./src/lib/black-window.mjs tools/check-live.mjs --base https://कुछ-नाम.pages.dev
```

   ठीक निकले तो पैनल के **आज** पन्ने पर "परीक्षण वाला पता ठीक है" लिखा आएगा; असली पते की जाँच डोमेन जुड़ने के बाद होगी। तब तक पैनल का **लाइव साइट जाँचें** बटन न दबाएँ, भले "जाँच बाकी है" लिखा हो: वह असली पता खोजता है, जो अभी चालू नहीं है।

3. कोई पोस्ट बदलकर दोबारा भेजें और कदम 2 फिर चलाएँ (नई भेजी साइट की जाँच बाकी गिनी जाती है), फिर [पुराना रूप वापस लाने](#गलती-हो-जाए-तो-पुराना-रूप-वापस) का अभ्यास एक बार करें।
4. सब ठीक दिखे तभी भाग घ पर जाएँ।

`pages.dev` वाले पते Google में न आएँ, यह हमारा प्रोग्राम हर बार खुद लिख देता है।

## भाग घ: अपना पता जोड़ें

1. डोमेन Cloudflare में दिख रहा हो (भाग क का कदम 2)।
2. **Workers & Pages → आपका project → Custom domains → Set up a custom domain** में `formdarpan.com` लिखें। `www` वाला पता यहाँ **न जोड़ें**, वह नीचे कदम 8 में अपने-आप मुख्य पते पर भेजा जाएगा। नहीं तो पूरी साइट दो पतों पर खुलेगी।
3. **SSL/TLS → Edge Certificates → Always Use HTTPS** चालू करें।
4. **Security → Settings** में **Email Address Obfuscation** को **Off** करें। Cloudflare इसे अपने-आप चालू रखता है। यह पेज में अपना कोड डालता है, जिससे हमारे ईमेल पते गायब दिख सकते हैं।
5. **Web Analytics → Manage Site** में **Disable** चुनें। वहाँ आपकी साइट दिखे ही नहीं तो गिनती बंद है, कुछ न करें। गिनती चाहिए तो **Enable with JS Snippet installation** चुनें, दिखे हुए कोड में `token` के आगे वाला लंबा नंबर कॉपी करें और एडमिन की सेटिंग में डालें। अपने-आप (automatic) वाला विकल्प न रखें: तब हमारी प्राइवेसी पॉलिसी झूठी हो जाएगी।
6. Rocket Loader या पेज का कोड बदलने वाली कोई और चीज़ चालू न करें। **Security → Settings** में **Bot fight mode** भी **Off** रखें: वह पाठक के फोन में कुकी रखता है, और हमारा कुकी वाला पेज कहता है कि हम कोई कुकी नहीं रखते।

**दूसरे दो पते अपने `.com` पर भेजें, ताकि Google को दो-तीन साइटें न दिखें:**

7. `.in` वाला नाम: **Domains → Onboard a domain** से उसे भी Cloudflare में जोड़ें और उसकी कंपनी में nameserver बदलें। फिर उसके **DNS** में दो लाइनें डालें: Type `A`, Name `@`, Address `192.0.2.1`, **Proxied**; और वही Name `www` के साथ। `formdarpan.com` के DNS में भी सिर्फ `www` वाली लाइन ऐसे ही डालें (`A`, `www`, `192.0.2.1`, **Proxied**)।
8. खाते के पहले पन्ने पर (डोमेन के अंदर नहीं) **Bulk Redirects → Create Bulk Redirect List** दबाएँ। **Or, manually add URL redirects** चुनकर तीन लाइनें डालें:

| कहाँ से | कहाँ |
|---|---|
| `www.formdarpan.com` | `https://formdarpan.com` |
| `formdarpan.in` | `https://formdarpan.com` |
| `कुछ-नाम.pages.dev` | `https://formdarpan.com` |

तीनों में **301** चुनें, **Edit parameters** खोलें और चारों निशान लगाएँ: Preserve query string, Include subdomains, Subpath matching, Preserve path suffix। इनके बिना सिर्फ होम पेज आगे जाता है। आखिर में **Continue to Redirect Rules** दबाएँ, वही सूची चुनें और **Save and Deploy** करें। यह न करने पर सूची काम नहीं करती।

4, 5 और 6 वाली चीज़ें बंद न हों तो "लाइव साइट जाँचें" बताएगा कि पेज हमारी फाइल से अलग है।

**जाँच वाले पते** पूर्वाभ्यास के कदम 1 में बंद हो चुके हैं। वह कदम छूट गया हो तो भी उनमें वही दिखता है जो साइट पर है, कोई छिपी बात नहीं।

## भाग ङ: जाँच

1. एडमिन में **लाइव साइट जाँचें** दबाएँ (या `4-live-site-janchen.bat` चलाएँ)। "ठीक हैं" आना चाहिए। यह जाँच चार तरह से देखती है (कंप्यूटर, मोबाइल, Google से आया पाठक, खुद Google), क्योंकि हैकर अक्सर गड़बड़ी सिर्फ किसी एक को दिखाते हैं।
2. मोबाइल पर Jio या Airtel के डेटा से साइट खोलें।
3. `https://formdarpan.com/cdn-cgi/trace` खोलें। `colo=` के आगे BOM, DEL, MAA, HYD जैसा भारतीय शहर दिखना अच्छा है।

4. `https://www.formdarpan.com/result/` खोलें। पता बदलकर `https://formdarpan.com/result/` हो जाना चाहिए। न हो तो कदम 8 दोबारा देखें।

इसके बाद [ईमेल की सुरक्षा और निगरानी](05-email-dns-aur-nigrani.md) पूरी करें।

## गलती हो जाए तो पुराना रूप वापस

**Workers & Pages → project → Deployments** में पुरानी सही वाली लाइन के आखिर में **तीन बिंदु (…)** दबाएँ → **Rollback to this deployment** → Confirm। कुछ सेकंड में पुरानी साइट आ जाएगी। फिर कंप्यूटर पर गलती ठीक करके दोबारा भेजें।

Cloudflare 30 दिन से पुराने रूप मिटा देता है, पर सबसे नए 100 रूप और अभी चल रहा रूप रखता है ([Cloudflare की गाइड](https://developers.cloudflare.com/pages/configuration/rollbacks/), 27 दिसंबर 2026 को देखी)।
