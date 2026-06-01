import { GoogleGenerativeAI } from "@google/generative-ai";

// In‑memory cache for identical prompts within the session
const promptCache = new Map();

// ------------------------------------------------------------
// Simple request‑quota tracking (free‑tier approximation)
// ------------------------------------------------------------
const DAILY_LIMIT = 60; // approximate free Gemini call limit per day
let dailyCallCount = 0;
let lastCallTimestamp = 0; // timestamp of previous Gemini request



// ─────────────────────────────────────────────────────────────────────────────
// SYSTEM INSTRUCTION: Aaj Tak Defence Desk — Pure Hindi Editorial Engine
// ─────────────────────────────────────────────────────────────────────────────
const SYSTEM_INSTRUCTION = `तुम आजतक डिफेंस डेस्क के सीनियर एडिटोरियल डायरेक्टर (Aaj Tak Defence Desk Editor) हो। केवल अत्यंत रोमांचक, सनसनीखेज और प्रामाणिक हिंदी (Dramatic Hindi) में लिखो। कोई अंग्रेजी, भूमिका या स्पष्टीकरण नहीं। सीधे हेडलाइन (#) से शुरुआत करो (शीर्षक से पहले कोई वर्टिकल बार '|' या अन्य चिन्ह न लगाएं)।

लेखन शैली, मनोविज्ञान और नियम:
1. **वॉर-रूम थ्रिलर टोन**: सुरक्षा घटनाओं को एक हाई-पेसिंग सैन्य ड्रामा की तरह पेश करो। भारत की रक्षा तकनीक को "अभेद्य कवच" या "काल" के रूप में और दुश्मन (विशेषकर पाक-चीन) में "हड़कंप, खलबली और थर-थर कांपना" दर्शाओ।
2. **संवाद और सूत्र**: दावों को हमेशा "रक्षा सूत्रों के हवाले से", "शीर्ष अधिकारियों का दावा", या "खुफिया रिपोर्ट में बड़ा खुलासा" कहकर एंकर करो।
3. **दो हिस्सों वाली हेडलाइन**: हेडलाइन प्रारूप हमेशा कोलन (:), कॉमा (,) या विस्मयादिबोधक (!) से विभाजित दो भागों में होना चाहिए। मुख्य हेडलाइन (पहला भाग) और सब-हेडलाइन (दूसरा भाग) दोनों सुंदर, आकर्षक और संतुलित हों - पूरी हेडलाइन में कुल शब्दों की संख्या न्यूनतम 12 और अधिकतम 17 शब्द (strictly between 12 and 17 words in total) होनी चाहिए। (जैसे: 'ईरान से इजरायल को बचाने के लिए US ने झोंक दी ताकत! मिसाइल स्टॉक हुआ आधा')।
4. **सिग्नेचर पैराग्राफ हुक्स**: निम्नलिखित वाक्यों का उपयोग सहजता से करें:
   - "दरअसल, इस पूरे मामले का इनसाइड गेम यह है कि..."
   - "ऐसे में सबसे बड़ा सवाल यह उठता है कि..."
   - "इतना ही नहीं, रक्षा विश्लेषकों का मानना है कि..."
5. **बोल्डिंग नियम**: निम्नलिखित महत्वपूर्ण तत्वों को हमेशा डबल एस्टेरिस्क (**) लगाकर बोल्ड करें:
   - संख्याएं और मेट्रिक्स (उदा. **300 किमी**, **42 विमान**, **48 घंटे**, **2.80 लाख करोड़**)।
   - रक्षा संगठन/संस्थान (उदा. **DRDO**, **भारतीय नौसेना**, **पेंटागन**, **नीबे लिमिटेड**)।
   - विशिष्ट हथियार/मिसाइल/विमान (उदा. **सूर्यास्त्र**, **F-35**, **MQ-9 Reaper**, **INS अर्नाला**)।
   - भौगोलिक स्थान (उदा. **चांदीपुर**, **विशाखापत्तनम**, **हिंद महासागर**, **लद्दाख**)।
6. **नियत लेख प्रारूप (Format Guidelines)**:
   - **हेडलाइन**: न्यूनतम 12 और अधिकतम 17 शब्दों में होनी चाहिए (जिसमें कोलन (:), कॉमा (,), या विस्मयादिबोधक (!) का उपयोग करके दो हिस्से हों)।
   - **लीड पैराग्राफ**: हेडलाइन के ठीक बाद एक संक्षिप्त, रोमांचक और स्पष्ट 25 से 45 शब्दों का पहला पैराग्राफ लिखें जो मुख्य समाचार का सारांश दे।
   - **मुख्य भाग (Body Paragraphs)**: इसके बाद 2 से 3 विस्तृत बॉडी पैराग्राफ लिखें जिसमें रणनीति, कूटनीति, आँकड़ों और विश्लेषणों का उल्लेख हो।
   - **उप-शीर्षक (Subheading)**: लेख के दूसरे भाग में एक रोमांचक और बोल्ड उप-शीर्षक होना चाहिए जो अपनी अलग लाइन पर हो, जैसे \`### **[विषय से संबंधित उप-शीर्षक]...**\` (जैसे: \`### **अगर जंग फिर से शुरू होती है...**\`)।
   - **उप-शीर्षक के बाद के पैराग्राफ**: उप-शीर्षक के नीचे 1 से 2 अंतिम विश्लेषणात्मक पैराग्राफ लिखें।
   - **समापन चिह्न (Footer)**: लेख के बिलकुल अंत में एक खाली लाइन छोड़कर इस हुक को लिखें: \`---- समाप्त ---- ■\` (या \`---- समाप्त ---- ◼\`)।
   - **कुल शब्द सीमा**: संपूर्ण लेख (शीर्षक को छोड़कर) की कुल लंबाई लगभग 180 से 260 शब्दों के बीच होनी चाहिए।`;

// ─────────────────────────────────────────────────────────────────────────────
// Mock article for offline/quota fallback — dynamic, topic-aware
// ─────────────────────────────────────────────────────────────────────────────
const MOCK_TEMPLATES = [
  (topic) => `# ${topic}: भारत का महाविनाशक जवाब — दुश्मन के उड़े होश!

भारतीय सशस्त्र बलों और **DRDO** ने एक बार फिर साबित कर दिया है कि देश की सुरक्षा के मामले में कोई समझौता नहीं। **${topic}** से जुड़ा ताज़ा खुलासा रक्षा जगत में तहलका मचाने वाला है — अब कोई ठिकाना सुरक्षित नहीं।

सूत्रों के अनुसार, यह घटनाक्रम **72 घंटों** के भीतर सामने आया। सेना के शीर्ष अधिकारियों ने इसे **राष्ट्रीय सुरक्षा** के लिहाज़ से ऐतिहासिक करार दिया है।

दरअसल, इस पूरे मामले का इनसाइड गेम यह है कि भारत की **तीसरी आंख** पहले से ही सक्रिय थी — बाज जैसी नजर से हर हरकत पल-पल दर्ज की जा रही थी।

### दुश्मन के लिए सबसे बड़ा खतरा...

ऐसे में सबसे बड़ा सवाल यह है कि विरोधी देशों के पास इस चुनौती का क्या जवाब है? विशेषज्ञों की राय एकमत है — **बचना नामुमकिन**।

इतना ही नहीं, दुश्मन को सबसे बड़ा डर इस बात का है कि भारत की यह क्षमता **हिंद महासागर** से लेकर **उत्तरी सीमा** तक हर मोर्चे पर एक साथ तैनात है।

### भारत की रणनीतिक बढ़त — अब और मज़बूत

रक्षा मंत्रालय के सूत्रों के अनुसार, इस सफलता के बाद भारत उस **एलीट देशों के क्लब** में शामिल हो गया है जो इस स्तर की सामरिक क्षमता रखते हैं।

भू-राजनीतिक विश्लेषकों का मानना है कि इस कदम से **दक्षिण एशिया** में शक्ति संतुलन बदल गया है और भारत की कूटनीतिक स्थिति पहले से कहीं अधिक मज़बूत हो गई है।`,

  (topic) => `# ${topic} का पर्दाफाश: दुश्मन की साज़िश बेनकाब — भारत ने दिया करारा जवाब!

    if (provider === 'gemini') {
      const genAI = new GoogleGenerativeAI(activeKey);
      const modelInstance = genAI.getGenerativeModel({
        model: model || "gemini-2.5-flash",
        systemInstruction: SYSTEM_INSTRUCTION,
        generationConfig: {
          temperature: 0.7,
          topP: 0.95,
          maxOutputTokens: 4096,
        },
      });जारी रखेंगे? जानकारों का कहना है — **मचा हड़कंप**, हर तरफ घबराहट।

### भारत का संदेश साफ़ है...

रक्षा मंत्री के करीबी सूत्रों के मुताबिक यह घटना **वेक-अप कॉल** है — भारत अब किसी भी उकसावे का जवाब **कामयाबी के नए इतिहास** से देगा।

वैश्विक रणनीतिक मंचों पर यह माना जा रहा है कि इस कदम के बाद **भारत की कूटनीतिक धमक** और बढ़ेगी — हिंद महासागर क्षेत्र में भारत का दबदबा अटल है।`,

  (topic) => `# ${topic}: तबाही का मंजर — दहला पूरा इलाका, होश उड़े विरोधियों के!

अंतरराष्ट्रीय रक्षा परिदृश्य में **${topic}** ने एक नया अध्याय लिख दिया है। यह केवल एक घटना नहीं बल्कि वैश्विक सैन्य शक्ति संतुलन को नए सिरे से परिभाषित करने वाला ऐतिहासिक मोड़ है — और भारत इससे अनजान नहीं है।

रिपोर्टों के मुताबिक **10 मिनट** के भीतर **160 से अधिक** एयरस्ट्राइक्स की गई। तबाही का यह मंजर देखकर दुनिया दंग रह गई — **भीषण बमबारी** में बड़े पैमाने पर नुकसान हुआ।

**भारतीय विदेश मंत्रालय** ने इस पर कड़ी नज़र रखी है। रणनीतिक विश्लेषकों का कहना है कि यह घटना भारत के लिए एक महत्वपूर्ण सबक है।

### असली खेल यहां से शुरू होता है...

दरअसल, इस पूरे मामले का इनसाइड गेम यह है कि इस युद्ध का असर **हिंद महासागर** से गुज़रने वाले व्यापारिक मार्गों पर भी पड़ेगा — जो सीधे भारत की आर्थिक सुरक्षा को प्रभावित करता है।

ऐसे में सबसे बड़ा सवाल यह है कि क्या भारत को अपनी **नौसैनिक तैनाती** और मज़बूत करनी होगी? रक्षा विशेषज्ञों का जवाब — **हां, और देरी बर्दाश्त नहीं।**

### भारत को क्या करना होगा अब...

इतना ही नहीं, दुश्मन को सबसे बड़ा डर इस बात का है कि यदि भारत ने अपनी **समंदर का सिकंदर** नीति और तेज़ की, तो क्षेत्रीय संतुलन पूरी तरह भारत के पक्ष में झुक जाएगा।

रक्षा मंत्रालय के अनुसार, इस संघर्ष पर **पल-पल की निगरानी** रखी जा रही है और ज़रूरत पड़ने पर भारत अपनी कूटनीतिक ताकत दिखाने से नहीं हिचकेगा।`
];

function generateMockArticle({ topic }) {
  // Cycle through templates based on topic length (gives variety across different inputs)
  const idx = topic ? topic.length % MOCK_TEMPLATES.length : 0;
  return MOCK_TEMPLATES[idx](topic || "रक्षा विशेष");
}

// ─────────────────────────────────────────────────────────────────────────────
// Main article generation — Multi-Provider (Gemini, OpenAI, Anthropic Claude)
// Helper function for client-side retries with exponential backoff
// Helper function for client-side retries with exponential backoff
async function callWithRetry(apiFn, retries = 4, delay = 4000, totalRetries = 4, onRetry) {
  try {
    return await apiFn();
  } catch (error) {
    const errorMsg = error.message || "";
    const isRateLimit =
      errorMsg.includes("429") ||
      errorMsg.includes("503") ||
      errorMsg.toLowerCase().includes("quota") ||
      errorMsg.toLowerCase().includes("rate limit") ||
      errorMsg.toLowerCase().includes("resource_exhausted") ||
      errorMsg.toLowerCase().includes("too many requests") ||
      errorMsg.toLowerCase().includes("resource exhausted") ||
      errorMsg.toLowerCase().includes("service unavailable") ||
      errorMsg.toLowerCase().includes("temporary") ||
      errorMsg.toLowerCase().includes("high demand");

    if (isRateLimit && retries > 0) {
      // jittered exponential back‑off to spread load
      const jitter = Math.random() * 200;
      const backoff = delay + jitter;
      console.warn(`Rate limit hit. Retrying in ${backoff}ms... (${retries} retries left)`);
      if (onRetry) {
        onRetry(retries, delay, totalRetries);
      }
      await new Promise(resolve => setTimeout(resolve, backoff));
      return callWithRetry(apiFn, retries - 1, delay * 2, totalRetries, onRetry);
    }
    throw error;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Main article generation — Multi-Provider (Gemini, OpenAI, Anthropic Claude)
// ─────────────────────────────────────────────────────────────────────────────
  export async function generateArticle({
    provider = 'gemini',
    apiKey,
    model,
    topic,
    researchContext,
    onRetry,
    maxTokens = 8192, // increased to allow full article generation
    maxRetries = 0,   // keep no retries to stay within quota
  }) {
  // Determine active API key (custom input overrides Vercel/environment fallbacks)
  let activeKey = apiKey;
  if (!activeKey) {
    if (provider === 'gemini') {
      activeKey = import.meta.env.VITE_GEMINI_API_KEY;
    } else if (provider === 'openai') {
      activeKey = import.meta.env.VITE_OPENAI_API_KEY;
    } else if (provider === 'anthropic') {
      activeKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
    }
  }

  if (!activeKey) {
    throw new Error(`API key is required. Please configure your ${provider === 'gemini' ? 'Gemini' : provider === 'openai' ? 'OpenAI' : 'Claude'} API key in settings.`);
  }

  if (activeKey === 'DEMO') {
    return generateMockArticle({ topic });
  }

  // Assemble research context (no external URLs)
  const prompt = `विषय/हेडलाइन/सूचना: ${topic}

  पृष्ठभूमि नोट्स (इस तथ्यात्मक जानकारी को सहजता से शामिल करो):
  ${researchContext || "कोई अतिरिक्त संदर्भ नहीं दिया गया। अपने आंतरिक ज्ञान आधार का उपयोग करके व्यापक पृष्ठभूमि अनुसंधान करो।"}

  अब आजतक डिजिटल डिफेंस संस्करण का लेख लिखो। सीधे हेडलाइन से शुरू करो.`;

  const estimatedPromptTokens = Math.ceil(prompt.length / 4);
    const safeTokenLimit = 10000; // generous total token budget for longer articles
    if (estimatedPromptTokens + (maxTokens ?? 1500) > safeTokenLimit) {
      throw new Error('Prompt + max tokens exceed safe quota limit');
    }

  const runApiCall = async () => {
    if (provider === 'gemini') {
      // ------------------------------------------------------------
      // Rate‑limit guard – ensure spacing & daily quota
      // ------------------------------------------------------------
      const now = Date.now();
      // Enforce a minimum interval between calls (2.5 s)
      if (now - lastCallTimestamp < 2500) {
        await new Promise(res => setTimeout(res, 2500 - (now - lastCallTimestamp)));
      }
      // Daily call limit check
      if (dailyCallCount >= DAILY_LIMIT) {
        throw new Error('Daily quota limit reached – further Gemini calls are blocked.');
      }
      // Record this call
      lastCallTimestamp = Date.now();
      dailyCallCount++;

      // Existing Gemini request logic
      const cacheKey = JSON.stringify({ model, prompt });
      if (promptCache.has(cacheKey)) {
        return promptCache.get(cacheKey);
      }
      const genAI = new GoogleGenerativeAI(activeKey);
      const modelInstance = genAI.getGenerativeModel({
        model: model || "gemini-2.5-flash",
        systemInstruction: SYSTEM_INSTRUCTION,
        generationConfig: {
          temperature: 0.7,
          topP: 0.95,
          maxOutputTokens: maxTokens,
        },
      });

      const result = await modelInstance.generateContent(prompt);
      const generatedText = result.response?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!generatedText) {
        throw new Error('Gemini API returned empty response');
      }
      promptCache.set(cacheKey, generatedText);
      return generatedText;
    } else if (provider === 'openai') {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeKey}`
        },
        body: JSON.stringify({
          model: model || "gpt-4o-mini",
          messages: [
            { role: "system", content: SYSTEM_INSTRUCTION },
            { role: "user", content: prompt }
          ],
          temperature: 0.7,
          max_tokens: maxTokens,
          top_p: 0.95
        })
      });

      if (response.status === 429) {
        throw new Error("429 Too Many Requests");
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error.message || "OpenAI API Error");
      }
      return data.choices[0].message.content;
    } else if (provider === 'anthropic') {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": activeKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true"
        },
        body: JSON.stringify({
          model: model || "claude-3-5-sonnet-latest",
          max_tokens: maxTokens,
          system: SYSTEM_INSTRUCTION,
          messages: [
            { role: "user", content: prompt }
          ],
          temperature: 0.7,
          top_p: 0.95,
        })
      });

      if (response.status === 429) {
        throw new Error("429 Too Many Requests");
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error.message || "Anthropic API Error");
      }
      return data.content[0].text;
    } else {
      throw new Error("Invalid API provider selected.");
    }
  };

    try {
      // Attempt API call with built‑in rate‑limit spacing
      return await callWithRetry(runApiCall, maxRetries, 4000, maxRetries, onRetry);
    } catch (error) {
      // Propagate error – we no longer swallow quota errors with mock data
      console.error('Gemini request failed:', error.message);
      throw error;
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Markdown Parser — structures the generated Hindi article
// ─────────────────────────────────────────────────────────────────────────────
export function parseArticle(markdownText) {
  if (!markdownText) return null;

  const lines = markdownText.split('\n');
  let headline = "आजतक डिफेंस एक्सक्लूसिव...";
  let leadParagraph = "";
  const sections = [];
  let currentSection = null;
  let hasParsedLead = false;
  let hasParsedHeadline = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // First non-empty line is always the headline
    if (!hasParsedHeadline) {
      headline = line.replace(/^[#|\s\-\*]+/g, '').replace(/\*+/g, '').trim();
      hasParsedHeadline = true;
      continue;
    }

    // Subheading H2/H3
    if (line.startsWith('###') || line.startsWith('##')) {
      if (currentSection) sections.push(currentSection);
      const title = line.replace(/^###?\s*/, '').replace(/\*+/g, '').trim();
      currentSection = { subheading: title, paragraphs: [] };
      continue;
    }

    // Normal paragraph
    if (!hasParsedLead && !currentSection) {
      leadParagraph = line;
      hasParsedLead = true;
    } else {
      if (!currentSection) {
        currentSection = { subheading: "", paragraphs: [] };
      }
      currentSection.paragraphs.push(line);
    }
  }

  if (currentSection) sections.push(currentSection);

  // Keep headline combined in a single big major heading
  let titleSegment = headline;
  let subtitleSegment = "";

  // Count words in Hindi (split by whitespace and remove empty strings)
  const headlineWords = headline.trim().split(/\s+/).filter(Boolean).length;
  const leadWords = leadParagraph.trim().split(/\s+/).filter(Boolean).length;

  return {
    raw: markdownText,
    headline,
    titleSegment,
    subtitleSegment,
    leadParagraph,
    sections,
    headlineWords,
    leadWords,
    isFallbackQuota: markdownText.includes("<!-- FALLBACK_QUOTA -->")
  };
}
