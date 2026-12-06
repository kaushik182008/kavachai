/* KavachAI data: UI strings (6 languages), warning voices (13), scam rules. */

const UI_LANGS = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "हिन्दी", native: "Hindi" },
  { code: "ta", label: "தமிழ்", native: "Tamil" },
  { code: "te", label: "తెలుగు", native: "Telugu" },
  { code: "kn", label: "ಕನ್ನಡ", native: "Kannada" },
  { code: "ml", label: "മലയാളം", native: "Malayalam" }
];

const WARN_LANGS = [
  { code: "en-IN", label: "English" },
  { code: "hi-IN", label: "हिन्दी" },
  { code: "bn-IN", label: "বাংলা" },
  { code: "mr-IN", label: "मराठी" },
  { code: "ta-IN", label: "தமிழ்" },
  { code: "te-IN", label: "తెలుగు" },
  { code: "gu-IN", label: "ગુજરાતી" },
  { code: "kn-IN", label: "ಕನ್ನಡ" },
  { code: "ml-IN", label: "മലയാളം" },
  { code: "pa-IN", label: "ਪੰਜਾਬੀ" },
  { code: "or-IN", label: "ଓଡ଼ିଆ" },
  { code: "as-IN", label: "অসমীয়া" },
  { code: "ur-IN", label: "اردو" }
];

/* ---- scam messages ---- */

const SCAM_TEXTS = [
  "Dear customer, your SBI account will be blocked today. Complete KYC immediately: click http://sbi-kyc-update.xyz and share your OTP.",
  "Sir, I sent ₹5000 to your number by mistake. Please approve the collect request and enter your UPI PIN to receive it back.",
  "Your parcel is held by customs. Pay ₹49 clearance fee now or it will be returned. Install our app: track-parcel.apk",
  "This is CBI. Your Aadhaar is linked to a crime. You are under digital arrest. Stay on the video call and transfer money for verification.",
  "Hi Amma, I reached home. Will call you after dinner. Keep the food ready."
];

const SCENARIO_LABELS = {
  en: ["Fake bank KYC", "UPI collect trick", "Parcel SMS", "Digital arrest call", "Safe message"],
  hi: ["फर्ज़ी बैंक KYC", "UPI कलेक्ट चाल", "पार्सल SMS", "डिजिटल अरेस्ट कॉल", "सुरक्षित संदेश"],
  ta: ["போலி வங்கி KYC", "UPI கோரிக்கை தந்திரம்", "பார்சல் SMS", "டிஜிட்டல் கைது அழைப்பு", "பாதுகாப்பான செய்தி"],
  te: ["నకిలీ బ్యాంక్ KYC", "UPI కలెక్ట్ మోసం", "పార్సెల్ SMS", "డిజిటల్ అరెస్ట్ కాల్", "సురక్షిత సందేశం"],
  kn: ["ನಕಲಿ ಬ್ಯಾಂಕ್ KYC", "UPI ಕಲೆಕ್ಟ್ ಮೋಸ", "ಪಾರ್ಸೆಲ್ SMS", "ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್ ಕರೆ", "ಸುರಕ್ಷಿತ ಸಂದೇಶ"],
  ml: ["വ്യാജ ബാങ്ക് KYC", "UPI കളക്ട് തന്ത്രം", "പാഴ്സൽ SMS", "ഡിജിറ്റൽ അറസ്റ്റ് കോൾ", "സുരക്ഷിത സന്ദേശം"]
};

/* ---- detection rules ---- */

const RULES = [
  {
    id: "otp", weight: 30,
    re: /\b(otp|pin|cvv|password|passcode)\b|ओटीपी|पिन|ஓடிபி|பின்|ఓటీపీ|పిన్|ಒಟಿಪಿ|ಪಿನ್|ഒടിപി|പിൻ|ওটিপি|ઓટીપી|ਓਟੀਪੀ|ଓଟିପି|او\s*ٹی\s*پی/i
  },
  {
    id: "urgent", weight: 20,
    re: /urgent|immediately|right now|last warning|within \d+ (hours|minutes)|blocked|suspend|expire|तुरंत|अभी|உடனடியாக|వెంటనే|ತಕ್ಷಣ|ഉടൻ|এখনই/i
  },
  {
    id: "identity", weight: 15,
    re: /kyc|aadhaa?r|\bpan\b|account number|date of birth|आधार|केवाईसी|आधार|ஆதார்|ఆధార్|ಆಧಾರ್|ആധാർ/i
  },
  {
    id: "upi", weight: 20,
    re: /collect request|approve (the|this)|scan (the |this )?qr|transfer (money|₹|rs)|send (money|₹|rs)|\bupi\b/i
  },
  {
    id: "link", weight: 20,
    re: /https?:\/\/|bit\.ly|tinyurl|\.apk\b|\.xyz\b|\.top\b|click (here|this)|install (our|this) app/i
  },
  {
    id: "authority", weight: 20,
    re: /\bcbi\b|police|customs|\brbi\b|\bed\b|income tax|arrest|court case|crime|digital arrest/i
  },
  {
    id: "money", weight: 15,
    re: /lottery|prize|reward|cashback|refund|\bwon\b|free (gift|money)|lucky draw/i
  },
  {
    id: "remote", weight: 25,
    re: /anydesk|teamviewer|quick ?support|screen shar|remote access/i
  },
  {
    id: "mistake", weight: 15,
    re: /by mistake|wrong(ly)? (sent|transferred)|sent .{0,12} by mistake|गलती से|தவறுதலாக|పొరపాటున|ತಪ್ಪಾಗಿ|അബദ്ധത്തിൽ/i
  },
  {
    id: "parcel", weight: 10,
    re: /parcel|courier|consignment|clearance (fee|charge)|fedex|dhl|india post/i
  }
];

/* ---- flags, per UI language ---- */

const FLAGS = {
  en: {
    otp: "Asks for an OTP, PIN or password",
    urgent: "Creates panic and urgency",
    identity: "Asks for identity or bank details",
    upi: "Pushes a risky UPI payment",
    link: "Contains a suspicious link or app",
    authority: "Pretends to be an authority",
    money: "Promises free money",
    remote: "Asks for remote access",
    mistake: "Uses the wrong-transfer trick",
    parcel: "Uses a parcel or courier pretext"
  },
  hi: {
    otp: "OTP, PIN या पासवर्ड मांगता है",
    urgent: "घबराहट और जल्दबाज़ी पैदा करता है",
    identity: "पहचान या बैंक की जानकारी मांगता है",
    upi: "जोखिम भरे UPI भुगतान के लिए उकसाता है",
    link: "संदिग्ध लिंक या ऐप है",
    authority: "अधिकारी होने का नाटक करता है",
    money: "मुफ्त पैसे का लालच देता है",
    remote: "रिमोट एक्सेस मांगता है",
    mistake: "गलती से पैसे भेजने वाली चाल",
    parcel: "पार्सल या कूरियर का बहाना"
  },
  ta: {
    otp: "OTP, PIN அல்லது கடவுச்சொல் கேட்கிறது",
    urgent: "பதற்றத்தையும் அவசரத்தையும் உருவாக்குகிறது",
    identity: "அடையாள அல்லது வங்கி விவரங்கள் கேட்கிறது",
    upi: "ஆபத்தான UPI பணப்பரிமாற்றத்தைத் தூண்டுகிறது",
    link: "சந்தேகமான இணைப்பு அல்லது செயலி உள்ளது",
    authority: "அதிகாரி போல் நடிக்கிறது",
    money: "இலவசப் பணம் தருவதாகக் கூறுகிறது",
    remote: "ரிமோட் அணுகல் கேட்கிறது",
    mistake: "தவறுதலாகப் பணம் அனுப்பிய தந்திரம்",
    parcel: "பார்சல் அல்லது கூரியர் சாக்கு"
  },
  te: {
    otp: "OTP, PIN లేదా పాస్‌వర్డ్ అడుగుతోంది",
    urgent: "భయం, తొందర కలిగిస్తోంది",
    identity: "గుర్తింపు లేదా బ్యాంక్ వివరాలు అడుగుతోంది",
    upi: "ప్రమాదకర UPI చెల్లింపుకు ప్రేరేపిస్తోంది",
    link: "అనుమానాస్పద లింక్ లేదా యాప్ ఉంది",
    authority: "అధికారి అని నటిస్తోంది",
    money: "ఉచిత డబ్బు ఆశ చూపిస్తోంది",
    remote: "రిమోట్ యాక్సెస్ అడుగుతోంది",
    mistake: "పొరపాటున డబ్బు పంపిన మోసం",
    parcel: "పార్సెల్ లేదా కొరియర్ సాకు"
  },
  kn: {
    otp: "OTP, PIN ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಕೇಳುತ್ತದೆ",
    urgent: "ಭಯ ಮತ್ತು ಆತುರ ಹುಟ್ಟಿಸುತ್ತದೆ",
    identity: "ಗುರುತು ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರ ಕೇಳುತ್ತದೆ",
    upi: "ಅಪಾಯಕಾರಿ UPI ಪಾವತಿಗೆ ಒತ್ತಾಯಿಸುತ್ತದೆ",
    link: "ಅನುಮಾನಾಸ್ಪದ ಲಿಂಕ್ ಅಥವಾ ಆ್ಯಪ್ ಇದೆ",
    authority: "ಅಧಿಕಾರಿಯಂತೆ ನಟಿಸುತ್ತದೆ",
    money: "ಉಚಿತ ಹಣದ ಆಮಿಷ ತೋರಿಸುತ್ತದೆ",
    remote: "ರಿಮೋಟ್ ಪ್ರವೇಶ ಕೇಳುತ್ತದೆ",
    mistake: "ತಪ್ಪಾಗಿ ಹಣ ಕಳುಹಿಸಿದ ಮೋಸ",
    parcel: "ಪಾರ್ಸೆಲ್ ಅಥವಾ ಕೊರಿಯರ್ ನೆಪ"
  },
  ml: {
    otp: "OTP, PIN അല്ലെങ്കിൽ പാസ്‌വേഡ് ചോദിക്കുന്നു",
    urgent: "പരിഭ്രാന്തിയും തിടുക്കവും ഉണ്ടാക്കുന്നു",
    identity: "തിരിച്ചറിയൽ അല്ലെങ്കിൽ ബാങ്ക് വിവരങ്ങൾ ചോദിക്കുന്നു",
    upi: "അപകടകരമായ UPI പേയ്‌മെന്റിന് പ്രേരിപ്പിക്കുന്നു",
    link: "സംശയാസ്പദമായ ലിങ്ക് അല്ലെങ്കിൽ ആപ്പ് ഉണ്ട്",
    authority: "ഉദ്യോഗസ്ഥനായി നടിക്കുന്നു",
    money: "സൗജന്യ പണം വാഗ്ദാനം ചെയ്യുന്നു",
    remote: "റിമോട്ട് ആക്സസ് ചോദിക്കുന്നു",
    mistake: "അബദ്ധത്തിൽ പണം അയച്ച തന്ത്രം",
    parcel: "പാഴ്സൽ അല്ലെങ്കിൽ കൊറിയർ ഒഴികഴിവ്"
  }
};

/* ---- spoken warnings, 13 languages ---- */

const WARNINGS = {
  "en-IN": {
    h: "Stop. This looks like a scam. Do not share your OTP or PIN, and do not send money. Your family has been alerted.",
    m: "Be careful. This message has suspicious signs. Verify before you act.",
    l: "This message looks safe, but stay alert."
  },
  "hi-IN": {
    h: "रुकिए! यह धोखाधड़ी लग रही है। अपना ओटीपी या पिन किसी को न बताएं और पैसे न भेजें। आपके परिवार को सूचित कर दिया गया है।",
    m: "सावधान! इसमें संदिग्ध संकेत हैं। कुछ भी करने से पहले जांच लें।",
    l: "यह संदेश सुरक्षित लगता है, फिर भी सावधान रहें।"
  },
  "ta-IN": {
    h: "நிறுத்துங்கள்! இது மோசடியாகத் தெரிகிறது. உங்கள் ஓடிபி அல்லது பின் எண்ணை யாரிடமும் சொல்ல வேண்டாம், பணம் அனுப்ப வேண்டாம். உங்கள் குடும்பத்தினருக்குத் தகவல் அனுப்பப்பட்டுள்ளது.",
    m: "கவனம்! சந்தேகமான அறிகுறிகள் உள்ளன. செயல்படும் முன் சரிபார்க்கவும்.",
    l: "இந்த செய்தி பாதுகாப்பாகத் தெரிகிறது, இருந்தாலும் கவனமாக இருங்கள்."
  },
  "te-IN": {
    h: "ఆగండి! ఇది మోసంలా కనిపిస్తోంది. మీ ఓటీపీ లేదా పిన్ ఎవరికీ చెప్పకండి, డబ్బు పంపకండి. మీ కుటుంబానికి సమాచారం పంపబడింది.",
    m: "జాగ్రత్త! ఇందులో అనుమానాస్పద సంకేతాలు ఉన్నాయి. చర్య తీసుకునే ముందు సరిచూసుకోండి.",
    l: "ఈ సందేశం సురక్షితంగా కనిపిస్తోంది, అయినా జాగ్రత్తగా ఉండండి."
  },
  "kn-IN": {
    h: "ನಿಲ್ಲಿ! ಇದು ವಂಚನೆಯಂತೆ ಕಾಣುತ್ತಿದೆ. ನಿಮ್ಮ ಒಟಿಪಿ ಅಥವಾ ಪಿನ್ ಯಾರಿಗೂ ಹೇಳಬೇಡಿ, ಹಣ ಕಳುಹಿಸಬೇಡಿ. ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕೆ ಮಾಹಿತಿ ಕಳುಹಿಸಲಾಗಿದೆ.",
    m: "ಎಚ್ಚರಿಕೆ! ಇದರಲ್ಲಿ ಅನುಮಾನಾಸ್ಪದ ಸೂಚನೆಗಳಿವೆ. ಮುಂದುವರಿಯುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ.",
    l: "ಈ ಸಂದೇಶ ಸುರಕ್ಷಿತವಾಗಿ ಕಾಣುತ್ತಿದೆ, ಆದರೂ ಎಚ್ಚರದಿಂದಿರಿ."
  },
  "ml-IN": {
    h: "നിൽക്കൂ! ഇത് തട്ടിപ്പായി തോന്നുന്നു. നിങ്ങളുടെ ഒടിപിയോ പിന്നോ ആരോടും പറയരുത്, പണം അയയ്ക്കരുത്. നിങ്ങളുടെ കുടുംബത്തെ അറിയിച്ചിട്ടുണ്ട്.",
    m: "ശ്രദ്ധിക്കൂ! ഇതിൽ സംശയാസ്പദമായ സൂചനകളുണ്ട്. എന്തെങ്കിലും ചെയ്യുംമുമ്പ് പരിശോധിക്കുക.",
    l: "ഈ സന്ദേശം സുരക്ഷിതമായി തോന്നുന്നു, എങ്കിലും ജാഗ്രത പാലിക്കുക."
  },
  "bn-IN": {
    h: "থামুন! এটি প্রতারণা বলে মনে হচ্ছে। আপনার ওটিপি বা পিন কাউকে বলবেন না এবং টাকা পাঠাবেন না। আপনার পরিবারকে জানানো হয়েছে।",
    m: "সাবধান! এতে সন্দেহজনক লক্ষণ আছে। কিছু করার আগে যাচাই করে নিন।",
    l: "এই বার্তাটি নিরাপদ মনে হচ্ছে, তবুও সতর্ক থাকুন।"
  },
  "mr-IN": {
    h: "थांबा! हा फसवणुकीचा प्रकार वाटतो. तुमचा ओटीपी किंवा पिन कोणालाही सांगू नका आणि पैसे पाठवू नका. तुमच्या कुटुंबाला कळवण्यात आले आहे.",
    m: "सावध राहा! यात संशयास्पद चिन्हे आहेत. कृती करण्यापूर्वी खात्री करा.",
    l: "हा संदेश सुरक्षित वाटतो, तरीही सावध राहा."
  },
  "gu-IN": {
    h: "અટકો! આ છેતરપિંડી જેવું લાગે છે. તમારો ઓટીપી અથવા પિન કોઈને કહેશો નહીં અને પૈસા મોકલશો નહીં. તમારા પરિવારને જાણ કરવામાં આવી છે.",
    m: "સાવધાન! આમાં શંકાસ્પદ સંકેતો છે. કંઈ કરતા પહેલા ચકાસી લો.",
    l: "આ સંદેશ સુરક્ષિત લાગે છે, છતાં સાવચેત રહો."
  },
  "pa-IN": {
    h: "ਰੁਕੋ! ਇਹ ਧੋਖਾਧੜੀ ਲੱਗਦੀ ਹੈ। ਆਪਣਾ ਓਟੀਪੀ ਜਾਂ ਪਿੰਨ ਕਿਸੇ ਨੂੰ ਨਾ ਦੱਸੋ ਅਤੇ ਪੈਸੇ ਨਾ ਭੇਜੋ। ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਨੂੰ ਸੂਚਿਤ ਕਰ ਦਿੱਤਾ ਗਿਆ ਹੈ।",
    m: "ਸਾਵਧਾਨ! ਇਸ ਵਿੱਚ ਸ਼ੱਕੀ ਨਿਸ਼ਾਨ ਹਨ। ਕੁਝ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਜਾਂਚ ਕਰ ਲਓ।",
    l: "ਇਹ ਸੁਨੇਹਾ ਸੁਰੱਖਿਅਤ ਲੱਗਦਾ ਹੈ, ਫਿਰ ਵੀ ਸਾਵਧਾਨ ਰਹੋ।"
  },
  "or-IN": {
    h: "ଅଟକନ୍ତୁ! ଏହା ଠକେଇ ଭଳି ଲାଗୁଛି। ଆପଣଙ୍କ ଓଟିପି କିମ୍ବା ପିନ୍ କାହାକୁ କହନ୍ତୁ ନାହିଁ ଏବଂ ଟଙ୍କା ପଠାନ୍ତୁ ନାହିଁ। ଆପଣଙ୍କ ପରିବାରକୁ ଜଣାଯାଇଛି।",
    m: "ସାବଧାନ! ଏଥିରେ ସନ୍ଦେହଜନକ ଲକ୍ଷଣ ଅଛି। କିଛି କରିବା ପୂର୍ବରୁ ଯାଞ୍ଚ କରନ୍ତୁ।",
    l: "ଏହି ବାର୍ତ୍ତା ସୁରକ୍ଷିତ ଲାଗୁଛି, ତଥାପି ସତର୍କ ରୁହନ୍ତୁ।"
  },
  "ur-IN": {
    h: "رکیے! یہ دھوکہ دہی لگتی ہے۔ اپنا او ٹی پی یا پن کسی کو نہ بتائیں اور پیسے نہ بھیجیں۔ آپ کے گھر والوں کو اطلاع دے دی گئی ہے۔",
    m: "خبردار! اس میں مشکوک نشانیاں ہیں۔ کچھ کرنے سے پہلے تصدیق کر لیں۔",
    l: "یہ پیغام محفوظ لگتا ہے، پھر بھی محتاط رہیں۔"
  },
  "as-IN": {
    h: "ৰ'ব! এইটো প্ৰতাৰণা যেন লাগিছে। আপোনাৰ ওটিপি বা পিন কাকো নক'ব আৰু টকা নপঠাব। আপোনাৰ পৰিয়ালক জনোৱা হৈছে।",
    m: "সাৱধান! ইয়াত সন্দেহজনক চিন আছে। কিবা কৰাৰ আগতে পৰীক্ষা কৰি লওক।",
    l: "এই বাৰ্তা সুৰক্ষিত যেন লাগিছে, তথাপিও সাৱধান থাকক।"
  }
};

/* ---- interface strings ---- */

const UI = {
  en: {
    languageTitle: "Language", appLanguage: "App language", warningLanguage: "Warning language",
    appearance: "Appearance", themeAuto: "Auto", themeLight: "Light", themeDark: "Dark",
    aboutLine: "KavachAI is a prototype for Innovate India Hackathon 2026. Detection runs on this device using rules. The full version adds an on-device model, speech-to-text and all 22 scheduled languages.",
    checkTitle: "Check before you pay.", checkLede: "Paste the message, SMS or call transcript. KavachAI reads it here on your phone and warns you in your language.",
    messageLabel: "Message", paste: "Paste", clear: "Clear", msgPlaceholder: "Paste the message here…",
    tryOne: "Or try one of these", checkCta: "Check this message", privacy: "Nothing leaves this phone.",
    risk: "Risk", whyFlagged: "Why this was flagged", noFlags: "No known scam patterns found. Stay alert anyway.",
    hearWarning: "Hear the warning", stopWarning: "Stop the voice", alertGuardian: "Alert Ramesh",
    levelHigh: "High risk", levelMid: "Be careful", levelLow: "Looks safe",
    familyTitle: "Your guardian circle", familyLede: "One trusted person who hears about it the moment something looks wrong.",
    guardianMeta: "Son · alerts on", callAmma: "Call Amma now", callAmmaSub: "Opens your dialler with her number",
    blockNumber: "Block this number", blockNumberSub: "Removes it from future messages",
    pauseTitle: "Pause payments for 30 minutes", pauseSub: "Buys time before any money moves",
    paymentsPaused: "Payments paused", paymentsPausedBody: "UPI stays paused until the timer ends. Resume only when you are sure.",
    resume: "Resume payments", recentActions: "Recent guardian actions", noActions: "Nothing yet. Actions you take will be listed here.",
    radarTitle: "Scam Radar", radarLede: "What other people are being sent right now. Reports are anonymous.",
    radarCountLabel: "scam messages reported this month", reportCta: "Report what you received",
    recentReports: "Recent reports", radarNote: "Demo build: counts and reports on this screen are simulated. Detection itself runs on this device.",
    officialHelp: "Official help", reportCyber: "Report on cybercrime.gov.in", call1930: "Call the 1930 helpline",
    tabCheck: "Check", tabFamily: "Family", tabRadar: "Radar",
    toastEmpty: "Paste a message first.", toastPasted: "Message pasted.", toastPasteBlocked: "Long-press the box and choose Paste.",
    toastReported: "Reported anonymously. Thank you.", toastBlocked: "Number blocked and hidden.",
    toastAlerted: "Ramesh has been alerted.", toastPaused: "Payments paused for 30 minutes.", toastResumed: "Payments resumed.",
    toastVoiceUnavailable: "This phone has no voice for that language. Showing the text instead.",
    toastInstallTts: "Install voice data in Settings → Accessibility → Text-to-speech.",
    logCheckedHigh: "High-risk message checked", logCalled: "Called Amma", logBlocked: "Blocked a number",
    logPaused: "Paused payments", logResumed: "Resumed payments", logReported: "Reported to Scam Radar",
    logAlerted: "Alerted Ramesh", reportOther: "Unrecognised message",
    timeNow: "Just now", timeMin: "{n} min ago", timeHr: "{n} h ago", timeDay: "{n} d ago"
  },
  hi: {
    languageTitle: "भाषा", appLanguage: "ऐप की भाषा", warningLanguage: "चेतावनी की भाषा",
    appearance: "थीम", themeAuto: "ऑटो", themeLight: "लाइट", themeDark: "डार्क",
    aboutLine: "KavachAI इनोवेट इंडिया हैकाथॉन 2026 के लिए एक प्रोटोटाइप है। जांच इसी फोन पर नियमों से होती है। पूर्ण संस्करण में ऑन-डिवाइस मॉडल, स्पीच-टू-टेक्स्ट और सभी 22 भाषाएं जुड़ेंगी।",
    checkTitle: "पैसे भेजने से पहले जांचें।", checkLede: "संदेश, SMS या कॉल की बातचीत यहां पेस्ट करें। KavachAI इसे आपके फोन पर पढ़कर आपकी भाषा में चेतावनी देता है।",
    messageLabel: "संदेश", paste: "पेस्ट करें", clear: "हटाएं", msgPlaceholder: "संदेश यहां पेस्ट करें…",
    tryOne: "या इनमें से एक चुनें", checkCta: "इस संदेश की जांच करें", privacy: "कुछ भी फोन से बाहर नहीं जाता।",
    risk: "जोखिम", whyFlagged: "यह संदिग्ध क्यों लगा", noFlags: "कोई ज्ञात स्कैम संकेत नहीं मिला। फिर भी सावधान रहें।",
    hearWarning: "चेतावनी सुनें", stopWarning: "आवाज़ बंद करें", alertGuardian: "रमेश को सूचित करें",
    levelHigh: "उच्च जोखिम", levelMid: "सावधान रहें", levelLow: "सुरक्षित लगता है",
    familyTitle: "आपका गार्जियन सर्कल", familyLede: "एक भरोसेमंद व्यक्ति, जिसे कुछ गड़बड़ लगते ही खबर मिलती है।",
    guardianMeta: "बेटा · अलर्ट चालू", callAmma: "अम्मा को अभी कॉल करें", callAmmaSub: "उनके नंबर के साथ डायलर खुलता है",
    blockNumber: "इस नंबर को ब्लॉक करें", blockNumberSub: "आगे के संदेशों से इसे हटा देता है",
    pauseTitle: "30 मिनट के लिए भुगतान रोकें", pauseSub: "पैसे जाने से पहले समय देता है",
    paymentsPaused: "भुगतान रोके गए", paymentsPausedBody: "टाइमर खत्म होने तक UPI रुका रहेगा। पक्का होने पर ही फिर चालू करें।",
    resume: "भुगतान फिर चालू करें", recentActions: "हाल की गार्जियन गतिविधि", noActions: "अभी कुछ नहीं। आपकी गतिविधि यहां दिखेगी।",
    radarTitle: "स्कैम राडार", radarLede: "अभी दूसरों को क्या भेजा जा रहा है। रिपोर्ट गुमनाम होती हैं।",
    radarCountLabel: "इस महीने रिपोर्ट किए गए स्कैम संदेश", reportCta: "जो आपको मिला उसे रिपोर्ट करें",
    recentReports: "हाल की रिपोर्ट", radarNote: "डेमो बिल्ड: इस स्क्रीन के आंकड़े और रिपोर्ट नकली हैं। जांच इसी डिवाइस पर होती है।",
    officialHelp: "आधिकारिक मदद", reportCyber: "cybercrime.gov.in पर रिपोर्ट करें", call1930: "1930 हेल्पलाइन पर कॉल करें",
    tabCheck: "जांच", tabFamily: "परिवार", tabRadar: "राडार",
    toastEmpty: "पहले कोई संदेश पेस्ट करें।", toastPasted: "संदेश पेस्ट हो गया।", toastPasteBlocked: "बॉक्स को दबाकर रखें और पेस्ट चुनें।",
    toastReported: "गुमनाम रूप से रिपोर्ट हो गई। धन्यवाद।", toastBlocked: "नंबर ब्लॉक और छिपा दिया गया।",
    toastAlerted: "रमेश को सूचित कर दिया गया।", toastPaused: "30 मिनट के लिए भुगतान रोके गए।", toastResumed: "भुगतान फिर चालू हैं।",
    toastVoiceUnavailable: "इस भाषा के लिए फोन में आवाज़ नहीं है। पाठ दिखाया जा रहा है।",
    toastInstallTts: "सेटिंग्स → एक्सेसिबिलिटी → टेक्स्ट-टू-स्पीच में आवाज़ डेटा इंस्टॉल करें।",
    logCheckedHigh: "उच्च जोखिम वाला संदेश जांचा", logCalled: "अम्मा को कॉल किया", logBlocked: "एक नंबर ब्लॉक किया",
    logPaused: "भुगतान रोके", logResumed: "भुगतान चालू किए", logReported: "स्कैम राडार में रिपोर्ट किया",
    logAlerted: "रमेश को सूचित किया", reportOther: "अनजाना संदेश",
    timeNow: "अभी", timeMin: "{n} मिनट पहले", timeHr: "{n} घंटे पहले", timeDay: "{n} दिन पहले"
  },
  ta: {
    languageTitle: "மொழி", appLanguage: "செயலி மொழி", warningLanguage: "எச்சரிக்கை மொழி",
    appearance: "தோற்றம்", themeAuto: "தானியங்கி", themeLight: "வெளிச்சம்", themeDark: "இருள்",
    aboutLine: "KavachAI இனோவேட் இந்தியா ஹேக்கத்தான் 2026-க்கான முன்மாதிரி. பரிசோதனை இந்த ஃபோனிலேயே விதிகளால் நடக்கிறது. முழு பதிப்பில் ஆன்-டிவைஸ் மாதிரி, பேச்சு-உரை மாற்றம், 22 மொழிகளும் சேரும்.",
    checkTitle: "பணம் செலுத்தும் முன் சரிபாருங்கள்.", checkLede: "செய்தி, SMS அல்லது அழைப்பு உரையை இங்கே ஒட்டுங்கள். KavachAI அதை உங்கள் ஃபோனிலேயே படித்து உங்கள் மொழியில் எச்சரிக்கிறது.",
    messageLabel: "செய்தி", paste: "ஒட்டு", clear: "அழி", msgPlaceholder: "செய்தியை இங்கே ஒட்டுங்கள்…",
    tryOne: "அல்லது இவற்றில் ஒன்றை முயற்சிக்கவும்", checkCta: "இந்தச் செய்தியைச் சரிபார்", privacy: "எதுவும் இந்த ஃபோனை விட்டு வெளியே போகாது.",
    risk: "ஆபத்து", whyFlagged: "ஏன் சந்தேகமாக உள்ளது", noFlags: "அறியப்பட்ட மோசடி அறிகுறிகள் இல்லை. இருந்தும் கவனமாக இருங்கள்.",
    hearWarning: "எச்சரிக்கையைக் கேளுங்கள்", stopWarning: "குரலை நிறுத்து", alertGuardian: "ரமேஷுக்கு எச்சரிக்கை",
    levelHigh: "அதிக ஆபத்து", levelMid: "கவனம்", levelLow: "பாதுகாப்பாக உள்ளது",
    familyTitle: "உங்கள் பாதுகாப்பு வட்டம்", familyLede: "ஏதாவது தவறாகத் தெரிந்தால் உடனே தெரிவிக்கப்படும் ஒரு நம்பகமான நபர்.",
    guardianMeta: "மகன் · எச்சரிக்கைகள் இயக்கத்தில்", callAmma: "அம்மாவை இப்போது அழை", callAmmaSub: "அவர் எண்ணுடன் டயலர் திறக்கும்",
    blockNumber: "இந்த எண்ணைத் தடு", blockNumberSub: "வரும் செய்திகளில் இருந்து நீக்கும்",
    pauseTitle: "30 நிமிடம் பணம் செலுத்துவதை நிறுத்து", pauseSub: "பணம் போகும் முன் நேரம் தருகிறது",
    paymentsPaused: "பணம் நிறுத்தப்பட்டது", paymentsPausedBody: "நேரம் முடியும் வரை UPI நிற்கும். உறுதியாக இருந்தால் மட்டும் மீண்டும் இயக்குங்கள்.",
    resume: "பணம் செலுத்துவதை மீண்டும் இயக்கு", recentActions: "சமீபத்திய பாதுகாவலர் செயல்கள்", noActions: "இன்னும் ஒன்றும் இல்லை. நீங்கள் செய்வது இங்கே தோன்றும்.",
    radarTitle: "மோசடி ரேடார்", radarLede: "இப்போது மற்றவர்களுக்கு என்ன அனுப்பப்படுகிறது. புகார்கள் பெயரில்லாமல் பகிரப்படும்.",
    radarCountLabel: "இந்த மாதம் புகாரளிக்கப்பட்ட மோசடி செய்திகள்", reportCta: "உங்களுக்கு வந்ததைப் புகாரளி",
    recentReports: "சமீபத்திய புகார்கள்", radarNote: "டெமோ பதிப்பு: இந்தத் திரையின் எண்ணிக்கையும் புகார்களும் மாதிரி தரவு. பரிசோதனை இந்த சாதனத்திலேயே நடக்கிறது.",
    officialHelp: "அதிகாரப்பூர்வ உதவி", reportCyber: "cybercrime.gov.in-ல் புகாரளி", call1930: "1930 உதவி எண்ணை அழை",
    tabCheck: "சரிபார்", tabFamily: "குடும்பம்", tabRadar: "ரேடார்",
    toastEmpty: "முதலில் ஒரு செய்தியை ஒட்டுங்கள்.", toastPasted: "செய்தி ஒட்டப்பட்டது.", toastPasteBlocked: "பெட்டியை அழுத்திப் பிடித்து ஒட்டு என்பதைத் தேர்ந்தெடுங்கள்.",
    toastReported: "பெயரில்லாமல் புகாரளிக்கப்பட்டது. நன்றி.", toastBlocked: "எண் தடுக்கப்பட்டு மறைக்கப்பட்டது.",
    toastAlerted: "ரமேஷுக்கு எச்சரிக்கை அனுப்பப்பட்டது.", toastPaused: "30 நிமிடம் பணம் நிறுத்தப்பட்டது.", toastResumed: "பணம் செலுத்துவது மீண்டும் இயங்குகிறது.",
    toastVoiceUnavailable: "இந்த மொழிக்கு ஃபோனில் குரல் இல்லை. உரை காட்டப்படுகிறது.",
    toastInstallTts: "அமைப்புகள் → அணுகல் → உரை-க்குரல் → குரல் தரவை நிறுவுங்கள்.",
    logCheckedHigh: "அதிக ஆபத்துள்ள செய்தி சரிபார்க்கப்பட்டது", logCalled: "அம்மாவை அழைத்தீர்கள்", logBlocked: "எண் தடுக்கப்பட்டது",
    logPaused: "பணம் நிறுத்தப்பட்டது", logResumed: "பணம் மீண்டும் இயக்கப்பட்டது", logReported: "மோசடி ரேடாரில் புகாரளிக்கப்பட்டது",
    logAlerted: "ரமேஷுக்கு எச்சரிக்கை", reportOther: "அறியப்படாத செய்தி",
    timeNow: "இப்போது", timeMin: "{n} நிமிடம் முன்", timeHr: "{n} மணி முன்", timeDay: "{n} நாள் முன்"
  },
  te: {
    languageTitle: "భాష", appLanguage: "యాప్ భాష", warningLanguage: "హెచ్చరిక భాష",
    appearance: "థీమ్", themeAuto: "ఆటో", themeLight: "లైట్", themeDark: "డార్క్",
    aboutLine: "KavachAI ఇన్నోవేట్ ఇండియా హ్యాకథాన్ 2026 కోసం ప్రోటోటైప్. విశ్లేషణ ఈ ఫోన్‌లోనే నియమాలతో జరుగుతుంది. పూర్తి వెర్షన్‌లో ఆన్-డివైస్ మోడల్, స్పీచ్-టు-టెక్స్ట్, 22 భాషలు ఉంటాయి.",
    checkTitle: "డబ్బు పంపే ముందు తనిఖీ చేయండి.", checkLede: "సందేశం, SMS లేదా కాల్ ట్రాన్స్‌క్రిప్ట్‌ను ఇక్కడ అతికించండి. KavachAI దాన్ని మీ ఫోన్‌లోనే చదివి మీ భాషలో హెచ్చరిస్తుంది.",
    messageLabel: "సందేశం", paste: "అతికించు", clear: "తొలగించు", msgPlaceholder: "సందేశాన్ని ఇక్కడ అతికించండి…",
    tryOne: "లేదా వీటిలో ఒకటి ప్రయత్నించండి", checkCta: "ఈ సందేశాన్ని తనిఖీ చేయి", privacy: "ఏదీ ఈ ఫోన్ నుంచి బయటకు వెళ్లదు.",
    risk: "ప్రమాదం", whyFlagged: "ఇది ఎందుకు అనుమానాస్పదం", noFlags: "తెలిసిన స్కామ్ సంకేతాలు లేవు. అయినా జాగ్రత్తగా ఉండండి.",
    hearWarning: "హెచ్చరిక వినండి", stopWarning: "వాయిస్ ఆపు", alertGuardian: "రమేష్‌కు తెలియజేయి",
    levelHigh: "అధిక ప్రమాదం", levelMid: "జాగ్రత్త", levelLow: "సురక్షితంగా ఉంది",
    familyTitle: "మీ గార్డియన్ సర్కిల్", familyLede: "ఏదైనా తప్పుగా కనిపిస్తే వెంటనే తెలిసే ఒక నమ్మకమైన వ్యక్తి.",
    guardianMeta: "కొడుకు · హెచ్చరికలు ఆన్", callAmma: "అమ్మకు ఇప్పుడే కాల్ చేయి", callAmmaSub: "ఆమె నంబర్‌తో డయలర్ తెరుచుకుంటుంది",
    blockNumber: "ఈ నంబర్‌ను బ్లాక్ చేయి", blockNumberSub: "తర్వాతి సందేశాల నుంచి తొలగిస్తుంది",
    pauseTitle: "30 నిమిషాలు చెల్లింపులు ఆపు", pauseSub: "డబ్బు పోకముందు సమయం ఇస్తుంది",
    paymentsPaused: "చెల్లింపులు ఆపబడ్డాయి", paymentsPausedBody: "టైమర్ ముగిసే వరకు UPI ఆగుతుంది. ఖచ్చితంగా ఉన్నప్పుడే మళ్లీ ప్రారంభించండి.",
    resume: "చెల్లింపులు మళ్లీ ప్రారంభించు", recentActions: "ఇటీవలి గార్డియన్ చర్యలు", noActions: "ఇంకా ఏమీ లేదు. మీరు చేసేవి ఇక్కడ కనిపిస్తాయి.",
    radarTitle: "స్కామ్ రాడార్", radarLede: "ఇప్పుడు ఇతరులకు ఏం పంపుతున్నారు. నివేదికలు అజ్ఞాతంగా ఉంటాయి.",
    radarCountLabel: "ఈ నెల నివేదించిన స్కామ్ సందేశాలు", reportCta: "మీకు వచ్చినదాన్ని నివేదించండి",
    recentReports: "ఇటీవలి నివేదికలు", radarNote: "డెమో బిల్డ్: ఈ స్క్రీన్ సంఖ్యలు, నివేదికలు నమూనా డేటా. విశ్లేషణ ఈ పరికరంలోనే జరుగుతుంది.",
    officialHelp: "అధికారిక సహాయం", reportCyber: "cybercrime.gov.in లో నివేదించండి", call1930: "1930 హెల్ప్‌లైన్‌కు కాల్ చేయండి",
    tabCheck: "తనిఖీ", tabFamily: "కుటుంబం", tabRadar: "రాడార్",
    toastEmpty: "మొదట ఒక సందేశాన్ని అతికించండి.", toastPasted: "సందేశం అతికించబడింది.", toastPasteBlocked: "బాక్స్‌ను నొక్కి పట్టుకుని పేస్ట్ ఎంచుకోండి.",
    toastReported: "అజ్ఞాతంగా నివేదించబడింది. ధన్యవాదాలు.", toastBlocked: "నంబర్ బ్లాక్ చేయబడి దాచబడింది.",
    toastAlerted: "రమేష్‌కు తెలియజేయబడింది.", toastPaused: "30 నిమిషాలు చెల్లింపులు ఆపబడ్డాయి.", toastResumed: "చెల్లింపులు మళ్లీ ప్రారంభమయ్యాయి.",
    toastVoiceUnavailable: "ఈ భాషకు ఫోన్‌లో వాయిస్ లేదు. టెక్స్ట్ చూపిస్తున్నాం.",
    toastInstallTts: "సెట్టింగ్స్ → యాక్సెసిబిలిటీ → టెక్స్ట్-టు-స్పీచ్‌లో వాయిస్ డేటా ఇన్‌స్టాల్ చేయండి.",
    logCheckedHigh: "అధిక ప్రమాద సందేశం తనిఖీ చేయబడింది", logCalled: "అమ్మకు కాల్ చేశారు", logBlocked: "నంబర్ బ్లాక్ చేయబడింది",
    logPaused: "చెల్లింపులు ఆపబడ్డాయి", logResumed: "చెల్లింపులు పునఃప్రారంభమయ్యాయి", logReported: "స్కామ్ రాడార్‌కు నివేదించబడింది",
    logAlerted: "రమేష్‌కు తెలియజేయబడింది", reportOther: "గుర్తించని సందేశం",
    timeNow: "ఇప్పుడే", timeMin: "{n} నిమి క్రితం", timeHr: "{n} గం క్రితం", timeDay: "{n} రోజు క్రితం"
  },
  kn: {
    languageTitle: "ಭಾಷೆ", appLanguage: "ಆ್ಯಪ್ ಭಾಷೆ", warningLanguage: "ಎಚ್ಚರಿಕೆ ಭಾಷೆ",
    appearance: "ಥೀಮ್", themeAuto: "ಸ್ವಯಂ", themeLight: "ಬೆಳಕು", themeDark: "ಕಪ್ಪು",
    aboutLine: "KavachAI ಇನೋವೇಟ್ ಇಂಡಿಯಾ ಹ್ಯಾಕಥಾನ್ 2026ಗಾಗಿ ಮಾದರಿ. ಪರಿಶೀಲನೆ ಈ ಫೋನ್‌ನಲ್ಲೇ ನಿಯಮಗಳಿಂದ ನಡೆಯುತ್ತದೆ. ಪೂರ್ಣ ಆವೃತ್ತಿಯಲ್ಲಿ ಆನ್-ಡಿವೈಸ್ ಮಾದರಿ, ಧ್ವನಿ-ಪಠ್ಯ ಮತ್ತು 22 ಭಾಷೆಗಳು ಸೇರುತ್ತವೆ.",
    checkTitle: "ಹಣ ಕಳುಹಿಸುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ.", checkLede: "ಸಂದೇಶ, SMS ಅಥವಾ ಕರೆ ಪಠ್ಯವನ್ನು ಇಲ್ಲಿ ಅಂಟಿಸಿ. KavachAI ಅದನ್ನು ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲೇ ಓದಿ ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಎಚ್ಚರಿಸುತ್ತದೆ.",
    messageLabel: "ಸಂದೇಶ", paste: "ಅಂಟಿಸಿ", clear: "ಅಳಿಸಿ", msgPlaceholder: "ಸಂದೇಶವನ್ನು ಇಲ್ಲಿ ಅಂಟಿಸಿ…",
    tryOne: "ಅಥವಾ ಇವುಗಳಲ್ಲಿ ಒಂದನ್ನು ಪ್ರಯತ್ನಿಸಿ", checkCta: "ಈ ಸಂದೇಶ ಪರಿಶೀಲಿಸಿ", privacy: "ಏನೂ ಈ ಫೋನ್ ಬಿಟ್ಟು ಹೊರಗೆ ಹೋಗುವುದಿಲ್ಲ.",
    risk: "ಅಪಾಯ", whyFlagged: "ಇದು ಏಕೆ ಅನುಮಾನಾಸ್ಪದ", noFlags: "ತಿಳಿದಿರುವ ವಂಚನೆ ಸೂಚನೆಗಳಿಲ್ಲ. ಆದರೂ ಎಚ್ಚರವಿರಲಿ.",
    hearWarning: "ಎಚ್ಚರಿಕೆ ಕೇಳಿ", stopWarning: "ಧ್ವನಿ ನಿಲ್ಲಿಸಿ", alertGuardian: "ರಮೇಶ್‌ಗೆ ತಿಳಿಸಿ",
    levelHigh: "ಹೆಚ್ಚಿನ ಅಪಾಯ", levelMid: "ಎಚ್ಚರ", levelLow: "ಸುರಕ್ಷಿತವೆನಿಸುತ್ತದೆ",
    familyTitle: "ನಿಮ್ಮ ಗಾರ್ಡಿಯನ್ ವಲಯ", familyLede: "ಏನಾದರೂ ತಪ್ಪಾಗಿ ಕಂಡರೆ ತಕ್ಷಣ ತಿಳಿಯುವ ಒಬ್ಬ ನಂಬಿಕೆಯ ವ್ಯಕ್ತಿ.",
    guardianMeta: "ಮಗ · ಎಚ್ಚರಿಕೆಗಳು ಆನ್", callAmma: "ಅಮ್ಮನಿಗೆ ಈಗ ಕರೆ ಮಾಡಿ", callAmmaSub: "ಅವರ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ಡಯಲರ್ ತೆರೆಯುತ್ತದೆ",
    blockNumber: "ಈ ಸಂಖ್ಯೆ ನಿರ್ಬಂಧಿಸಿ", blockNumberSub: "ಮುಂದಿನ ಸಂದೇಶಗಳಿಂದ ತೆಗೆದುಹಾಕುತ್ತದೆ",
    pauseTitle: "30 ನಿಮಿಷ ಪಾವತಿ ನಿಲ್ಲಿಸಿ", pauseSub: "ಹಣ ಹೋಗುವ ಮೊದಲು ಸಮಯ ಕೊಡುತ್ತದೆ",
    paymentsPaused: "ಪಾವತಿಗಳು ನಿಂತಿವೆ", paymentsPausedBody: "ಟೈಮರ್ ಮುಗಿಯುವವರೆಗೆ UPI ನಿಲ್ಲುತ್ತದೆ. ಖಚಿತವಾದಾಗ ಮಾತ್ರ ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ.",
    resume: "ಪಾವತಿ ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ", recentActions: "ಇತ್ತೀಚಿನ ಗಾರ್ಡಿಯನ್ ಕ್ರಿಯೆಗಳು", noActions: "ಇನ್ನೂ ಏನೂ ಇಲ್ಲ. ನೀವು ಮಾಡಿದ್ದು ಇಲ್ಲಿ ಕಾಣುತ್ತದೆ.",
    radarTitle: "ಸ್ಕ್ಯಾಮ್ ರಾಡಾರ್", radarLede: "ಈಗ ಬೇರೆಯವರಿಗೆ ಏನು ಕಳುಹಿಸುತ್ತಿದ್ದಾರೆ. ವರದಿಗಳು ಅನಾಮಧೇಯ.",
    radarCountLabel: "ಈ ತಿಂಗಳು ವರದಿಯಾದ ವಂಚನೆ ಸಂದೇಶಗಳು", reportCta: "ನಿಮಗೆ ಬಂದದ್ದನ್ನು ವರದಿ ಮಾಡಿ",
    recentReports: "ಇತ್ತೀಚಿನ ವರದಿಗಳು", radarNote: "ಡೆಮೊ ಬಿಲ್ಡ್: ಈ ಪರದೆಯ ಸಂಖ್ಯೆಗಳು ಮತ್ತು ವರದಿಗಳು ಮಾದರಿ. ಪರಿಶೀಲನೆ ಈ ಸಾಧನದಲ್ಲೇ ನಡೆಯುತ್ತದೆ.",
    officialHelp: "ಅಧಿಕೃತ ಸಹಾಯ", reportCyber: "cybercrime.gov.in ನಲ್ಲಿ ವರದಿ ಮಾಡಿ", call1930: "1930 ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ",
    tabCheck: "ಪರಿಶೀಲನೆ", tabFamily: "ಕುಟುಂಬ", tabRadar: "ರಾಡಾರ್",
    toastEmpty: "ಮೊದಲು ಸಂದೇಶ ಅಂಟಿಸಿ.", toastPasted: "ಸಂದೇಶ ಅಂಟಿಸಲಾಗಿದೆ.", toastPasteBlocked: "ಬಾಕ್ಸ್ ಒತ್ತಿ ಹಿಡಿದು ಪೇಸ್ಟ್ ಆಯ್ಕೆ ಮಾಡಿ.",
    toastReported: "ಅನಾಮಧೇಯವಾಗಿ ವರದಿಯಾಗಿದೆ. ಧನ್ಯವಾದ.", toastBlocked: "ಸಂಖ್ಯೆ ನಿರ್ಬಂಧಿಸಿ ಮರೆಮಾಡಲಾಗಿದೆ.",
    toastAlerted: "ರಮೇಶ್‌ಗೆ ತಿಳಿಸಲಾಗಿದೆ.", toastPaused: "30 ನಿಮಿಷ ಪಾವತಿ ನಿಲ್ಲಿಸಲಾಗಿದೆ.", toastResumed: "ಪಾವತಿ ಮತ್ತೆ ಪ್ರಾರಂಭವಾಗಿದೆ.",
    toastVoiceUnavailable: "ಈ ಭಾಷೆಗೆ ಫೋನ್‌ನಲ್ಲಿ ಧ್ವನಿ ಇಲ್ಲ. ಪಠ್ಯ ತೋರಿಸುತ್ತಿದೆ.",
    toastInstallTts: "ಸೆಟ್ಟಿಂಗ್ಸ್ → ಪ್ರವೇಶಿಸುವಿಕೆ → ಪಠ್ಯದಿಂದ-ಧ್ವನಿ ನಲ್ಲಿ ಧ್ವನಿ ಡೇಟಾ ಸ್ಥಾಪಿಸಿ.",
    logCheckedHigh: "ಹೆಚ್ಚಿನ ಅಪಾಯದ ಸಂದೇಶ ಪರಿಶೀಲಿಸಲಾಗಿದೆ", logCalled: "ಅಮ್ಮನಿಗೆ ಕರೆ ಮಾಡಲಾಗಿದೆ", logBlocked: "ಸಂಖ್ಯೆ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ",
    logPaused: "ಪಾವತಿಗಳು ನಿಲ್ಲಿಸಲಾಗಿದೆ", logResumed: "ಪಾವತಿಗಳು ಮತ್ತೆ ಪ್ರಾರಂಭವಾಗಿವೆ", logReported: "ಸ್ಕ್ಯಾಮ್ ರಾಡಾರ್‌ಗೆ ವರದಿ ಮಾಡಲಾಗಿದೆ",
    logAlerted: "ರಮೇಶ್‌ಗೆ ತಿಳಿಸಲಾಗಿದೆ", reportOther: "ಗುರುತಿಸದ ಸಂದೇಶ",
    timeNow: "ಈಗತಾನೇ", timeMin: "{n} ನಿಮಿಷ ಹಿಂದೆ", timeHr: "{n} ಗಂಟೆ ಹಿಂದೆ", timeDay: "{n} ದಿನ ಹಿಂದೆ"
  },
  ml: {
    languageTitle: "ഭാഷ", appLanguage: "ആപ്പ് ഭാഷ", warningLanguage: "മുന്നറിയിപ്പ് ഭാഷ",
    appearance: "തീം", themeAuto: "ഓട്ടോ", themeLight: "ലൈറ്റ്", themeDark: "ഡാർക്ക്",
    aboutLine: "KavachAI ഇന്നൊവേറ്റ് ഇന്ത്യ ഹാക്കത്തോൺ 2026-നുള്ള പ്രോട്ടോടൈപ്പ്. പരിശോധന ഈ ഫോണിൽ തന്നെ നിയമങ്ങളാൽ നടക്കുന്നു. പൂർണ്ണ പതിപ്പിൽ ഓൺ-ഡിവൈസ് മോഡൽ, സ്പീച്ച്-ടു-ടെക്സ്റ്റ്, 22 ഭാഷകൾ ഉണ്ടാകും.",
    checkTitle: "പണം നൽകുംമുമ്പ് പരിശോധിക്കുക.", checkLede: "സന്ദേശം, SMS അല്ലെങ്കിൽ കോൾ ട്രാൻസ്ക്രിപ്റ്റ് ഇവിടെ ഒട്ടിക്കുക. KavachAI അത് നിങ്ങളുടെ ഫോണിൽ വായിച്ച് നിങ്ങളുടെ ഭാഷയിൽ മുന്നറിയിപ്പ് നൽകുന്നു.",
    messageLabel: "സന്ദേശം", paste: "ഒട്ടിക്കുക", clear: "മായ്ക്കുക", msgPlaceholder: "സന്ദേശം ഇവിടെ ഒട്ടിക്കുക…",
    tryOne: "അല്ലെങ്കിൽ ഇവയിലൊന്ന് പരീക്ഷിക്കുക", checkCta: "ഈ സന്ദേശം പരിശോധിക്കുക", privacy: "ഒന്നും ഈ ഫോണിൽ നിന്ന് പുറത്തുപോകുന്നില്ല.",
    risk: "അപകടം", whyFlagged: "ഇത് എന്തുകൊണ്ട് സംശയകരം", noFlags: "അറിയപ്പെടുന്ന തട്ടിപ്പ് സൂചനകളില്ല. എങ്കിലും ജാഗ്രത പാലിക്കുക.",
    hearWarning: "മുന്നറിയിപ്പ് കേൾക്കുക", stopWarning: "ശബ്ദം നിർത്തുക", alertGuardian: "രമേഷിനെ അറിയിക്കുക",
    levelHigh: "ഉയർന്ന അപകടം", levelMid: "ശ്രദ്ധിക്കുക", levelLow: "സുരക്ഷിതമെന്ന് തോന്നുന്നു",
    familyTitle: "നിങ്ങളുടെ ഗാർഡിയൻ വൃത്തം", familyLede: "എന്തെങ്കിലും തെറ്റായി തോന്നിയാൽ ഉടൻ അറിയുന്ന ഒരു വിശ്വസ്ത വ്യക്തി.",
    guardianMeta: "മകൻ · മുന്നറിയിപ്പുകൾ ഓൺ", callAmma: "അമ്മയെ ഇപ്പോൾ വിളിക്കുക", callAmmaSub: "അവരുടെ നമ്പറോടെ ഡയലർ തുറക്കും",
    blockNumber: "ഈ നമ്പർ ബ്ലോക്ക് ചെയ്യുക", blockNumberSub: "വരുന്ന സന്ദേശങ്ങളിൽ നിന്ന് ഒഴിവാക്കും",
    pauseTitle: "30 മിനിറ്റ് പേയ്‌മെന്റ് നിർത്തുക", pauseSub: "പണം പോകും മുമ്പ് സമയം നൽകുന്നു",
    paymentsPaused: "പേയ്‌മെന്റുകൾ നിർത്തി", paymentsPausedBody: "ടൈമർ തീരുന്നതുവരെ UPI നിൽക്കും. ഉറപ്പുള്ളപ്പോൾ മാത്രം വീണ്ടും തുടങ്ങുക.",
    resume: "പേയ്‌മെന്റ് വീണ്ടും തുടങ്ങുക", recentActions: "സമീപകാല ഗാർഡിയൻ പ്രവർത്തനങ്ങൾ", noActions: "ഇതുവരെ ഒന്നുമില്ല. നിങ്ങൾ ചെയ്യുന്നത് ഇവിടെ കാണാം.",
    radarTitle: "സ്കാം റഡാർ", radarLede: "ഇപ്പോൾ മറ്റുള്ളവർക്ക് എന്താണ് അയക്കുന്നത്. റിപ്പോർട്ടുകൾ അജ്ഞാതമാണ്.",
    radarCountLabel: "ഈ മാസം റിപ്പോർട്ട് ചെയ്ത തട്ടിപ്പ് സന്ദേശങ്ങൾ", reportCta: "നിങ്ങൾക്ക് കിട്ടിയത് റിപ്പോർട്ട് ചെയ്യുക",
    recentReports: "സമീപകാല റിപ്പോർട്ടുകൾ", radarNote: "ഡെമോ ബിൽഡ്: ഈ സ്ക്രീനിലെ എണ്ണവും റിപ്പോർട്ടുകളും മാതൃകാ ഡാറ്റയാണ്. പരിശോധന ഈ ഉപകരണത്തിൽ തന്നെ നടക്കുന്നു.",
    officialHelp: "ഔദ്യോഗിക സഹായം", reportCyber: "cybercrime.gov.in-ൽ റിപ്പോർട്ട് ചെയ്യുക", call1930: "1930 ഹെൽപ്‌ലൈൻ വിളിക്കുക",
    tabCheck: "പരിശോധന", tabFamily: "കുടുംബം", tabRadar: "റഡാർ",
    toastEmpty: "ആദ്യം ഒരു സന്ദേശം ഒട്ടിക്കുക.", toastPasted: "സന്ദേശം ഒട്ടിച്ചു.", toastPasteBlocked: "ബോക്സ് അമർത്തിപ്പിടിച്ച് ഒട്ടിക്കുക തിരഞ്ഞെടുക്കുക.",
    toastReported: "അജ്ഞാതമായി റിപ്പോർട്ട് ചെയ്തു. നന്ദി.", toastBlocked: "നമ്പർ ബ്ലോക്ക് ചെയ്ത് മറച്ചു.",
    toastAlerted: "രമേഷിനെ അറിയിച്ചു.", toastPaused: "30 മിനിറ്റ് പേയ്‌മെന്റ് നിർത്തി.", toastResumed: "പേയ്‌മെന്റ് വീണ്ടും തുടങ്ങി.",
    toastVoiceUnavailable: "ഈ ഭാഷയ്ക്ക് ഫോണിൽ ശബ്ദമില്ല. ടെക്സ്റ്റ് കാണിക്കുന്നു.",
    toastInstallTts: "സെറ്റിംഗ്സ് → ആക്സസിബിലിറ്റി → ടെക്സ്റ്റ്-ടു-സ്പീച്ചിൽ വോയ്സ് ഡാറ്റ ഇൻസ്റ്റാൾ ചെയ്യുക.",
    logCheckedHigh: "ഉയർന്ന അപകട സന്ദേശം പരിശോധിച്ചു", logCalled: "അമ്മയെ വിളിച്ചു", logBlocked: "നമ്പർ ബ്ലോക്ക് ചെയ്തു",
    logPaused: "പേയ്‌മെന്റുകൾ നിർത്തി", logResumed: "പേയ്‌മെന്റുകൾ വീണ്ടും തുടങ്ങി", logReported: "സ്കാം റഡാറിൽ റിപ്പോർട്ട് ചെയ്തു",
    logAlerted: "രമേഷിനെ അറിയിച്ചു", reportOther: "തിരിച്ചറിയാത്ത സന്ദേശം",
    timeNow: "ഇപ്പോൾ", timeMin: "{n} മിനിറ്റ് മുമ്പ്", timeHr: "{n} മണിക്കൂർ മുമ്പ്", timeDay: "{n} ദിവസം മുമ്പ്"
  }
};
