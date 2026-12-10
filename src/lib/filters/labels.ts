/** Turkish display names for country and language codes. */

const OVERRIDES: Record<string, string> = {
  cn: "Kantonca",
  xx: "Dil yok",
};

let languageNames: Intl.DisplayNames | undefined;
let regionNames: Intl.DisplayNames | undefined;

function safeOf(names: Intl.DisplayNames, code: string): string {
  try {
    return names.of(code) ?? code;
  } catch {
    return code;
  }
}

export function languageLabel(code: string): string {
  if (OVERRIDES[code]) return OVERRIDES[code];
  languageNames ??= new Intl.DisplayNames(["tr"], { type: "language" });
  const name = safeOf(languageNames, code);
  return name.charAt(0).toLocaleUpperCase("tr-TR") + name.slice(1);
}

/*
 * Fixed names where browsers and Node ship different ICU data. Otherwise the
 * server and the browser render different text and React reports a
 * hydration mismatch (seen with Hong Kong).
 */
const COUNTRY_OVERRIDES: Record<string, string> = {
  HK: "Hong Kong",
  MO: "Makao",
};

export function countryLabel(code: string): string {
  if (COUNTRY_OVERRIDES[code]) return COUNTRY_OVERRIDES[code];
  regionNames ??= new Intl.DisplayNames(["tr"], { type: "region" });
  return safeOf(regionNames, code);
}
