import assert from "node:assert/strict";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {checkNpmPackage} from "../../../packages/widget-build/shared-resources/widget-preset/testNpmPackage.mjs";
import {Video, Widget, previewConfig} from "../dist/npm/index.js";
import {WidgetComponent} from "../dist/npm/ssr.js";
import contract from "../public/default.json" with {type: "json"};

const id = checkNpmPackage({css: true});
assert.equal(typeof Widget, "function");
assert.deepEqual(previewConfig, contract);
assert.ok(Object.isFrozen(previewConfig));

const translated = {...contract, translations: {"Play video": "Lire la vidéo"}};
const html = renderToStaticMarkup(createElement(WidgetComponent, {contract: translated}));
assert.ok(html.includes(`class="reactedge-${id}"`));
assert.ok(html.includes(`Lire la vidéo: ${contract.title}`));
assert.doesNotMatch(html, /<iframe|youtube-nocookie|ytimg/i);
assert.equal(renderToStaticMarkup(createElement(Video, translated)), html);
assert.match(renderToStaticMarkup(createElement(Video, {...contract, playbackAllowed: false})), /disabled/);
assert.match(renderToStaticMarkup(createElement(Video, {...contract, videoId: ""})), /Video unavailable/);
