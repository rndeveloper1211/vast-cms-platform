import React, {createContext, useContext, useMemo, useState, type ReactNode} from 'react';
import {createMMKV} from 'react-native-mmkv';
import en from './locales/en.json';
import hi from './locales/hi.json';
import bn from './locales/bn.json';
import te from './locales/te.json';
import mr from './locales/mr.json';
import ta from './locales/ta.json';
import gu from './locales/gu.json';
import ur from './locales/ur.json';
import kn from './locales/kn.json';
import or from './locales/or.json';
import ml from './locales/ml.json';
import pa from './locales/pa.json';
import as from './locales/as.json';

export type Language = 'en' | 'hi' | 'bn' | 'te' | 'mr' | 'ta' | 'gu' | 'ur' | 'kn' | 'or' | 'ml' | 'pa' | 'as';

export const languageOptions: ReadonlyArray<{code: Language; nativeName: string; englishName: string}> = [
  {code: 'en', nativeName: 'English', englishName: 'English'},
  {code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi'},
  {code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali'},
  {code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu'},
  {code: 'mr', nativeName: 'मराठी', englishName: 'Marathi'},
  {code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil'},
  {code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati'},
  {code: 'ur', nativeName: 'اردو', englishName: 'Urdu'},
  {code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada'},
  {code: 'or', nativeName: 'ଓଡ଼ିଆ', englishName: 'Odia'},
  {code: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam'},
  {code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi'},
  {code: 'as', nativeName: 'অসমীয়া', englishName: 'Assamese'},
];

const resources: Record<Language, Record<string, string>> = {
  en, hi, bn, te, mr, ta, gu, ur, kn, or, ml, pa, as,
};

export type TranslationKey = keyof typeof en;

type I18nContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey) => string;
  text: (value: string) => string;
};

const languageStorage = createMMKV({id: 'vast-language-preferences'});
const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({children}: {children: ReactNode}) {
  const [language, updateLanguage] = useState<Language>(() => {
    const saved = languageStorage.getString('language');
    return languageOptions.some(item => item.code === saved) ? saved as Language : 'en';
  });

  const setLanguage = (nextLanguage: Language) => {
    updateLanguage(nextLanguage);
    languageStorage.set('language', nextLanguage);
  };

  const value = useMemo<I18nContextValue>(() => ({
    language,
    setLanguage,
    t: key => resources[language][key] ?? resources.en[key],
    text: valueText => {
      const source = resources[language];
      const key = (Object.keys(en) as TranslationKey[]).find(item => en[item] === valueText);
      return key ? source[key] ?? en[key] : valueText;
    },
  }), [language]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useTranslation() {
  const value = useContext(I18nContext);
  if (!value) {
    throw new Error('useTranslation requires I18nProvider.');
  }
  return value;
}

