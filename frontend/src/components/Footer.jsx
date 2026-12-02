export function Footer({ languages, targetLanguage, onSelectTargetLanguage }) {
  return (
    <footer className="border-t border-white/10 bg-[#050816]/60 py-6 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Supported Languages (Quick Target Switch)
          </span>
          <span className="text-xs text-slate-500">
            Deep Translator • Secure Backend API Proxy
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {languages.map((lang) => {
            const active = lang.code === targetLanguage;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onSelectTargetLanguage(lang.code)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? 'border-violet-400/50 bg-violet-500/20 text-violet-100'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:border-violet-400/30 hover:text-white'
                }`}
              >
                <span>{lang.name}</span>
                <span className="text-slate-400">{lang.nativeName}</span>
              </button>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
