import Navbar from "@cpluspatch/ui/sections/navbar/navbar.astro";
import { type StoryGroup, story } from "@site/gallery/story.ts";

const NAV_LINKS = [
    { href: "/", label: "Home", active: true },
    { href: "/projects", label: "Projects" },
    { href: "/blog", label: "Blog" },
];

export const groups: StoryGroup[] = [
    {
        id: "navbar",
        title: "Navbar",
        category: "sections",
        min: "full",
        stories: [
            story("default", Navbar, { title: "CPlusPatch", links: NAV_LINKS }),
            story(
                "final-link",
                Navbar,
                {
                    title: "CPlusPatch",
                    links: NAV_LINKS,
                    finalLink: { href: "/contact", label: "Contact" },
                },
                { title: "With final link" },
            ),
            story(
                "external",
                Navbar,
                {
                    title: "CPlusPatch",
                    links: [
                        ...NAV_LINKS,
                        {
                            href: "https://github.com/cpluspatch",
                            label: "GitHub",
                            external: true,
                        },
                    ],
                    finalLink: {
                        href: "https://example.com",
                        label: "Elsewhere",
                        external: true,
                    },
                },
                { title: "With external links" },
            ),
            story("no-links", Navbar, { title: "CPlusPatch", links: [] }),
            story("many-links", Navbar, {
                title: "A rather long site title",
                links: Array.from({ length: 8 }, (_, i) => ({
                    href: `/page-${i + 1}`,
                    label: `Page ${i + 1}`,
                    active: i === 0,
                })),
                finalLink: { href: "/contact", label: "Contact" },
            }),
        ],
    },
];
