import type { Explanation } from "@/types/gita";

/**
 * Chapter 13 — Kshetra Kshetragya Vibhag Yog.
 * Our own Hinglish meaning + life lesson for every verse (key = verse number).
 * Written fresh for this app; not copied from any published translation.
 * Note: this dataset counts Arjun's question as 13.1, so 13.2 onward is
 * one ahead of 34-verse editions.
 * Review: get these checked once by a Gita scholar before a public launch.
 */
export const CHAPTER_13: Record<number, Explanation> = {
  1: {
    meaning: "Arjun kehte hain: He Keshav, main prakriti aur purush, kshetra aur kshetragya, gyaan aur gyey (jo jaanne laayak hai) — in sabke baare mein jaanna chahta hoon.",
    lesson: "Seekhne ki list banana bhi ek shuruaat hai. Curiosity zinda rakho.",
    moods: ["confusion"],
  },
  2: {
    meaning: "Krishna bole: He Kaunteya, is shareer ko kshetra (khet) kaha jaata hai. Aur jo ise jaanta hai, use gyaani log kshetragya (khet ko jaanne wala) kehte hain.",
    lesson: "Tum sirf body nahi ho. Tum woh ho jo body ko dekh aur samajh raha hai.",
    moods: ["darr", "overthinking"],
    highlight: true,
  },
  3: {
    meaning: "He Bharat, saare kshetron (shareeron) mein kshetragya bhi mujhe hi jaano. Kshetra aur kshetragya ka jo gyaan hai, meri nazar mein wahi asli gyaan hai.",
    lesson: "Asli padhai woh hai jo tumhe khud se milwaaye, sirf marks se nahi.",
  },
  4: {
    meaning: "Woh kshetra kya hai, kaisa hai, usme kya badlaav hote hain, kis se kya paida hota hai — aur woh kshetragya kaun hai, uski kya shakti hai — yeh sab mujhse sankshep mein suno.",
    lesson: "Kisi bhi problem ko samajhna ho toh pehle use tukdon mein todo.",
    moods: ["confusion"],
  },
  5: {
    meaning: "Yeh baat rishiyon ne kai tareekon se gaayi hai, alag-alag Vedic chhandon mein, aur Brahmasutra ke pakke, tark-bhare padon mein bhi tay ki gayi hai.",
    lesson: "Jo baat kai samajhdaar log alag tareekon se kahein, usme dum hota hai.",
  },
  6: {
    meaning: "Paanch mahabhoot, ahankaar, buddhi, avyakt (mool prakriti), das indriyaan aur ek mann, aur indriyon ke paanch vishay (roop, ras, gandh, shabd, sparsh) —",
    lesson: "Apne andar ka setup samjho, tabhi pata chalega remote kiske haath mein hai.",
  },
  7: {
    meaning: "— ichchha, dvesh (nafrat), sukh, dukh, shareer ka yeh poora dhaancha, chetna aur dhriti (dhairya) — yeh apne vikaaron ke saath kshetra hai, sankshep mein.",
    lesson: "Gussa, chahat, dukh — yeh sab mausam hain. Tum aasmaan ho.",
    moods: ["gussa", "dukh", "overthinking"],
  },
  8: {
    meaning: "Ghamand na hona, dikhaava na karna, ahinsa, kshama (sehan-shakti), seedhapan, guru ki seva, safaai, sthirta aur apne aap par kaabu —",
    lesson: "Asli smartness: kam ghamand, kam dikhaava, zyada sabr.",
    moods: ["gussa", "shanti"],
    highlight: true,
  },
  9: {
    meaning: "— indriyon ke vishayon se vairagya, ahankaar ka na hona, aur janm, maut, budhaapa aur bimaari mein chhupe dukh aur kami ko baar-baar dekhna —",
    lesson: "Life temporary hai — yeh yaad rakhna depressing nahi, grounding hai.",
    moods: ["dukh"],
  },
  10: {
    meaning: "— aasakti na hona, bete, patni, ghar-parivaar se chipka na rehna, aur pasand ya naapasand jo bhi ho jaaye, usme hamesha mann ko ek jaisa rakhna —",
    lesson: "Apno se pyaar karo, par unhe pakad ke dum mat ghonto.",
    moods: ["stress", "shanti"],
    highlight: true,
  },
  11: {
    meaning: "— mujhme ananya yog se atoot bhakti, ekaant jagah mein rehna pasand karna, aur bheed-bhaad wali mehfilon mein mann na lagna —",
    lesson: "Thoda akele rehna weird nahi hai. Wahi time tumhe recharge karta hai.",
    moods: ["shanti", "overthinking"],
  },
  12: {
    meaning: "— aatma ke gyaan mein hamesha tike rehna aur tattva-gyaan ke asli maqsad ko dekhna. Yeh sab gyaan kehlata hai, aur jo iske ulta hai woh agyaan hai.",
    lesson: "Gyaan degree se nahi, behaviour se dikhta hai.",
  },
  13: {
    meaning: "Ab main woh batata hoon jo jaanne laayak hai, jise jaan kar amrit (amarta) milta hai — woh anaadi param Brahm, jise na sat kaha ja sakta hai na asat.",
    lesson: "Kuch sach shabdon mein fit nahi hote. Unhe mehsoos karna padta hai.",
  },
  14: {
    meaning: "Uske haath-pair har taraf hain, aankhein, sir aur munh har taraf hain, kaan bhi har taraf hain. Woh poore sansaar ko gher kar sthit hai.",
    lesson: "Tum kabhi utne akele nahi ho jitna raat ko lagta hai.",
    moods: ["darr", "dukh"],
  },
  15: {
    meaning: "Woh saari indriyon ke gunon ko roshan karta hai, phir bhi khud indriyon se rahit hai. Aasakti-rahit hai par sabko sambhaalta hai. Gunon se pare hai, phir bhi gunon ka anubhav karta hai.",
    lesson: "Sab sambhaalo, par kisi cheez mein phans ke mat raho.",
  },
  16: {
    meaning: "Woh jeevon ke bahar bhi hai aur andar bhi, achal bhi hai aur chal bhi. Itna sookshm hai ki samajh mein nahi aata — door bhi hai aur bilkul paas bhi.",
    lesson: "Jo tum bahar dhoondh rahe ho, ho sakta hai woh andar hi baitha ho.",
    moods: ["confusion"],
  },
  17: {
    meaning: "Woh bina bante hue bhi jeevon mein jaise bata hua dikhta hai. Use jeevon ka paalanhaar jaano — wahi sabko nigalta (samet leta) hai aur wahi sabko paida karta hai.",
    lesson: "Alag-alag dikhte hain, par andar se hum sab ek hi dhaage mein hain.",
  },
  18: {
    meaning: "Woh jyotiyon ki bhi jyoti hai, andhkaar se pare kaha gaya hai. Wahi gyaan hai, wahi jaanne laayak hai, gyaan se hi milta hai, aur sabke hriday mein baitha hai.",
    lesson: "Sabse andhere din mein bhi ek roshni tumhare dil mein jal rahi hai.",
    moods: ["dukh", "darr"],
  },
  19: {
    meaning: "Is tarah kshetra, gyaan aur gyey sankshep mein bataaye gaye. Mera bhakt ise samajh kar mere bhaav ko paata hai.",
    lesson: "Samajh aa jaaye toh bhakti andhi nahi, aur bhi gehri ho jaati hai.",
  },
  20: {
    meaning: "Prakriti aur purush, dono ko anaadi (bina shuruaat ke) jaano. Aur saare vikaar (badlaav) aur gun prakriti se hi paida hote hain, yeh bhi jaano.",
    lesson: "Mood swings nature ka hissa hain. Unhe apni pehchaan mat banao.",
    moods: ["overthinking"],
  },
  21: {
    meaning: "Kaarya, kaaran aur kartapan (shareer, indriyon ke kaam) ka kaaran prakriti kahi gayi hai. Aur sukh-dukh bhogne ka kaaran purush (jeevaatma) kaha gaya hai.",
    lesson: "Body kaam karti hai, feel tum karte ho. Dono ka farq samjho.",
  },
  22: {
    meaning: "Prakriti mein baitha purush prakriti ke gunon ko bhogta hai. Gunon se yahi lagaav uske achhi-buri yoniyon mein janm lene ka kaaran banta hai.",
    lesson: "Jis cheez se lagaav hai, wahi tumhe baar-baar wahan kheench laati hai.",
    moods: ["overthinking"],
  },
  23: {
    meaning: "Is shareer mein jo param purush hai, use upadrashta (saakshi), anumanta (anumati dene wala), bharta (paalak), bhokta aur Maheshwar kaha gaya hai — use Paramatma bhi kehte hain.",
    lesson: "Ek hissa tumhara hamesha shaant hokar sab dekh raha hai. Usse dosti karo.",
    moods: ["shanti", "overthinking"],
  },
  24: {
    meaning: "Jo is tarah purush ko aur gunon ke saath prakriti ko jaan leta hai, woh kaise bhi jeeye, phir janm nahi leta.",
    lesson: "Jab game samajh aa jaata hai, tab game tumhe nahi khelta.",
  },
  25: {
    meaning: "Kuch log dhyaan se apne andar, apne mann se aatma ko dekhte hain. Kuch saankhya yog (gyaan ke raaste) se, aur kuch karm yog se.",
    lesson: "Sabka raasta alag hai. Kisi aur ke raaste se apna compare mat karo.",
    moods: ["confusion"],
  },
  26: {
    meaning: "Kuch log yeh sab nahi jaante, par doosron se sunkar upaasana karte hain. Sune hue par bharosa karke chalne wale woh log bhi maut ko paar kar jaate hain.",
    lesson: "Sab kuch khud samajhna zaroori nahi. Sahi logon ki sunna bhi kaafi hai.",
    moods: ["confusion", "failure"],
  },
  27: {
    meaning: "He Bharatshreshth, jo bhi kuch paida hota hai — chalne wala ho ya sthir — use kshetra aur kshetragya ke milan se hi bana jaano.",
    lesson: "Har jeev mein wahi chetna hai. Ek cheenti bhi izzat ki haqdaar hai.",
  },
  28: {
    meaning: "Jo param Ishwar ko saare jeevon mein ek samaan baitha dekhta hai, aur mitne wali cheezon mein bhi na mitne wala dekhta hai — wahi asli mein dekhta hai.",
    lesson: "Sabme ek hi Bhagwan dikhe, toh nafrat ke liye jagah hi nahi bachti.",
    moods: ["gussa", "dukh", "shanti"],
    highlight: true,
  },
  29: {
    meaning: "Kyunki jo Ishwar ko har jagah barabar maujood dekhta hai, woh khud se khud ko chot nahi pahunchata, aur isliye param gati paata hai.",
    lesson: "Doosron ko neecha dikhana asal mein khud ko hi chot pahunchana hai.",
    moods: ["gussa"],
    highlight: true,
  },
  30: {
    meaning: "Jo dekhta hai ki saare karm prakriti hi kar rahi hai, aur aatma akarta (kuch na karne wala) hai — wahi sahi dekhta hai.",
    lesson: "Har cheez ka credit ya blame khud pe lena band karo. Halka feel hoga.",
    moods: ["stress", "failure", "overthinking"],
  },
  31: {
    meaning: "Jab koi dekh leta hai ki jeevon ka alag-alag hona ek hi mein tika hai, aur usi ek se sab phaila hai — tab woh Brahm ko paa leta hai.",
    lesson: "Hum vs woh ki line dhundhli ho jaaye, wahi sabse badi growth hai.",
    moods: ["shanti"],
  },
  32: {
    meaning: "He Kaunteya, anaadi aur nirgun hone ke kaaran yeh avinaashi Paramatma shareer mein rehte hue bhi na kuch karta hai, na kisi cheez se lipt hota hai.",
    lesson: "Body thak sakti hai, toot sakti hai. Tumhara asli 'main' nahi.",
    moods: ["darr"],
  },
  33: {
    meaning: "Jaise sab jagah phaila aakaash itna sookshm hai ki kisi cheez se maila nahi hota, waise hi shareer mein har jagah maujood aatma bhi lipt nahi hoti.",
    lesson: "Bahar kitna bhi kichad ho, tumhare andar ka aasmaan saaf reh sakta hai.",
    moods: ["shanti", "dukh"],
  },
  34: {
    meaning: "He Bharat, jaise ek hi suraj is poori duniya ko roshan karta hai, waise hi kshetri (aatma) poore kshetra (shareer) ko roshan karta hai.",
    lesson: "Ek suraj poori duniya roshan karta hai. Tumhara andar ka suraj bhi kam nahi.",
    moods: ["motivation", "failure"],
    highlight: true,
  },
  35: {
    meaning: "Jo gyaan ki aankh se kshetra aur kshetragya ka yeh farq, aur jeevon ka prakriti se chhutkaara jaan lete hain, woh param ko paa lete hain.",
    lesson: "Problem aur tum alag ho — yeh dikh jaaye toh aadhi problem khatam.",
    moods: ["stress", "overthinking"],
  },
};
