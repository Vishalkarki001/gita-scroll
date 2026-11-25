import type { Explanation } from "@/types/gita";

/**
 * Chapter 6 — Dhyan Yog.
 * Our own Hinglish meaning + life lesson for every verse (key = verse number).
 * Written fresh for this app; not copied from any published translation.
 * Review: get these checked once by a Gita scholar before a public launch.
 */
export const CHAPTER_06: Record<number, Explanation> = {
  1: {
    meaning: "Krishna bole: Jo karm ke phal ka sahara liye bina apna kartavya karm karta hai, wahi sanyasi hai aur wahi yogi. Sirf yagya ki agni chhod dene wala ya kaam chhod dene wala sanyasi nahi hota.",
    lesson: "Sanyas kapde badalna nahi hai. Result ki chinta chhod ke kaam karna hai.",
    moods: ["stress"],
  },
  2: {
    meaning: "He Pandav, jise log sanyas kehte hain, usi ko yog samjho. Kyunki jisne apne sankalp (mann ki planning aur ichhaaon ki list) nahi chhode, woh kabhi yogi nahi ban sakta.",
    lesson: "Har cheez apne plan ke hisaab se chahiye? Yahi sabse badi bechaini hai.",
    moods: ["overthinking"],
  },
  3: {
    meaning: "Jo muni yog ki seedhi chadhna shuru kar raha hai, uske liye karm hi saadhan hai. Aur jo yog mein pahunch chuka hai (yogarudh), uske liye shaanti (sham) hi saadhan hai.",
    lesson: "Shuruaat mein mehnat, baad mein thehraav. Har stage ka tareeka alag hai.",
    moods: ["motivation"],
  },
  4: {
    meaning: "Jab insaan na indriyon ke vishayon (pleasures) mein atakta hai, na apne karmon mein chipakta hai, aur saare sankalp chhod deta hai — tab use yogarudh (yog mein sthir) kaha jaata hai.",
    lesson: "Na reels mein atke, na kaam ke credit mein — tab mann sach mein free hai.",
    moods: ["focus"],
  },
  5: {
    meaning: "Apne aap ko khud hi upar uthao, khud ko neeche mat girne do. Kyunki insaan khud hi apna sabse bada dost (bandhu) hai, aur khud hi apna dushman.",
    lesson: "Tumhe uthane koi nahi aayega. Apna sabse pehla dost khud bano.",
    moods: ["motivation", "failure", "dukh", "overthinking"],
    highlight: true,
  },
  6: {
    meaning: "Jisne apne mann ko khud jeet liya, uske liye uska mann dost hai. Par jisne mann ko nahi jeeta, uska apna hi mann dushman ki tarah bartaav karta hai.",
    lesson: "Control mein mann best friend hai, be-lagaam mann sabse bada enemy.",
    moods: ["overthinking", "focus", "gussa"],
    highlight: true,
  },
  7: {
    meaning: "Jisne mann jeet liya aur jo shaant hai, uska mann Parmatma mein tika rehta hai — sardi ho ya garmi, sukh ho ya dukh, maan ho ya apmaan.",
    lesson: "Taarif ho ya insult, jo andar se shaant hai usko koi hila nahi sakta.",
    moods: ["shanti", "gussa"],
  },
  8: {
    meaning: "Jo gyaan (samajh) aur vigyaan (anubhav) se tript hai, kutastha (chattan jaisa atal) hai, indriyon ko jeet chuka hai, aur jiske liye mitti, patthar aur sona ek barabar hain — use yukt yogi kehte hain.",
    lesson: "Andar se bhare ho toh brand aur price tag ka nasha utar jaata hai.",
    moods: ["shanti"],
  },
  9: {
    meaning: "Shubhchintak, dost, dushman, neutral, beech-bachaav wala, jisse nafrat ho, rishtedaar, sajjan aur paapi — jo sabke liye ek jaisi buddhi rakhta hai, woh sabse shreshth hai.",
    lesson: "Dost ho ya hater, sabke saath ek jaisi izzat — yahi asli maturity hai.",
    moods: ["gussa"],
  },
  10: {
    meaning: "Yogi ko ekant mein, akele reh ke, mann aur shareer ko control mein rakh ke, ummeedein aur cheezein jama karne ki aadat (parigrah) chhod ke, lagatar apne mann ko yog mein lagana chahiye.",
    lesson: "Roz thoda time akele, bina phone ke — mann ko recharge karne ke liye.",
    moods: ["focus", "shanti"],
  },
  11: {
    meaning: "Ek saaf-suthri jagah pe apna sthir aasan lagao — na bahut ooncha, na bahut neecha. Neeche kush ghaas, uspe mrigchhala aur sabse upar kapda bichha ke.",
    lesson: "Focus ke liye pehle jagah set karo — saaf, simple aur comfortable.",
    moods: ["focus"],
  },
  12: {
    meaning: "Us aasan pe baith ke, mann ko ek jagah tika ke (ekagra), mann aur indriyon ki harkaton ko control mein rakh ke, apni andar ki safai ke liye yog ka abhyaas karo.",
    lesson: "Ek time pe ek kaam. Multitasking mann ko bikhra deta hai.",
    moods: ["focus"],
  },
  13: {
    meaning: "Shareer, sar aur gardan ko seedha aur sthir rakho, hilo mat. Nazar apni naak ki nok pe tikao, aur idhar-udhar dekhte mat raho.",
    lesson: "Seedha baitho, nazar ek jagah — body sambhli toh mann bhi sambhalta hai.",
    moods: ["focus"],
  },
  14: {
    meaning: "Shaant mann se, darr chhod ke, brahmacharya ke vrat mein tik ke, mann ko sanyam mein rakh ke — chitt mujhme laga ke aur mujhe hi param lakshya maan ke yogi baithe.",
    lesson: "Darr ke saath dhyan nahi lagta. Pehle mann ko safe aur shaant feel karao.",
    moods: ["darr", "shanti"],
  },
  15: {
    meaning: "Is tarah lagatar mann ko yog mein lagane wala, sadhe hue mann wala yogi woh param shaanti paata hai jo nirvana tak le jaati hai aur mujhme hi sthit hai.",
    lesson: "Shanti ek din ka kaam nahi, roz ki practice ka result hai.",
    moods: ["shanti"],
  },
  16: {
    meaning: "He Arjun, yog na bahut zyada khaane wale ka hota hai, na bilkul na khaane wale ka. Na bahut zyada sone wale ka, na hamesha jaagne wale ka.",
    lesson: "Na binge, na starve. Na 12 ghante neend, na roz all-nighters.",
    moods: ["focus", "stress"],
    highlight: true,
  },
  17: {
    meaning: "Jiska khaana-peena aur ghoomna-firna santulit hai, kaam mein mehnat santulit hai, sona aur jaagna santulit hai — uske liye yog saare dukh mita dene wala ban jaata hai.",
    lesson: "Time pe khaana, time pe neend, time pe kaam — aadha stress yahin khatam.",
    moods: ["stress", "focus", "dukh"],
    highlight: true,
  },
  18: {
    meaning: "Jab achhi tarah sadha hua mann sirf aatma mein tik jaata hai, aur saari ichhaaon ki bhookh (spriha) se mukt ho jaata hai, tab use yukt (yog mein juda hua) kehte hain.",
    lesson: "Jab har notification ke peeche bhaagna band ho, tab mann ghar lautta hai.",
    moods: ["focus", "overthinking"],
  },
  19: {
    meaning: "Jaise bina hawa wali jagah mein rakhe diye ki lau hilti nahi — yahi misaal us yogi ke mann ki di gayi hai jiska chitt sadha hua hai aur jo aatma ke dhyan mein laga hai.",
    lesson: "Mann ko diye ki lau banao — bahar toofan ho, andar lau seedhi rahe.",
    moods: ["focus", "shanti", "overthinking"],
    highlight: true,
  },
  20: {
    meaning: "Jab yog ke abhyaas se roka hua chitt shaant (uparat) ho jaata hai, aur jab insaan khud se khud ko dekh ke apne aap mein hi santusht ho jaata hai…",
    lesson: "Khushi bahar dhoondhna band karo, andar ek baar jhaank ke dekho.",
    moods: ["shanti"],
  },
  21: {
    meaning: "…jab woh us anant sukh ko jaan leta hai jo buddhi se pakda jaata hai aur indriyon se pare hai, aur jisme tik ke woh sach (tattva) se kabhi nahi hilta…",
    lesson: "Asli sukh screen ya swaad mein nahi, ek shaant aur saaf mann mein hai.",
    moods: ["shanti"],
  },
  22: {
    meaning: "…jise paa ke woh usse bada koi faayda nahi maanta, aur jisme tik ke bade se bade dukh se bhi nahi dagmagata…",
    lesson: "Jisne andar ka sukoon paa liya, use bada dukh bhi gira nahi paata.",
    moods: ["dukh", "shanti"],
  },
  23: {
    meaning: "…dukh ke saath jo jud gaya hai, usse alag ho jaane ka naam hi yog samjho. Is yog ka abhyaas pakke irade se aur bina mann haare (anirvinna chetasa) karna chahiye.",
    lesson: "Practice boring lage tab bhi mat chhodo. Haar na maanna hi asli yog hai.",
    moods: ["motivation", "failure", "dukh"],
  },
  24: {
    meaning: "Sankalp (mann ki soch) se paida hone wali saari ichhaaon ko poori tarah chhod ke, aur mann se hi saari indriyon ko har taraf se control karke…",
    lesson: "Har 'bas ek aur' wali ichha ek soch se shuru hoti hai. Jad pehchaano.",
    moods: ["overthinking"],
  },
  25: {
    meaning: "…dhire-dhire, dhairya se pakdi hui buddhi ke saath mann ko shaant karo. Mann ko aatma mein tika ke, aur kuch bhi mat socho.",
    lesson: "Dhire-dhire. Mann ek din mein shaant nahi hota, par hota zaroor hai.",
    moods: ["overthinking", "shanti", "stress"],
  },
  26: {
    meaning: "Yeh chanchal aur asthir mann jahan-jahan bhi bhaage, wahan-wahan se use rok ke wapas aatma mein, apne control mein le aao.",
    lesson: "Mann phone pe bhaage? Bina khud pe gussa kiye, har baar wapas le aao.",
    moods: ["focus", "overthinking"],
    highlight: true,
  },
  27: {
    meaning: "Jiska mann poori tarah shaant hai, jiska rajas (bechaini wala josh) thanda pad gaya hai, jo paap se mukt hai aur Brahm mein ek ho gaya hai — aise yogi ko sabse uttam sukh milta hai.",
    lesson: "Andar ki bhaag-daud thami, toh sabse bada sukh khud chal ke aata hai.",
    moods: ["shanti"],
  },
  28: {
    meaning: "Is tarah hamesha mann ko yog mein lagata hua, paap se mukt yogi aasani se Brahm ke sparsh wala anant sukh anubhav karta hai.",
    lesson: "Roz ki chhoti practice ek din bina koshish wala sukoon ban jaati hai.",
    moods: ["shanti"],
  },
  29: {
    meaning: "Yog se juda hua insaan, jo har jagah ek jaisa dekhta hai, apni aatma ko sab jeevon mein aur sab jeevon ko apni aatma mein dekhta hai.",
    lesson: "Doosron mein khud ko dekho, toh nafrat aur comparison apne aap ghatte hain.",
    moods: ["gussa"],
  },
  30: {
    meaning: "Jo mujhe har jagah dekhta hai aur sab kuch mujhme dekhta hai, uske liye main kabhi ojhal nahi hota, aur woh mere liye kabhi ojhal nahi hota.",
    lesson: "Jo har jagah Bhagwan ko dekhe, woh kabhi akela nahi hota.",
    moods: ["dukh", "darr"],
  },
  31: {
    meaning: "Jo ekta (oneness) mein tik ke, sab jeevon mein base hue mujhe bhajta hai, woh yogi kaise bhi jeeye, mujhme hi rehta hai.",
    lesson: "Bhakti mandir tak simit nahi — har insaan ki izzat bhi bhakti hai.",
    moods: ["shanti"],
  },
  32: {
    meaning: "He Arjun, jo apni misaal se (atmaupamya) sab jagah barabar dekhta hai — doosre ka sukh ho ya dukh, use apne jaisa mehsoos karta hai — woh yogi sabse shreshth maana gaya hai.",
    lesson: "Doosre ka dard apna samjho — empathy sabse bada yog hai.",
  },
  33: {
    meaning: "Arjun kehte hain: He Madhusudan, aapne jo yeh samata (barabari) wala yog bataya, mann ki chanchalta ki wajah se mujhe nahi lagta ki yeh lambe time tak tik paayega.",
    lesson: "Lagta hai 'mujhse nahi hoga'? Arjun ko bhi bilkul yahi laga tha.",
    moods: ["confusion", "overthinking"],
  },
  34: {
    meaning: "Kyunki he Krishna, mann bada chanchal hai, hila daalne wala (pramathi), taakatwar aur ziddi hai. Use rokna mujhe hawa ko pakadne jitna mushkil lagta hai.",
    lesson: "Mann control nahi hota? Normal hai — Arjun jaisa warrior bhi yahi bola.",
    moods: ["overthinking", "focus", "stress"],
    highlight: true,
  },
  35: {
    meaning: "Krishna bole: He mahabaho, isme koi shak nahi ki mann chanchal hai aur mushkil se kaabu mein aata hai. Par he Kaunteya, abhyaas (practice) aur vairagya (lagaav chhodna) se yeh pakda jaata hai.",
    lesson: "Mann ka formula: roz practice + faltu cheezon se doori.",
    moods: ["overthinking", "focus", "motivation", "stress"],
    highlight: true,
  },
  36: {
    meaning: "Mera maanna hai ki jiska mann control mein nahi, uske liye yog paana mushkil hai. Par jo mann ko vash mein karke koshish karta rehta hai, woh sahi tareeke (upay) se ise paa sakta hai.",
    lesson: "Sahi method + lagatar koshish = jo mushkil lagta tha, woh possible.",
    moods: ["motivation", "focus"],
  },
  37: {
    meaning: "Arjun kehte hain: He Krishna, jo shraddha toh rakhta hai par poori koshish nahi kar paata, jiska mann yog se bhatak jaata hai aur jo siddhi tak nahi pahunchta — uska kya hota hai?",
    lesson: "Beech mein ruk gaye toh sab bekaar? Yeh darr Arjun ko bhi tha.",
    moods: ["failure", "darr"],
  },
  38: {
    meaning: "He mahabaho, kya woh dono taraf se chhoota hua, bina sahare ka, Brahm ke raaste mein bhatka hua insaan phate hue baadal ki tarah bikhar ke khatam toh nahi ho jaata?",
    lesson: "'Na idhar ka raha na udhar ka' — yeh feeling aksar sach nahi hoti.",
    moods: ["failure", "darr", "confusion"],
  },
  39: {
    meaning: "He Krishna, mere is shak ko poori tarah aap hi mita sakte ho. Aapke siwa koi aur nahi jo is sanshay (doubt) ko kaat sake.",
    lesson: "Doubt ho toh sahi insaan se poochho, Google ke 100 tabs se nahi.",
    moods: ["confusion"],
  },
  40: {
    meaning: "Krishna bole: He Parth, aise insaan ka na is lok mein naash hota hai, na parlok mein. Kyunki pyaare (tata), bhala karm karne wala koi bhi kabhi durgati (bura ant) nahi paata.",
    lesson: "Achhe kaam ki koi bhi koshish kabhi waste nahi jaati. Kabhi nahi.",
    moods: ["failure", "darr", "motivation", "dukh"],
    highlight: true,
  },
  41: {
    meaning: "Yog se bhatka hua insaan punya karne walon ke lokon mein bahut lambe samay tak reh ke, phir pavitra aur samriddh (shrimaan) logon ke ghar janm leta hai.",
    lesson: "Jo achhai tum aaj karte ho, woh aage ka raasta khud banati hai.",
    moods: ["failure"],
  },
  42: {
    meaning: "Ya phir woh samajhdaar yogiyon ke parivaar mein hi janm leta hai. Aisa janm is duniya mein bahut hi durlabh hai.",
    lesson: "Achhe maahaul mein bada hona ek tohfa hai — uski kadar karo.",
  },
  43: {
    meaning: "Wahan use pichle janm ki buddhi ka sanskar wapas mil jaata hai, aur he Kurunandan, woh siddhi ke liye phir se aur zyada koshish karta hai.",
    lesson: "Pichli mehnat zero nahi hoti. Wahin se dobara start hota hai.",
    moods: ["failure", "motivation"],
  },
  44: {
    meaning: "Pichle abhyaas ki wajah se woh na chahte hue bhi us raaste ki taraf kheencha chala jaata hai. Yog ka sirf jigyasu (jaanne ki ichha wala) bhi Vedon ke karmkand (shabd-brahm) se aage nikal jaata hai.",
    lesson: "Achhi habits momentum banati hain — gir ke bhi wapas kheench leti hain.",
    moods: ["motivation"],
  },
  45: {
    meaning: "Par jo yogi lagan se koshish karta rehta hai, uske saare paap dhul jaate hain, aur kai janmon ki mehnat se siddh ho ke woh param gati paata hai.",
    lesson: "Badi cheezein time leti hain. Lage raho, effort compound hota hai.",
    moods: ["motivation", "failure"],
  },
  46: {
    meaning: "Yogi tapasviyon se bada hai, sirf shastra jaanne walon (gyaani) se bhi bada maana gaya hai, aur karmkand karne walon se bhi bada hai. Isliye he Arjun, tum yogi bano.",
    lesson: "Sirf mehnat ya sirf padhai nahi — andar se jude raho, wahi asli level hai.",
    moods: ["motivation"],
  },
  47: {
    meaning: "Aur saare yogiyon mein bhi, jo shraddha ke saath apna antarman mujhme laga ke mujhe bhajta hai, use main sabse zyada juda hua (yuktatam) maanta hoon.",
    lesson: "Saari techniques ke upar ek cheez hai — dil se judna.",
    moods: ["shanti"],
    highlight: true,
  },
};
