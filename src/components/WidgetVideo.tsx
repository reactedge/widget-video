import {WIDGET_ID, type WidgetConfig} from "../bootstrap/config/Config.ts";
import {TranslationStateProvider} from "../state/Translation/TranslationStateProvider.tsx";
import {Player} from "./WidgetVideo/Player.tsx";
import {Unavailable} from "./WidgetVideo/Unavailable.tsx";

interface Props {
    config: WidgetConfig | null;
    translations: WidgetConfig["translations"];
}

export function WidgetVideo({config, translations}: Props) {
    const aspectRatio = (config?.aspectRatio ?? "16:9").replace(":", " / ");
    return (
        <TranslationStateProvider translations={translations}>
            <figure className={`reactedge-${WIDGET_ID}`} style={{aspectRatio, width: "100%", margin: 0, position: "relative"}}>
                {config
                    ? <Player key={`${config.videoId}:${config.playbackAllowed !== false}`} config={config} />
                    : <Unavailable />}
            </figure>
        </TranslationStateProvider>
    );
}
