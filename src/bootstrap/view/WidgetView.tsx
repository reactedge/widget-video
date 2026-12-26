import {configForDisplay, readPreviewConfig} from "../config/Config.ts";
import {WidgetVideo} from "../../components/WidgetVideo.tsx";

export function WidgetView({contract}: {contract: unknown}) {
    const props = configForDisplay(contract, () => readPreviewConfig(contract));
    return <WidgetVideo {...props} />;
}
