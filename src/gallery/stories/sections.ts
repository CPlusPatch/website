import DisplayMenu from "@cpluspatch/ui/sections/display/display-menu.astro";
import Footer from "@cpluspatch/ui/sections/footer/footer.astro";
import Navbar from "@cpluspatch/ui/sections/navbar/navbar.astro";
import Section from "@cpluspatch/ui/sections/section/section.astro";
import SideHero from "@cpluspatch/ui/sections/side-hero/side-hero.astro";
import Sidebar from "@cpluspatch/ui/sections/sidebar/sidebar.astro";
import SidebarGroup from "@cpluspatch/ui/sections/sidebar/sidebar-group.astro";
import SidebarLink from "@cpluspatch/ui/sections/sidebar/sidebar-link.astro";
import FooterBranding from "../../components/page/footer-branding.astro";
import FooterFriend from "../../components/page/footer-friend.astro";
import { friends } from "../../data/friends.ts";
import jessew from "../../images/88x31s/jessew.png";
import greg from "../../images/greg.jpg";
import { BODY, type StoryGroup, story } from "../story.ts";
import Stack from "../story-stack.astro";
import { atEdge } from "./edges.ts";

const NAV_LINKS = [
    { href: "/", label: "Home", active: true },
    { href: "/projects", label: "Projects" },
    { href: "/blog", label: "Blog" },
];

// The links point at missing ids, so the scroll-spy leaves them alone.
const SIDEBAR_GROUPS = [
    story(
        "guides",
        SidebarGroup,
        { title: "Guides" },
        {
            children: [
                story(
                    "start",
                    SidebarLink,
                    { href: "#demo-start", current: true },
                    { slot: "Getting started" },
                ),
                story(
                    "theming",
                    SidebarLink,
                    { href: "#demo-theming" },
                    { slot: "Theming" },
                ),
            ],
        },
    ),
    story(
        "reference",
        SidebarGroup,
        { title: "Reference" },
        {
            children: [
                story(
                    "tokens",
                    SidebarLink,
                    { href: "#demo-tokens", meta: 42 },
                    { slot: "Tokens" },
                ),
                story(
                    "components",
                    SidebarLink,
                    { href: "#demo-components", meta: 27 },
                    { slot: "Components" },
                ),
            ],
        },
    ),
];

export const sections: StoryGroup[] = [
    {
        id: "section",
        title: "Section",
        category: "sections",
        description:
            "With an id, the heading names the section for screen readers.",
        min: "full",
        stories: [
            story(
                "default",
                Section,
                { id: "demo-section", title: "A section" },
                { slot: BODY },
            ),
            story(
                "alt",
                Section,
                {
                    id: "demo-section-alt",
                    title: "Alternate background",
                    alt: true,
                },
                { slot: BODY },
            ),
            story(
                "center",
                Section,
                {
                    id: "demo-section-center",
                    title: "Centered",
                    align: "center",
                },
                {
                    title: "Centered",
                    slot: `<p class="lead">Lead copy, centered under its heading.</p>`,
                },
            ),
        ],
    },
    {
        id: "side-hero",
        title: "Side hero",
        category: "sections",
        min: "full",
        stories: (["right", "left"] as const).map((side) =>
            story(
                side,
                SideHero,
                { side, image: { src: greg, alt: "Greg Heffley" } },
                {
                    slot: `<h2>Image on the ${side}</h2>${BODY}`,
                    title: `Image on the ${side}`,
                },
            ),
        ),
    },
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
    {
        id: "footer",
        title: "Footer",
        category: "sections",
        min: "full",
        stories: [
            story(
                "default",
                Footer,
                {
                    copyright: {
                        license: "CC BY-SA 4.0",
                        holder: "Testy McTestface",
                    },
                    tagline:
                        "This was a triumph\nI'm making a note here\nHuge success",
                    socials: [
                        {
                            name: "GitHub",
                            href: "https://github.com/cpluspatch",
                            icon: "lucide:github",
                            handle: "github.com/cpluspatch",
                        },
                        {
                            name: "Mastodon",
                            href: "https://mastodon.social/@grok",
                            icon: "lucide:message-circle",
                            handle: "@grok@mastodon.social",
                        },
                        {
                            name: "Website",
                            href: "https://example.com",
                            icon: "lucide:globe",
                        },
                        {
                            name: "Email",
                            href: "mailto:grok@example.com",
                            icon: "lucide:at-sign",
                            handle: "a-rather-long-address-for-wrapping@example.com",
                        },
                    ],
                },
                {
                    slots: {
                        branding: [
                            story("branding", FooterBranding, {
                                image: jessew,
                                alt: "A cool badge with a cool description.",
                            }),
                        ],
                        friends: friends.map((friend) =>
                            story(friend.name, FooterFriend, {
                                image: friend.image,
                                href: friend.href,
                                alt: `A small icon representing ${friend.name}'s website`,
                            }),
                        ),
                    },
                },
            ),
        ],
    },
    {
        id: "display-menu",
        title: "Display menu",
        category: "sections",
        description:
            "Theme, look overrides and effects for the whole page, through :has(), so a pick restyles this page. Here the choices aren't saved.",
        // One story: a second menu would share its radio names.
        stories: [
            story(
                "default",
                Stack,
                { style: atEdge("start", "end") },
                {
                    children: [
                        story("menu", DisplayMenu, {
                            id: "story-display-menu",
                            persist: false,
                            effects: [
                                {
                                    name: "story-scanlines",
                                    label: "Scanlines",
                                    key: "s",
                                },
                                {
                                    name: "story-cursor",
                                    label: "Cursor trail",
                                    fine: true,
                                },
                            ],
                        }),
                    ],
                },
            ),
        ],
    },
    {
        id: "sidebar",
        title: "Sidebar",
        category: "sections",
        description:
            "A collapsible menu on its own; open and sticky beside the content in a wide SidebarLayout, as on this page.",
        stories: [
            story(
                "collapsed",
                Sidebar,
                { label: "Docs" },
                { children: SIDEBAR_GROUPS },
            ),
            story(
                "open",
                Sidebar,
                { label: "Docs", open: true },
                { children: SIDEBAR_GROUPS },
            ),
        ],
    },
];
