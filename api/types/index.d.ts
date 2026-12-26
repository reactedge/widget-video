import type { ReactElement } from "react";
export { WidgetComponent } from "./ssr.js";

export interface WidgetOptions {
    container: HTMLElement;
    contract: unknown;
    bootstrap: unknown;
    hydrate?: boolean;
}

export declare function Widget(options: WidgetOptions): void;

export interface VideoConfig {
    videoId: string;
    title: string;
    /** One or more nonblank categories for discovery by the host. */
    metadata?: {categories: string[]};
    /** Root-relative poster path on the host. */
    poster?: string;
    /** Width:height. Defaults to 16:9. */
    aspectRatio?: string;
    translations?: Record<string, string>;
    /** Pass false until the host permits embedded media. */
    playbackAllowed?: boolean;
}

export declare const previewConfig: Readonly<VideoConfig>;
export declare function Video(props: VideoConfig): ReactElement;
