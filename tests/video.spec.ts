import {expect, test, type Locator, type Page} from "@playwright/test";
import {execFileSync} from "node:child_process";
import {fileURLToPath} from "node:url";

// Playwright transforms JSX into test descriptors, so render in a plain Node process.
function renderHtml(contract: unknown) {
    return execFileSync(process.execPath, [
        "--import", "tsx", "--input-type=module", "-e",
        'import {renderHtml} from "./src/bootstrap/ssr/render.tsx"; process.stdout.write(renderHtml(JSON.parse(process.argv[1])))',
        JSON.stringify(contract)
    ], {
        encoding: "utf8",
        cwd: fileURLToPath(new URL("../", import.meta.url)),
        env: {...process.env, TSX_TSCONFIG_PATH: "tsconfig.app.json"}
    });
}

declare global {
    interface Window {
        renderVideo: (contract: unknown) => void;
        hydrateVideo: (contract: unknown) => void;
    }
}

const sample = {videoId: "M7lc1UVf-VE", title: "YouTube player demo"};
const embed = "https://www.youtube-nocookie.com/embed/";
let widget: Locator;
let button: Locator;
let player: Locator;
let requests: string[];

test.beforeEach(async ({page}) => {
    widget = page.locator("video-widget").first();
    button = widget.getByRole("button");
    player = widget.locator("iframe");
    requests = [];
    await page.route(/^https?:\/\/([^/]+\.)?(youtube(-nocookie)?\.com|ytimg\.com|googlevideo\.com|youtu\.be)\//i, route => {
        requests.push(route.request().url());
        return route.fulfill({contentType: "text/html", body: "<p>Mock player</p>"});
    });
});

async function mount(page: Page, contract: unknown) {
    await page.route("**/default.json*", route => route.fulfill({json: contract}));
    await page.goto("/?reactedge_debug=eager");
}

async function render(page: Page, overrides: Record<string, unknown>) {
    await page.evaluate(contract => window.renderVideo(contract), {...sample, ...overrides});
}

test("VID-001 Visitors see a poster or placeholder and can play the configured YouTube video with standard controls and fullscreen support.", async ({page}) => {
    await page.route("**/poster.svg", route => route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"/>',
    }));
    await mount(page, {...sample, poster: "/poster.svg"});
    await expect(widget.locator("img")).toBeVisible();
    await expect(button).toHaveAccessibleName(`Play video: ${sample.title}`);
    await button.click();
    await expect(player).toHaveAttribute("title", sample.title);
    await expect(player).toHaveAttribute("allowfullscreen");
    const src = new URL(await player.evaluate(frame => (frame as HTMLIFrameElement).src));
    expect(src.origin + src.pathname).toBe(embed + sample.videoId);
    expect(src.searchParams.get("autoplay")).toBe("1");
    expect(src.searchParams.get("controls") ?? "1").toBe("1");
});

test("VID-002 The video makes no YouTube requests and creates no player until the visitor activates playback.", async ({page}) => {
    await mount(page, {...sample, poster: "https://i.ytimg.com/vi/M7lc1UVf-VE/default.jpg"});
    await expect(button).toBeVisible();
    await expect(widget.locator("img, iframe")).toHaveCount(0);
    expect(requests).toEqual([]);
    await button.click();
    await expect.poll(() => requests).toHaveLength(1);
    expect(requests[0]).toContain(embed + sample.videoId);
    await expect(page.locator("script[src*='youtube']")).toHaveCount(0);
});

test("VID-003 The video reserves its configured aspect ratio across viewport sizes before and during playback.", async ({page}) => {
    for (const [options, ratio] of [[{}, 16 / 9], [{aspectRatio: "4:3"}, 4 / 3]] as const) {
        await test.step(`Check ratio ${ratio}`, async () => {
            await mount(page, {...sample, ...options});
            await expect(button).toBeVisible();
            const figure = widget.locator("figure");
            for (const width of [360, 960]) {
                await page.setViewportSize({width, height: 900});
                const size = await figure.boundingBox();
                expect(size!.width).toBeGreaterThan(width * 0.9);
                expect(size!.width).toBeLessThanOrEqual(width);
                expect(size!.width / size!.height).toBeCloseTo(ratio, 2);
            }
            const preview = await figure.boundingBox();
            await button.click();
            await expect(player).toBeVisible();
            expect(await player.boundingBox()).toEqual(preview);
        });
    }
});

test("VID-004 The server renders the video preview and hydration makes it interactive without replacing the preview.", async ({page}) => {
    const contract = {...sample, translations: {"Play video": "Lire la vidéo"}};
    const markup = renderHtml(contract);
    expect(markup).toContain("reactedge-video");
    expect(markup).toContain(sample.title);
    expect(markup).toContain("Lire la vidéo");
    expect(markup).not.toContain("<iframe");
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto("/tests/consumer.html");
    await widget.evaluate((host, html) => { host.innerHTML = html; }, markup);
    const original = await button.elementHandle();
    await page.evaluate(data => window.hydrateVideo(data), contract);
    await original.click();
    await expect(player).toHaveAttribute("title", sample.title);
    await expect.poll(() => requests[0]).toContain(embed + sample.videoId);
    expect(errors).toEqual([]);
});

test("VID-005 Keyboard users can focus the video play button and activate it with Enter or Space.", async ({page}) => {
    for (const key of ["Enter", "Space"]) {
        await test.step(key, async () => {
            await page.goto("/");
            await expect(button).toBeVisible();
            await page.keyboard.press("Tab");
            await expect(button).toBeFocused();
            await page.keyboard.press(key);
            await expect(player).toBeVisible();
        });
    }
});

test("VID-006 The video respects host consent and removes the player when permission is withdrawn.", async ({page}) => {
    await page.goto("/tests/consumer.html");
    await render(page, {playbackAllowed: false});
    await expect(button).toBeDisabled();
    await button.dispatchEvent("click");
    await expect(player).toHaveCount(0);
    await render(page, {playbackAllowed: true});
    await expect(button).toBeEnabled();
    expect(requests).toEqual([]);
    await button.click();
    await expect(player).toBeVisible();
    await render(page, {playbackAllowed: false});
    await expect(button).toBeDisabled();
    await expect(player).toHaveCount(0);
    await render(page, {playbackAllowed: true});
    await expect(button).toBeEnabled();
    await expect(player).toHaveCount(0);
});

test("VID-007 Changing the video identifier removes the previous player and shows a fresh preview.", async ({page}) => {
    await page.goto("/tests/consumer.html");
    await render(page, {});
    await button.click();
    await expect(player).toBeVisible();
    const previous = await player.elementHandle();
    const videoId = "aqz-KE-bpKQ";
    await render(page, {videoId});
    await expect(button).toBeVisible();
    await expect(player).toHaveCount(0);
    expect(await previous.evaluate(frame => frame.isConnected)).toBe(false);
    await button.click();
    await expect(player).toHaveAttribute("src", new RegExp(`/embed/${videoId}\\?`));
    await render(page, {});
    await expect(button).toBeVisible();
    await expect(player).toHaveCount(0);
});

test("VID-008 Invalid video configuration displays an unavailable message without loading a player.", async ({page}) => {
    for (const invalid of [{videoId: "../invalid!"}, {title: " "}, {aspectRatio: "0:0"}]) {
        await test.step(JSON.stringify(invalid), async () => {
            await mount(page, {...sample, ...invalid});
            await expect(widget.getByText("Video unavailable")).toBeVisible();
            await expect(widget.locator("iframe,button")).toHaveCount(0);
            expect(requests).toEqual([]);
        });
    }
});

test("VID-009 Hosts can assign one or more categories to video metadata without changing playback or displaying the categories.", async ({page}) => {
    for (const categories of [["Travel"], ["Travel", "Coastal walks"]]) {
        await mount(page, {...sample, metadata: {categories}});
        await expect(button).toHaveAccessibleName(`Play video: ${sample.title}`);
        await expect(widget).not.toContainText(/Travel|Coastal walks/);
        await button.click();
        await expect(player).toHaveAttribute("src", `${embed}${sample.videoId}?autoplay=1&controls=1`);
    }
});
