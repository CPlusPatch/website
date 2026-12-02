import { type ClassValue, cx } from "../../lib/classes.ts";

export type AlertVariant = "default" | "success" | "warning" | "destructive";

export interface AlertOptions {
    variant?: AlertVariant;
    icon?: string | boolean;
    class?: ClassValue;
}

/** The classes of an `<Alert>`. */
export const alertClasses = ({
    variant = "default",
    icon = false,
    class: className,
}: AlertOptions = {}): string[] =>
    cx(
        "alert",
        "panel",
        icon && "alert--icon",
        `alert--${variant}`,
        `tone-${variant === "default" ? "primary" : variant}`,
        className,
    );

const PREFIXES: Record<AlertVariant, string | null> = {
    default: null,
    success: "Success:",
    warning: "Warning:",
    destructive: "Error:",
};

/** The hidden prefix naming the variant, or null. Colour alone misses
 * screen readers. */
export const alertPrefix = (variant: AlertVariant = "default") =>
    PREFIXES[variant];
