import { type ClassValue, cx } from "../../lib/classes.ts";

export type BreadcrumbItem = { label: string; href?: string };

export type BreadcrumbTag = "span" | "h1" | "h2" | "h3";

/** The classes of the `<Breadcrumbs>` root. */
export const breadcrumbsClasses = (className?: ClassValue): string[] =>
    cx("breadcrumbs", className);

/** The classes of a crumb: a link, or the current page. */
export const breadcrumbClasses = (current: boolean): string[] =>
    cx("breadcrumbs__crumb", current && "breadcrumbs__crumb--current");
