<template>
  <section id="budget-section" class="mt-6">
    <div class="mb-3 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-lg font-semibold">Aylık bütçeler</h2>
        <p class="mt-1 text-sm text-base-content/55">Gerçek gider hareketleriyle karşılaştırılır</p>
      </div>
      <div class="flex items-center gap-2">
        <input v-model="selectedMonth" type="month" class="input input-sm" aria-label="Bütçe dönemi" />
        <button class="btn btn-ghost btn-sm" type="button" @click="emit('create')">Bütçe ekle</button>
      </div>
    </div>

    <div class="grid gap-3 lg:grid-cols-2">
      <article v-for="usage in usages" :key="usage.budget.id" class="card border border-base-300/80 bg-base-100">
        <div class="card-body p-4">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h3 class="card-title text-base">{{ categoryName(usage.budget.categoryId) }}</h3>
              <p class="text-xs text-base-content/45">{{ usage.budget.currency }} · Aylık limit</p>
            </div>
            <div class="flex gap-1">
              <button class="btn btn-ghost btn-xs" type="button" :aria-label="`${categoryName(usage.budget.categoryId)} bütçesini düzenle`" @click="emit('edit', usage.budget)">Düzenle</button>
              <button class="btn btn-ghost btn-xs text-error" type="button" :aria-label="`${categoryName(usage.budget.categoryId)} bütçesini sil`" @click="emit('delete', usage.budget)">Sil</button>
            </div>
          </div>
          <div class="mt-3 flex items-end justify-between gap-3">
            <div><span class="text-xs text-base-content/55">Harcanan</span><p class="font-semibold tabular-nums">{{ formatAmount(usage.spentMinor, usage.budget.currency) }}</p></div>
            <div class="text-right"><span class="text-xs text-base-content/55">{{ usage.isOverBudget ? 'Limit aşımı' : 'Kalan' }}</span><p class="font-semibold tabular-nums" :class="usage.isOverBudget ? 'text-error' : ''">{{ formatAmount(usage.remainingMinor < 0 ? -usage.remainingMinor : usage.remainingMinor, usage.budget.currency) }}</p></div>
          </div>
          <progress class="progress mt-3 w-full" :class="usage.isOverBudget ? 'progress-error' : usage.percentageUsed >= 80 ? 'progress-warning' : 'progress-primary'" :value="Math.min(Math.round(usage.percentageUsed), 100)" max="100"></progress>
          <p class="mt-1 text-xs text-base-content/55">%{{ usage.percentageUsed.toFixed(1) }} kullanıldı · Limit {{ formatAmount(usage.budget.limitMinor, usage.budget.currency) }}</p>
        </div>
      </article>
      <article v-for="category in categoriesWithoutBudget" :key="category.id" class="card border border-dashed border-base-300/80 bg-base-100">
        <div class="card-body p-4">
          <div class="flex items-center justify-between gap-3">
            <div><h3 class="card-title text-base">{{ category.name }}</h3><p class="text-xs text-base-content/45">Bu ay bütçe tanımlanmadı</p></div>
            <button class="btn btn-sm" type="button" @click="emit('create', category.id)">Bütçe ekle</button>
          </div>
        </div>
      </article>
    </div>
    <p v-if="usages.length === 0 && categoriesWithoutBudget.length === 0" class="card border border-base-300/80 bg-base-100 px-4 py-8 text-center text-sm text-base-content/55">Bu dönemde gösterilecek harcama kategorisi bulunamadı.</p>
  </section>
</template>

<script setup lang="ts">
import type { BudgetUsage } from '../../data/budgets';
import type { BudgetDocument, CategoryDocument } from '../../data/types';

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
