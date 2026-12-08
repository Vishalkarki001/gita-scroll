import type { MoodId, SpeakerId } from "@/types/gita";

/**
 * Chapter descriptions, moods and speaker names in English and Hindi.
 * The Hinglish originals live in chapters.ts, moods.ts and lib/speakers.ts.
 */

export const CHAPTER_ABOUT: Record<"en" | "hi", Record<number, string>> = {
  en: {
    1: "Arjun breaks down before the war — seeing his own people on the other side, his heart overflows.",
    2: "The heart of the Gita. The soul is eternal, do your work without worrying about results, and how a steady mind is built.",
    3: "Running away from work is no solution. Doing your duty without selfishness is the real yoga.",
    4: "How knowledge and action fit together — and whenever dharma declines, the Lord comes.",
    5: "Is it better to give up everything, or to do everything without getting attached? The answer is here.",
    6: "Meditation, controlling the mind, and how you are your own friend or your own enemy.",
    7: "Knowing God — both in theory and through experience.",
    8: "What you remember at the very end decides the road ahead.",
    9: "The greatest knowledge and the deepest secret — even a single leaf offered with love is enough.",
    10: "Whatever is the best in the world carries a glimpse of the Divine.",
    11: "Krishna shows Arjun his cosmic form — the whole universe at once.",
    12: "What a true devotee is like — calm, kind, and the same in joy and sorrow.",
    13: "The body is the field, and the soul is the one who knows it — the difference between the two.",
    14: "Sattva, rajas, tamas — the three qualities that run our nature.",
    15: "The upside-down peepal tree — the roots of worldly life, and how to rise above it.",
    16: "Good and bad qualities — desire, anger and greed are the three gates to hell.",
    17: "Faith, food, charity and austerity — each in the light of the three qualities.",
    18: "The essence of the whole Gita — leave everything and take refuge in me, I will take care of you.",
  },
  hi: {
    1: "युद्ध से पहले अर्जुन का टूट जाना — अपनों को सामने देखकर दिल भर आता है।",
    2: "गीता का हृदय। आत्मा अमर है, फल की चिंता छोड़कर कर्म करो, और स्थिर बुद्धि कैसे बनती है।",
    3: "काम से भागना समाधान नहीं। बिना स्वार्थ के अपना कर्तव्य करना ही सच्चा योग है।",
    4: "ज्ञान और कर्म का रिश्ता — और जब-जब धर्म घटता है, भगवान आते हैं।",
    5: "सब कुछ छोड़ देना बेहतर है या सब करते हुए भी आसक्त न होना? जवाब यहाँ है।",
    6: "ध्यान, मन को वश में करना, और स्वयं ही अपना मित्र या शत्रु होना।",
    7: "भगवान को जानना — सिद्धांत से भी और अनुभव से भी।",
    8: "अंत समय में जो याद रहता है, वही आगे का रास्ता तय करता है।",
    9: "सबसे बड़ी विद्या और सबसे गहरा रहस्य — प्रेम से दिया गया एक पत्ता भी काफ़ी है।",
    10: "दुनिया में जो भी श्रेष्ठ है, उसमें भगवान की झलक है।",
    11: "अर्जुन को श्रीकृष्ण का विराट रूप दिखता है — पूरा ब्रह्मांड एक साथ।",
    12: "सच्चा भक्त कैसा होता है — शांत, दयालु, और सुख-दुख में एक जैसा।",
    13: "शरीर क्षेत्र (खेत) है, और उसे जानने वाला आत्मा — दोनों का अंतर।",
    14: "सत्त्व, रजस, तमस — तीन गुण जो हमारा स्वभाव चलाते हैं।",
    15: "उल्टा पीपल का पेड़ — संसार की जड़ें और उससे ऊपर उठना।",
    16: "दैवी और आसुरी गुण — काम, क्रोध और लोभ नरक के तीन द्वार।",
    17: "श्रद्धा, भोजन, दान और तप — तीनों गुणों के हिसाब से।",
    18: "पूरी गीता का सार — सब छोड़कर मेरी शरण में आओ, मैं सँभाल लूँगा।",
  },
};

export const MOOD_TEXT: Record<"en" | "hi", Record<MoodId, { label: string; topic: string; tagline: string }>> = {
  en: {
    stress: { label: "Stress / Tension", topic: "Stress", tagline: "Breathe. Krishna explained all of this long ago." },
    gussa: { label: "Anger", topic: "Anger", tagline: "See where anger comes from — and where it takes you." },
    darr: { label: "Fear / Anxiety", topic: "Fear and Anxiety", tagline: "Nothing can touch who you really are." },
    dukh: { label: "Grief / Loss", topic: "Grief and Loss", tagline: "Lost someone? These verses are for you." },
    motivation: { label: "Need motivation", topic: "Motivation", tagline: "Rise, Parth! Drop the weakness and get to work." },
    confusion: { label: "Confusion / Decisions", topic: "Confusion and Decisions", tagline: "Arjun was confused too. Then he asked the right question." },
    focus: { label: "Focus / Studies", topic: "Focus and Study", tagline: "Phone, distractions, a wandering mind — the Gita's focus mantra." },
    failure: { label: "Failure / Defeat", topic: "Failure", tagline: "The result was never in your hands. The effort was — and you gave it." },
    overthinking: { label: "Overthinking", topic: "Overthinking", tagline: "Tired of thinking in circles? Bring the mind back home." },
    shanti: { label: "Looking for peace", topic: "Peace of Mind", tagline: "A mind calm as the ocean — read how it is built." },
  },
  hi: {
    stress: { label: "तनाव / टेंशन", topic: "तनाव", tagline: "साँस लीजिए। श्रीकृष्ण ने यह सब पहले ही समझा दिया था।" },
    gussa: { label: "गुस्सा", topic: "गुस्सा", tagline: "गुस्सा कहाँ से आता है और कहाँ ले जाता है — देख लीजिए।" },
    darr: { label: "डर / चिंता", topic: "डर और चिंता", tagline: "आप असल में जो हैं, उसे कोई चीज़ छू भी नहीं सकती।" },
    dukh: { label: "दुख / किसी को खोना", topic: "दुख और शोक", tagline: "किसी को खोया है? ये श्लोक आपके लिए हैं।" },
    motivation: { label: "प्रेरणा चाहिए", topic: "प्रेरणा", tagline: "उठो पार्थ! कमज़ोरी छोड़ो और काम में लग जाओ।" },
    confusion: { label: "उलझन / फ़ैसला", topic: "उलझन और फ़ैसले", tagline: "अर्जुन भी उलझन में था। फिर उसने सही सवाल पूछा।" },
    focus: { label: "एकाग्रता / पढ़ाई", topic: "पढ़ाई और एकाग्रता", tagline: "फ़ोन, भटकाव, भटकता मन — गीता का एकाग्रता मंत्र।" },
    failure: { label: "हार / असफलता", topic: "असफलता", tagline: "नतीजा आपके हाथ में नहीं था। मेहनत थी — और वह आपने की।" },
    overthinking: { label: "ज़्यादा सोचना", topic: "ज़्यादा सोचना", tagline: "सोचते-सोचते थक गए? मन को वापस घर लाइए।" },
    shanti: { label: "शांति चाहिए", topic: "मन की शांति", tagline: "समुद्र जैसा शांत मन — कैसे बनता है, यहाँ पढ़िए।" },
  },
};

export const SPEAKER_TEXT: Record<"hi", Record<SpeakerId, string>> = {
  hi: {
    krishna: "श्रीकृष्ण",
    arjun: "अर्जुन",
    sanjay: "संजय",
    dhritarashtra: "धृतराष्ट्र",
  },
};
