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

export function countryLabel(code: string): string {
  regionNames ??= new Intl.DisplayNames(["tr"], { type: "region" });
  return safeOf(regionNames, code);
}
