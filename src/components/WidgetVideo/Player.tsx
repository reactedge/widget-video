import {useState} from "react";
import type {WidgetConfig} from "../../bootstrap/config/Config.ts";
import {useTranslationState} from "../../state/Translation/useTranslationState.ts";

export function Player({config}: {config: WidgetConfig}) {
    const {t} = useTranslationState();
    const [active, setActive] = useState(false);
    const {videoId, poster, playbackAllowed = true} = config;
    const title = t(config.title);
    const label = playbackAllowed ? t("Play video") : t("Consent required to play this video");

    return (
        active && playbackAllowed ? (
            <iframe
                className="video-player"
                src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&controls=1`}
                title={title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
            />
        ) : (
            <button
                type="button"
                className="video-preview"
                aria-label={`${label}: ${title}`}
                disabled={!playbackAllowed}
                onClick={() => setActive(true)}
            >
                {poster && <img className="video-poster" src={poster} alt="" />}
                <span className="video-action">
                    {playbackAllowed ? <span className="video-icon" aria-hidden="true" /> : label}
                    <span>{title}</span>
                </span>
            </button>
        )
    );
}
