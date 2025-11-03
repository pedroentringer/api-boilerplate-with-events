import { intervalToDuration, formatDuration, format } from 'date-fns';
import * as locales from 'date-fns/locale';

export type DateFnsLanguageOptions = keyof typeof locales;

export const fixLanguageToDateFns = (language: string) => {
  return language.replace(/[^a-zA-Z]/g, '') as DateFnsLanguageOptions;
};

export const convertMsToHumanDuration = (ms: number, localeName: DateFnsLanguageOptions) => {
  const duration = intervalToDuration({ start: 0, end: ms });
  const formatted = formatDuration(duration, { locale: locales[localeName] });
  return formatted;
};
export const formatDate = (date: Date, formatStr: string, localeName: DateFnsLanguageOptions) => {
  return format(date, formatStr, { locale: locales[localeName] });
};

export const formatDateToHuman = (date: Date, localeName: DateFnsLanguageOptions) =>
  formatDate(date, 'PPPP', localeName);

export const formatShortDateToHuman = (date: Date, localeName: DateFnsLanguageOptions) =>
  formatDate(date, 'Pp', localeName);
