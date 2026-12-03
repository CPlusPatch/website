import Footer from "@cpluspatch/ui/sections/footer/footer.astro";
import FooterBranding from "@site/components/page/footer-branding.astro";
import FooterFriend from "@site/components/page/footer-friend.astro";
import { friends } from "@site/data/friends.ts";
import { type StoryGroup, story } from "@site/gallery/story.ts";
import jessew from "@site/images/88x31s/jessew.png";

export const groups: StoryGroup[] = [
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
];
