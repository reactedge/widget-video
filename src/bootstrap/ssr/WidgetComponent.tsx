import {WidgetView} from "../view/WidgetView.tsx";

export function WidgetComponent({contract}: {contract: unknown; hostElement?: HTMLElement}) {
    return <WidgetView contract={contract} />;
}
