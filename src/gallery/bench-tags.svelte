<script lang="ts">
import Badge from "@cpluspatch/ui/ui/badge/badge.svelte";
import { TAG_HINTS } from "./bench.ts";
import type { Tag } from "./story.ts";

type Props = {
    tags: Tag[];
};

const { tags }: Props = $props();
</script>

{#each tags as tag (tag)}
    <Badge variant="outline" tone="secondary" size="sm" title={TAG_HINTS[tag]}>
        {tag}
    </Badge>
{/each}
