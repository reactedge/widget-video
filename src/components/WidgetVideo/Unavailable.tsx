import {useTranslationState} from "../../state/Translation/useTranslationState.ts";

export function Unavailable() {
    const {t} = useTranslationState();
    return <figcaption className="video-unavailable">{t("Video unavailable")}</figcaption>;
}
