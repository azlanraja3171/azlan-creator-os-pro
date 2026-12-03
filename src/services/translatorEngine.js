import { runAI } from './aiHub';

export const LANGUAGES = [
  { code: 'en', bcp: 'en-GB', name: 'English (UK)', rtl: false },
  { code: 'ur', bcp: 'ur-PK', name: 'Urdu (اردو Nastaliq)', rtl: true },
  { code: 'pa', bcp: 'pa-IN', name: 'Punjabi (پنجابی / ਪੰਜਾਬੀ)', rtl: false },
  { code: 'hi', bcp: 'hi-IN', name: 'Hindi (हिन्दी)', rtl: false },
  { code: 'ar', bcp: 'ar-SA', name: 'Arabic (العربية)', rtl: true },
  { code: 'tr', bcp: 'tr-TR', name: 'Turkish (Türkçe)', rtl: false },
  { code: 'es', bcp: 'es-ES', name: 'Spanish (Español)', rtl: false },
  { code: 'fr', bcp: 'fr-FR', name: 'French (Français)', rtl: false },
  { code: 'de', bcp: 'de-DE', name: 'German (Deutsch)', rtl: false }
];

export async function translateText({ text, from = 'en', to = 'ur', creatorThreeLine = false }) {
  if (!text.trim()) return { translated: '', engine: 'Empty' };

  if (!creatorThreeLine && typeof window !== 'undefined' && 'Translator' in window) {
    try {
      const avail = await window.Translator.availability({ sourceLanguage: from, targetLanguage: to });
      if (avail === 'available' || avail === 'downloadable') {
        const translator = await window.Translator.create({ sourceLanguage: from, targetLanguage: to });
        const translated = await translator.translate(text);
        if (translated) return { translated, engine: 'Chrome On-Device AI (Free Local)', live: true };
      }
    } catch {
      // fallback to AI Hub
    }
  }

  const fromName = LANGUAGES.find((l) => l.code === from)?.name || from;
  const toName = LANGUAGES.find((l) => l.code === to)?.name || to;

  const prompt = creatorThreeLine
    ? `Translate and format the following text for a UK bilingual creator into exactly 3 labelled lines:\nENGLISH: ...\nROMAN URDU (for speaking): ...\nNASTALIQ URDU (for screen): ...\n\nText: "${text}"`
    : `Translate accurately and naturally from ${fromName} into ${toName}. If the target is Urdu, use authentic Urdu Nastaliq script only (never Roman Urdu). Return ONLY the translation with no preamble.\n\nText: "${text}"`;

  const res = await runAI({
    prompt,
    system: 'You are a master human translator and interpreter fluent in UK English, Urdu (Nastaliq), Punjabi, Hindi, Arabic, Turkish, Spanish, French, and German.',
    fallbackType: 'generic',
    fallbackParams: { topic: text }
  });

  if (!res.live) {
    return {
      translated: creatorThreeLine
        ? `ENGLISH: ${text}\nROMAN URDU: [Add Free Gemini Key in Hub → Connectors for live translation]\nNASTALIQ URDU: [لائیو ترجمے کے لیے فری جیمنی کی لگائیں]`
        : `[Offline Mode — Add Free Gemini Key in Hub → Connectors or use Chrome Built-in AI]\nOriginal: ${text}`,
      engine: 'Offline Fallback',
      live: false
    };
  }
  return { translated: res.text, engine: res.source, live: true };
}

export function speakText(text, langCode = 'en') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const lang = LANGUAGES.find((l) => l.code === langCode)?.bcp || 'en-GB';
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = lang;
  utt.rate = 0.98;
  window.speechSynthesis.speak(utt);
  return true;
}