import {WidgetVideo} from "../components/WidgetVideo.tsx";
import {configForDisplay, readWidgetConfig} from "./config/Config.ts";
import {useActivityContext} from "../activity/Context/useActivityContext.ts";

export function WidgetWrapper({contract}: {contract: unknown}) {
    const activity = useActivityContext();
    const props = configForDisplay(contract, () => readWidgetConfig(contract, activity));
    return <WidgetVideo {...props} />;
}
