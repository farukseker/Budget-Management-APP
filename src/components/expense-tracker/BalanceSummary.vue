<template>
  <section class="mt-6 grid gap-3 lg:grid-cols-[1.45fr_1fr_1fr]">
    <div class="balance-panel relative min-h-44 overflow-hidden rounded-box border border-base-content/10 p-5 sm:p-6">
      <p class="text-sm text-neutral-content/65">{{ t('Total balance · {currency}', { currency }) }}</p>
      <p class="mt-3 text-3xl font-semibold tabular-nums tracking-tight sm:text-4xl">{{ balance }}</p>
      <div class="absolute bottom-5 left-5 right-5 flex items-end justify-between sm:left-6 sm:right-6">
        <span class="text-xs text-neutral-content/55">{{ t('Last recorded {date}', { date: lastRecordDate }) }}</span>
        <span class="grid h-9 w-9 place-items-center rounded-full border border-neutral-content/15">
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M14 7l5 5-5 5" /></svg>
        </span>
      </div>
    </div>

    <article class="card border border-base-300/80 bg-base-100">
      <div class="card-body min-h-44 justify-between p-5">
        <div class="flex items-center justify-between">
          <span class="text-sm text-base-content/60">{{ t('Income') }} · {{ currency }}</span>
          <span class="grid h-8 w-8 place-items-center rounded-full bg-success/10 text-success">
            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 19V5M7 10l5-5 5 5" /></svg>
          </span>
        </div>
        <p class="text-2xl font-semibold tabular-nums text-success">{{ income }}</p>
      </div>
    </article>

    <article class="card border border-base-300/80 bg-base-100">
      <div class="card-body min-h-44 justify-between p-5">
        <div class="flex items-center justify-between">
          <span class="text-sm text-base-content/60">{{ t('Expense') }} · {{ currency }}</span>
          <span class="grid h-8 w-8 place-items-center rounded-full bg-error/10 text-error">
            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M7 14l5 5 5-5" /></svg>
          </span>
        </div>
        <p class="text-2xl font-semibold tabular-nums text-error">{{ expenses }}</p>
      </div>
    </article>
  </section>
</template>

<script setup lang="ts">
import { useI18n } from '../../i18n';

const { t } = useI18n();

defineProps<{
  currency: string;
  balance: string;
  income: string;
  expenses: string;
  lastRecordDate: string;
}>();
</script>
