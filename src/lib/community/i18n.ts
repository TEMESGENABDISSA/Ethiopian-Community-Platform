export type I18n = Record<string, string> | null | undefined;

export function pickI18n(value: I18n, locale: string): string {
  if (!value) return "";
  return value[locale] ?? value.en ?? Object.values(value)[0] ?? "";
}
