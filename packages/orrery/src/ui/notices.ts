import type { AlertVariant } from "@cpluspatch/ui/ui/alert/alert.ts";

export type NoticeVariant = Extract<
    AlertVariant,
    "success" | "warning" | "destructive"
>;

export type Notices = {
    /** Replaces the notice. It clears itself after `clearAfterMs`, if given. */
    show: (variant: NoticeVariant, text: string, clearAfterMs?: number) => void;
    clear: () => void;
};
