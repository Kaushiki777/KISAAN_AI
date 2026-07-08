/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface SpeakOptions {
  text: string;
  language: string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: any) => void;
  rate?: number;
}

const LANGUAGE_LOCALE_MAP: Record<string, string> = {
  hi: "hi-IN",
  mr: "mr-IN",
  te: "te-IN",
  ta: "ta-IN",
  pa: "pa-IN",
  gu: "gu-IN",
  bn: "bn-IN",
  en: "en-IN"
};

const LANGUAGE_GOOGLE_TTS_MAP: Record<string, string> = {
  hi: "hi",
  mr: "mr",
  te: "te",
  ta: "ta",
  pa: "pa",
  gu: "gu",
  bn: "bn",
  en: "en"
};

let activeAudio: HTMLAudioElement | null = null;
let audioQueue: string[] = [];
let currentQueueIndex = 0;
let isPlayingQueue = false;
let onQueueEndCallback: (() => void) | null = null;
let onQueueErrorCallback: ((err: any) => void) | null = null;

/**
 * Splits text into chunks of at most maxLen characters to respect cloud TTS API limits.
 * Tries to split on sentence and phrase boundaries first.
 */
function splitTextIntoChunks(text: string, maxLen: number = 90): string[] {
  const sentences = text.split(/([.?!;|।\n]+)/);
  const chunks: string[] = [];
  let currentChunk = "";

  for (let i = 0; i < sentences.length; i++) {
    const s = sentences[i];
    if (!s) continue;
    
    if ((currentChunk + s).length > maxLen) {
      if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
      }
      currentChunk = s;
    } else {
      currentChunk += s;
    }
  }
  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }
  
  const finalChunks: string[] = [];
  for (const chunk of chunks) {
    if (chunk.length <= maxLen) {
      finalChunks.push(chunk);
    } else {
      const words = chunk.split(/\s+/);
      let temp = "";
      for (const word of words) {
        if ((temp + " " + word).length > maxLen) {
          if (temp.trim()) finalChunks.push(temp.trim());
          temp = word;
        } else {
          temp = temp ? temp + " " + word : word;
        }
      }
      if (temp.trim()) finalChunks.push(temp.trim());
    }
  }

  return finalChunks.filter(c => c.length > 0);
}

/**
 * Cleans the input text for speech synthesis according to the specified language guidelines.
 * Removes Markdown, Bullet characters, Double spaces, HTML, Special Unicode symbols,
 * URLs, Markdown headings, and unsupported emojis.
 * Converts key abbreviations to speakable forms.
 * Prevents double punctuation or reading aloud of symbols.
 */
export function cleanTextForSpeech(text: string, language: string): string {
  if (!text) return "";

  // 1. Split into lines and filter out lines starting with markdown heading (#) or empty lines
  let lines = text.split(/\r?\n/);
  lines = lines.filter(line => {
    const trimmed = line.trim();
    // Do not read Markdown headings
    if (trimmed.startsWith('#')) return false;
    return true;
  });
  let processedText = lines.join(" ");

  // 2. Do not read URLs
  processedText = processedText.replace(/https?:\/\/[^\s]+/gi, '');
  processedText = processedText.replace(/www\.[^\s]+/gi, '');
  processedText = processedText.replace(/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}(\/[^\s]*)?/gi, '');

  // 3. Handle HTML tags
  processedText = processedText.replace(/<[^>]*>/g, '');

  // 4. Convert abbreviations into speakable forms based on language
  const abbreviations: Record<string, Record<string, string>> = {
    en: {
      "kg": " kilograms ",
      "Kg": " kilograms ",
      "KG": " kilograms ",
      "mm": " millimeters ",
      "MM": " millimeters ",
      "INR": " Rupees ",
      "Rs.": " Rupees ",
      "Rs": " Rupees ",
      "ha": " hectares ",
      "Ha": " hectares ",
      "ac": " acres ",
      "Ac": " acres ",
      "pH": " pH value ",
      "NPK": " nitrogen, phosphorus, and potassium ",
      "N:": " Nitrogen: ",
      "P:": " Phosphorus: ",
      "K:": " Potassium: ",
      "&": " and ",
      "%": " percent "
    },
    hi: {
      "kg": " किलोग्राम ",
      "Kg": " किलोग्राम ",
      "KG": " किलोग्राम ",
      "mm": " मिलीमीटर ",
      "MM": " मिलीमीटर ",
      "INR": " रुपये ",
      "Rs.": " रुपये ",
      "Rs": " रुपये ",
      "ha": " हेक्टेयर ",
      "Ha": " हेक्टेयर ",
      "ac": " एकड़ ",
      "Ac": " एकड़ ",
      "pH": " पीएच मान ",
      "NPK": " एन पी के ",
      "N:": " नाइट्रोजन: ",
      "P:": " फास्फोरस: ",
      "K:": " पोटेशियम: ",
      "&": " और ",
      "%": " प्रतिशत ",
      "CSC": " कॉमन सर्विस सेंटर ",
      "AI": " एआई ",
      "DBT": " डीबीटी ",
      "IFSC": " आईएफएससी "
    },
    mr: {
      "kg": " किलोग्राम ",
      "Kg": " किलोग्राम ",
      "KG": " किलोग्राम ",
      "mm": " मिलीमीटर ",
      "MM": " मिलीमीटर ",
      "INR": " रुपये ",
      "Rs.": " रुपये ",
      "Rs": " रुपये ",
      "ha": " हेक्टर ",
      "Ha": " हेक्टर ",
      "ac": " एकर ",
      "Ac": " एकर ",
      "pH": " पीएच मूल्य ",
      "NPK": " एन पी के ",
      "N:": " नायट्रोजन: ",
      "P:": " फॉस्फरस: ",
      "K:": " पोटॅश: ",
      "&": " आणि ",
      "%": " टक्के ",
      "CSC": " कॉमन सर्व्हिस सेंटर ",
      "AI": " एआय ",
      "DBT": " डीबीटी ",
      "IFSC": " आयएफएससी "
    },
    te: {
      "kg": " కిలోగ్రాములు ",
      "Kg": " కిలోగ్రాములు ",
      "mm": " మిల్లీమీటర్లు ",
      "INR": " రూపాయలు ",
      "Rs": " రూపాయలు ",
      "ha": " హెక్టార్లు ",
      "ac": " ఎకరాలు ",
      "&": " మరియు ",
      "%": " శాతం ",
      "CSC": " కామన్ సర్వీస్ సెంటర్ ",
      "AI": " ఏఐ ",
      "DBT": " డిబిటి ",
      "IFSC": " ఐఎఫ్ఎస్సి "
    },
    ta: {
      "kg": " கிலோகிராம் ",
      "Kg": " கிலோகிராம் ",
      "mm": " மில்லிமீட்டர் ",
      "INR": " ரூபாய் ",
      "Rs": " ரூபாய் ",
      "ha": " ஹெக்டேர் ",
      "ac": " ஏக்கர் ",
      "&": " மற்றும் ",
      "%": " சதவீதம் ",
      "CSC": " பொது சேவை மையம் ",
      "AI": " ஏஐ ",
      "DBT": " டிபிடி ",
      "IFSC": " ஐஎஃப்எஸ்சி "
    },
    pa: {
      "kg": " ਕਿਲੋਗ੍ਰਾਮ ",
      "Kg": " ਕਿਲੋਗ੍ਰਾਮ ",
      "mm": " ਮਿਲੀਮੀਟਰ ",
      "INR": " ਰੁਪਏ ",
      "Rs": " ਰੁਪਏ ",
      "ha": " ਹੈਕਟੇਅਰ ",
      "ac": " ਏਕੜ ",
      "&": " ਅਤੇ ",
      "%": " ਪ੍ਰਤੀਸ਼ਤ ",
      "CSC": " ਕਾਮਨ ਸਰਵਿਸ ਸੈਂਟਰ ",
      "AI": " ਏਆਈ ",
      "DBT": " ਡੀਬੀਟੀ ",
      "IFSC": " ਆਈਐਫਐਸਸੀ "
    },
    gu: {
      "kg": " કિલોગ્રામ ",
      "Kg": " કિલોગ્રામ ",
      "mm": " મિલીમીટર ",
      "INR": " રૂપિયા ",
      "Rs": " રૂપિયા ",
      "ha": " હેક્ટર ",
      "ac": " એકર ",
      "&": " અને ",
      "%": " ટકા ",
      "CSC": " કોમન સર્વિસ સેન્ટર ",
      "AI": " એઆઈ ",
      "DBT": " ડીબીટી ",
      "IFSC": " આઈએફએસસી "
    },
    bn: {
      "kg": " কিলোগ্রাম ",
      "Kg": " কিলোগ্রাম ",
      "mm": " মিলিমিটার ",
      "INR": " টাকা ",
      "Rs": " টাকা ",
      "ha": " হেক্টর ",
      "ac": " একর ",
      "&": " এবং ",
      "%": " শতাংশ ",
      "CSC": " কমন সার্ভিস সেন্টার ",
      "AI": " এআই ",
      "DBT": " ডিবিটি ",
      "IFSC": " আইএফএসসি "
    }
  };

  const langAbbrevs = abbreviations[language] || abbreviations.en;
  for (const [key, replacement] of Object.entries(langAbbrevs)) {
    const escapedKey = key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedKey}\\b`, 'g');
    processedText = processedText.replace(regex, replacement);
  }

  // Replace isolated symbols to avoid being read aloud as symbols
  processedText = processedText
    .replace(/&/g, language === 'hi' ? ' और ' : language === 'mr' ? ' आणि ' : ' and ')
    .replace(/%/g, language === 'hi' ? ' प्रतिशत ' : language === 'mr' ? ' टक्के ' : ' percent ')
    .replace(/\+/g, ' ')
    .replace(/=/g, ' ')
    .replace(/@/g, ' ')
    .replace(/\//g, ' ');

  // 5. Clean up Markdown characters (bold, italics, list bullets, backticks)
  processedText = processedText
    .replace(/[*_`#\-~]/g, ' ') // Replace markdown styling characters with spaces
    .replace(/^\s*[*+\-•▪▫]\s+/gm, ' ') // Remove bullet list markers at start of lines
    .replace(/\s*[*+\-•▪▫]\s+/g, ' ');  // Remove bullets anywhere else

  // 6. Keep only alphanumeric, standard spaces, sentence punctuation, and allowed Indic Unicode ranges
  // Devanagari (\u0900-\u097F), Bengali (\u0980-\u09FF), Gurmukhi (\u0A00-\u0A7F), Gujarati (\u0A80-\u0AFF), Tamil (\u0B80-\u0BFF), Telugu (\u0C00-\u0C7F), Danda (\u0964, \u0965)
  processedText = processedText.replace(/[^\w\s.,!?'"()\-:;\u0900-\u097F\u0980-\u09FF\u0A00-\u0A7F\u0A80-\u0AFF\u0B80-\u0BFF\u0C00-\u0C7F\u0964\u0965]/g, ' ');

  // 7. Prevent punctuation from being read aloud or double-spoken (e.g. "comma comma", "dot dot")
  processedText = processedText
    .replace(/\.+/g, '.')
    .replace(/,+/g, ',')
    .replace(/!+/g, '!')
    .replace(/\?+/g, '?')
    .replace(/-+/g, ' ')
    .replace(/:+/g, ':')
    .replace(/;+/g, ';')
    .replace(/।+/g, '।')
    .replace(/॥+/g, '।');

  // Clean up space before punctuation
  processedText = processedText.replace(/\s+([.,!?:;।])/g, '$1');

  // Ensure single space after punctuation to allow natural pauses
  processedText = processedText.replace(/([.,!?:;।])([^\s])/g, '$1 $2');

  // Remove isolated single punctuation marks
  processedText = processedText.replace(/\s+([.,!?:;।])\s+/g, ' ');

  // 8. Replace double/multiple spaces with a single space
  processedText = processedText.replace(/\s+/g, ' ').trim();

  return processedText;
}

const playNextChunk = (langCode: string, rate: number) => {
  if (currentQueueIndex >= audioQueue.length) {
    isPlayingQueue = false;
    if (onQueueEndCallback) onQueueEndCallback();
    return;
  }

  const chunk = audioQueue[currentQueueIndex];
  const url = `/api/tts?tl=${langCode}&q=${encodeURIComponent(chunk)}`;
  
  const audio = new Audio(url);
  activeAudio = audio;
  audio.playbackRate = rate;
  
  audio.onended = () => {
    currentQueueIndex++;
    playNextChunk(langCode, rate);
  };
  
  audio.onerror = (e) => {
    console.error("[TTS Service] Cloud TTS error playing chunk:", chunk, e);
    currentQueueIndex++;
    playNextChunk(langCode, rate);
  };

  audio.play().catch(err => {
    console.error("[TTS Service] Failed to start cloud TTS playback:", err);
    currentQueueIndex++;
    playNextChunk(langCode, rate);
  });
};

/**
 * Cancels any active speech playbacks (both browser native and cloud fallbacks)
 */
export const cancelSpeech = () => {
  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {
      console.info("[TTS Service] Error canceling speech synthesis:", e);
    }
  }
  
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.src = "";
    } catch (e) {
      console.info("[TTS Service] Error pausing audio fallback:", e);
    }
    activeAudio = null;
  }
  audioQueue = [];
  currentQueueIndex = 0;
  isPlayingQueue = false;
  onQueueEndCallback = null;
  onQueueErrorCallback = null;
};

/**
 * Speaks text using the best matching local voice, falling back to Google Cloud TTS for non-English/missing local voices.
 */
export const speak = (options: SpeakOptions) => {
  const { text, language, onStart, onEnd, onError, rate = 0.95 } = options;
  
  cancelSpeech();

  if (!text) {
    if (onEnd) onEnd();
    return;
  }

  const targetLocale = LANGUAGE_LOCALE_MAP[language];
  if (!targetLocale) {
    console.error(`[TTS Service] Language ${language} is not supported.`);
    if (onError) {
      onError(new Error("This language currently does not support speech playback."));
    }
    return;
  }

  // Pre-process text with the customized agricultural cleaning pipeline
  const cleanText = cleanTextForSpeech(text, language);

  if (!cleanText) {
    if (onEnd) onEnd();
    return;
  }

  let matchedVoice: SpeechSynthesisVoice | null = null;
  if ("speechSynthesis" in window) {
    const voices = window.speechSynthesis.getVoices();
    matchedVoice = voices.find(v => v.lang.toLowerCase() === targetLocale.toLowerCase())
      || voices.find(v => v.lang.toLowerCase().startsWith(targetLocale.split("-")[0].toLowerCase()))
      || null;
  }

  // Only use local SpeechSynthesis if an actual matching voice for the target language exists.
  // This prevents browsers from falling back to English voice to speak Indic text.
  if (matchedVoice) {
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = targetLocale;
    utterance.voice = matchedVoice;
    utterance.rate = rate;

    console.log(`[TTS Service] Speaking:
- Selected language: ${language}
- Selected voice: ${matchedVoice.name}
- Voice locale: ${matchedVoice.lang}
- Used method: local`);

    utterance.onstart = () => {
      if (onStart) onStart();
    };

    utterance.onend = () => {
      if (onEnd) onEnd();
    };

    utterance.onerror = (e) => {
      console.warn("[TTS Service] Local SpeechSynthesis browser warning (expected in sandboxed iframes):", e);
      if (e && (e.error === 'interrupted' || e.error === 'canceled')) {
        if (onError) onError(e);
        return;
      }

      // Automatically fallback to the highly-reliable Google Cloud TTS if local speech synthesis fails
      const googleLang = LANGUAGE_GOOGLE_TTS_MAP[language];
      if (googleLang) {
        console.log(`[TTS Service] Local SpeechSynthesis failed. Attempting fallback to Cloud TTS:
- Selected language: ${language}
- Selected voice: Google Translate Cloud TTS Fallback
- Voice locale: ${targetLocale}
- Used method: fallback`);

        if (onStart) onStart();

        const chunks = splitTextIntoChunks(cleanText);
        if (chunks.length === 0) {
          if (onEnd) onEnd();
          return;
        }

        audioQueue = chunks;
        currentQueueIndex = 0;
        isPlayingQueue = true;
        onQueueEndCallback = onEnd || null;
        onQueueErrorCallback = onError || null;

        playNextChunk(googleLang, rate);
      } else {
        if (onError) onError(e);
      }
    };

    if ("speechSynthesis" in window) {
      window.speechSynthesis.resume();
      setTimeout(() => {
        window.speechSynthesis.resume();
        window.speechSynthesis.speak(utterance);
      }, 50);
    } else {
      if (onError) onError(new Error("This language currently does not support speech playback."));
    }
  } else {
    // If no local voice is found, check if a cloud TTS locale mapping is configured
    const googleLang = LANGUAGE_GOOGLE_TTS_MAP[language];
    if (googleLang) {
      console.log(`[TTS Service] Speaking:
- Selected language: ${language}
- Selected voice: Google Translate Cloud TTS Fallback
- Voice locale: ${targetLocale}
- Used method: fallback`);

      if (onStart) onStart();

      const chunks = splitTextIntoChunks(cleanText);
      if (chunks.length === 0) {
        if (onEnd) onEnd();
        return;
      }

      audioQueue = chunks;
      currentQueueIndex = 0;
      isPlayingQueue = true;
      onQueueEndCallback = onEnd || null;
      onQueueErrorCallback = onError || null;

      playNextChunk(googleLang, rate);
    } else {
      console.error(`[TTS Service] No local voice or cloud mapping found for language: ${language}`);
      if (onError) {
        onError(new Error("This language currently does not support speech playback."));
      }
    }
  }
};

/**
 * Checks if a language is currently being spoken
 */
export const isSpeakingCurrently = (): boolean => {
  const isLocalSpeaking = ("speechSynthesis" in window) && window.speechSynthesis.speaking;
  return !!(isLocalSpeaking || isPlayingQueue);
};
