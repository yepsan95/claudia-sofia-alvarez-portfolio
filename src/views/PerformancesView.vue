<template>
  <base-timeline
    title="Performances By Year"
    eyebrow="Performance Archive"
    empty-message="There are no performances to show yet."
    :timeline-data="performancesByYear"
    :filter-options="filterOptions"
    :sidebar-header="sidebarHeader"
    :sidebar-footer="sidebarFooter"
    group-by-month
    date-key="performanceDate"
  >
    <template #item="{ item }">
      <base-performance
        v-bind="getPerformanceProps(item as TimelinePerformance)"
      />
    </template>
  </base-timeline>
</template>

<script setup lang="ts">
import BaseTimeline from "../components/BaseTimeline.vue";
import BasePerformance from "../components/BasePerformance.vue";
import performancesData from "../data/performancesData.json" with { type: "json" };
import worksData from "../data/worksData.json" with { type: "json" };

type Performance = {
  id: number;
  workId: number | null;
  eventName: string | null;
  performancePlace: string | null;
  performanceCity: string | null;
  performanceCountry: string | null;
  performanceDate: string | null;
};

type Work = (typeof worksData)[number];

type TimelinePerformance = Performance & {
  title: string;
  year: number | null;
  instrumentation: string[];
  categories: string | null;
};

const sidebarHeader = "Performances";
const sidebarFooter = "© 2026 Claudia Sofía Alvarez";

// workId works like a foreign key into worksData: the work supplies the
// title, composition year, instrumentation and categories of a performance.
const worksById = new Map<number, Work>(
  worksData.map((work) => [work.id, work]),
);

const splitList = (value: string | null | undefined) =>
  value
    ? value
        .split(",")
        .map((entry) => entry.trim())
        .filter(Boolean)
    : [];

const performances: TimelinePerformance[] = (
  performancesData as Performance[]
).map((performance) => {
  const work =
    performance.workId !== null ? worksById.get(performance.workId) : undefined;

  return {
    ...performance,
    title: work?.title ?? performance.eventName ?? "Untitled performance",
    year: work?.year ?? null,
    instrumentation: splitList(work?.instrumentation),
    categories: work?.categories ?? null,
  };
});

const getYear = (date: string | null) => date?.match(/^(\d{4})-/)?.[1];

const performancesByYear = performances.reduce<
  Record<string, TimelinePerformance[]>
>((acc, performance) => {
  const year = getYear(performance.performanceDate);
  if (year) (acc[year] ??= []).push(performance);
  return acc;
}, {});

const categories = [
  ...new Set(performances.flatMap(({ categories }) => splitList(categories))),
];

const filterOptions = categories.map((category) => ({
  id: category,
  label: category.charAt(0).toUpperCase() + category.slice(1),
}));

const getPerformanceProps = (performance: TimelinePerformance) => ({
  title: performance.title,
  year: performance.year ?? undefined,
  instrumentation: performance.instrumentation,
  eventName: performance.eventName ?? undefined,
  performancePlace: performance.performancePlace ?? undefined,
  performanceCity: performance.performanceCity ?? undefined,
  performanceCountry: performance.performanceCountry ?? undefined,
  performanceDate: performance.performanceDate ?? undefined,
});
</script>
