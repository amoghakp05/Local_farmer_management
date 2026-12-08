export interface KnowledgeTopic {
  id: string;
  keywords: string[];
  title: {
    en: string;
    kn: string;
    hi: string;
  };
  content: {
    en: string;
    kn: string;
    hi: string;
  };
}

export const KNOWLEDGE_TOPICS: KnowledgeTopic[] = [
  {
    id: "how_to_list_crop",
    keywords: [
      "list crop",
      "add crop",
      "sell crop",
      "post listing",
      "upload harvest",
      "ಬೆಳೆ ಪಟ್ಟಿ",
      "ಮಾರಾಟ",
      "ಹೊಸ ಬೆಳೆ",
      "फसल बेचना",
      "लिस्टिंग",
      "फसल जोड़ें",
    ],
    title: {
      en: "How to list a crop for sale",
      kn: "ಬೆಳೆಯನ್ನು ಮಾರಾಟಕ್ಕೆ ಪಟ್ಟಿ ಮಾಡುವುದು ಹೇಗೆ",
      hi: "बिक्री के लिए फसल कैसे जोड़ें",
    },
    content: {
      en: "To list a crop on KhetBazaar:\n1. Click the 'Add Crop' button on the navigation bar or farmer dashboard.\n2. Enter crop name (e.g., Tomato, Onion), quantity available (in Quintals or Kgs), and your expected price.\n3. Choose the quality grade (Grade A+, A, or B) and select whether it is organically grown.\n4. Pick your nearest APMC market yard and village location.\n5. Click 'Publish Listing'. Buyers can immediately see your harvest and connect with you directly without middlemen commissions.",
      kn: "ಖೇತ್‌ಬಜಾರ್‌ನಲ್ಲಿ ಬೆಳೆಯನ್ನು ಪಟ್ಟಿ ಮಾಡಲು:\n1. ಮೇಲಿನ ಮೆನುವಿನಲ್ಲಿರುವ 'ಬೆಳೆ ಸೇರಿಸಿ' (Add Crop) ಬಟನ್ ಒತ್ತಿ.\n2. ಬೆಳೆಯ ಹೆಸರು (ಉದಾ: ಟೊಮೆಟೊ, ಈರುಳ್ಳಿ), ಲಭ್ಯವಿರುವ ಪ್ರಮಾಣ (ಕ್ವಿಂಟಾಲ್ ಅಥವಾ ಕೆಜಿ) ಮತ್ತು ನಿರೀಕ್ಷಿತ ಬೆಲೆ ನಮೂದಿಸಿ.\n3. ಗುಣಮಟ್ಟದ ಗ್ರೇಡ್ (Grade A+, A, B) ಮತ್ತು ಸಾವಯವವೇ ಎಂಬುದನ್ನು ಆಯ್ಕೆಮಾಡಿ.\n4. ನಿಮ್ಮ ಹತ್ತಿರದ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಗ್ರಾಮದ ವಿವರ ನೀಡಿ.\n5. 'ಪ್ರಕಟಿಸಿ' ಒತ್ತಿ. ದಲ್ಲಾಳಿಗಳ ಕಮಿಷನ್ ಇಲ್ಲದೆ ನೇರವಾಗಿ ಗ್ರಾಹಕರು ಮತ್ತು ವ್ಯಾಪಾರಿಗಳು ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಬಹುದು.",
      hi: "खेतबाज़ार पर फसल जोड़ने के लिए:\n1. नेविगेशन बार या किसान डैशबोर्ड पर 'फसल जोड़ें' (Add Crop) बटन पर क्लिक करें।\n2. फसल का नाम (जैसे टमाटर, प्याज), उपलब्ध मात्रा (क्विंटल या किलो) और अपेक्षित मूल्य दर्ज करें।\n3. गुणवत्ता ग्रेड (A+, A, या B) चुनें और बताएं कि क्या यह जैविक (Organic) है।\n4. अपनी निकटतम एपीएमसी मंडी और गाँव का चयन करें।\n5. 'प्रकाशित करें' पर क्लिक करें। खरीदार बिना किसी बिचौलिए के कमीशन के आपसे सीधे संपर्क कर सकते हैं।",
    },
  },
  {
    id: "quality_grades",
    keywords: [
      "grade",
      "quality grade",
      "grade a+",
      "grade a",
      "grade b",
      "ಗ್ರೇಡ್",
      "ಗುಣಮಟ್ಟ",
      "ग्रेड",
      "गुणवत्ता ग्रेड",
    ],
    title: {
      en: "Understanding KhetBazaar quality grades (A+, A, B)",
      kn: "ಖೇತ್‌ಬಜಾರ್ ಗುಣಮಟ್ಟದ ಗ್ರೇಡ್‌ಗಳ ವಿವರ (A+, A, B)",
      hi: "खेतबाज़ार गुणवत्ता ग्रेड का विवरण (A+, A, B)",
    },
    content: {
      en: "KhetBazaar uses 3 transparent quality standards:\n- Grade A+: Premium harvest, uniform size and color, zero pest damage or physical blemishes. Best suited for supermarkets, export, and premium retail.\n- Grade A: High-quality standard commercial harvest, fresh and clean, conforming to APMC first-class standards.\n- Grade B: Bulk culinary or processing grade, minor cosmetic variations or size differences, ideal for processing factories, hotels, or budget buyers.",
      kn: "ಖೇತ್‌ಬಜಾರ್‌ನಲ್ಲಿ 3 ಗುಣಮಟ್ಟದ ಮಾನದಂಡಗಳಿವೆ:\n- ಗ್ರೇಡ್ A+: ಅತ್ಯುನ್ನತ ಗುಣಮಟ್ಟ, ಸಮಾನ ಗಾತ್ರ ಮತ್ತು ಬಣ್ಣ, ಯಾವುದೇ ಕಲೆ ಅಥವಾ ಕೀಟಬಾಧೆ ಇರುವುದಿಲ್ಲ. ಸೂಪರ್‌ಮಾರ್ಕೆಟ್‌ಗಳು ಮತ್ತು ರಫ್ತಿಗೆ ಸೂಕ್ತ.\n- ಗ್ರೇಡ್ A: ಉತ್ತಮ ವಾಣಿಜ್ಯ ಗುಣಮಟ್ಟ, ತಾಜಾ ಮತ್ತು ಸ್ವಚ್ಛವಾದ ಇಳುವರಿ, ಎಪಿಎಂಸಿ ಪ್ರಥಮ ದರ್ಜೆಯ ಮಾನದಂಡ.\n- ಗ್ರೇಡ್ B: ಸಂಸ್ಕರಣೆ ಅಥವಾ ಹೋಟೆಲ್ ಬಳಕೆಗೆ ಸೂಕ್ತವಾದ ಬೆಳೆ, ಸಣ್ಣಪುಟ್ಟ ಗಾತ್ರ ವ್ಯತ್ಯಾಸವಿರಬಹುದು, ಕಡಿಮೆ ದರದಲ್ಲಿ ಸಿಗುತ್ತದೆ.",
      hi: "खेतबाज़ार में 3 स्पष्ट गुणवत्ता ग्रेड हैं:\n- ग्रेड A+: प्रीमियम फसल, एक समान आकार और रंग, बिना किसी दाग या कीट प्रभाव के। सुपरमार्केट और निर्यात के लिए उत्तम।\n- ग्रेड A: उच्च गुणवत्ता वाली मानक व्यावसायिक फसल, ताज़ा और स्वच्छ, मंडी के प्रथम श्रेणी मानकों के अनुसार।\n- ग्रेड B: प्रसंस्करण (फैक्ट्री) या थोक उपयोग के लिए, हल्के आकार भेद के साथ किफायती मूल्य पर उपलब्ध।",
    },
  },
  {
    id: "phone_privacy",
    keywords: [
      "phone number",
      "contact",
      "phone reveal",
      "masking",
      "privacy",
      "call farmer",
      "ಫೋನ್ ನಂಬರ್",
      "ಸಂಪರ್ಕ",
      "ಗೌಪ್ಯತೆ",
      "फ़ोन नंबर",
      "संपर्क",
      "गोपनीयता",
    ],
    title: {
      en: "Farmer phone number privacy and reveal limit",
      kn: "ರೈತರ ಫೋನ್ ಸಂಖ್ಯೆ ಗೌಪ್ಯತೆ ಮತ್ತು ಸಂಪರ್ಕ ನಿಯಮ",
      hi: "किसान फ़ोन नंबर गोपनीयता और संपर्क नियम",
    },
    content: {
      en: "To protect farmers from spam, unsolicited marketing calls, and predatory broker scraping:\n1. All farmer phone numbers are masked by default (e.g., +91 98765 XXXXX).\n2. Genuine buyers can click the 'Reveal Contact' button on a listing page to view the full phone number.\n3. Each user session allows revealing up to 5 verified farmer numbers.\n4. The AI assistant strictly NEVER exposes unmasked phone numbers in chat under any circumstances.",
      kn: "ರೈತರನ್ನು ಸ್ಪ್ಯಾಮ್ ಮತ್ತು ಅನಗತ್ಯ ದಲ್ಲಾಳಿ ಕರೆಗಳಿಂದ ರಕ್ಷಿಸಲು:\n1. ಎಲ್ಲಾ ರೈತರ ಫೋನ್ ಸಂಖ್ಯೆಗಳನ್ನು ಮುಚ್ಚಿಡಲಾಗುತ್ತದೆ (ಉದಾ: +91 98765 XXXXX).\n2. ನಿಜವಾದ ಖರೀದಿದಾರರು ಬೆಳೆಯ ವಿವರ ಪುಟದಲ್ಲಿ 'Reveal Contact' (ಸಂಪರ್ಕ ತೋರಿಸಿ) ಬಟನ್ ಒತ್ತಿ ಪೂರ್ಣ ಸಂಖ್ಯೆಯನ್ನು ನೋಡಬಹುದು.\n3. ಒಬ್ಬ ಬಳಕೆದಾರರಿಗೆ ಪ್ರತಿ ಸೆಷನ್‌ನಲ್ಲಿ ಗರಿಷ್ಠ 5 ರೈತರ ಸಂಖ್ಯೆಗಳನ್ನು ಮಾತ್ರ ನೋಡಲು ಅವಕಾಶವಿದೆ.\n4. AI ಸಹಾಯಕ ಯಾವುದೇ ಕಾರಣಕ್ಕೂ ಚಾಟ್‌ನಲ್ಲಿ ನೇರವಾಗಿ ಪೂರ್ಣ ಫೋನ್ ಸಂಖ್ಯೆಗಳನ್ನು ಬಹಿರಂಗಪಡಿಸುವುದಿಲ್ಲ.",
      hi: "किसानों को स्पैम और अनचाही दलाल कॉल्स से सुरक्षित रखने के लिए:\n1. सभी किसानों के फ़ोन नंबर शुरुआत में सुरक्षित रूप से छिपे होते हैं (जैसे +91 98765 XXXXX)।\n2. वास्तविक खरीदार फसल के विवरण पृष्ठ पर 'Reveal Contact' बटन दबाकर पूरा नंबर देख सकते हैं।\n3. प्रति सत्र (Session) में अधिकतम 5 सत्यापित किसानों के नंबर ही देखे जा सकते हैं।\n4. AI सहायक कभी भी चैट में सीधा पूरा फ़ोन नंबर नहीं देता है।",
    },
  },
  {
    id: "languages_supported",
    keywords: [
      "languages",
      "kannada",
      "hindi",
      "english",
      "ಭಾಷೆಗಳು",
      "ಕನ್ನಡ",
      "भाषाएं",
      "हिन्दी",
    ],
    title: {
      en: "Supported languages on KhetBazaar",
      kn: "ಖೇತ್‌ಬಜಾರ್‌ನಲ್ಲಿ ಬೆಂಬಲಿತ ಭಾಷೆಗಳು",
      hi: "खेतबाज़ार में समर्थित भाषाएं",
    },
    content: {
      en: "KhetBazaar natively supports three languages:\n1. Kannada (ಕನ್ನಡ) - Primary language for Karnataka farmers and local APMC trade.\n2. Hindi (हिन्दी) - Widely used national trade language.\n3. English - For urban consumers, institutions, and bulk buyers.\nYou can switch languages at any time using the language toggle in the header, and Kairo automatically responds in the language you speak or write.",
      kn: "ಖೇತ್‌ಬಜಾರ್ ಮೂರು ಭಾಷೆಗಳಲ್ಲಿ ಸಂಪೂರ್ಣವಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ:\n1. ಕನ್ನಡ - ಕರ್ನಾಟಕದ ರೈತರು ಮತ್ತು ಸ್ಥಳೀಯ ಎಪಿಎಂಸಿ ವ್ಯಾಪಾರಕ್ಕೆ ಮುಖ್ಯ ಭಾಷೆ.\n2. ಹಿಂದಿ (हिन्दी) - ವ್ಯಾಪಾರ ಭಾಷೆ.\n3. ಇಂಗ್ಲಿಷ್ (English) - ನಗರ ಗ್ರಾಹಕರು ಮತ್ತು ಸಂಸ್ಥೆಗಳಿಗೆ.\nಮೇಲಿನ ಹೆಡರ್‌ನಲ್ಲಿರುವ ಭಾಷಾ ಆಯ್ಕೆಯ ಮೂಲಕ ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ಭಾಷೆಯನ್ನು ಬದಲಾಯಿಸಬಹುದು. ಕೈರೋ (Kairo) ನೀವು ಮಾತನಾಡುವ ಭಾಷೆಯಲ್ಲೇ ಉತ್ತರಿಸುತ್ತದೆ.",
      hi: "खेतबाज़ार तीन भाषाओं का पूर्ण समर्थन करता है:\n1. कन्नड़ (ಕನ್ನಡ) - कर्नाटक के किसानों और स्थानीय एपीएमसी व्यापार के लिए।\n2. हिन्दी - राष्ट्रीय कृषि व्यापार भाषा।\n3. अंग्रेजी - शहरी खरीदारों और संस्थाओं के लिए।\nआप हेडर में मौजूद भाषा बटन से कभी भी भाषा बदल सकते हैं, और कायरो (Kairo) आपके द्वारा इस्तेमाल की गई भाषा में ही उत्तर देगा।",
    },
  },
  {
    id: "offline_vault",
    keywords: [
      "offline",
      "no internet",
      "vault",
      "pwa",
      "network",
      "ಆಫ್‌ಲೈನ್",
      "ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ",
      "ऑफलाइन",
      "इंटरनेट के बिना",
    ],
    title: {
      en: "Offline vault and low-connectivity support",
      kn: "ಆಫ್‌ಲೈನ್ ವಾಲ್ಟ್ ಮತ್ತು ಕಡಿಮೆ ನೆಟ್‌ವರ್ಕ್ ಬೆಂಬಲ",
      hi: "ऑफलाइन वॉल्ट और कम नेटवर्क सहायता",
    },
    content: {
      en: "KhetBazaar is built as an offline-first Progressive Web App (PWA):\n1. Saved listings, farmer contacts, and market directory can be browsed even with no internet connection.\n2. Farmers in remote fields can draft crop listings offline. Once mobile signal returns, all drafts synchronize automatically.\n3. Works smoothly on 2G/3G rural networks with minimal data consumption.",
      kn: "ಖೇತ್‌ಬಜಾರ್ ಆಫ್‌ಲೈನ್-ಫಸ್ಟ್ ತಂತ್ರಜ್ಞಾನದಲ್ಲಿ ನಿರ್ಮಾಣವಾಗಿದೆ:\n1. ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದಿದ್ದರೂ ಉಳಿಸಲಾದ ಬೆಳೆಗಳು, ರೈತರ ವಿವರಗಳು ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿ ಲಭ್ಯವಿರುತ್ತದೆ.\n2. ದೂರದ ಹೊಲಗಳಲ್ಲಿ ನೆಟ್‌ವರ್ಕ್ ಇಲ್ಲದಿದ್ದಾಗಲೂ ಹೊಸ ಬೆಳೆಯನ್ನು ಡ್ರಾಫ್ಟ್ ರೂಪದಲ್ಲಿ ಸೇರಿಸಬಹುದು. ನೆಟ್‌ವರ್ಕ್ ಬಂದ ತಕ್ಷಣ ತಾನಾಗಿಯೇ ಸಿಂಕ್ ಆಗುತ್ತದೆ.\n3. 2G/3G ನೆಟ್‌ವರ್ಕ್‌ನಲ್ಲೂ ಕಡಿಮೆ ಡೇಟಾ ಬಳಕೆಯೊಂದಿಗೆ ವೇಗವಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ.",
      hi: "खेतबाज़ार ऑफलाइन-फर्स्ट तकनीक पर आधारित है:\n1. बिना इंटरनेट के भी सुरक्षित की गई फसलें, किसान संपर्क और मंडी जानकारी देखी जा सकती है।\n2. दूर-दराज के खेतों में इंटरनेट न होने पर भी किसान फसल का ड्राफ्ट तैयार कर सकते हैं, जो नेटवर्क आते ही अपने आप सिंक हो जाता है।\n3. 2G/3G नेटवर्क पर भी बहुत कम डेटा खपत के साथ सुचारू रूप से चलता है।",
    },
  },
  {
    id: "about_khetbazaar",
    keywords: [
      "what is khetbazaar",
      "about",
      "middlemen",
      "direct trade",
      "ಖೇತ್‌ಬಜಾರ್ ಬಗ್ಗೆ",
      "ದಲ್ಲಾಳಿ ರಹಿತ",
      "खेतबाज़ार क्या है",
      "बिचौलिए",
    ],
    title: {
      en: "About KhetBazaar and zero-middlemen mission",
      kn: "ಖೇತ್‌ಬಜಾರ್ ಮತ್ತು ದಲ್ಲಾಳಿ ರಹಿತ ಗುರಿ",
      hi: "खेतबाज़ार और बिचौलिया-मुक्त उद्देश्य",
    },
    content: {
      en: "KhetBazaar is a zero-commission direct agricultural marketplace designed for farmers and buyers. Traditional agri supply chains deduct up to 20-30% in commission fees and multi-tiered handling. KhetBazaar connects verified cultivators directly with local consumers, retail shops, and FPOs at transparent APMC benchmark rates.",
      kn: "ಖೇತ್‌ಬಜಾರ್ ರೈತರು ಮತ್ತು ನೇರ ಗ್ರಾಹಕರಿಗಾಗಿ ರಚಿಸಲಾದ ಶೂನ್ಯ-ಕಮಿಷನ್ ಕೃಷಿ ವೇದಿಕೆಯಾಗಿದೆ. ಸಾಂಪ್ರದಾಯಿಕ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ದಲ್ಲಾಳಿಗಳು 20-30% ಕಮಿಷನ್ ಪಡೆಯುತ್ತಾರೆ. ಖೇತ್‌ಬಜಾರ್ ಮೂಲಕ ರೈತರು ಯಾವುದೇ ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲದೆ ನ್ಯಾಯಯುತ ಬೆಲೆಗೆ ನೇರವಾಗಿ ಗ್ರಾಹಕರಿಗೆ ಮಾರಾಟ ಮಾಡಬಹುದು.",
      hi: "खेतबाज़ार किसानों और सीधे खरीदारों के लिए बनाया गया शून्य-कमीशन कृषि मंच है। पारंपरिक बाज़ार में 20-30% तक बिचौलिए ले लेते हैं। खेतबाज़ार के माध्यम से किसान बिना किसी मध्यस्थ के अपनी मेहनत का पूरा लाभ प्राप्त कर सकते हैं।",
    },
  },
];

export function findKnowledge(query: string, locale: "en" | "kn" | "hi" = "en"): string {
  const q = query.toLowerCase().trim();
  if (!q) return "";

  const matched = KNOWLEDGE_TOPICS.filter((topic) =>
    topic.keywords.some((k) => q.includes(k.toLowerCase()) || k.toLowerCase().includes(q))
  );

  if (!matched.length) {
    return "";
  }

  return matched
    .map((t) => `### ${t.title[locale] || t.title.en}\n${t.content[locale] || t.content.en}`)
    .join("\n\n");
}
