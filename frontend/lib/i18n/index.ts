'use client';
import { useLanguageStore } from '@/store/languageStore';
import { id } from './id';
import { en } from './en';
import type { Translations } from './id';

const translations: Record<'id' | 'en', Translations> = { id, en };

export function useTranslation() {
  const language = useLanguageStore((s) => s.language);
  const t = translations[language];
  return { t, language };
}

export type { Translations };
