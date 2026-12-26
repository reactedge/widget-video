# @reactedge/video

Render one YouTube video in a React 19 client component. Import the stylesheet once.

```tsx
import { Video, previewConfig, type VideoConfig } from "@reactedge/video";
import "@reactedge/video/styles.css";

export function Clip({ clip = previewConfig, mediaAllowed }: {
    clip?: VideoConfig;
    mediaAllowed: boolean;
}) {
    return <Video {...clip} playbackAllowed={mediaAllowed} />;
}
```

Supply an 11-character YouTube `videoId` and a nonempty `title`. Changing the ID removes the player and requires a new activation. Optional `aspectRatio` uses positive integer width and height, such as `4:3`, and defaults to `16:9`. For `poster`, use a root-relative path such as `/assets/clip.jpg` served locally without redirects. Remote URLs show the placeholder. Pass a `translations` dictionary keyed by source text such as `Play video` or `Video unavailable`.

## Categories

Optionally add `metadata.categories` so a future listing can group videos from their configuration. Supply one or more nonblank strings. The widget trims surrounding whitespace and keeps the original order and capitalization. Categories stay in the configuration and are never displayed or sent to YouTube.

```json
{
  "videoId": "M7lc1UVf-VE",
  "title": "YouTube player demo",
  "metadata": {
    "categories": ["tutorials", "demos"]
  }
}
```

## Host consent

Omit `playbackAllowed` only if no additional consent is required. Otherwise start with `false` on both server and client. Pass the host's current media permission on each render. Withdrawal removes the iframe. Granting permission enables the button and never starts playback by itself.

With `@reactedge/cookie-consent`, use the host's `onConsentChange` handler to update permission if the notice and policy cover YouTube. Analytics acceptance alone does not establish media permission. Preserve the host's tracking cleanup when using that callback. Video reads no consent storage and loads no SDK. Allow frames from `https://www.youtube-nocookie.com` in the host's content security policy.

## ReactEdge

For server previews use `<WidgetComponent contract={clip} />` from `@reactedge/video/ssr`. Hydrate the same contract with `Widget({container, contract: clip, bootstrap: {}, hydrate: true})` from the package root. Use the React component for live prop changes.

## Development

Place this repository at `widgets/video` in the ReactEdge platform checkout for the shared build tools. Run `npm run build`, `npm run lint`, `npm run test:package` and `TSX_TSCONFIG_PATH=tsconfig.app.json node --import tsx --test tests/config.test.ts` here. Run `mise run widget-test -- video` from the platform root for all nine browser capabilities. The tests intercept YouTube requests.
