<template>
  <div class="surface-paper min-h-screen pt-16 md:pt-[70px]">
    <div
      v-if="showSidebarBackdrop"
      class="fixed inset-0 z-10 bg-slate-950/35 lg:hidden"
      @click="closeSidebar"
    />
    <base-sidebar
      :is-open="isSidebarOpen"
      :is-desktop="isDesktop"
      :header="sidebarHeader"
      :footer="sidebarFooter"
      :options="sidebarOptions"
      @option-click="handleSidebarOptionClick"
    />
    <button
      type="button"
      class="button-secondary fixed z-20 rounded-full px-4 py-2 text-sm transition-all duration-300"
      :class="toggleButtonClass"
      :aria-expanded="isSidebarOpen"
      :aria-controls="sidebarId"
      @click="toggleSidebar"
    >
      {{ isSidebarOpen ? "Hide years" : "Show years" }}
    </button>
    <main
      class="overflow-y-auto transition-[margin] duration-300"
      :class="mainContentClass"
    >
      <div class="mx-auto max-w-[84rem] px-4 pb-8 pt-20 sm:px-6 lg:px-10">
        <div
          class="grid gap-8 border-b border-[rgba(94,90,85,0.14)] pb-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.65fr)]"
        >
          <div>
            <p class="section-label text-[var(--color-wine)]">
              {{ props.eyebrow }}
            </p>
            <p
              class="mt-4 max-w-[13ch] font-display text-[2.85rem] leading-[0.9] text-[var(--text-primary-light)] sm:text-[4.35rem]"
            >
              {{ props.title }}
            </p>
          </div>
          <div
            v-if="props.subtitle"
            class="lg:self-end lg:border-l lg:border-[rgba(94,90,85,0.14)] lg:pl-8"
          >
            <p
              class="max-w-[32rem] text-base leading-8 text-[var(--text-secondary-light)] sm:text-[1.05rem]"
            >
              {{ props.subtitle }}
            </p>
          </div>
        </div>
      </div>
      <div
        v-if="props.filterOptions.length"
        class="mx-auto flex max-w-[84rem] justify-start px-4 pb-8 sm:px-6 lg:px-10"
      >
        <base-filter v-model="selectedFilters" :options="props.filterOptions" />
      </div>
      <div class="mx-auto max-w-[84rem] px-4 pb-12 sm:px-5 lg:px-10 2xl:px-0">
        <p
          v-if="!sortedYears.length"
          class="px-4 py-10 text-[var(--text-secondary-light)] sm:px-6 lg:px-8"
        >
          {{ props.emptyMessage }}
        </p>
        <base-accordion
          v-else-if="props.groupByMonth"
          class="pb-10"
          :data="accordionData"
          :open-collapse-state="openCollapseState"
          :has-two-levels="true"
          :show-timeline-markers="true"
          ref="baseAccordionRef"
          @update:open-collapse-state="openCollapseState = $event"
        >
          <template
            v-for="monthGroup in monthGroups"
            :key="monthGroup.id"
            #[`content[${monthGroup.year}][${monthGroup.id}]`]
          >
            <template
              v-for="(item, index) in monthGroup.items"
              :key="`item-${monthGroup.id}-${index}`"
            >
              <slot name="item" :item="item" :year="monthGroup.year">
                <base-work v-bind="getWorkProps(item, monthGroup.year)" />
              </slot>
            </template>
          </template>
        </base-accordion>
        <base-accordion
          v-else
          class="pb-10"
          :data="accordionData"
          :open-collapse-state="openCollapseState"
          :has-two-levels="false"
          :show-timeline-markers="true"
          ref="baseAccordionRef"
          @update:open-collapse-state="openCollapseState = $event"
        >
          <template
            v-for="year in sortedYears"
            :key="year"
            #[`content[${year}]`]
          >
            <template
              v-for="(item, index) in filteredTimelineData[year]"
              :key="`item-${year}-${index}`"
            >
              <slot name="item" :item="item" :year="year">
                <base-work v-bind="getWorkProps(item, year)" />
              </slot>
            </template>
          </template>
        </base-accordion>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import type { PropType } from "vue";
import BaseAccordion from "./BaseAccordion.vue";
import BaseFilter from "./BaseFilter.vue";
import BaseSidebar from "./BaseSidebar.vue";
import BaseWork from "./BaseWork.vue";

type FilterOption = {
  id: string;
  label: string;
};

type TimelineItem = {
  title: string;
  instrumentation?: string[];
  description?: string | null;
  premiereDate?: string | null;
  premierePlace?: string | null;
  publishDate?: string | null;
  duration?: string | null;
  videoUrl?: string | null;
  embeddedVideoUrl?: string | null;
  categories?: string | null;
  [key: string]: unknown;
};

type TimelineData = Record<string, TimelineItem[]>;

type ItemDate = { month: number; sortKey: string };

type MonthGroup = {
  id: string;
  year: string;
  month: number;
  title: string;
  items: TimelineItem[];
};

const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  timeZone: "UTC",
});

const props = defineProps({
  title: {
    type: String,
    required: false,
    default: "Base Timeline Title",
  },
  subtitle: {
    type: String,
    required: false,
  },
  eyebrow: {
    type: String,
    required: false,
    default: "Catalogue of Works",
  },
  emptyMessage: {
    type: String,
    required: false,
    default: "There are no entries to show yet.",
  },
  /*
   * When true, each year is split into months (January to December),
   * using the ISO date (yyyy-mm-dd...) found in each item's `dateKey` field.
   * Only months that contain items are rendered.
   */
  groupByMonth: {
    type: Boolean,
    required: false,
    default: false,
  },
  dateKey: {
    type: String,
    required: false,
    default: "date",
  },
  timelineData: {
    type: Object as PropType<TimelineData>,
    required: false,
    default: () => ({}),
  },
  filterOptions: {
    type: Array as PropType<FilterOption[]>,
    required: false,
    default: () => [],
  },
  sidebarHeader: {
    type: String,
    required: false,
    default: "My Sidebar",
  },
  sidebarFooter: {
    type: String,
    required: false,
    default: "© 2025 My App",
  },
});

const selectedFilters = ref<string[]>([]);
const openCollapseState = ref<{ [key: string]: boolean }>({});
const baseAccordionRef = ref<InstanceType<typeof BaseAccordion> | null>(null);
const isSidebarOpen = ref(false);
const isDesktop = ref(false);
const sidebarId = "timeline-sidebar";

const updateViewportState = () => {
  const desktop = window.innerWidth >= 1024;
  const breakpointChanged = desktop !== isDesktop.value;
  isDesktop.value = desktop;

  if (breakpointChanged) {
    isSidebarOpen.value = desktop;
  }
};

const matchesSelectedFilters = (work: TimelineItem) => {
  if (!selectedFilters.value.length) return true;
  const categories = work.categories
    ? work.categories.split(",").map((category) => category.trim())
    : [];

  return selectedFilters.value.some((selectedFilter) =>
    categories.includes(selectedFilter),
  );
};

const filteredTimelineData = computed<TimelineData>(() =>
  Object.fromEntries(
    Object.entries(props.timelineData)
      .map(([year, works]) => [
        year,
        works.filter(
          (item) =>
            matchesSelectedFilters(item) &&
            (!props.groupByMonth || getItemDate(item) !== null),
        ),
      ])
      .filter(([, works]) => works.length > 0),
  ),
);

const sortedYears = computed(() =>
  Object.keys(filteredTimelineData.value).sort(
    (yearA, yearB) => Number(yearB) - Number(yearA),
  ),
);

const sidebarOptions = computed<{ label: string; id: string }[]>(() =>
  sortedYears.value.map((value) => ({
    label: value,
    id: value,
  })),
);

const getItemDate = (item: TimelineItem): ItemDate | null => {
  const value = item[props.dateKey];
  if (typeof value !== "string") return null;
  const match = value.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/);
  if (!match) return null;
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  return { month, sortKey: `${match[1]}-${match[2]}-${match[3] ?? "00"}` };
};

const monthGroupsByYear = computed<Record<string, MonthGroup[]>>(() => {
  if (!props.groupByMonth) return {};

  return Object.fromEntries(
    sortedYears.value.map((year) => {
      const groups = new Map<number, MonthGroup>();

      filteredTimelineData.value[year]
        .map((item) => ({ item, date: getItemDate(item) }))
        .filter((entry): entry is { item: TimelineItem; date: ItemDate } =>
          Boolean(entry.date),
        )
        .sort((a, b) => a.date.sortKey.localeCompare(b.date.sortKey))
        .forEach(({ item, date }) => {
          let group = groups.get(date.month);
          if (!group) {
            group = {
              id: `${year}-${String(date.month).padStart(2, "0")}`,
              year,
              month: date.month,
              title: monthFormatter.format(Date.UTC(2000, date.month - 1, 1)),
              items: [],
            };
            groups.set(date.month, group);
          }
          group.items.push(item);
        });

      return [year, [...groups.values()].sort((a, b) => a.month - b.month)];
    }),
  );
});

const monthGroups = computed(() =>
  Object.values(monthGroupsByYear.value).flat(),
);

const accordionData = computed(() =>
  sortedYears.value.map((year) => ({
    title: year,
    id: year,
    content: props.groupByMonth
      ? (monthGroupsByYear.value[year] ?? []).map((group) => ({
          title: group.title,
          id: group.id,
        }))
      : undefined,
  })),
);

const getWorkProps = (item: TimelineItem, year: string) => ({
  year,
  title: item.title,
  instrumentation: item.instrumentation ?? [],
  description: item.description ?? undefined,
  premiereDate: item.premiereDate ?? undefined,
  premierePlace: item.premierePlace ?? undefined,
  publishDate: item.publishDate ?? undefined,
  duration: item.duration ?? "",
  videoUrl: item.videoUrl ?? undefined,
  embeddedVideoUrl: item.embeddedVideoUrl ?? undefined,
});

const mainContentClass = computed(() =>
  isDesktop.value && isSidebarOpen.value ? "lg:ml-64" : "ml-0",
);

const toggleButtonClass = computed(() =>
  isDesktop.value && isSidebarOpen.value
    ? "left-[280px] top-[94px]"
    : "left-4 top-20 md:top-[94px]",
);

const showSidebarBackdrop = computed(
  () => !isDesktop.value && isSidebarOpen.value,
);

watch(
  [sidebarOptions, monthGroups],
  ([options, groups]) => {
    const ids = [
      ...options.map((option) => option.id),
      ...groups.map((group) => group.id),
    ];
    openCollapseState.value = Object.fromEntries(
      ids.map((id) => [id, openCollapseState.value[id] ?? true]),
    );
  },
  { immediate: true },
);

onMounted(() => {
  updateViewportState();
  window.addEventListener("resize", updateViewportState);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", updateViewportState);
});

const handleSidebarOptionClick = async (optionId: string) => {
  if (!baseAccordionRef.value) return;
  const previousCollapseState = openCollapseState.value[optionId];
  const collapseRef = baseAccordionRef.value?.baseCollapseRefs[optionId]?.$el;
  openCollapseState.value[optionId] = true;

  const offset = openCollapseState.value[optionId] ? -60 : 0;
  if (!previousCollapseState) {
    await nextTick();
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  await scrollToCollapse(collapseRef, offset);

  if (!isDesktop.value) {
    isSidebarOpen.value = false;
  }
};

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value;
};

const closeSidebar = () => {
  isSidebarOpen.value = false;
};

const scrollToCollapse = async (el: HTMLElement, offset: number) => {
  if (!el) return;
  await nextTick();
  await new Promise(requestAnimationFrame);
  await new Promise(requestAnimationFrame);

  const elementPosition = el.getBoundingClientRect().top + window.scrollY;
  const offsetPosition = elementPosition + offset;

  window.scrollTo({
    top: offsetPosition,
    behavior: "smooth",
  });
};
</script>

<style>
html {
  overflow-anchor: none;
}
</style>
