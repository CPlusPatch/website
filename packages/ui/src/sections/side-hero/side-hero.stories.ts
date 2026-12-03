import SideHero from "@cpluspatch/ui/sections/side-hero/side-hero.astro";
import { BODY, type StoryGroup, story } from "@site/gallery/story.ts";
import greg from "@site/images/greg.jpg";

export const groups: StoryGroup[] = [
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
];
