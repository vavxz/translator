export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', badge: 'EN' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', badge: 'TE' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', badge: 'HI' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', badge: 'TA' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', badge: 'KN' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', badge: 'ML' },
  { code: 'fr', name: 'French', nativeName: 'Français', badge: 'FR' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', badge: 'ES' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', badge: 'DE' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', badge: 'JA' },
];

export const LANGUAGE_MAP = new Map(
  SUPPORTED_LANGUAGES.map((lang) => [lang.code, lang])
);

export function isValidTargetLanguage(code) {
  return typeof code === 'string' && LANGUAGE_MAP.has(code);
}

export function isValidSourceLanguage(code) {
  return code === 'auto' || isValidTargetLanguage(code);
}

export function getLanguageMeta(code) {
  if (typeof code !== 'string') return null;
  return LANGUAGE_MAP.get(code.toLowerCase()) || null;
}
