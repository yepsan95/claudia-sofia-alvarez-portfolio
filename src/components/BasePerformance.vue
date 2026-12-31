<template>
  <div class="px-4 sm:px-6 lg:px-8">
    <article
      class="my-5 w-full border border-[var(--border-soft)] bg-[rgba(248,244,237,0.88)] shadow-[var(--shadow-soft)]"
    >
      <div class="grid gap-0 lg:grid-cols-[minmax(10rem,12rem)_minmax(0,1fr)]">
        <div
          class="flex flex-wrap items-end gap-x-8 gap-y-4 border-b border-[var(--border-soft)] bg-[rgba(232,225,212,0.44)] px-5 py-5 lg:block lg:border-b-0 lg:border-r"
        >
          <div>
            <p class="section-label text-[var(--color-wine)]">Date</p>
            <p
              class="mt-3 font-display text-[2.6rem] leading-none text-[var(--text-primary-light)]"
            >
              {{ parsedDate?.day ?? "—" }}
            </p>
            <p
              v-if="parsedDate"
              class="mt-1 font-[var(--font-mono)] text-sm uppercase tracking-[0.12em] text-[var(--text-secondary-light)]"
            >
              {{ parsedDate.monthShort }} {{ parsedDate.year }}
            </p>
            <p
              v-if="parsedDate?.weekday"
              class="mt-1 text-sm text-[var(--text-secondary-light)]"
            >
              {{ parsedDate.weekday }}
            </p>
          </div>
          <div v-if="location" class="lg:mt-6">
            <p class="section-label text-[var(--color-cypress)]">City</p>
            <p class="mt-2 text-sm text-[var(--text-secondary-light)]">
              {{ location }}
            </p>
          </div>
        </div>
        <div class="min-w-0 px-5 py-6 sm:px-8 sm:py-8">
          <div class="flex flex-wrap items-baseline gap-x-3 gap-y-2 text-left">
            <p
              class="break-words font-display text-[2rem] leading-[0.95] text-[var(--text-primary-light)] sm:text-[2.45rem]"
            >
              {{ title }}
            </p>
            <p v-if="year" class="section-label text-[var(--color-slate-blue)]">
              {{ `composed ${year}` }}
            </p>
          </div>
          <div
            v-if="formattedInstrumentation"
            class="mt-5 border-t border-[var(--border-soft)] pt-5 text-left"
          >
            <p class="section-label text-[var(--color-wine)]">
              Instrumentation
            </p>
            <p
              class="mt-2 text-[1rem] leading-8 text-[var(--text-primary-light)]"
            >
              {{ `for ${formattedInstrumentation}` }}
            </p>
          </div>
          <div
            v-if="eventName"
            class="mt-5 border-t border-[var(--border-soft)] pt-5 text-left"
          >
            <p class="section-label text-[var(--color-cypress)]">Event</p>
            <p
              class="mt-2 text-[1rem] leading-8 text-[var(--text-primary-light)]"
            >
              {{ eventName }}
            </p>
          </div>
          <div
            v-if="performancePlace"
            class="mt-5 border-t border-[var(--border-soft)] pt-5 text-left"
          >
            <p class="section-label text-[var(--color-wine)]">Venue</p>
            <p
              class="mt-2 text-[1rem] leading-8 text-[var(--text-primary-light)]"
            >
              {{ performancePlace }}
            </p>
          </div>
        </div>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { PropType } from "vue";

const props = defineProps({
  // Performance fields (performancesData.json)
  eventName: { type: String, required: false },
  performancePlace: { type: String, required: false },
  performanceCity: { type: String, required: false },
  performanceCountry: { type: String, required: false },
  performanceDate: { type: String, required: false },
  // Work fields, looked up through the performance's workId
  title: { type: String, required: true },
  year: { type: [String, Number], required: false },
  instrumentation: {
    type: Array as PropType<string[]>,
    required: false,
    default: () => [],
  },
});

const parsedDate = computed(() => {
  const match = props.performanceDate?.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/);
  if (!match) return null;

  const [, year, month, day] = match;
  const date = new Date(
    Date.UTC(Number(year), Number(month) - 1, day ? Number(day) : 1),
  );
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(
      date,
    );

  return {
    year,
    day: day ? String(Number(day)) : null,
    monthShort: format({ month: "short" }),
    weekday: day ? format({ weekday: "long" }) : null,
  };
});

const location = computed(() =>
  [props.performanceCity, props.performanceCountry].filter(Boolean).join(", "),
);

const formattedInstrumentation = computed(() => {
  const items = props.instrumentation;
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
});
</script>
