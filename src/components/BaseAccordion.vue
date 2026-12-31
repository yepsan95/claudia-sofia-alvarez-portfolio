<template>
  <div class="relative space-y-5">
    <div
      v-if="props.showTimelineMarkers && props.data.length"
      class="pointer-events-none absolute -bottom-12 top-8 left-0 w-[3px] bg-[rgba(181,154,92,0.3)]"
    />
    <base-collapse
      v-for="element in props.data"
      :key="element.id"
      :ref="(el) => setCollapseRef(element.id, el)"
      :title="element.title"
      title-class="flex items-center justify-start"
      :is-open="isCollapseOpen(element.id)"
      @update:is-open="(value) => handleCollapseToggle(element.id, value)"
    >
      <template v-if="props.showTimelineMarkers" #title>
        <div class="relative flex w-full items-center">
          <span :class="[markerPositionClass, firstLevelMarkerClass]" />
          <span :class="firstLevelLabelClass">
            {{ element.title }}
          </span>
        </div>
      </template>
      <slot :name="`content[${element.id}]`">
        <div v-if="props.hasTwoLevels" class="space-y-1">
          <base-collapse
            v-for="subElement in getSubElements(element)"
            :key="subElement.id"
            :ref="(el) => setCollapseRef(subElement.id, el)"
            :title="subElement.title"
            :is-open="isCollapseOpen(subElement.id)"
            @update:is-open="
              (value) => handleCollapseToggle(subElement.id, value)
            "
          >
            <template v-if="props.showTimelineMarkers" #title>
              <div class="relative flex w-full items-center">
                <span :class="[markerPositionClass, secondLevelMarkerClass]" />
                <span :class="secondLevelLabelClass">
                  {{ subElement.title }}
                </span>
              </div>
            </template>
            <slot :name="`content[${element.id}][${subElement.id}]`">
              <div
                class="px-4 pb-2 pt-4 text-sm text-[var(--text-secondary-light)] sm:px-6 lg:px-8"
              >
                {{ subElement.content }}
              </div>
            </slot>
          </base-collapse>
        </div>
        <div v-else class="space-y-1">
          {{ element.content }}
        </div>
      </slot>
    </base-collapse>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import type { ComponentPublicInstance, PropType } from "vue";
import BaseCollapse from "./BaseCollapse.vue";

export type AccordionItem = {
  title: string;
  id: string;
  content?: string | AccordionItem[];
};

/*
 * Timeline markers are centered on the vertical line (left: 0, 3px wide).
 * The title is offset by BaseCollapse's button padding (px-4 / sm:px-6 /
 * lg:px-8), so the marker is pulled back by that padding minus half the
 * line width (0.09375rem). Both levels share the same padding, hence the
 * same offset, so every marker lands on the line at every breakpoint.
 */
const markerPositionClass =
  "absolute left-[-0.90625rem] top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full sm:left-[-1.40625rem] lg:left-[-1.90625rem]";

const firstLevelMarkerClass =
  "h-4 w-4 border border-[rgba(181,154,92,0.72)] bg-[var(--color-gold)] shadow-[0_0_0_3px_rgba(244,240,232,0.92),0_6px_14px_rgba(22,24,29,0.12)]";

const secondLevelMarkerClass =
  "h-2.5 w-2.5 border-2 border-[var(--color-gold)] bg-[var(--color-paper)] shadow-[0_0_0_3px_rgba(244,240,232,0.92)]";

const firstLevelLabelClass =
  "section-label relative z-10 rounded-full border border-[rgba(181,154,92,0.72)] bg-[var(--color-paper)] px-4 py-2 text-[var(--text-primary-light)] shadow-[0_8px_24px_rgba(22,24,29,0.08)]";

const secondLevelLabelClass =
  "section-label relative z-10 rounded-full border border-[rgba(181,154,92,0.45)] bg-[var(--color-paper)] px-2.5 py-1 text-[0.625rem] text-[var(--text-secondary-light)] shadow-[0_4px_12px_rgba(22,24,29,0.06)]";

const props = defineProps({
  openCollapseState: {
    type: Object as PropType<Record<string, boolean>>,
    required: false,
    default: () => ({}),
  },
  defaultOpen: {
    type: Boolean,
    required: false,
    default: false,
  },
  hasTwoLevels: {
    type: Boolean,
    required: false,
    default: true,
  },
  showTimelineMarkers: {
    type: Boolean,
    required: false,
    default: false,
  },
  data: {
    type: Array as PropType<AccordionItem[]>,
    required: false,
    default: () => [
      {
        title: "collapse 1",
        id: "collapse 1",
        content: [
          { title: "collapse 1.1", id: "collapse 1.1", content: "⊂(◉‿◉)つ" },
          { title: "collapse 1.2", id: "collapse 1.2", content: "(ㆆ _ ㆆ)" },
          { title: "collapse 1.3", id: "collapse 1.3", content: "☜(⌒▽⌒)☞" },
        ],
      },
      {
        title: "collapse 2",
        id: "collapse 2",
        content: [
          { title: "collapse 2.1", id: "collapse 2.1", content: "⤜(ⱺ ʖ̯ⱺ)⤏" },
          { title: "collapse 2.2", id: "collapse 2.2", content: "ʕ·͡ᴥ·ʔ" },
          { title: "collapse 2.3", id: "collapse 2.3", content: "ʕっ•ᴥ•ʔっ" },
        ],
      },
    ],
  },
});

const emit = defineEmits<{
  (e: "update:openCollapseState", value: Record<string, boolean>): void;
}>();

const baseCollapseRefs = ref<Record<string, ComponentPublicInstance>>({});

const setCollapseRef = (
  id: string,
  el: Element | ComponentPublicInstance | null,
) => {
  if (el) {
    baseCollapseRefs.value[id] = el as ComponentPublicInstance;
  } else {
    delete baseCollapseRefs.value[id];
  }
};

const getSubElements = (element: AccordionItem): AccordionItem[] =>
  Array.isArray(element.content) ? element.content : [];

const isCollapseOpen = (id: string) =>
  props.openCollapseState[id] ?? props.defaultOpen;

const handleCollapseToggle = (id: string, value: boolean) => {
  if (isCollapseOpen(id) === value) return;
  emit("update:openCollapseState", { ...props.openCollapseState, [id]: value });
};

defineExpose({
  baseCollapseRefs,
});
</script>
