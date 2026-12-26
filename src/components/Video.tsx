import {WidgetView} from "../bootstrap/view/WidgetView.tsx";
import type {VideoConfig} from "../bootstrap/config/Config.ts";

export function Video(props: VideoConfig) {
    return <WidgetView contract={props} />;
}
