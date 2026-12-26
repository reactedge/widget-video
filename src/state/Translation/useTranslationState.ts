import {useContext} from "react";
import {TranslationContext} from "./TranslationState.ts";

export function useTranslationState() {
    return useContext(TranslationContext);
}
