export const COPIED = "Copied";
export const COPY_FAILED = "Couldn't copy. Copy the address bar instead.";

const COPIED_MS = 1500;
// A failure tells the reader what to do instead, so it stays long enough to read.
const FAILED_MS = 5000;

/**
 * Copies the page's address and says what happened, for a live region. The
 * status clears itself. Call `destroy` when the component goes.
 */
export class CopyLink {
    status = $state("");
    failed = $state(false);
    #timer: ReturnType<typeof setTimeout> | undefined;

    copy = async () => {
        clearTimeout(this.#timer);
        try {
            await navigator.clipboard.writeText(location.href);
            this.status = COPIED;
            this.failed = false;
        } catch {
            // Writing needs a secure page and, in some browsers, a permission.
            this.status = COPY_FAILED;
            this.failed = true;
        }
        this.#timer = setTimeout(
            () => {
                this.status = "";
                this.failed = false;
            },
            this.failed ? FAILED_MS : COPIED_MS,
        );
    };

    destroy = () => clearTimeout(this.#timer);
}
