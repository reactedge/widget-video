import {renderToString} from "react-dom/server";
import {WidgetView} from "../view/WidgetView.tsx";

export function renderHtml(config: unknown): string {
    return renderToString(<WidgetView contract={config} />);
}
