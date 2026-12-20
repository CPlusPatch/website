import captions from "@site/video/test-pattern.en.vtt?url";
import mp4 from "@site/video/test-pattern.mp4?url";
import webm from "@site/video/test-pattern.webm?url";
import { afterEach, expect, test, vi } from "vitest";
import { page, server, userEvent } from "vitest/browser";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import { formatTime } from "../../lib/media.ts";
import { initMediaPlayer } from "./media-player.behaviour.ts";

/** WebKit's GStreamer build reads back a loaded video's previous volume and muted. */
const volumeUnreliable = server.browser === "webkit";

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

afterEach(() => {
    unbind?.();
    unbind = undefined;
    rendered?.cleanup();
    vi.restoreAllMocks();
});

const render = async ({ withCaptions = false } = {}) => {
    rendered = await renderAstro(
        "packages/ui/src/blocks/media-player/media-player.astro",
        {
            props: {
                src: [
                    { src: webm, type: "video/webm" },
                    { src: mp4, type: "video/mp4" },
                ],
                title: "Test pattern",
                tracks: withCaptions
                    ? [
                          {
                              src: captions,
                              srclang: "en",
                              label: "English",
                              default: true,
                          },
                      ]
                    : [],
            },
        },
    );
    const root = rendered.container;
    const video = root.querySelector("video") as HTMLVideoElement;
    unbind = initMediaPlayer(root);
    await expect.poll(() => video.readyState).toBeGreaterThanOrEqual(1);
    video.muted = true;

    return {
        root,
        video,
        controls: root.querySelector(".media-player__controls") as HTMLElement,
        time: root.querySelector(".media-player__time") as HTMLElement,
        toggle: page.getByRole("button", { name: "Play Test pattern" }),
        seek: page.getByRole("slider", { name: "Seek" }),
        mute: page.getByRole("button", { name: "Mute" }),
        // Hidden below a container width, so no role query.
        volume: root.querySelector(".media-player__volume") as HTMLInputElement,
        captionsButton: page.getByRole("button", { name: "Captions" }),
        track: video.textTracks[0] as TextTrack,
    };
};

/** Browsers differ on whether a default track starts showing. */
const showCaptions = async (
    track: TextTrack,
    button: ReturnType<typeof page.getByRole>,
) => {
    track.mode = "showing";
    await expect.element(button).toHaveAttribute("aria-pressed", "true");
};

const setSlider = (slider: HTMLInputElement, value: number) => {
    slider.value = String(value);
    slider.dispatchEvent(new Event("input", { bubbles: true }));
};

test("our controls replace the browser's", async () => {
    const { video, controls } = await render();

    expect(video.controls).toBe(false);
    expect(controls.hidden).toBe(false);
});

test("the toggle plays and pauses, and the time follows", async () => {
    const { video, toggle, time } = await render();

    await userEvent.click(toggle);

    await expect.poll(() => video.paused).toBe(false);
    await expect.element(toggle).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => video.currentTime).toBeGreaterThan(0);

    await userEvent.click(toggle);

    await expect.poll(() => video.paused).toBe(true);
    await expect.element(toggle).toHaveAttribute("aria-pressed", "false");
    expect(time.textContent).toBe(
        `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`,
    );
});

test("moving the seek slider moves the playback position", async () => {
    const { video, seek } = await render();
    const half = video.duration / 2;

    setSlider(seek.element() as HTMLInputElement, half);

    expect(video.currentTime).toBeCloseTo(half, 1);
    expect(seek.element().getAttribute("aria-valuetext")).toBe(
        `${formatTime(video.currentTime)} of ${formatTime(video.duration)}`,
    );
});

test.skipIf(volumeUnreliable)(
    "the mute button toggles muted and shows it",
    async () => {
        const { video, mute, volume } = await render();
        video.muted = false;
        video.volume = 0.5;
        await expect.element(mute).toHaveAttribute("aria-pressed", "false");

        await userEvent.click(mute);

        await expect.poll(() => video.muted).toBe(true);
        await expect.element(mute).toHaveAttribute("aria-pressed", "true");
        await expect.poll(() => volume.value).toBe("0");

        await userEvent.click(mute);

        await expect.poll(() => video.muted).toBe(false);
        await expect.element(mute).toHaveAttribute("aria-pressed", "false");
        await expect.poll(() => volume.value).toBe("0.5");
    },
);

test.skipIf(volumeUnreliable)(
    "the volume slider sets the volume, and zero means muted",
    async () => {
        const { video, volume, mute } = await render();
        video.muted = false;
        await expect.element(mute).toHaveAttribute("aria-pressed", "false");

        setSlider(volume, 0.25);

        await expect.poll(() => video.volume).toBeCloseTo(0.25);
        expect(video.muted).toBe(false);

        setSlider(volume, 0);

        await expect.poll(() => video.muted).toBe(true);
        await expect.element(mute).toHaveAttribute("aria-pressed", "true");
    },
);

test.skipIf(volumeUnreliable)(
    "unmuting at volume zero restores full volume",
    async () => {
        const { video, mute, volume } = await render();
        setSlider(volume, 0);
        await expect.poll(() => video.volume).toBe(0);
        await expect.element(mute).toHaveAttribute("aria-pressed", "true");

        await userEvent.click(mute);

        await expect.poll(() => video.muted).toBe(false);
        await expect.poll(() => video.volume).toBe(1);
    },
);

test("the captions button shows and hides the track", async () => {
    const { captionsButton, track } = await render({ withCaptions: true });
    await showCaptions(track, captionsButton);

    await userEvent.click(captionsButton);

    await expect.poll(() => track.mode).toBe("hidden");
    await expect
        .element(captionsButton)
        .toHaveAttribute("aria-pressed", "false");

    await userEvent.click(captionsButton);

    await expect.poll(() => track.mode).toBe("showing");
    await expect
        .element(captionsButton)
        .toHaveAttribute("aria-pressed", "true");
});

test("there is no captions button without a track", async () => {
    await render();

    await expect
        .element(page.getByRole("button", { name: "Captions" }))
        .not.toBeInTheDocument();
});

test("K plays and pauses", async () => {
    const { video, toggle } = await render();
    (toggle.element() as HTMLElement).focus();

    await userEvent.keyboard("k");

    await expect.poll(() => video.paused).toBe(false);

    await userEvent.keyboard("k");

    await expect.poll(() => video.paused).toBe(true);
});

test.skipIf(volumeUnreliable)("M mutes and unmutes", async () => {
    const { video, toggle, mute } = await render();
    video.muted = false;
    await expect.element(mute).toHaveAttribute("aria-pressed", "false");
    (toggle.element() as HTMLElement).focus();

    await userEvent.keyboard("m");

    await expect.poll(() => video.muted).toBe(true);

    await userEvent.keyboard("m");

    await expect.poll(() => video.muted).toBe(false);
});

test("C toggles the captions", async () => {
    const { toggle, track, captionsButton } = await render({
        withCaptions: true,
    });
    await showCaptions(track, captionsButton);
    (toggle.element() as HTMLElement).focus();

    await userEvent.keyboard("c");

    await expect.poll(() => track.mode).toBe("hidden");

    await userEvent.keyboard("c");

    await expect.poll(() => track.mode).toBe("showing");
});

test("J and L skip back and forward 10 seconds", async () => {
    const { video, toggle } = await render();
    video.currentTime = 11;
    await expect.poll(() => video.seeking).toBe(false);
    (toggle.element() as HTMLElement).focus();

    await userEvent.keyboard("j");

    expect(video.currentTime).toBeCloseTo(1, 1);

    await userEvent.keyboard("l");

    expect(video.currentTime).toBeCloseTo(11, 1);
});

test("Space on the video plays and pauses", async () => {
    const { video } = await render();
    video.focus();

    await userEvent.keyboard(" ");

    await expect.poll(() => video.paused).toBe(false);

    await userEvent.keyboard(" ");

    await expect.poll(() => video.paused).toBe(true);
});

test("a shortcut with a modifier does nothing", async () => {
    const { video, toggle } = await render();
    (toggle.element() as HTMLElement).focus();

    await userEvent.keyboard("{Control>}k{/Control}");

    expect(video.paused).toBe(true);
});

test("clicking the video plays and pauses", async () => {
    const { video } = await render();
    const target = page.elementLocator(video);

    await userEvent.click(target);

    await expect.poll(() => video.paused).toBe(false);

    await userEvent.click(target);

    await expect.poll(() => video.paused).toBe(true);
});

test("the video can be focused by click but not by tab, and cleanup undoes that", async () => {
    const { video } = await render();

    expect(video.tabIndex).toBe(-1);

    unbind?.();
    unbind = undefined;

    expect(video.hasAttribute("tabindex")).toBe(false);
    expect(video.controls).toBe(true);
});
