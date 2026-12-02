import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, Sparkles, X } from 'lucide-react';
import { AUTO_DETECT_LANGUAGE, findLanguageByCode } from '../constants/languages';

export function LanguageSelector({
  label,
  value,
  onChange,
  languages,
  allowAuto = false,
  detectedLanguage = null,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  const allOptions = useMemo(() => {
    return allowAuto ? [AUTO_DETECT_LANGUAGE, ...languages] : languages;
  }, [allowAuto, languages]);

  const filteredOptions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return allOptions;
    return allOptions.filter(
      (lang) =>
        lang.name.toLowerCase().includes(query) ||
        lang.nativeName.toLowerCase().includes(query) ||
        lang.code.toLowerCase().includes(query)
    );
  }, [allOptions, searchQuery]);

  const selected = findLanguageByCode(value, languages) || allOptions[0];

  useEffect(() => {
    if (isOpen) {
      setHighlightedIndex(0);
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    } else {
      setSearchQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function handleSelect(code) {
    onChange(code);
    setIsOpen(false);
  }

  function handleKeyDown(event) {
    if (!isOpen) {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
        event.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      setIsOpen(false);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length === 0 ? 0 : (prev + 1) % filteredOptions.length
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length === 0
          ? 0
          : (prev - 1 + filteredOptions.length) % filteredOptions.length
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const option = filteredOptions[highlightedIndex];
      if (option) {
        handleSelect(option.code);
      }
    }
  }

  return (
    <div ref={containerRef} className="relative w-full" onKeyDown={handleKeyDown}>
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </span>

      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition ${
          isOpen
            ? 'border-violet-400/60 bg-[#131D3F] ring-2 ring-violet-500/25'
            : 'border-white/10 bg-[#0F1734]/90 hover:border-violet-400/35 hover:bg-[#131D3F]'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`inline-flex h-7 min-w-[2.4rem] items-center justify-center rounded-lg px-1.5 text-[11px] font-bold tracking-wide ${
              selected.code === 'auto'
                ? 'bg-violet-500/25 text-violet-200 ring-1 ring-violet-400/30'
                : 'bg-white/10 text-slate-200'
            }`}
          >
            {selected.code === 'auto' ? (
              <Sparkles className="h-3.5 w-3.5" />
            ) : (
              selected.badge
            )}
          </span>

          <div className="min-w-0">
            <div className="flex items-center gap-2 truncate text-sm font-semibold text-white">
              <span className="truncate">{selected.name}</span>
              {value === 'auto' && detectedLanguage && (
                <span className="truncate rounded-full bg-violet-500/20 px-2 py-0.5 text-[11px] font-medium text-violet-200">
                  {detectedLanguage.name}
                </span>
              )}
            </div>
            <div className="truncate text-xs text-slate-400">
              {selected.nativeName}
            </div>
          </div>
        </div>

        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-violet-300' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={label}
          className="animate-fade-slide-up absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-white/15 bg-[#0C132B]/95 shadow-2xl shadow-black/60 backdrop-blur-2xl"
        >
          <div className="border-b border-white/10 p-2.5">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setHighlightedIndex(0);
                }}
                placeholder="Search language, native script, or code..."
                className="w-full rounded-xl border border-white/10 bg-[#070C1E] py-2 pl-9 pr-8 text-sm text-white placeholder-slate-500 outline-none transition focus:border-violet-400/60 focus:ring-2 focus:ring-violet-500/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 rounded-md p-0.5 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <ul className="max-h-64 overflow-y-auto p-1.5">
            {filteredOptions.length === 0 ? (
              <li className="px-3 py-6 text-center text-sm text-slate-400">
                No matching language found for "{searchQuery}"
              </li>
            ) : (
              filteredOptions.map((lang, idx) => {
                const isSelected = lang.code === value;
                const isHighlighted = idx === highlightedIndex;
                return (
                  <li key={lang.code}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      onClick={() => handleSelect(lang.code)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                        isSelected
                          ? 'bg-violet-600/25 text-white'
                          : isHighlighted
                          ? 'bg-white/10 text-white'
                          : 'text-slate-200 hover:bg-white/5'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="inline-flex h-6 min-w-[2.2rem] items-center justify-center rounded-md bg-white/10 px-1.5 text-[10px] font-bold uppercase text-violet-200">
                          {lang.badge}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium">
                            {lang.name}
                          </div>
                          <div className="truncate text-xs text-slate-400">
                            {lang.nativeName}
                          </div>
                        </div>
                      </div>

                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 text-violet-300" />
                      )}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
