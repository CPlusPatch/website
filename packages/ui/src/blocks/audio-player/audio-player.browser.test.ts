import testTone from "@site/audio/test-tone.ogg?url";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
    type Rendered,
    renderAstro,
} from "../../../../../tests/browser/render.ts";
import { formatTime } from "../../lib/media.ts";
import { initAudioPlayer } from "./audio-player.behaviour.ts";

let rendered: Rendered | undefined;
let unbind: (() => void) | undefined;

afterEach(() => {
    unbind?.();
    unbind = undefined;
    rendered?.cleanup();
    vi.restoreAllMocks();
});

const render = async () => {
    rendered = await renderAstro(
        "packages/ui/src/blocks/audio-player/audio-player.astro",
        { props: { src: testTone, title: "Test Tone" } },
    );
    const root = rendered.container;
    const audio = root.querySelector("audio") as HTMLAudioElement;
    audio.muted = true;
    unbind = initAudioPlayer(root);

    return {
        root,
        audio,
        controls: root.querySelector(".audio-player__controls") as HTMLElement,
        time: root.querySelector(".audio-player__time") as HTMLElement,
        toggle: page.getByRole("button", { name: "Play Test Tone" }),
        seek: page.getByRole("slider", { name: "Seek" }),
    };
};

/** The player's `preload="none"` would otherwise wait for the idle upgrade. */
const loadMetadata = async (audio: HTMLAudioElement) => {
    audio.preload = "metadata";
    audio.load();
    await expect.poll(() => audio.readyState).toBeGreaterThanOrEqual(1);
};

test("our controls replace the browser's", async () => {
    const { audio, controls } = await render();

    expect(audio.controls).toBe(false);
    expect(controls.hidden).toBe(false);
});

test("the toggle plays and pauses, and shows which", async () => {
    const { audio, toggle } = await render();
    await loadMetadata(audio);

    await userEvent.click(toggle);

    await expect.poll(() => audio.paused).toBe(false);
    await expect.element(toggle).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(toggle);

    await expect.poll(() => audio.paused).toBe(true);
    await expect.element(toggle).toHaveAttribute("aria-pressed", "false");
});

test("the time shows the position and the length once the metadata loads", async () => {
    const { audio, time } = await render();

    await loadMetadata(audio);

    await expect
        .poll(() => time.textContent)
        .toBe(`0:00 / ${formatTime(audio.duration)}`);
    expect(audio.duration).toBeGreaterThan(0);
});

test("moving the seek slider moves the playback position", async () => {
    const { audio, seek } = await render();
    await loadMetadata(audio);
    const slider = seek.element() as HTMLInputElement;

    slider.value = String(audio.duration / 2);
    slider.dispatchEvent(new Event("input", { bubbles: true }));

    expect(audio.currentTime).toBeCloseTo(audio.duration / 2, 1);
    expect(slider.getAttribute("aria-valuetext")).toBe(
        `${formatTime(audio.currentTime)} of ${formatTime(audio.duration)}`,
    );
});

test("cleaning up gives the browser's controls back", async () => {
    const { audio, controls } = await render();

    unbind?.();
    unbind = undefined;

    expect(audio.controls).toBe(true);
    expect(controls.hidden).toBe(true);
});
