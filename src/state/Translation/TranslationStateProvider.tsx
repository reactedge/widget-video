import {useMemo, type ReactNode} from "react";
import {createTranslator, TranslationContext} from "./TranslationState.ts";

interface Props {
    children: ReactNode;
    translations: Record<string, string> | undefined;
}

export function TranslationStateProvider({children, translations}: Props) {
    const value = useMemo(() => ({t: createTranslator(translations)}), [translations]);
    return <TranslationContext.Provider value={value}>{children}</TranslationContext.Provider>;
}
