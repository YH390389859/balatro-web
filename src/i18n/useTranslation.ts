import { useContext } from 'react';
import { I18nContext } from './context';
import { TRANSLATIONS } from './translations';

/**
 * Hook: get translated text by key, with optional variable substitution.
 * Usage: const { t } = useTranslation(); t('title.new_run') → "新游戏"
 */
export function useTranslation() {
  const { lang, setLang, toggleLang } = useContext(I18nContext);
  const dict = TRANSLATIONS[lang];

  /** Get translated string. Supports {key} substitution. */
  function t(key: string, vars?: Record<string, string | number>): string {
    let text = (dict as unknown as Record<string, string>)[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        text = text.replace(`{${k}}`, String(v));
      }
    }
    return text;
  }

  return { t, lang, setLang, toggleLang };
}

/** Get hand type name in current language (used outside React components) */
export function getHandNameEn(key: string): string {
  const handMap: Record<string, string> = {
    high_card: 'High Card', pair: 'Pair', two_pair: 'Two Pair',
    three_of_a_kind: 'Three of a Kind', straight: 'Straight', flush: 'Flush',
    full_house: 'Full House', four_of_a_kind: 'Four of a Kind',
    straight_flush: 'Straight Flush', royal_flush: 'Royal Flush',
    five_of_a_kind: 'Five of a Kind', flush_house: 'Flush House', flush_five: 'Flush Five',
  };
  return handMap[key] ?? key;
}
