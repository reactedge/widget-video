import assert from "node:assert/strict";
import test from "node:test";
import {previewConfig, readPreviewConfig, readWidgetConfig} from "../src/bootstrap/config/Config.ts";
import {renderHtml} from "../src/bootstrap/ssr/render.tsx";

test("Browser and preview validate the same frozen contract", () => {
    for (const resolve of [readPreviewConfig, readWidgetConfig]) {
        const config = resolve({videoId: previewConfig.videoId, title: " Clip "});
        assert.ok(Object.isFrozen(config));
        assert.equal(config.aspectRatio, "16:9");
        assert.equal(config.title, "Clip");
        for (const invalid of [null, {}, {...config, playbackAllowed: "false"}, {...config, videoId: "a&autoplay=1"}]) {
            assert.throws(() => resolve(invalid));
        }
    }
});

test("Server previews discard remote poster URLs and localize invalid contracts", () => {
    for (const poster of ["//i.ytimg.com/image", "/\\i.ytimg.com/image", "https://i.ytimg.com/image", "/\t/i.ytimg.com/image"]) {
        assert.doesNotMatch(renderHtml({...previewConfig, poster}), /<img|<link|ytimg/);
    }
    const html = renderHtml({translations: {"Video unavailable": "Vidéo indisponible"}});
    assert.match(html, /Vidéo indisponible/);
    assert.doesNotMatch(html, /<button|<iframe/);
});
