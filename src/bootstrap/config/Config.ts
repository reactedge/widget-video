import {ZodError} from "zod";
import {parseConfig, TranslationSchema} from "./ConfigSchema.ts";
import type {WidgetActivity} from "@reactedge/framework/activity";

export type WidgetConfig = Readonly<ReturnType<typeof parseConfig>>;
export type {VideoConfig} from "./ConfigSchema.ts";

export const WIDGET_ID = "video";

export function readPreviewConfig(rawContract: unknown): WidgetConfig {
    return Object.freeze(parseConfig(rawContract));
}

export const previewConfig = readPreviewConfig({
    videoId: "M7lc1UVf-VE",
    title: "YouTube player demo",
    metadata: {categories: ["tutorials", "demos"]}
});

// Preserve valid translations for the fallback without accepting a malformed contract.
export function configForDisplay(raw: unknown, resolve: () => WidgetConfig) {
    try {
        const config = resolve();
        return {config, translations: config.translations};
    } catch (error) {
        if (!(error instanceof ZodError)) throw error;
        return {config: null, translations: TranslationSchema.safeParse(raw).data?.translations};
    }
}

export function readWidgetConfig(
    rawContract: unknown,
    activity?: WidgetActivity
): WidgetConfig {
    try {
        const contract = parseConfig(rawContract);

        activity?.log(
            'bootstrap',
            'Config resolved',
            contract
        );

        return Object.freeze(contract);

    } catch (e) {
        activity?.log(
            'bootstrap',
            'Invalid widget contract',
            e instanceof Error? e.message: e,
            'error'
        );

        throw e;
    }
}
