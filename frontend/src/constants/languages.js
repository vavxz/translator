export const AUTO_DETECT_LANGUAGE = {
  code: 'auto',
  name: 'Auto Detect',
  nativeName: 'Detect language automatically',
  badge: 'AUTO',
};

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

export function findLanguageByCode(code, languages = SUPPORTED_LANGUAGES) {
  if (code === 'auto') return AUTO_DETECT_LANGUAGE;
  return languages.find((lang) => lang.code === code) || null;
}
