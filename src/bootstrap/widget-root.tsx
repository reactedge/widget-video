import {ActivityContextProvider} from "../activity/Context/ActivityContextProvider.tsx";
import {WidgetWrapper} from "./WidgetWrapper.tsx";

interface WidgetRootProps {
    contract: unknown;
    bootstrap: unknown;
    hostElement?: HTMLElement;
}

export function WidgetRoot({contract, hostElement}: WidgetRootProps) {
    return (
        <ActivityContextProvider {...(hostElement ? {hostElement} : {})}>
            <WidgetWrapper contract={contract} />
        </ActivityContextProvider>
    );
}
