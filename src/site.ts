export const site = {
    name: "CPlusPatch",
} as const;

/** Self-hosted Plausible, loaded in production builds only. */
export const analytics = {
    domain: "cpluspatch.com",
    host: "https://logs.cpluspatch.com",
    script: "/js/script.outbound-links.js",
} as const;
