import { expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { describeBoth } from "../../../../../tests/browser/both.ts";
import TabList from "./tab-list.svelte";
import { initTabLists } from "./tabs.behaviour.ts";

describeBoth(
    "tab list",
    {
        astro: "packages/ui/src/ui/tabs/tab-list.astro",
        svelte: TabList,
        init: initTabLists,
    },
    (mount) => {
        test("tabs switch panels by click and by keys", async () => {
            const items = [
                { value: "props", label: "Props" },
                { value: "look", label: "Look" },
            ];
            const panels = await Promise.all(
                items.map((item, index) =>
                    commands.renderAstro(
                        "packages/ui/src/ui/tabs/tab-panel.astro",
                        {
                            props: {
                                tabs: "tabs-default",
                                value: item.value,
                                selected: index === 0,
                            },
                            slots: {
                                default: `<p>The ${item.label} panel.</p>`,
                            },
                        },
                    ),
                ),
            );
            const { container } = await mount({
                props: { id: "tabs-default", label: "Inspector", items },
            });
            container.insertAdjacentHTML("beforeend", panels.join(""));
            const props = page.getByRole("tab", { name: "Props" });
            const look = page.getByRole("tab", { name: "Look" });
            const propsPanel = page.getByRole("tabpanel", {
                name: "Props",
                includeHidden: true,
            });
            const lookPanel = page.getByRole("tabpanel", {
                name: "Look",
                includeHidden: true,
            });
            await expect.element(propsPanel).toBeVisible();
            await expect.element(lookPanel).not.toBeVisible();

            await look.click();
            await expect.element(look).toHaveAttribute("aria-selected", "true");
            await expect.element(lookPanel).toBeVisible();
            await expect.element(propsPanel).not.toBeVisible();

            await userEvent.keyboard("{ArrowLeft}");
            await expect.element(props).toHaveFocus();
            await expect
                .element(props)
                .toHaveAttribute("aria-selected", "true");
            await expect.element(propsPanel).toBeVisible();
            await expect.element(lookPanel).not.toBeVisible();

            await userEvent.keyboard("{End}");
            await expect.element(look).toHaveFocus();
            await expect.element(lookPanel).toBeVisible();

            await userEvent.keyboard("{Home}");
            await expect.element(props).toHaveFocus();
            await expect.element(propsPanel).toBeVisible();
        });
    },
);
