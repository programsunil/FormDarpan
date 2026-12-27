// Login for the local admin panel: password + one-time code, lockout, short sessions.
import * as crypto from 'node:crypto';
import { scrypt, randomBytes, createHash, createCipheriv, createDecipheriv, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { readFileSync, writeFileSync, renameSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname } from 'node:path';
import * as totp from './totp.mjs';

const kdf = promisify(scrypt),
  argon = typeof crypto.argon2 === 'function' ? promisify(crypto.argon2) : null; // Argon2id came with Node.js 24.7
export const SCRYPT = { N: 2 ** 17, r: 8, p: 1 }; // OWASP Password Storage Cheat Sheet setting for scrypt
/** The first choice of the OWASP Password Storage Cheat Sheet, well above its lowest setting (19 MiB, 2 passes). */
export const ARGON = { alg: 'argon2id', m: 65536, t: 3, p: 1 };
const IDLE = 15 * 60e3,
  HARD = 8 * 3600e3,
  FREE_TRIES = 5;
const sha = (x) => createHash('sha256').update(x).digest();
const same = (a, b) => a.length === b.length && timingSafeEqual(a, b);
/** Words and rows of keys that stand in every list of stolen passwords, and the ones people here would try first. */
const COMMON = [
  'password',
  'passw',
  'qwerty',
  'qwertyuiop',
  'asdfghjkl',
  'asdf',
  'zxcvbnm',
  'zxcv',
  'qazwsx',
  '1q2w3e4r',
  '1qaz2wsx',
  '123456',
  '654321',
  'abc123',
  'abcdef',
  'admin',
  'administrator',
  'login',
  'letmein',
  'secret',
  'master',
  'iloveyou',
  'welcome',
  'monkey',
  'dragon',
  'football',
  'cricket',
  'baseball',
  'sunshine',
  'princess',
  'superman',
  'batman',
  'pokemon',
  'computer',
  'internet',
  'google',
  'facebook',
  'whatsapp',
  'samsung',
  'windows',
  'changeme',
  'default',
  'india',
  'bharat',
  'hindustan',
  'bihar',
  'patna',
  'krishna',
  'ganesh',
  'hanuman',
  'jaishreeram',
  'jaimatadi',
  'sairam',
  'radhe',
  'sarkari',
  'naukri',
  'bharti',
  'result',
  'darpan',
  'formdarpan',
  'portal',
  'पासवर्ड',
  'फॉर्मदर्पण',
  'दर्पण',
  'सरकारी',
  'नौकरी',
  'भर्ती',
  'भारत',
  'बिहार',
  'जयश्रीराम',
]
  .map((x) => x.normalize('NFKC'))
  .sort((a, b) => b.length - a.length);
/** Whole phrases that many people take for clever, written together: from films, prayers, songs' names, games and the well-known examples of "good" passwords. Our own list, long ones only; single everyday words stay out, they make good passphrases. */
const PHRASES =
  `correcthorsebatterystaple correcthorse batterystaple thequickbrownfox quickbrownfox jumpsoverthelazydog overthelazydog thelazydog loremipsum dolorsitamet
  thisismypassword thisisapassword thisispassword mypasswordis yourpassword nopassword newpassword oldpassword temppassword temporarypassword secretpassword strongpassword securepassword verystrong passphrase keepitsecret donttellanyone nobodyknows icantremember idontknow idontremember forgotpassword iforgot letmeinplease letmeinnow opensesame abracadabra accessgranted accessdenied topsecret trustnoone trustno1 changeit changethis superuser sysadmin webmaster rootroot guestguest testtest useruser demodemo testuser testing123 hellothere helloworld hellokitty howareyou whatsyourname whatsup
  iloveyousomuch iloveyouforever iloveyoubaby iloveyou ilovemymom ilovemydad ilovemyfamily ilovemylife ilovemywife ilovemyself ilovemyindia ilovejesus iloveallah ihateyou imissyou loveforever foreverandever foreveryoung friendsforever bestfriendsforever bestfriend truelove mylove lovelove lovelylife lifeisgood lifeisbeautiful enjoylife livelaughlove babygirl babyboy sweetheart happybirthday happynewyear merrychristmas goodmorning goodnight godisgood godisgreat godislove godblessyou jesuschrist jesussaves jesuslovesme hallelujah
  maytheforcebewithyou theforcebewithyou starwars startrek harrypotter lordoftherings gameofthrones winteriscoming avengersassemble captainamerica spiderman ironman wonderwoman mickeymouse donaldduck tomandjerry hakunamatata tobeornottobe onceuponatime threemusketeers sherlockholmes jamesbond pikachu doraemon shinchan chhotabheem motupatlu minecraft fortnite freefire pubgmobile battleground callofduty counterstrike grandtheftauto grandtheft playstation manchesterunited manutd realmadrid fcbarcelona liverpoolfc chelseafc arsenalfc cristianoronaldo ronaldo leomessi messi michaeljordan chennaisuperkings mumbaiindians royalchallengers kolkataknightriders linkinpark metallica
  dilwaledulhania dilwaledulhanialejayenge kabhikhushi kabhigham kuchkuchhotahai sholay bahubali tumhiho tujhedekha merapyar mereliye sanamteri jaanumanu ekduniya saarejahanse saarejahanseachha sarejahanseacha jaijawanjaikisan jaijawan jaikisan jaibhim jaishriram sabkamalikek namastebharat namasteindia kaisehoaap kyahaalhai koibaatnahi mujhenahipata mujheyaadnahi yaadnahi bhoolgaya nahibataunga kisikomatbatana mujheyaadhai padhaikaro mehnatkaro sarkarinaukri naukrichahiye
  सारेजहाँसे सारेजहांसे सारेजहाँसेअच्छा सारेजहांसेअच्छा जयजवानजयकिसान जयजवान जयकिसान जयभीम सबकामालिकएक मुझेनहींपता मुझेयादनहीं यादनहीं भूलगया नहींबताऊँगा नहींबताऊंगा किसीकोमतबताना कैसेहोआप क्याहालहै कोईबातनहीं मेरापासवर्ड यहपासवर्डहै गुप्तशब्द खुलजासिमसिम जन्मदिनमुबारक नयासालमुबारक मेहनतकरो सरकारीनौकरीचाहिए
  horsebatterystaple staplebatteryhorsecorrect corecthorse troubador troubadour quickbrownfoxes twinkletwinkle littlestar allyourbase belongtous youshallnotpass nevergonnagiveyouup nevergonna iamyourfather supercalifragilistic expialidocious hastalavista
  jinglebells wewillrockyou letitgo yeswecan justdoit stairwaytoheaven bohemianrhapsody highwaytohell smellsliketeenspirit teenspirit toinfinityandbeyond infinityandbeyond elementarymydearwatson mydearwatson houstonwehaveaproblem wehaveaproblem boxofchocolates lifeislikea inthebeginning godcreated ourfatherwhoart whoartinheaven thelordismyshepherd ismyshepherd godblessamerica livelongandprosper oneringtorulethemall rulethemall expectopatronum avadakedavra wingardiumleviosa podbaydoors dothereisnotry thereisnotry thecakeisalie knockknock whoisthere rosesarered violetsareblue humptydumpty satonawall maryhadalittlelamb alittlelamb anappleaday earlybird catchestheworm practicemakesperfect honestyisthebestpolicy thebestpolicy knowledgeispower bewithyou thatisthequestion mysecretpassword mynewpassword passwordissecret soverymuch loveyousomuch
  dilwaledulhaniya dulhaniyalejayenge lejayenge sarejahanseaccha jahanseaccha jahanseachha hindustanhamara jaivigyan nahimaloom khushikabhi kabhiegham bahubaliko kyumara kattappane mogambokhushhua kitneaadmithe kitneadmithe zindaginamilegidobara namilegidobara badhkarek acchedin aanewalehain betibachao betipadhao pyarkiyatodarnakya darnakya merepaasmaahai paasmaahai tareekhpetareekh kaunbanegacrorepati banegacrorepati taarakmehta ooltahchashmah diltopagalhai humaapkehain kalhonaho chakdeindia chakde alliswell aalizzwell yedosti dostihum nahitodenge ganpatibappa bappamorya janaganamana janaganman adhinayaka sabkasaath sabkavikas harekrishna harerama jaisiyaram jaishrikrishna jaishreekrishna waheguruji jikakhalsa allahuakbar rahmanrahim hirrahman satyamevajayate vandemataram omjaijagdish jagdishhare machhlijalkirani jalkirani
  गणपतिबप्पा बप्पामोरया हरेकृष्णा हरेराम जयश्रीकृष्णा सबकासाथ सबकाविकास बेटीबचाओ बेटीपढ़ाओ कितनेआदमीथे जनगणमन जनगणमनअधिनायक अधिनायक ओमजयजगदीश जयजगदीशहरे जगदीशहरे मेरेपासमाँहै मेरेपासमांहै पासमाँहै मछलीजलकीरानी जलकीरानी जीवनउसकापानी`
    .trim()
    .split(/\s+/)
    .map((w) => w.normalize('NFKC'))
    .sort((a, b) => b.length - a.length);
/** Names, places, gods, slogans, counting and exam words. One of them inside a long passphrase does no harm; a password made of nothing else is guessed first. Words that are also everyday things (लाल, आशा) stay out. */
const NAMES =
  words(`ravi raju raja lakshman laxman lakhan janki rajan rajiv rajeev raj rajkumar ram shyam sunita anita geeta gita sita seeta rita rekha reena meena leela sheela usha kiran suman seema sima rajesh mukesh suresh ramesh mahesh dinesh rakesh naresh umesh kamlesh mithilesh santosh vikas vikash vijay ajay sanjay manoj pankaj neeraj niraj dheeraj dhiraj suraj deepak dipak ashok vinod pramod anil sunil amit sumit rohit mohit rahul vishal aman ankit ankur abhishek alok pooja puja priya priyanka neha nisha kavita savita babita mamta poonam punam jyoti khushbu khushboo kajal anjali aarti arti rani rinku pinku chintu pintu guddu munna bablu sonu monu golu chandan gopal govind mohan sohan arjun karan shivam satyam sachin saurabh sourav gaurav manish ashish satish harish girish nitish nitin naveen praveen prakash subhash rajendra rajender narendra surendra virendra birendra dharmendra jitendra upendra mahendra yogendra devendra shailendra akhilesh awadhesh brijesh durgesh rupesh sandeep pradeep kuldeep sandip pradip lalu nand kishor kishore bihari nath ranjan raman salman shahrukh imran irfan sahil arman aditya aryan ayush ayushi roshan raushan ritesh sushil sushila urmila kanchan sangeeta sapna amitabh bachchan virat kohli dhoni tendulkar modi gandhi nehru bhagat ambedkar
  kumar kumari singh sinha devi yadav sharma verma varma gupta prasad mishra mishr tiwari tiwary pandey pandeya dubey chaubey choubey jha thakur paswan manjhi mahto mahato ansari khan ali ahmad ahmed mohammad mohammed muhammad mohd begum khatun khatoon chaudhary choudhary chaudhari rai roy ray das shah sah saini patel mandal mondal bharti kushwaha maurya rajput chauhan chouhan rathore srivastava shrivastava agarwal agrawal jain soni meena gurjar gujjar jat babu bhai bhaiya didi maa mummy papa love jaan pyar pyaar beta
  krishna shiv shiva laxmi lakshmi saraswati durga kali parvati radha radhey radhe ganesh ganpati ganapati mahadev bholenath bhole shankar bajrang bajrangbali hanuman chalisa sai baba guru allah akbar bismillah waheguru satnam om aum namah namo shivay shivaya bhagwate vasudevay hare har jai jay shri shree sri shriram siyaram sairam ki ka ke ko mata matadi vande mataram matram maataram hind inqilab inquilab zindabad satyamev jayate mera meri desh mahan
  zero one two three four five six seven eight nine ten eleven twelve twenty hundred thousand million shunya ek do teen tin char chaar paanch panch chhah chhe chah che saat sat aath aat nau das gyarah barah terah bees tees sau hazar hazaar lakh crore karod
  india bharat hindustan bihar patna gaya muzaffarpur darbhanga bhagalpur siwan chhapra chapra begusarai purnia purnea arrah samastipur katihar nalanda vaishali madhubani champaran sitamarhi rohtas aurangabad nawada jamui munger saharsa supaul araria kishanganj delhi mumbai kolkata chennai lucknow kanpur varanasi banaras allahabad prayagraj ayodhya mathura agra ranchi dhanbad jamshedpur bokaro jaipur jodhpur udaipur kota bhopal indore gwalior jabalpur raipur nagpur pune surat ahmedabad hyderabad bangalore bengaluru gurgaon noida ghaziabad gorakhpur meerut bareilly aligarh dehradun haridwar shimla amritsar ludhiana chandigarh guwahati cuttack bhubaneswar punjab haryana rajasthan gujarat maharashtra bengal odisha orissa jharkhand chhattisgarh uttar pradesh madhya uttarakhand himachal assam kerala karnataka tamil nadu telangana andhra kashmir
  exam pariksha student padhai ssc upsc bpsc bssc rrb ntpc railway railways group police constable daroga sipahi teacher shikshak army officer ias ips ibps clerk selection topper success vacancy form online offline admit card answer key matric inter board government sarkar job jobs syllabus notes mock test`);
const NAMES_HI =
  words(`रवि राजू राजा लक्ष्मण लखन जानकी राजन राजीव राज राजकुमार राम श्याम सुनीता अनीता गीता सीता रीता रेखा रीना मीना लीला शीला उषा सुमन सीमा राजेश मुकेश सुरेश रमेश महेश दिनेश राकेश नरेश उमेश कमलेश मिथिलेश सन्तोष विकास विजय अजय सञ्जय संजय मनोज पङ्कज पंकज नीरज धीरज सूरज दीपक अशोक विनोद प्रमोद अनिल सुनील अमित सुमित रोहित मोहित राहुल विशाल अमन अंकित अंकुर अभिषेक आलोक पूजा प्रिया प्रियंका नेहा निशा कविता सविता बबीता ममता पूनम ज्योति खुशबू काजल अंजलि आरती रानी रिंकू पिंकू चिंटू पिंटू गुड्डू मुन्ना बबलू सोनू मोनू गोलू चन्दन गोपाल गोविन्द मोहन सोहन अर्जुन करण शिवम सत्यम सचिन सौरभ गौरव मनीष आशीष सतीश हरीश गिरीश नीतीश नितिन नवीन प्रवीण प्रकाश सुभाष राजेन्द्र नरेन्द्र सुरेन्द्र वीरेन्द्र बीरेन्द्र धर्मेन्द्र जितेन्द्र उपेन्द्र महेन्द्र योगेन्द्र देवेन्द्र शैलेन्द्र अखिलेश अवधेश ब्रजेश संदीप प्रदीप कुलदीप लालू नन्द किशोर बिहारी नाथ रंजन रमन सलमान इमरान आदित्य आर्यन आयुष रोशन रौशन रितेश सुशील सुशीला उर्मिला कंचन संगीता सपना अमिताभ बच्चन विराट कोहली धोनी तेंदुलकर मोदी गांधी गाँधी नेहरू भगत अम्बेडकर
  कुमार कुमारी सिंह सिन्हा देवी यादव शर्मा वर्मा गुप्ता प्रसाद मिश्रा मिश्र तिवारी पाण्डेय पाण्डे दुबे चौबे झा ठाकुर पासवान मांझी महतो अंसारी खान अली अहमद मोहम्मद मुहम्मद बेगम खातून चौधरी राय रॉय दास शाह साह सैनी पटेल मण्डल भारती कुशवाहा मौर्य मौर्या राजपूत चौहान राठौर श्रीवास्तव अग्रवाल जैन सोनी बाबू भाई भैया दीदी माँ मां मम्मी पापा प्यार जान बेटा
  कृष्ण कृष्णा शिव शिवा लक्ष्मी सरस्वती दुर्गा काली पार्वती राधा राधे गणेश गणपति महादेव भोलेनाथ भोले शंकर बजरंग बजरंगबली बली हनुमान चालीसा साईं साई बाबा गुरु अल्लाह अकबर बिस्मिल्लाह वाहेगुरु सतनाम ॐ ओम ओम् नमः नमो शिवाय भगवते वासुदेवाय हरे हर जय श्री श्रीराम सियाराम की का के को माता वन्दे मातरम् मातरम हिन्द इन्कलाब इंकलाब जिन्दाबाद ज़िन्दाबाद सत्यमेव जयते मेरा मेरी देश महान
  शून्य एक दो तीन चार पाँच पांच छह छः छे छ सात आठ नौ दस ग्यारह बारह तेरह बीस तीस सौ हज़ार हजार लाख करोड़
  भारत हिन्दुस्तान हिन्दुस्तां बिहार पटना गया मुजफ्फरपुर मुज़फ्फरपुर दरभंगा भागलपुर सीवान सिवान छपरा बेगूसराय पूर्णिया आरा समस्तीपुर कटिहार नालन्दा वैशाली मधुबनी चम्पारण सीतामढ़ी रोहतास औरंगाबाद नवादा जमुई मुंगेर सहरसा सुपौल अररिया किशनगंज दिल्ली मुम्बई कोलकाता चेन्नई लखनऊ कानपुर वाराणसी बनारस इलाहाबाद प्रयागराज अयोध्या मथुरा आगरा राँची रांची धनबाद जमशेदपुर बोकारो जयपुर जोधपुर उदयपुर कोटा भोपाल इन्दौर ग्वालियर रायपुर नागपुर पुणे सूरत अहमदाबाद हैदराबाद बेंगलुरु नोएडा गाजियाबाद गोरखपुर मेरठ बरेली अलीगढ़ देहरादून हरिद्वार पंजाब हरियाणा राजस्थान गुजरात महाराष्ट्र बंगाल ओडिशा झारखण्ड छत्तीसगढ़ उत्तर प्रदेश मध्य उत्तराखण्ड हिमाचल असम केरल कर्नाटक तमिलनाडु तेलंगाना कश्मीर
  परीक्षा छात्र पढ़ाई रेलवे ग्रुप पुलिस सिपाही दरोगा शिक्षक सेना अधिकारी क्लर्क चयन सफलता फॉर्म ऑनलाइन बोर्ड मैट्रिक इण्टर सरकार`);
const KNOWN = [...COMMON, ...PHRASES];
/** By first sign, the longest first. `once`: as they look when doubled letters are read as one. */
const WEAK = [false, true].map((once) => {
  const m = new Map();
  for (const w of new Set([...NAMES, ...NAMES_HI].map((x) => (once ? [...x].filter((c, i, l) => c !== l[i - 1]).join('') : x))))
    m.set(w[0], [...(m.get(w[0]) ?? []), w]);
  return m;
});
/** One word list; the short way of writing nasal letters (वंदे for वन्दे) is added by itself. */
function words(t) {
  return t
    .trim()
    .split(/\s+/)
    .flatMap((w) => [w, w.replace(/[ङञणनम]्(?=[क-ह])/g, 'ं')])
    .map((w) => w.normalize('NFKC'));
}
const PLAIN = { '@': 'a', 4: 'a', 8: 'b', 3: 'e', 9: 'g', 1: 'i', '!': 'i', '|': 'i', 0: 'o', $: 's', 5: 's', 7: 't', '+': 't' }; // P@ssw0rd is still "password"
/** What a finger or a child runs along: rows and columns of keys, the alphabet, counting. Read in both directions. */
const WALKS = [
  'qwertyuiop[]',
  "asdfghjkl;'",
  'zxcvbnm,./',
  '!@#$%^&*()_+',
  '1qaz',
  '2wsx',
  '3edc',
  '4rfv',
  '5tgb',
  '6yhn',
  '7ujm',
  '8ik,',
  '9ol.',
  '0p;/',
  '1q2w3e4r5t6y7u8i9o0p',
  'q1w2e3r4t5y6u7i8o9p0',
  'a1b2c3d4e5f6g7h8i9j0',
  '1a2b3c4d5e6f7g8h9i0j',
  'a1s2d3f4g5h6j7k8l9',
  '1a2s3d4f5g6h7j8k9l0',
  'z1x2c3v4b5n6m7',
  '1z2x3c4v5b6n7m8',
  'abcdefghijklmnopqrstuvwxyz',
  '01234567890123456789',
  'अआइईउऊऋएऐओऔ',
  'कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह',
  'कखगघचछजझटठडढतथदधन',
].flatMap((w) => [w, [...w].reverse().join('')]);

/** Marks in `gone` every sign that adds length but no strength. `map` turns look-alike signs into letters; `bare` reads over dots and dashes, `once` over doubled letters, `letters` over digits. */
function markWeak(signs, gone, { map = {}, bare = true, once = false, letters = false } = {}) {
  const at = [];
  let t = '';
  signs.forEach((x, i) => {
    const c = map[x] ?? x;
    if ((bare && !/[\p{L}\p{M}\p{N}]/u.test(c)) || (letters && /\p{N}/u.test(c)) || (once && t.at(-1) === c)) return;
    t += c;
    for (let k = 0; k < c.length; k++) at.push(i);
  });
  const mark = (i, n) => {
    for (let k = at[i]; k <= at[i + n - 1]; k++) gone.add(k);
  };
  for (const c of KNOWN) for (let i = t.indexOf(c); i >= 0; i = t.indexOf(c, i + 1)) mark(i, c.length);
  if (letters) return; // digits put between the words of a phrase: only the phrases are looked for
  for (const m of t.matchAll(/\d{5,}|(?:19|20)\d\d/g)) mark(m.index, m[0].length);
  // Names and the like, one after another: a whole word made of them, or eight letters of them inside one. Shorter ones hide in honest words (ram in "program").
  const far = new Array(t.length + 1).fill(0),
    letter = (c) => !!c && /[\p{L}\p{M}]/u.test(c);
  for (let i = t.length - 1; i >= 0; i--)
    for (const w of WEAK[+once].get(t[i]) ?? []) if (t.startsWith(w, i)) far[i] = Math.max(far[i], far[i + w.length] || i + w.length);
  for (let i = 0; i < t.length; i++)
    if (far[i] && !/\p{M}/u.test(t[far[i]] ?? '') && ((!letter(t[i - 1]) && !letter(t[far[i]])) || far[i] - i >= 8)) {
      mark(i, far[i] - i);
      i = far[i] - 1;
    }
  // The same sign three times or more, or pairs like that one after another (xxkkpp): one of each block counts. A pair in a word (letter) stays.
  if (!once)
    for (const m of t.matchAll(/(.)\1{2,}|(?:(.)\2){3,}/gs))
      for (let i = m.index + 1; i < m.index + m[0].length; i++) if (t[i] === t[i - 1]) mark(i, 1);
  // A piece of four or more signs that stood there before.
  for (let i = 1; i < t.length; i++) {
    let n = 3;
    while (i + n < t.length && t.lastIndexOf(t.slice(i, i + n + 1), i - 1) >= 0) n++;
    if (n > 3) {
      mark(i, n);
      i += n - 1;
    }
  }
  if (!Object.keys(map).length)
    for (let i = 0; i < t.length; i++) {
      // walks: one of four signs, or several of three in a row
      let j = i,
        pieces = 0,
        long = 0;
      for (;;) {
        let n = 0;
        while (j + n < t.length && WALKS.some((w) => w.includes(t.slice(j, j + n + 1)))) n++;
        if (n < 3) break;
        j += n;
        pieces++;
        long = Math.max(long, n);
      }
      if (pieces > 1 || long > 3) {
        mark(i, j - i);
        i = j - 1;
      }
    }
}

export function passwordProblem(p) {
  if (typeof p !== 'string' || p.length < 12) return 'पासवर्ड कम से कम 12 अक्षर का रखें। चार अलग-अलग शब्द जोड़ना सबसे आसान है।';
  if (p.length > 200) return 'पासवर्ड 200 अक्षर से छोटा रखें';
  if (new Set(p.toLowerCase()).size < 6) return 'पासवर्ड में एक ही अक्षर बार-बार है';
  // What is left without the weak parts must be ten letters, or 14 mixed signs as a password manager makes them.
  const signs = [
      ...p
        .normalize('NFKC')
        .toLowerCase()
        .replace(/[०-९]/g, (d) => d.charCodeAt(0) - 0x966),
    ],
    gone = new Set();
  for (const o of [
    { bare: false },
    {},
    { letters: true },
    { once: true },
    { map: PLAIN },
    { map: { ...PLAIN, 1: 'l', '!': 'l', '|': 'l' } },
  ])
    markWeak(signs, gone, o);
  const rest = signs.filter((_, i) => !gone.has(i));
  if (rest.length < 14 && rest.filter((x) => /[\p{L}\p{M}]/u.test(x)).length < 10)
    return 'यह पासवर्ड आसानी से बूझा जा सकता है। चार-पाँच बेमेल शब्द जोड़ें';
  return '';
}

/** What a request sends as password or code; anything but text counts as empty. */
const typed = (v) => (typeof v === 'string' ? v : '');
/** A set-up code copied by eye: our codes have no 0, 1 and 8, so these can only be O, I and B. */
const readCode = (v) =>
  typed(v)
    .toUpperCase()
    .replace(/0/g, 'O')
    .replace(/1/g, 'I')
    .replace(/8/g, 'B')
    .replace(/[^A-Z2-7]/g, '');

export function createAuth(file, { now = Date.now, argon2 = argon, cost = argon2 ? ARGON : SCRYPT } = {}) {
  let rec = null;
  if (existsSync(file)) {
    try {
      rec = JSON.parse(readFileSync(file, 'utf8'));
      if (!rec.salt || !rec.check) throw 0;
    } catch {
      throw new Error('लॉगिन वाली फाइल (data/admin.json) टूट गई है। 6-password-bhool-gaye.bat चलाकर नया लॉगिन बनाएँ; पोस्ट सुरक्षित हैं।');
    }
  }
  const sessions = new Map();
  let pending = null,
    setupTries = 0,
    queue = Promise.resolve();
  const setupCode = rec ? null : totp.base32(randomBytes(10)).slice(0, 12);
  const save = () => {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file + '.tmp', JSON.stringify(rec, null, 1), { mode: 0o600, flush: true });
    renameSync(file + '.tmp', file);
  };
  /** Memory and disk say the same: when the file cannot be written, the record from before goes on counting. `fault` marks what is no wrong try. */
  const put = (next, said) => {
    const was = rec;
    rec = next;
    try {
      save();
    } catch (e) {
      rec = was;
      try {
        rmSync(file + '.tmp', { force: true });
      } catch {
        /* it stays; the next writing replaces it */
      }
      throw Object.assign(
        new Error(said + ' लॉगिन वाली फाइल में लिखा नहीं जा सका: देखें कि डिस्क में जगह है, फिर दोबारा करें।', { cause: e }),
        { fault: true },
      );
    }
  };
  const oldNode = () =>
    Object.assign(new Error('इस कंप्यूटर का Node.js पुराना है। nodejs.org से नया LTS रूप लगाएँ, फिर लॉगिन करें'), { fault: true });
  const derive = async (password, salt, c = cost) => {
    if (c.alg === 'argon2id' && !argon2) throw oldNode();
    const text = password.normalize('NFKC'),
      k =
        c.alg === 'argon2id'
          ? Buffer.from(await argon2('argon2id', { message: text, nonce: salt, parallelism: c.p, tagLength: 64, memory: c.m, passes: c.t }))
          : await kdf(text, salt, 64, { ...c, maxmem: 256 * c.N * c.r });
    return { check: sha(k.subarray(0, 32)), key: k.subarray(32) };
  };
  const seal = (key, text) => {
    const iv = randomBytes(12),
      c = createCipheriv('aes-256-gcm', key, iv);
    const d = Buffer.concat([c.update(text, 'utf8'), c.final()]);
    return [iv, c.getAuthTag(), d].map((b) => b.toString('base64')).join('.');
  };
  const open = (key, box) => {
    const [iv, tag, d] = box.split('.').map((x) => Buffer.from(x, 'base64'));
    const c = createDecipheriv('aes-256-gcm', key, iv, { authTagLength: 16 });
    c.setAuthTag(tag);
    return Buffer.concat([c.update(d), c.final()]).toString('utf8');
  };
  const start = (key) => {
    const id = randomBytes(32).toString('base64url');
    const s = { csrf: randomBytes(32).toString('base64url'), key, born: now(), seen: now() };
    sessions.set(sha(id).toString('hex'), s);
    return { id, csrf: s.csrf };
  };
  // One attempt at a time, so parallel guesses cannot slip past the counter.
  const alone = (fn) => {
    const p = queue.then(fn, fn);
    queue = p.catch(() => {});
    return p;
  };
  /** Password and one-time (or recovery) code together, for the login and for a new password. Wrong tries count for both, and the answer never says which of the two was wrong. */
  const prove = async (password, code, wrong, onLock) => {
    const wait = rec.lockedUntil - now();
    if (wait > 0)
      throw Object.assign(new Error(`बहुत बार गलत कोशिश। ${Math.ceil(wait / 60e3)} मिनट बाद कोशिश करें।`), {
        locked: true,
        until: rec.lockedUntil,
      });
    if (rec.cost.alg === 'argon2id' && !argon2) throw oldNode(); // nothing can be compared here, so it is no wrong try
    // Count the attempt before checking it, so closing the program in between does not give a free try.
    const fails = rec.fails + 1,
      lock = fails >= FREE_TRIES;
    put({ ...rec, fails, ...(lock ? { lockedUntil: now() + Math.min(60, 2 ** (fails - FREE_TRIES)) * 60e3 } : {}) }, 'अभी जाँच नहीं हुई।');
    if (lock) onLock?.();
    const { check, key } = await derive(typed(password), Buffer.from(rec.salt, 'base64'), rec.cost),
      next = { ...rec, fails: 0, lockedUntil: 0 };
    let used = '';
    if (same(check, Buffer.from(rec.check, 'base64'))) {
      const c = typed(code).trim(),
        step = totp.verify(open(key, rec.totp), c.replace(/\s/g, ''), rec.lastStep, now());
      if (step) {
        next.lastStep = step;
        used = 'code';
      } else {
        const h = sha(c.toUpperCase().replace(/[^A-Z2-7]/g, '')).toString('hex'),
          i = rec.recovery.indexOf(h);
        if (i >= 0) {
          next.recovery = rec.recovery.toSpliced(i, 1);
          used = 'recovery';
        }
      }
    }
    if (!used) throw new Error(wrong);
    put(next, 'पासवर्ड और कोड सही थे, पर काम पूरा नहीं हुआ।');
    return { key, used };
  };

  return {
    get ready() {
      return !!rec;
    },
    setupCode,
    async setupStart(code, password) {
      if (rec) throw new Error('पैनल पहले से सेट है');
      if (++setupTries > 10)
        throw Object.assign(new Error('बहुत बार गलत कोड। पैनल बंद करके दोबारा खोलें।'), {
          wrong: setupTries === 11 ? 'और नहीं लिखे जाएँगे' : '',
        });
      if (!same(sha(readCode(code)), sha(setupCode)))
        throw Object.assign(new Error('सेटअप कोड गलत है। काली विंडो में लिखा कोड डालें।'), { wrong: 'काली विंडो वाला' });
      const bad = passwordProblem(password);
      if (bad) throw new Error(bad);
      const salt = randomBytes(16),
        { check, key } = await derive(password, salt),
        secret = totp.newSecret();
      const codes = Array.from({ length: 10 }, () =>
        totp
          .base32(randomBytes(10))
          .slice(0, 12)
          .replace(/(.{4})(?=.)/g, '$1-'),
      );
      pending = {
        tries: 0,
        secret,
        key,
        until: now() + 30 * 60e3,
        rec: {
          v: 1,
          cost,
          salt: salt.toString('base64'),
          check: check.toString('base64'),
          totp: seal(key, secret),
          lastStep: 0,
          recovery: codes.map((c) => sha(c.replace(/-/g, '')).toString('hex')),
          fails: 0,
          lockedUntil: 0,
          box: {},
        },
      };
      return { secret, codes };
    },
    setupFinish(code) {
      if (rec || !pending || pending.until < now()) throw new Error('सेटअप फिर से शुरू करें');
      if (++pending.tries > 5) {
        pending = null;
        throw Object.assign(new Error('बहुत बार गलत कोड। सेटअप फिर से शुरू करें।'), { wrong: 'फोन वाला, सेटअप फिर से शुरू करना होगा' });
      }
      const step = totp.verify(pending.secret, typed(code), 0, now());
      if (!step) throw Object.assign(new Error('6 अंकों का कोड नहीं मिला। फोन और कंप्यूटर का समय "ऑटोमैटिक" रखें।'), { wrong: 'फोन वाला' });
      put({ ...pending.rec, lastStep: step }, 'लॉगिन अभी नहीं बना।');
      const { key } = pending;
      pending = null;
      return start(key);
    },
    login: (password, code) =>
      alone(async () => {
        if (!rec) throw new Error('पहले सेटअप करें');
        const { key, used } = await prove(password, code, 'पासवर्ड या कोड गलत है');
        sessions.clear(); // one owner, one open login: an older one ends at this moment
        return { ...start(key), used, recoveryLeft: rec.recovery.length };
      }),
    session(id) {
      if (!id) return null;
      const k = sha(id).toString('hex'),
        s = sessions.get(k);
      if (!s) return null;
      if (now() - s.seen > IDLE || now() - s.born > HARD) {
        sessions.delete(k);
        return null;
      }
      s.seen = now();
      return s;
    },
    csrfOk: (s, t) => typeof t === 'string' && same(sha(t), sha(s.csrf)),
    logout(id) {
      sessions.delete(sha(id || '').toString('hex'));
    },
    changePassword: (s, oldPw, newPw, code) =>
      alone(async () => {
        const bad = passwordProblem(newPw);
        if (bad) throw new Error(bad); // said first, so that a weak new password does not use up the code
        if (typed(oldPw).normalize('NFKC') === newPw.normalize('NFKC'))
          throw new Error('नया पासवर्ड वही है जो पुराने वाले खाने में लिखा है। कुछ नहीं बदला; दूसरा पासवर्ड चुनें।'); // compares only what was typed, so it tells nothing about the real one
        const cur = await prove(oldPw, code, 'पुराना पासवर्ड या कोड गलत है', () => sessions.clear());
        const salt = randomBytes(16),
          n = await derive(newPw, salt);
        put(
          {
            ...rec,
            cost,
            salt: salt.toString('base64'),
            check: n.check.toString('base64'),
            totp: seal(n.key, open(cur.key, rec.totp)),
            box: Object.fromEntries(Object.entries(rec.box).map(([k, v]) => [k, seal(n.key, open(cur.key, v))])),
          },
          'पासवर्ड नहीं बदला, पुराना पासवर्ड ही चलेगा। फोन में नया कोड आने दें।',
        );
        sessions.clear();
        return { ...start(n.key), used: cur.used };
      }),
    /** Secrets such as the Telegram token: stored encrypted, readable only during a logged-in session. */
    /** A job may finish after its session has ended or the password has changed; its old key must not be used any more. */
    putSecret(s, name, value) {
      if (![...sessions.values()].includes(s)) return false;
      const box = { ...rec.box };
      if (value) box[name] = seal(s.key, value);
      else delete box[name];
      put({ ...rec, box }, 'यह सेव नहीं हुआ।');
      return true;
    },
    getSecret(s, name) {
      return rec.box[name] ? open(s.key, rec.box[name]) : '';
    },
    hasSecret: (name) => !!rec?.box?.[name],
    recoveryLeft: () => rec?.recovery.length ?? 0,
  };
}
