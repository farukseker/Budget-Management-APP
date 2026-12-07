<template>
  <section id="budget-section" class="mt-6">
    <div class="mb-3 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-lg font-semibold">{{ t('Monthly budgets') }}</h2>
        <p class="mt-1 text-sm text-base-content/55">{{ t('Compared with actual expenses') }}</p>
      </div>
      <div class="flex items-center gap-2">
        <input v-model="selectedMonth" type="month" class="input input-sm" :aria-label="t('Budget period')" />
        <button class="btn btn-ghost btn-sm" type="button" @click="emit('create')">{{ t('Add budget') }}</button>
      </div>
    </div>

    <div class="grid gap-3 lg:grid-cols-2">
      <article v-for="usage in usages" :key="usage.budget.id" class="card border border-base-300/80 bg-base-100">
        <div class="card-body p-4">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h3 class="card-title text-base">{{ categoryName(usage.budget.categoryId) }}</h3>
              <p class="text-xs text-base-content/45">{{ usage.budget.currency }} · {{ t('Monthly limit') }}</p>
            </div>
            <div class="flex gap-1">
              <button class="btn btn-ghost btn-xs" type="button" :aria-label="t('Edit budget for {category}', { category: categoryName(usage.budget.categoryId) })" @click="emit('edit', usage.budget)">{{ t('Edit') }}</button>
              <button class="btn btn-ghost btn-xs text-error" type="button" :aria-label="t('Delete budget for {category}', { category: categoryName(usage.budget.categoryId) })" @click="emit('delete', usage.budget)">{{ t('Delete') }}</button>
            </div>
          </div>
          <div class="mt-3 flex items-end justify-between gap-3">
            <div><span class="text-xs text-base-content/55">{{ t('Spent') }}</span><p class="font-semibold tabular-nums">{{ formatAmount(usage.spentMinor, usage.budget.currency) }}</p></div>
            <div class="text-right"><span class="text-xs text-base-content/55">{{ usage.isOverBudget ? t('Over budget') : t('Remaining') }}</span><p class="font-semibold tabular-nums" :class="usage.isOverBudget ? 'text-error' : ''">{{ formatAmount(usage.remainingMinor < 0 ? -usage.remainingMinor : usage.remainingMinor, usage.budget.currency) }}</p></div>
          </div>
          <progress class="progress mt-3 w-full" :class="usage.isOverBudget ? 'progress-error' : usage.percentageUsed >= 80 ? 'progress-warning' : 'progress-primary'" :value="Math.min(Math.round(usage.percentageUsed), 100)" max="100"></progress>
          <p class="mt-1 text-xs text-base-content/55">{{ t('{percent}% used · Limit {amount}', { percent: usage.percentageUsed.toFixed(1), amount: formatAmount(usage.budget.limitMinor, usage.budget.currency) }) }}</p>
        </div>
      </article>
      <article v-for="category in categoriesWithoutBudget" :key="category.id" class="card border border-dashed border-base-300/80 bg-base-100">
        <div class="card-body p-4">
          <div class="flex items-center justify-between gap-3">
            <div><h3 class="card-title text-base">{{ categoryName(category.id) }}</h3><p class="text-xs text-base-content/45">{{ t('No budget set for this month') }}</p></div>
            <button class="btn btn-sm" type="button" @click="emit('create', category.id)">{{ t('Add budget') }}</button>
          </div>
        </div>
      </article>
    </div>
    <p v-if="usages.length === 0 && categoriesWithoutBudget.length === 0" class="card border border-base-300/80 bg-base-100 px-4 py-8 text-center text-sm text-base-content/55">{{ t('No spending categories to show for this period.') }}</p>
  </section>
</template>

<script setup lang="ts">
import { useI18n } from '../../i18n';
import type { BudgetUsage } from '../../data/budgets';
import type { BudgetDocument, CategoryDocument } from '../../data/types';

const { t } = useI18n();

defineProps<{
  usages: BudgetUsage[];
  categoriesWithoutBudget: CategoryDocument[];
  categoryName: (id: string) => string;
  formatAmount: (amountMinor: number, currency: string) => string;
}>();

const emit = defineEmits<{
  create: [categoryId?: string];
  edit: [budget: BudgetDocument];
  delete: [budget: BudgetDocument];
}>();

const selectedMonth = defineModel<string>('selectedMonth', { required: true });
</script>
