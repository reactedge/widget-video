import {createContext} from "react";

export function createTranslator(translations?: Record<string, string>) {
    return (source: string) => translations && Object.hasOwn(translations, source)
        ? translations[source] ?? source
        : source;
}

export const TranslationContext = createContext({t: createTranslator()});
