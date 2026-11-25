import type { Explanation } from "@/types/gita";

/**
 * Chapter 12 — Bhakti Yog.
 * Our own Hinglish meaning + life lesson for every verse (key = verse number).
 * Written fresh for this app; not copied from any published translation.
 * Review: get these checked once by a Gita scholar before a public launch.
 */
export const CHAPTER_12: Record<number, Explanation> = {
  1: {
    meaning: "Arjun poochte hain: Jo bhakt hamesha aapse jude rehkar aapke saakaar roop ki upasana karte hain, aur jo avinashi, avyakt (bina roop wale) Brahm ko poojte hain — in dono mein yog ko sabse achhe se kaun jaanta hai?",
    lesson: "'Mere liye kaunsa raasta sahi hai?' — yeh poochna samajhdaari hai.",
    moods: ["confusion"],
  },
  2: {
    meaning: "Krishna bole: Jo apna mann mujh mein laga ke, hamesha jude rehkar, poori shraddha se meri upasana karte hain — unhe main sabse uttam yogi maanta hoon.",
    lesson: "Jahan poora mann lagta hai, wahi sabse gehra connection banta hai.",
    moods: ["focus"],
  },
  3: {
    meaning: "Aur jo us avinashi ki upasana karte hain jise shabdon mein bataya na ja sake — jo avyakt hai, sab jagah hai, soch se pare hai, kootastha (har badlaav mein sthir) hai, achal aur hamesha rehne wala hai...",
    lesson: "Kuch sach shabdon mein nahi aate — unhe sirf mehsoos kiya jaata hai.",
    moods: ["shanti"],
  },
  4: {
    meaning: "...apni saari indriyon ko vash mein karke, har jagah sam-buddhi (sabke liye ek jaisi soch) rakhte hue, sabhi praaniyon ki bhalai mein lage rehte hain — woh bhi mujhe hi paate hain.",
    lesson: "Sabka bhala sochna bhi apne aap mein ek puja hai.",
    moods: ["shanti"],
  },
  5: {
    meaning: "Par jinka mann avyakt (nirakaar) mein laga hai, unke liye mehnat zyada hai — kyunki shareer wale insaan ke liye nirakaar ka raasta badi mushkil se milta hai.",
    lesson: "Mushkil raasta galat nahi hota — bas apni capacity ke hisaab se chuno.",
    moods: ["confusion"],
  },
  6: {
    meaning: "Par jo apne saare karm mujhe arpan karke, mujhe hi lakshya maan ke, ananya (sirf mujh mein laga) bhaav se mera dhyaan karte hue upasana karte hain...",
    lesson: "Kaam ko kisi bade maqsad se jodo, bojh halka ho jaata hai.",
    moods: ["stress", "focus"],
  },
  7: {
    meaning: "...he Parth, jinka mann mujh mein laga hai, unhe main mrityu aur sansaar ke samundar se bina der kiye paar utaar leta hoon.",
    lesson: "Jo poore dil se jud jaata hai, use doobne nahi diya jaata.",
    moods: ["darr", "dukh"],
  },
  8: {
    meaning: "Apna mann mujh mein lagao, apni buddhi mujh mein lagao. Iske baad tum mujh mein hi niwas karoge — ismein koi shak nahi.",
    lesson: "Mann aur buddhi ek hi jagah hon, toh bhatakna khud band ho jaata hai.",
    moods: ["focus", "overthinking"],
  },
  9: {
    meaning: "Agar tum apna mann mujh mein sthir nahi kar paate, toh he Dhananjay, abhyaas yog (baar baar practice) ke zariye mujhe paane ki ichha rakho.",
    lesson: "Focus nahi ban raha? Roz thoda practice karo — mann seekh jaata hai.",
    moods: ["focus", "failure"],
    highlight: true,
  },
  10: {
    meaning: "Agar abhyaas bhi nahi kar paate, toh mere liye karm karne mein lag jao. Mere liye karm karte hue bhi tum siddhi pa loge.",
    lesson: "Meditation nahi hota? Koi baat nahi — kaam ko hi seva bana lo.",
    moods: ["motivation"],
  },
  11: {
    meaning: "Aur agar yeh bhi nahi kar sakte, toh mera sahara lekar, mann ko vash mein rakhte hue, saare karmon ke phal ka tyaag kar do.",
    lesson: "Result ki pakad chhodo — sabse simple aur sabse gehra step yahi hai.",
    moods: ["stress", "overthinking"],
  },
  12: {
    meaning: "Abhyaas se gyaan behtar hai, gyaan se dhyaan behtar hai, aur dhyaan se bhi behtar hai karm-phal ka tyaag — kyunki tyaag ke turant baad shanti milti hai.",
    lesson: "Result ka attachment chhoda, aur shanti turant aa gayi.",
    moods: ["shanti", "stress", "overthinking"],
    highlight: true,
  },
  13: {
    meaning: "Jo kisi bhi jeev se nafrat nahi karta, sabse dosti aur daya rakhta hai, 'mera-mera' aur ahankaar se mukt hai, sukh-dukh mein ek jaisa rehta hai aur maaf karna jaanta hai...",
    lesson: "Nafrat chhodo, maafi seekho — sabse pehle tumhara hi dil halka hoga.",
    moods: ["gussa", "shanti"],
    highlight: true,
  },
  14: {
    meaning: "...jo hamesha santusht rehta hai, yogi hai, khud pe control rakhta hai, jiska irada pakka hai, aur jisne apna mann-buddhi mujhe arpan kar diya hai — aisa bhakt mujhe pyaara hai.",
    lesson: "Jo hai usmein khush rehna — yeh bhi ek superpower hai.",
    moods: ["shanti"],
  },
  15: {
    meaning: "Jisse duniya pareshaan nahi hoti aur jo duniya se pareshaan nahi hota, jo khushi ke uchhaal, jalan (amarsh), darr aur bechaini se azaad hai — woh mujhe pyaara hai.",
    lesson: "Na kisi ko pareshaan karo, na kisi se pareshaan raho — yahi peace hai.",
    moods: ["shanti", "gussa", "darr"],
    highlight: true,
  },
  16: {
    meaning: "Jo kisi se kuch ummeed nahi rakhta, andar-bahar se shuddh hai, kaam mein kushal hai, nishpaksh hai, dukh se mukt hai, aur 'main kar raha hoon' wale har aarambh ka ahankaar chhod chuka hai — woh bhakt mujhe pyaara hai.",
    lesson: "Kam expectations, zyada skill — life apne aap aasaan ho jaati hai.",
    moods: ["stress"],
  },
  17: {
    meaning: "Jo na khushi mein uchhalta hai, na nafrat karta hai, na shok karta hai, na laalach karta hai, aur shubh-ashubh (achhe-bure) dono ki pakad chhod chuka hai — aisa bhakti wala mujhe pyaara hai.",
    lesson: "Har achhi-buri khabar pe upar-neeche hona band karo — sthir raho.",
    moods: ["overthinking", "shanti"],
  },
  18: {
    meaning: "Jo dushman aur dost mein, maan aur apmaan mein ek jaisa rehta hai, sardi-garmi aur sukh-dukh mein sam rehta hai, aur lagaav se door hai...",
    lesson: "Dost ho ya dushman, izzat mile ya apmaan — apna balance mat khona.",
    moods: ["gussa", "dukh", "shanti"],
    highlight: true,
  },
  19: {
    meaning: "...jo nindaa aur taarif ko barabar samajhta hai, kam bolta hai, jo mile usmein santusht hai, kisi ek thikaane se chipka nahi, aur jiski buddhi sthir hai — aisa bhakt mujhe pyaara hai.",
    lesson: "Trolls aur fans dono ko ek hi kaan se suno — aur aage badho.",
    moods: ["shanti", "overthinking"],
  },
  20: {
    meaning: "Aur jo shraddha ke saath, mujhe hi param lakshya maan ke, is dharm-amrit (amrit jaise dharm ke gyaan) ko jaisa maine bataya waisa jeete hain — woh bhakt mujhe sabse zyada pyaare hain.",
    lesson: "Padhna kaafi nahi, jeena padta hai — tabhi gyaan amrit banta hai.",
    moods: ["motivation"],
  },
};
