import { type ClassValue, cx } from "../../lib/classes.ts";

/** The classes of an <OptionList>. */
export const optionListClasses = (className?: ClassValue): string[] =>
    cx("option-list", className);

/** The classes of an <OptionItem>. */
export const optionItemClasses = (className?: ClassValue): string[] =>
    cx("option-item", className);
