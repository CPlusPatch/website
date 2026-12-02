import { CLASS, ROOT_ATTR } from "./config.ts";
import type { Destructor } from "./destructor.ts";
import type { PhysicsElement } from "./element.ts";
import { grab, mouseHandlers } from "./matter.ts";

/** Below this viewport width a touch press suggests a desktop, not a mouse. */
const NARROW_VIEWPORT = 700;

const CLOSE_DEBOUNCE = 200;

const TOUCH_CLICK_WINDOW = 1000;

/** When the page was last touched, from performance.now(). */
let touchedAt = Number.NEGATIVE_INFINITY;
document.addEventListener(
    "touchstart",
    () => {
        touchedAt = performance.now();
    },
    { capture: true, passive: true },
);

const restartAnimation = (element: HTMLElement, attribute: string): void => {
    element.removeAttribute(attribute);
    void element.offsetWidth; // Force a style flush between the two
    element.setAttribute(attribute, "");
};

export class GravityGun {
    private readonly cursor: HTMLDivElement;
    private readonly sprite: HTMLDivElement;

    private equipped = false;
    private held: PhysicsElement | null = null;
    private hovered: PhysicsElement | null = null;
    private closeTimeout: ReturnType<typeof setTimeout> | undefined;

    constructor(
        private readonly simulation: Destructor,
        private readonly trigger: HTMLElement,
    ) {
        this.trigger.setAttribute("aria-pressed", "false");

        this.cursor = document.createElement("div");
        this.cursor.className = CLASS.cursor;
        this.cursor.setAttribute("aria-hidden", "true");
        this.sprite = document.createElement("div");
        this.sprite.className = CLASS.gun;
        this.cursor.append(this.sprite);
        document.body.append(this.cursor);

        this.listen();
    }

    get isEquipped(): boolean {
        return this.equipped;
    }

    private get sounds() {
        return this.simulation.sounds;
    }

    private listen(): void {
        // Links, menus and native drags get in the gun's way, and thrown
        // elements are props: stop their events here, equipped or not.
        for (const type of ["click", "contextmenu", "dragstart"]) {
            document.addEventListener(
                type,
                (event) => {
                    const thrown = this.simulation.container.contains(
                        event.target as Node,
                    );
                    if (thrown) event.stopPropagation();
                    if (thrown || this.equipped) event.preventDefault();
                },
                { capture: true },
            );
        }

        document.addEventListener("mousedown", (event) =>
            this.onMouseDown(event),
        );
        document.addEventListener("mousemove", (event) =>
            this.onMouseMove(event),
        );
        document.addEventListener("mouseup", (event) => this.onMouseUp(event));

        this.trigger.addEventListener("pointerenter", (event) => {
            if (event.pointerType === "mouse") this.sounds.play("weaponswitch");
        });
        this.trigger.addEventListener("click", (event) => this.press(event));
    }

    /**
     * Toggles the gun on a trigger press. Public so a consumer can forward the
     * click that created the simulation.
     */
    press(event: MouseEvent): void {
        // detail is 0 for keyboard activation, which has no position
        const keyboard = event.detail === 0;

        if (this.cannotAim(event, keyboard)) {
            this.trigger.dataset.hint =
                window.innerWidth <= NARROW_VIEWPORT ? "desktop" : "mouse";
            restartAnimation(this.trigger, "data-wiggle");
            this.sounds.play("dryfire");
            return;
        }

        if (!keyboard) this.moveTo(event.clientX, event.clientY);
        this.setEquipped(!this.equipped);
    }

    /** Whether the gun can't be aimed after this press: it needs a mouse. */
    private cannotAim(event: MouseEvent, keyboard: boolean): boolean {
        if (!matchMedia("(any-pointer: fine)").matches) return true;
        if (keyboard) return false;

        const { pointerType } = event as PointerEvent;
        return (
            pointerType === "touch" ||
            pointerType === "pen" ||
            // Touch emulation can pass a tap's click off as a mouse's. A mouse
            // never fires touchstart, so the one before it is the tell.
            performance.now() - touchedAt < TOUCH_CLICK_WINDOW
        );
    }

    setEquipped(equipped: boolean): void {
        if (this.equipped === equipped) return;
        this.equipped = equipped;

        this.trigger.setAttribute("aria-pressed", String(equipped));
        document.documentElement.toggleAttribute(ROOT_ATTR.equipped, equipped);
        this.updateSprite();

        if (equipped) {
            delete this.trigger.dataset.hint;
            this.sounds.play("select");
        } else {
            this.setHovered(null);
            this.sounds.play("weaponswitch");
        }
    }

    private onMouseDown(event: MouseEvent): void {
        this.moveTo(event.clientX, event.clientY);
        if (!this.equipped || this.trigger.contains(event.target as Node)) {
            return;
        }

        if (this.hovered) {
            this.pickUp(this.hovered, event);
        } else {
            this.sounds.play("dryfire");
            restartAnimation(this.sprite, "data-recoil");
        }
    }

    private onMouseMove(event: MouseEvent): void {
        this.moveTo(event.clientX, event.clientY);
        if (this.equipped) {
            mouseHandlers(this.simulation.mouse).mousemove(event);
        }
    }

    private onMouseUp(event: MouseEvent): void {
        this.moveTo(event.clientX, event.clientY);
        this.drop(event);
    }

    private moveTo(x: number, y: number): void {
        this.cursor.style.translate = `${x}px ${y}px`;
        if (this.equipped) this.setHovered(this.held ?? this.findTarget(x, y));
    }

    private findTarget(x: number, y: number): PhysicsElement | null {
        let target: PhysicsElement | null = null;
        for (const element of document.elementsFromPoint(x, y)) {
            const candidate = this.simulation.getPhysicsElement(element);
            if (
                candidate?.isOverGrabRegion(x, y) &&
                (!target || candidate.element.contains(target.element))
            ) {
                target = candidate;
            }
        }
        return target;
    }

    private setHovered(hovered: PhysicsElement | null): void {
        const previous = this.hovered;
        if (hovered === previous) return;

        previous?.setHover(false);
        hovered?.setHover(true);
        this.hovered = hovered;
        this.updateSprite();

        if (!this.equipped) return;
        if (hovered && !previous) this.playOpen();
        else if (!hovered && previous) this.playClose();
    }

    private pickUp(target: PhysicsElement, event: MouseEvent): void {
        if (this.held) this.drop(event);
        this.simulation.extract(target);
        if (!target.body) return;

        this.held = target;
        this.updateSprite();
        this.sounds.play("pickup");
        this.sounds.play("holdloop");

        mouseHandlers(this.simulation.mouse).mousedown(event);
        grab(this.simulation.mouseConstraint, [target.body]);
    }

    private drop(event: MouseEvent): void {
        mouseHandlers(this.simulation.mouse).mouseup(event);
        if (!this.held) return;

        this.held = null;
        this.updateSprite();
        this.sounds.stop("holdloop");
        this.sounds.play("drop");
        clearTimeout(this.closeTimeout);
        this.closeTimeout = undefined;
    }

    /** Opens the claws, or leaves them open if they are about to close. */
    private playOpen(): void {
        if (this.closeTimeout === undefined) {
            this.sounds.play("open");
        } else {
            clearTimeout(this.closeTimeout);
            this.closeTimeout = undefined;
        }
    }

    /** Debounced, so skimming across gaps between elements stays quiet. */
    private playClose(): void {
        clearTimeout(this.closeTimeout);
        this.closeTimeout = setTimeout(() => {
            this.sounds.play("close");
            this.closeTimeout = undefined;
        }, CLOSE_DEBOUNCE);
    }

    private updateSprite(): void {
        this.sprite.toggleAttribute("data-hover", this.hovered !== null);
        this.sprite.toggleAttribute("data-holding", this.held !== null);
    }
}
