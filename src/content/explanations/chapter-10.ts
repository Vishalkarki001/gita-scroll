import type { Explanation } from "@/types/gita";

/**
 * Chapter 10 — Vibhuti Yog.
 * Our own Hinglish meaning + life lesson for every verse (key = verse number).
 * Written fresh for this app; not copied from any published translation.
 * Review: get these checked once by a Gita scholar before a public launch.
 */
export const CHAPTER_10: Record<number, Explanation> = {
  1: {
    meaning: "Krishna bole: He Mahabaho, mera param (sabse ooncha) vachan phir se suno. Tum mujhse prem karte ho, isliye tumhare bhale ke liye main yeh baat kahunga.",
    lesson: "Jo tumhara bhala chahta hai, uski baat dobara sunne mein sharm mat karo.",
  },
  2: {
    meaning: "Na devta mera mool (kahan se prakat hua) jaante hain, na maharshi. Kyunki har tarah se devtaon aur maharshiyon ki shuruaat bhi main hi hoon.",
    lesson: "Kuch sawaal dimaag se bade hote hain — unke saamne humble rehna achha hai.",
  },
  3: {
    meaning: "Jo mujhe ajanma, anadi (jiski koi shuruaat nahi) aur saare lokon ka maha-Ishwar jaanta hai, woh insaanon mein moh se bacha rehta hai aur saare paapon se chhoot jaata hai.",
    lesson: "Sahi samajh ho toh galat raaston se tum khud hi bach jaate ho.",
  },
  4: {
    meaning: "Buddhi, gyaan, moh se bachna, kshama, sach, indriyon aur mann par control, sukh aur dukh, janm aur ant, darr aur nidarta —",
    lesson: "Darr aur himmat dono tumhare andar hain — kise aage rakhna hai, yeh tum chuno.",
    moods: ["darr"],
  },
  5: {
    meaning: "— ahimsa, samta (sabko ek nazar se dekhna), santosh, tap, daan, yash aur apyash — jeevon ke yeh alag-alag bhaav mujhse hi paida hote hain.",
    lesson: "Taareef ho ya burai — dono aate-jaate hain, tum unse bade ho.",
    moods: ["failure"],
  },
  6: {
    meaning: "Saat maharshi, unse bhi pehle ke chaar, aur Manu — yeh sab mere bhaav se, mere mann ke sankalp se paida hue. Duniya ke saare log unhi ki santaan hain.",
    lesson: "Har family tree ki jadein bahut gehri hoti hain — apni roots yaad rakho.",
  },
  7: {
    meaning: "Jo meri is vibhuti (divya shakti aur shaan) aur yog ko sach mein samajhta hai, woh atal (na hilne wale) yog se jud jaata hai — isme koi shak nahi.",
    lesson: "Gehri samajh se aaya vishwas kisi aandhi mein nahi hilta.",
    moods: ["darr", "shanti"],
  },
  8: {
    meaning: "Main hi sabka source hoon, mujhse hi sab kuch chalta hai — yeh samajh kar samajhdar log poore dil aur bhaav se mujhe bhajte hain.",
    lesson: "Jab source se jude ho, toh har chhote kaam mein bhi meaning dikhti hai.",
    moods: ["shanti"],
    highlight: true,
  },
  9: {
    meaning: "Unka mann mujhme laga rehta hai, unki zindagi mujhe samarpit hoti hai. Woh ek doosre ko meri baatein samjhate hain, meri charcha karte hain, aur isi mein santusht aur khush rehte hain.",
    lesson: "Achhi baatein share karne wale dost rakho — khushi apne aap badhti hai.",
    moods: ["dukh", "shanti"],
    highlight: true,
  },
  10: {
    meaning: "Jo hamesha mujhse jude rehte hain aur prem se mujhe bhajte hain, unhe main woh buddhi-yog (sahi samajh) deta hoon jisse woh mujh tak pahunch jaate hain.",
    lesson: "Dil se lage raho — sahi direction khud mil jaayegi.",
    moods: ["confusion", "motivation"],
    highlight: true,
  },
  11: {
    meaning: "Un par daya karke, main unke dil mein baith kar, gyaan ke chamakte deepak se agyaan se paida hua andhera mita deta hoon.",
    lesson: "Andar ka andhera ek chhote se diye se bhi hat jaata hai.",
    moods: ["dukh", "darr", "confusion"],
    highlight: true,
  },
  12: {
    meaning: "Arjun kehte hain: Aap param Brahm ho, param dhaam (sabse ooncha thikana) ho, sabse pavitra ho. Aap sanatan divya Purush ho, aadi dev ho, ajanma ho aur har jagah vyapt ho.",
    lesson: "Jo sach mein bada hai, uski tareef dil se nikalti hai, formality se nahi.",
  },
  13: {
    meaning: "Saare rishi aapke baare mein yahi kehte hain — devrishi Narad, Asit, Deval aur Vyas bhi. Aur ab aap khud bhi mujhe yahi bata rahe ho.",
    lesson: "Jab kai bharosemand log ek hi baat kahein, toh us pe dhyaan do.",
  },
  14: {
    meaning: "He Keshav, aap jo kuch mujhse keh rahe ho, main sab sach maanta hoon. He Bhagwan, aapke asli roop ko na devta jaante hain, na daanav.",
    lesson: "Sab kuch samajh na aaye, phir bhi sahi jagah bharosa rakhna seekho.",
    moods: ["confusion"],
  },
  15: {
    meaning: "He Purushottam, aap khud hi apne aap ko jaante ho. Aap sab jeevon ko janm dene wale ho, sabke maalik ho, devon ke dev ho, jagat ke swami ho.",
    lesson: "Khud ko sabse achhe se tum hi jaan sakte ho — doosron ke labels pe mat chalo.",
  },
  16: {
    meaning: "Aap hi mujhe apni saari divya vibhutiyan poori tarah batane ke laayak ho — jinse aap in saare lokon mein samaaye hue ho.",
    lesson: "Seekhne ki bhookh ho toh poora poochho, aadha samajh ke mat chhodo.",
    moods: ["focus"],
  },
  17: {
    meaning: "He Yogi, main hamesha aapka dhyaan karte hue aapko kaise jaanu? He Bhagwan, kin-kin cheezon mein, kin bhaavon mein main aapko yaad karun?",
    lesson: "Bada goal yaad rakhne ke liye roz ki chhoti cheezon mein reminders chahiye.",
    moods: ["focus"],
  },
  18: {
    meaning: "He Janardan, apne yog aur vibhuti ke baare mein phir se vistaar se batao. Aapki amrit jaisi baatein sunte hue mera mann bharta hi nahi.",
    lesson: "Achhi baatein baar-baar suno — har baar kuch naya milta hai.",
  },
  19: {
    meaning: "Krishna bole: Theek hai, he Kurushreshth, main tumhe apni divya vibhutiyan bataunga — par sirf khaas-khaas, kyunki mere vistaar ka koi ant nahi hai.",
    lesson: "Sab kuch ek saath nahi seekha jaata — pehle main cheezein pakdo.",
    moods: ["focus", "overthinking"],
  },
  20: {
    meaning: "He Gudakesh (neend ko jeetne wale Arjun), main sab jeevon ke dil mein baitha atma hoon. Sab jeevon ka shuru, beech aur ant bhi main hi hoon.",
    lesson: "Jo tumhare andar hai, wahi har kisi ke andar hai — kisi ko chhota mat samjho.",
    moods: ["shanti", "dukh"],
    highlight: true,
  },
  21: {
    meaning: "Aditya (Aditi ke putron) mein main Vishnu hoon, roshniyon mein kirnon wala Surya hoon. Maruton (hawa ke devtaon) mein Marichi hoon, aur nakshatron mein Chandrama.",
    lesson: "Har group mein koi ek chamakta hai — uski roshni se seekho, usse jalo mat.",
  },
  22: {
    meaning: "Vedon mein main Saam Ved hoon, devtaon mein Indra hoon. Indriyon mein main mann hoon, aur jeevon mein chetna (consciousness) hoon.",
    lesson: "Saari senses ka boss mann hai — mann sambhala toh sab sambhal gaya.",
    moods: ["focus", "overthinking"],
  },
  23: {
    meaning: "Rudron mein main Shankar hoon, yakshon aur rakshason mein Kuber (dhan ka swami). Vasuon mein main Agni hoon, aur parvaton mein Meru.",
    lesson: "Har field ka apna topper hota hai — pehle apni field pehchaano.",
  },
  24: {
    meaning: "He Parth, purohiton mein mujhe mukhya Brihaspati jaano. Senapatiyon mein main Skand (Kartikeya) hoon, aur jalashayon mein samundar.",
    lesson: "Sahi guide aur strong leader — dono ki zindagi mein zaroorat hoti hai.",
  },
  25: {
    meaning: "Maharshiyon mein main Bhrigu hoon, shabdon mein ek akshar 'Om' hoon. Yagyon mein main jap-yagya hoon, aur na hilne wali cheezon mein Himalay.",
    lesson: "Bade rituals nahi, roz ka thoda sa jap bhi mann ko sambhal leta hai.",
    moods: ["shanti", "stress"],
  },
  26: {
    meaning: "Saare pedon mein main Peepal (Ashvattha) hoon, devrishiyon mein Narad. Gandharvon mein Chitrarath hoon, aur siddhon mein Kapil muni.",
    lesson: "Peepal ki tarah bano — jadein gehri, aur chhaon sabke liye.",
  },
  27: {
    meaning: "Ghodon mein mujhe amrit-manthan se nikla Uchchaihshrava jaano, haathiyon mein Airavat, aur insaanon mein raja.",
    lesson: "Leadership ek bharosa hai — use logon ki seva ke liye use karo.",
  },
  28: {
    meaning: "Hathiyaron mein main Vajra hoon, gaayon mein Kamdhenu. Santaan paida karne walon mein main Kandarp (Kaamdev) hoon, aur saanpon mein Vasuki.",
    lesson: "Pyaar aur srishti ki shakti bhi pavitra hai — uski izzat karo.",
  },
  29: {
    meaning: "Nagon mein main Anant (Sheshnaag) hoon, jal-jeevon mein Varun. Pitron mein Aryama hoon, aur niyam se chalane walon mein Yamraj.",
    lesson: "Discipline bhi divine hai — niyam todne mein nahi, nibhaane mein shakti hai.",
    moods: ["focus"],
  },
  30: {
    meaning: "Daityon mein main Prahlad hoon, ginti karne walon mein Kaal (samay). Jaanwaron mein main Sher hoon, aur pakshiyon mein Garud.",
    lesson: "Galat mahaul mein bhi Prahlad ki tarah achhe bane raho.",
    moods: ["motivation"],
  },
  31: {
    meaning: "Pavitra karne walon mein main hawa hoon, shastra uthane walon mein Ram. Machhliyon (jal-jeevon) mein Makar hoon, aur nadiyon mein Ganga.",
    lesson: "Taakat ho Ram jaisi — haath mein shastra, dil mein maryada.",
  },
  32: {
    meaning: "He Arjun, srishti ka shuru, beech aur ant bhi main hoon. Vidyaon mein main adhyatma-vidya (atma ka gyaan) hoon, aur behas karne walon mein sach tak le jaane wala vaad (tark).",
    lesson: "Behas jeetne ke liye nahi, sach tak pahunchne ke liye karo.",
    moods: ["gussa"],
  },
  33: {
    meaning: "Aksharon mein main 'A' hoon, samaason mein dwandva samaas. Kabhi khatam na hone wala samay bhi main hoon, aur har taraf mukh wala, sabko sambhalne wala (Dhata) bhi main.",
    lesson: "Har badi cheez ek 'A' se shuru hoti hai — shuruaat karna hi pehla kadam hai.",
    moods: ["motivation"],
  },
  34: {
    meaning: "Sab kuch le jaane wali maut main hoon, aur aane walon ka janm bhi main. Naariyon ke gunon mein main kirti, shri (samriddhi), vaani, smriti, medha (buddhi), dhriti (dhairya) aur kshama hoon.",
    lesson: "Yaaddasht, dhairya aur maafi — yeh gun hi asli khoobsurati hain.",
  },
  35: {
    meaning: "Saam gaanon mein main Brihat-saam hoon, chhandon mein Gayatri. Mahinon mein main Margshirsh hoon, aur ritu mein phoolon wala Basant.",
    lesson: "Har mausam ka apna best phase hota hai — tumhara Basant bhi aayega.",
    moods: ["failure", "dukh"],
  },
  36: {
    meaning: "Chhal karne walon mein main jua hoon, tejasvi logon ka tej hoon. Main jeet hoon, pakka iraada (vyavasay) hoon, aur achhe logon ki achhai (sattva) hoon.",
    lesson: "Jeet hamesha pakke iraade ke peeche-peeche aati hai.",
    moods: ["motivation"],
  },
  37: {
    meaning: "Vrishniyon mein main Vasudev (Krishna) hoon, Pandavon mein Dhananjay (Arjun). Muniyon mein main Vyas hoon, aur kaviyon mein Ushana (Shukracharya).",
    lesson: "Tum bhi kisi ki list mein 'best' ho — khud ko kam mat aanko.",
    moods: ["motivation", "failure"],
  },
  38: {
    meaning: "Daman karne walon ka danda (saza) main hoon, jeetna chahne walon ki neeti (sahi strategy). Raazon mein main maun hoon, aur gyaaniyon ka gyaan hoon.",
    lesson: "Har baat bolni zaroori nahi — kabhi chup rehna sabse smart move hai.",
    moods: ["gussa", "overthinking"],
  },
  39: {
    meaning: "He Arjun, saare jeevon ka beej (mool kaaran) bhi main hoon. Chalne wala ho ya na chalne wala, aisa kuch bhi nahi jo mere bina ho sake.",
    lesson: "Sab kuch juda hua hai — tum kabhi sach mein akele nahi ho.",
    moods: ["dukh", "darr"],
  },
  40: {
    meaning: "He Parantap, meri divya vibhutiyon ka koi ant nahi hai. Yeh jo maine bataya, woh toh bas ek chhoti si jhalak hai.",
    lesson: "Jo tum abhi jaante ho, woh sirf trailer hai — seekhte raho.",
    moods: ["focus"],
  },
  41: {
    meaning: "Jo bhi cheez shandaar hai, sundar hai ya shaktishaali hai — samjho woh mere tej ke ek chhote se ansh se hi paida hui hai.",
    lesson: "Jahaan bhi excellence dikhe, wahan divine ki jhalak hai — appreciate karo.",
    moods: ["motivation", "shanti"],
    highlight: true,
  },
  42: {
    meaning: "Par Arjun, yeh sab vistaar se jaan kar tumhe kya milega? Bas itna samjho ki main apne ek ansh se is poore jagat ko thaame hue hoon.",
    lesson: "Details mein mat uljho — bada sach samjho aur aage badho.",
    moods: ["overthinking"],
    highlight: true,
  },
};
