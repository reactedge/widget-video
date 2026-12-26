import {z} from "zod";

export const TranslationSchema = z.object({
    translations: z.record(z.string(), z.string().trim().min(1)).optional()
});

// Remote thumbnails and protocol-relative URLs must never start a request on preview.
const localPoster = z.string().transform(path =>
    /^\/(?!\/)[^\\\s]+$/u.test(path) ? path : undefined
);

export const WidgetConfigSchema = TranslationSchema.extend({
    videoId: z.string().regex(/^[A-Za-z0-9_-]{11}$/),
    title: z.string().trim().min(1),
    metadata: z.strictObject({
        categories: z.array(z.string().trim().min(1)).min(1)
    }).optional(),
    poster: localPoster.optional(),
    aspectRatio: z.string().regex(/^[1-9]\d{0,4}:[1-9]\d{0,4}$/).default("16:9"),
    playbackAllowed: z.boolean().optional()
}).strict();

export type VideoConfig = z.input<typeof WidgetConfigSchema>;
export type WidgetConfig = z.output<typeof WidgetConfigSchema>;

export function parseConfig(input: unknown): WidgetConfig {
    return WidgetConfigSchema.parse(input);
}
