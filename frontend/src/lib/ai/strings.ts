import type { Locale } from "@/lib/i18n";

export interface AiStrings {
  assistantName: string;
  assistantTagline: string;
  openAssistant: string;
  closeAssistant: string;
  placeholder: string;
  send: string;
  thinking: string;
  unavailable: string;
  disabled: string;
  rateLimited: string;
  retry: string;
  emptyDataNote: string;
  voiceStart: string;
  voiceStop: string;
  voiceUnsupported: string;
  voiceListening: string;
  voiceProcessing: string;
  voicePermissionDenied: string;
  voiceNoMic: string;
  voiceNoSpeech: string;
  voiceNetworkError: string;
  voiceGenericError: string;
  scanCropTitle: string;
  priceInsightTitle: string;
  smartSearchLabel: string;
  phonePrivacyNote: string;
  readAloud: string;
  stopSpeaking: string;
  clearChat: string;
  welcomeMessage: string;
  sampleChipListing: string;
  sampleChipGrades: string;
  sampleChipPhone: string;
  sampleChipMandi: string;
  voiceListingTitle: string;
  voiceListingHint: string;
  voiceListingExtracting: string;
  voiceListingReviewNotice: string;
  voiceListingMissingLabel: string;
  priceAdvisorDisclaimer: string;
  priceAdvisorNoBenchmark: string;
  priceAdvisorSuggestedRange: string;
  priceAdvisorHighWarning: string;
  photoGradeTitle: string;
  photoGradeUpload: string;
  photoGradeCamera: string;
  photoGradeAnalyzing: string;
  photoGradeSuggestedLabel: string;
  photoGradeLowConfidence: string;
  photoGradeNoDefects: string;
}

export const AI_STRINGS: Record<Locale, AiStrings> = {
  en: {
    assistantName: "Kairo",
    assistantTagline: "Direct market & crop assistant",
    openAssistant: "Ask Kairo",
    closeAssistant: "Close Kairo",
    placeholder: "Ask about crops, mandi prices, or listing help...",
    send: "Send",
    thinking: "Checking verified market details...",
    unavailable: "AI assistant is temporarily unavailable. You can continue using all market features normally.",
    disabled: "AI assistant is currently turned off.",
    rateLimited: "Too many requests. Please wait a minute and try again.",
    retry: "Try again",
    emptyDataNote: "No farmer listings are live yet. Ask general crop or mandi questions, or add a listing first.",
    voiceStart: "Speak to fill",
    voiceStop: "Stop recording",
    voiceUnsupported: "Voice input is not supported in this browser.",
    voiceListening: "Listening... speak now",
    voiceProcessing: "Converting speech to text...",
    voicePermissionDenied: "Microphone permission was denied. Please allow microphone access in your browser settings.",
    voiceNoMic: "No microphone detected on this device.",
    voiceNoSpeech: "No speech detected. Please try speaking again.",
    voiceNetworkError: "Voice connection issue. Please check your network and try again.",
    voiceGenericError: "Could not transcribe audio. You can continue typing directly.",
    scanCropTitle: "Scan Crop Photo",
    priceInsightTitle: "AI Price Insight",
    smartSearchLabel: "Smart Search",
    phonePrivacyNote: "Farmer phone numbers stay protected behind contact reveal.",
    readAloud: "Read aloud",
    stopSpeaking: "Stop audio",
    clearChat: "Clear chat",
    welcomeMessage: "Namaste! I am Kairo, your KhetBazaar assistant. Ask me about active crop listings, mandi rates, quality grading standards, or how to list your harvest directly.",
    sampleChipListing: "How do I list a crop?",
    sampleChipGrades: "What do grades A+/A/B mean?",
    sampleChipPhone: "How does phone reveal work?",
    sampleChipMandi: "Check APMC markets in Karnataka",
    voiceListingTitle: "Voice Listing Assistant",
    voiceListingHint: "Tap mic & say e.g. \"10 quintal tomato, Kolar, 18 rupees per kg\"",
    voiceListingExtracting: "Understanding your harvest details...",
    voiceListingReviewNotice: "Review all fields carefully before clicking Publish.",
    voiceListingMissingLabel: "Please check or fill missing fields:",
    priceAdvisorDisclaimer: "Suggestion only, you decide the price",
    priceAdvisorNoBenchmark: "No mandi benchmark available yet for this crop.",
    priceAdvisorSuggestedRange: "Suggested Fair Range",
    priceAdvisorHighWarning: "Your asking price is significantly above current market listings. Buyers may compare nearby rates.",
    photoGradeTitle: "AI Quality Grade Check",
    photoGradeUpload: "Upload Photo",
    photoGradeCamera: "Take Photo",
    photoGradeAnalyzing: "Inspecting crop quality...",
    photoGradeSuggestedLabel: "AI suggested grade",
    photoGradeLowConfidence: "Photo is unclear or not a crop. Please take a clearer, well-lit photo of your produce.",
    photoGradeNoDefects: "No visible surface defects detected",
  },
  kn: {
    assistantName: "ಕೈರೋ (Kairo)",
    assistantTagline: "ನೇರ ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಬೆಳೆ ಸಹಾಯಕ",
    openAssistant: "Kairo ಕೇಳಿ",
    closeAssistant: "Kairo ಮುಚ್ಚಿ",
    placeholder: "ಬೆಳೆಗಳು, ಮಂಡಿ ದರ ಅಥವಾ ಪಟ್ಟಿ ಮಾಡುವ ಬಗ್ಗೆ ಕೇಳಿ...",
    send: "ಕಳುಹಿಸಿ",
    thinking: "ಮಾರುಕಟ್ಟೆ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...",
    unavailable: "AI ಸಹಾಯಕ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ. ನೀವು ಎಲ್ಲಾ ಮಾರುಕಟ್ಟೆ ಸೇವೆಗಳನ್ನು ಸಾಮಾನ್ಯವಾಗಿ ಬಳಸಬಹುದು.",
    disabled: "AI ಸಹಾಯಕ ಪ್ರಸ್ತುತ ಆಫ್ ಆಗಿದೆ.",
    rateLimited: "ಹೆಚ್ಚು ವಿನಂತಿಗಳು ಬಂದಿವೆ. ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಪ್ರಯತ್ನಿಸಿ.",
    retry: "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
    emptyDataNote: "ಇನ್ನೂ ಯಾವುದೇ ರೈತರ ಬೆಳೆ ಪಟ್ಟಿಗಳಿಲ್ಲ. ಸಾಮಾನ್ಯ ಬೆಳೆ ಅಥವಾ ಮಂಡಿ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ.",
    voiceStart: "ಮಾತನಾಡಿ ಭರ್ತಿ ಮಾಡಿ",
    voiceStop: "ರೆಕಾರ್ಡಿಂಗ್ ನಿಲ್ಲಿಸಿ",
    voiceUnsupported: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಬೆಂಬಲಿತವಾಗಿಲ್ಲ.",
    voiceListening: "ಆಲಿಸಲಾಗುತ್ತಿದೆ... ಮಾತನಾಡಿ",
    voiceProcessing: "ಧ್ವನಿಯನ್ನು ಪಠ್ಯಕ್ಕೆ ಪರಿವರ್ತಿಸಲಾಗುತ್ತಿದೆ...",
    voicePermissionDenied: "ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿಯನ್ನು ನಿರಾಕರಿಸಲಾಗಿದೆ. ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಅನುಮತಿ ನೀಡಿ.",
    voiceNoMic: "ಸಾಧನದಲ್ಲಿ ಮೈಕ್ರೊಫೋನ್ ಪತ್ತೆಯಾಗಿಲ್ಲ.",
    voiceNoSpeech: "ಯಾವುದೇ ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಪುನಃ ಮಾತನಾಡಿ.",
    voiceNetworkError: "ಧ್ವನಿ ಸೇವೆ ಸಂಪರ್ಕ ಸಮಸ್ಯೆ. ದಯವಿಟ್ಟು ಪುನಃ ಪ್ರಯತ್ನಿಸಿ.",
    voiceGenericError: "ಧ್ವನಿಯನ್ನು ಪಠ್ಯಕ್ಕೆ ಪರಿವರ್ತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ನೀವು ನೇರವಾಗಿ ಟೈಪ್ ಮಾಡಬಹುದು.",
    scanCropTitle: "ಬೆಳೆ ಫೋಟೋ ಸ್ಕ್ಯಾನ್",
    priceInsightTitle: "AI ದರ ಮಾಹಿತಿ",
    smartSearchLabel: "ಸ್ಮಾರ್ಟ್ ಹುಡುಕಾಟ",
    phonePrivacyNote: "ರೈತರ ಫೋನ್ ಸಂಖ್ಯೆಗಳು ಗೌಪ್ಯವಾಗಿರುತ್ತವೆ.",
    readAloud: "ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿ",
    stopSpeaking: "ಆಡಿಯೋ ನಿಲ್ಲಿಸಿ",
    clearChat: "ಚಾಟ್ ತೆರವುಗೊಳಿಸಿ",
    welcomeMessage: "ನಮಸ್ಕಾರ! ನಾನು ಕೈರೋ (Kairo), ನಿಮ್ಮ ಖೇತ್‌ಬಜಾರ್ ಸಹಾಯಕ. ಲಭ್ಯವಿರುವ ಬೆಳೆಗಳು, ಮಂಡಿ ದರಗಳು, ಗ್ರೇಡಿಂಗ್ ನಿಯಮಗಳು ಅಥವಾ ಬೆಳೆಯನ್ನು ಹೇಗೆ ಪಟ್ಟಿ ಮಾಡಬೇಕೆಂದು ಕೇಳಿ ತಿಳಿಯಿರಿ.",
    sampleChipListing: "ಬೆಳೆಯನ್ನು ಪಟ್ಟಿ ಮಾಡುವುದು ಹೇಗೆ?",
    sampleChipGrades: "ಗ್ರೇಡ್ A+, A, B ಅಂದರೇನು?",
    sampleChipPhone: "ಫೋನ್ ನಂಬರ್ ರಕ್ಷಣೆ ಹೇಗೆ?",
    sampleChipMandi: "ಕರ್ನಾಟಕದ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಗಳು",
    voiceListingTitle: "ಧ್ವನಿ ಪಟ್ಟಿ ಸಹಾಯಕ",
    voiceListingHint: "ಮೈಕ್ ಒತ್ತಿ ಹೇಳಿ ಉದಾ: \"10 ಕ್ವಿಂಟಾಲ್ ಟೊಮೆಟೊ, ಕೋಲಾರ, ಕೆಜಿಗೆ 18 ರೂಪಾಯಿ\"",
    voiceListingExtracting: "ನಿಮ್ಮ ಬೆಳೆ ವಿವರಗಳನ್ನು ಪಡೆಯಲಾಗುತ್ತಿದೆ...",
    voiceListingReviewNotice: "ಸಲ್ಲಿಸುವ ಮೊದಲು ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
    voiceListingMissingLabel: "ದಯವಿಟ್ಟು ಬಿಟ್ಟುಹೋದ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ:",
    priceAdvisorDisclaimer: "ಸಲಹೆ ಮಾತ್ರ, ದರವನ್ನು ನೀವೇ ನಿರ್ಧರಿಸಿ",
    priceAdvisorNoBenchmark: "ಈ ಬೆಳೆಗೆ ಇನ್ನೂ ಯಾವುದೇ ಮಂಡಿ ದರ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.",
    priceAdvisorSuggestedRange: "ಸೂಚಿಸಿದ ನ್ಯಾಯಯುತ ದರ",
    priceAdvisorHighWarning: "ನಿಮ್ಮ ದರವು ಪ್ರಸ್ತುತ ಮಾರುಕಟ್ಟೆ ದರಕ್ಕಿಂತ ಸಾಕಷ್ಟು ಹೆಚ್ಚಾಗಿದೆ. ಖರೀದಿದಾರರು ಇತರ ದರಗಳನ್ನು ಹೋಲಿಸಬಹುದು.",
    photoGradeTitle: "AI ಗುಣಮಟ್ಟದ ಗ್ರೇಡ್ ಪರಿಶೀಲನೆ",
    photoGradeUpload: "ಫೋಟೋ ಅಪ್‌ಲೋಡ್",
    photoGradeCamera: "ಫೋಟೋ ತೆಗೆಯಿರಿ",
    photoGradeAnalyzing: "ಬೆಳೆ ಗುಣಮಟ್ಟವನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...",
    photoGradeSuggestedLabel: "AI ಸೂಚಿಸಿದ ಗ್ರೇಡ್",
    photoGradeLowConfidence: "ಫೋಟೋ ಸ್ಪಷ್ಟವಾಗಿಲ್ಲ ಅಥವಾ ಬೆಳೆ ಕಾಣುತ್ತಿಲ್ಲ. ದಯವಿಟ್ಟು ಬೆಳಕಿನಲ್ಲಿ ಸ್ಪಷ್ಟ ಫೋಟೋ ತೆಗೆಯಿರಿ.",
    photoGradeNoDefects: "ಯಾವುದೇ ದೋಷಗಳು ಕಂಡುಬಂದಿಲ್ಲ",
  },
  hi: {
    assistantName: "कायरो (Kairo)",
    assistantTagline: "सीधा मंडी और फसल सहायक",
    openAssistant: "Kairo से पूछें",
    closeAssistant: "Kairo बंद करें",
    placeholder: "फसलों, मंडी भाव या लिस्टिंग के बारे में पूछें...",
    send: "भेजें",
    thinking: "मंडी जानकारी जांची जा रही है...",
    unavailable: "AI सहायक अस्थायी रूप से उपलब्ध नहीं है। आप सभी बाज़ार सुविधाओं का सामान्य उपयोग जारी रख सकते हैं।",
    disabled: "AI सहायक अभी बंद है।",
    rateLimited: "बहुत अधिक अनुरोध हैं। कृपया एक मिनट बाद पुनः प्रयास करें।",
    retry: "पुनः प्रयास करें",
    emptyDataNote: "अभी कोई लाइव फसल सूची नहीं है। सामान्य फसल या मंडी प्रश्न पूछें।",
    voiceStart: "बोलकर भरें",
    voiceStop: "रिकॉर्डिंग रोकें",
    voiceUnsupported: "इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है।",
    voiceListening: "सुन रहे हैं... बोलिए",
    voiceProcessing: "आवाज़ को टेक्स्ट में बदला जा रहा है...",
    voicePermissionDenied: "माइक की अनुमति नहीं मिली। कृपया ब्राउज़र सेटिंग में अनुमति दें।",
    voiceNoMic: "डिवाइस पर कोई माइक नहीं मिला।",
    voiceNoSpeech: "कोई आवाज़ नहीं सुनाई दी। कृपया दोबारा बोलें।",
    voiceNetworkError: "वॉइस कनेक्शन में समस्या। कृपया दोबारा प्रयास करें।",
    voiceGenericError: "आवाज़ टेक्स्ट में नहीं बदली जा सकी। आप सीधे टाइप कर सकते हैं।",
    scanCropTitle: "फसल फोटो स्कैन",
    priceInsightTitle: "AI मूल्य जानकारी",
    smartSearchLabel: "स्मार्ट खोज",
    phonePrivacyNote: "किसानों के फ़ोन नंबर संपर्क सुरक्षा के पीछे सुरक्षित रहते हैं।",
    readAloud: "बोलकर सुनें",
    stopSpeaking: "ऑडियो रोकें",
    clearChat: "चैट साफ़ करें",
    welcomeMessage: "नमस्ते! मैं कायरो (Kairo) हूँ, आपका खेतबाज़ार सहायक। उपलब्ध फसलों, मंडी भाव, गुणवत्ता ग्रेडिंग नियमों या अपनी फसल जोड़ने के बारे में मुझसे पूछें।",
    sampleChipListing: "फसल बिक्री के लिए कैसे जोड़ें?",
    sampleChipGrades: "ग्रेड A+, A, B का क्या अर्थ है?",
    sampleChipPhone: "फ़ोन नंबर सुरक्षा कैसे काम करती है?",
    sampleChipMandi: "कर्नाटक की मुख्य मंडियां",
    voiceListingTitle: "वॉइस लिस्टिंग सहायक",
    voiceListingHint: "माइक दबाएं और बोलें जैसे: \"10 क्विंटल टमाटर, कोलार, 18 रुपये किलो\"",
    voiceListingExtracting: "आपकी फसल का विवरण समझा जा रहा है...",
    voiceListingReviewNotice: "सबमिट करने से पहले सभी विवरण जांच लें।",
    voiceListingMissingLabel: "कृपया छूटे हुए विवरण भरें:",
    priceAdvisorDisclaimer: "केवल सुझाव, कीमत आप तय करें",
    priceAdvisorNoBenchmark: "इस फसल के लिए अभी कोई मंडी बेंचमार्क उपलब्ध नहीं है।",
    priceAdvisorSuggestedRange: "सुझाया गया उचित भाव",
    priceAdvisorHighWarning: "आपका मूल्य वर्तमान बाज़ार भाव से काफी अधिक है। खरीदार आसपास की दरों से तुलना कर सकते हैं।",
    photoGradeTitle: "AI गुणवत्ता ग्रेड जांच",
    photoGradeUpload: "फोटो अपलोड करें",
    photoGradeCamera: "फोटो खींचें",
    photoGradeAnalyzing: "फसल की गुणवत्ता जांची जा रही है...",
    photoGradeSuggestedLabel: "AI द्वारा सुझाया गया ग्रेड",
    photoGradeLowConfidence: "फोटो साफ़ नहीं है या फसल नहीं दिख रही है। कृपया अच्छी रोशनी में साफ़ फोटो लें।",
    photoGradeNoDefects: "कोई बाहरी दोष नहीं दिखा",
  },
};

export function getAiStrings(locale: Locale): AiStrings {
  return AI_STRINGS[locale] ?? AI_STRINGS.en;
}
