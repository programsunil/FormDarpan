# Cloudflare को टिकट: डोमेन खाते में है पर रजिस्टर में नहीं

**हाल (28 दिसंबर 2026, रात 12:05):** `.com` के मूल रजिस्टर में `formdarpan.com` अब भी दर्ज नहीं है। जिस Gmail से चैनल चलते हैं उसमें Cloudflare की एक भी चिट्ठी नहीं आई (Spam और Trash भी देखे), इसलिए Cloudflare का खाता किसी दूसरे ईमेल पर है। जवाब उसी ईमेल में, या `dash.cloudflare.com` के **Support** पन्ने पर दिखेगा।

## भेजने से पहले एक बार देखें

इस पते को ब्राउज़र में खोलें: `https://rdap.verisign.com/com/v1/domain/formdarpan.com`

- **नाम और तारीखों वाली लंबी जानकारी आए** → डोमेन दर्ज हो गया, टिकट की ज़रूरत नहीं।
- **खाली पेज या 404** → नीचे वाला टिकट भेजें।

## कहाँ भेजें

1. `dash.cloudflare.com` खुद टाइप करके खोलें और उसी खाते से लॉगिन करें जिसमें डोमेन दिखता है। मुफ्त खाते वाले भी डोमेन और बिल के लिए टिकट भेज सकते हैं ([Cloudflare की मदद](https://developers.cloudflare.com/support/contacting-cloudflare-support/))।
2. **Support** पेज खोलें।
3. **Billing** दबाएँ और अगले पेज में सबसे नीचे **Create a Case** दबाएँ।
4. Category में **Registrar** या **Domain registration** जैसा विकल्प चुनें। न मिले तो **Billing** रहने दें।
5. डोमेन पूछे तो `formdarpan.com` चुनें।
6. नीचे वाला विषय और संदेश डालें और तीन खाली जगह भरें।
7. **Submit Case** दबाएँ। मिला हुआ case number और तारीख [खातों की सूची](../00-Yojana/03-khaton-ki-suchi.md) में डोमेन वाली लाइन में लिख लें।

## तीन जगह भरें

| यह लिखा है | इसकी जगह |
|---|---|
| `[PURCHASE DATE AND TIME, IST]` | रसीद पर लिखी तारीख और समय |
| `[EXPIRY DATE]` | Manage Domains में दिख रही खत्म होने की तारीख |
| `[INVOICE OR ORDER NUMBER]` | रसीद का नंबर। न हो तो वह पूरी लाइन हटा दें |

## विषय

```
Paid .com registration shows in Manage Domains but does not exist at the registry: formdarpan.com
```

## संदेश

```
Hello,

I registered formdarpan.com through Cloudflare Registrar. The domain is listed in my account under Domain Registration > Manage Domains with an expiry date, and I have received a receipt. However, the domain does not exist at the .com registry.

Details
- Domain: formdarpan.com
- Purchased on: [PURCHASE DATE AND TIME, IST]
- Expiry date shown in the dashboard: [EXPIRY DATE]
- Invoice or order number: [INVOICE OR ORDER NUMBER]

What I see outside the dashboard (checked 2026-12-26 05:35 UTC)
- Verisign RDAP (rdap.verisign.com/com/v1/domain/formdarpan.com): 404 Not Found
- Verisign WHOIS: No match for "FORMDARPAN.COM"
- Cloudflare RDAP (rdap.cloudflare.com/rdap/v1/domain/formdarpan.com): 404 Not Found
- .com name server a.gtld-servers.net: NXDOMAIN

Expected result
The domain should appear at the registry shortly after the purchase.

Please help me with these points:
1. Was the registration completed at the registry? If not, please complete it for the order I have already paid for.
2. If it cannot be completed, please tell me the reason and return the payment.
3. Is any step pending from my side, such as email or contact verification?
4. Please confirm that I should not purchase the domain again while you check this.

The name is still unregistered at the registry, so somebody else could take it. I would be grateful for an early reply.

Thank you.
```

## ध्यान रखें

- पासवर्ड, OTP, कार्ड का नंबर या API key **कभी न लिखें**। Cloudflare खुद भी यही कहता है।
- Manage Domains का फोटो लगा सकते हैं (png या jpg)। उसमें अपना पता और फोन छिपा दें।
- जवाब सिर्फ Support पेज के **My Cases** में पढ़ें। "Cloudflare से बोल रहे हैं" वाला फोन आए तो काट दें; मुफ्त खाते पर वे फोन से मदद नहीं देते।
- जवाब आने तक डोमेन दोबारा न खरीदें।
