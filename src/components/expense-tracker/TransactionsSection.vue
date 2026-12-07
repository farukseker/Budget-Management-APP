<template>
  <section id="transactions-section" class="mt-6">
    <div class="mb-3 flex items-end justify-between gap-3">
      <div>
        <h2 class="text-lg font-semibold">{{ t('Transaction activity') }}</h2>
        <p class="mt-1 text-sm text-base-content/55">{{ t('Showing {count} records', { count: filteredTransactions.length }) }}</p>
      </div>
      <button class="btn btn-ghost btn-sm" type="button" @click="emit('new-category')">
        <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 13l-7 7-9-9V4h7z" /><circle cx="7.5" cy="7.5" r="1" /></svg>
        {{ t('Categories') }}
      </button>
    </div>

    <div class="card border border-base-300/80 bg-base-100">
      <div class="grid gap-3 border-b border-base-300/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label class="fieldset"><span class="fieldset-legend text-xs">{{ t('Start') }}</span><input v-model="startDate" type="date" class="input input-sm w-full" /></label>
        <label class="fieldset"><span class="fieldset-legend text-xs">{{ t('End') }}</span><input v-model="endDate" type="date" class="input input-sm w-full" /></label>
        <label class="fieldset"><span class="fieldset-legend text-xs">{{ t('Type') }}</span><select v-model="typeFilter" class="select select-sm w-full"><option value="all">{{ t('All') }}</option><option value="income">{{ t('Income') }}</option><option value="expense">{{ t('Expense') }}</option></select></label>
        <label class="fieldset"><span class="fieldset-legend text-xs">{{ t('Category') }}</span><select v-model="categoryFilter" class="select select-sm w-full"><option value="all">{{ t('All') }}</option><option v-for="category in categories" :key="category.id" :value="category.id">{{ categoryName(category.id) }}</option></select></label>
      </div>

      <div class="hidden overflow-x-auto md:block">
        <table class="table">
          <thead><tr class="text-xs text-base-content/45"><th>{{ t('Date') }}</th><th>{{ t('Transaction') }}</th><th>{{ t('Category') }}</th><th>{{ t('Type') }}</th><th class="text-right">{{ t('Amount') }}</th><th><span class="sr-only">{{ t('Transactions') }}</span></th></tr></thead>
          <tbody>
            <tr v-for="transaction in filteredTransactions" :key="transaction.id" class="border-base-300/60">
              <td class="whitespace-nowrap text-sm text-base-content/55">{{ formatDate(transaction.date) }}</td>
              <td><div class="font-medium">{{ transaction.title }}</div><div v-if="transaction.description" class="mt-0.5 max-w-xs truncate text-xs text-base-content/45">{{ transaction.description }}</div></td>
              <td><span class="inline-flex items-center gap-2 text-sm"><span class="h-2 w-2 rounded-full bg-base-content/25"></span>{{ categoryName(transaction.categoryId) }}</span></td>
              <td><span class="text-sm">{{ transaction.type === 'income' ? t('Income') : t('Expense') }}</span></td>
              <td class="text-right"><span class="font-semibold tabular-nums" :class="transaction.type === 'income' ? 'text-success' : 'text-error'">{{ transaction.type === 'income' ? '+' : '-' }}{{ formatAmount(transaction.amountMinor, transaction.currency) }}</span></td>
              <td>
                <div class="flex justify-end gap-1">
                  <button class="btn btn-ghost btn-xs" type="button" :aria-label="t('Edit {name}', { name: transaction.title })" @click="emit('edit', transaction)">
                    <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 20h4l11-11-4-4L4 16zM13 7l4 4" /></svg>
                  </button>
                  <button class="btn btn-ghost btn-xs text-error" type="button" :aria-label="t('Delete {name}', { name: transaction.title })" @click="emit('delete', transaction)">
                    <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5" /></svg>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="filteredTransactions.length === 0"><td colspan="6" class="py-12 text-center text-base-content/55">{{ t('No transactions match these filters.') }}</td></tr>
          </tbody>
        </table>
      </div>

      <div class="divide-y divide-base-300/60 md:hidden">
        <article v-for="transaction in filteredTransactions" :key="transaction.id" class="flex items-center gap-3 px-4 py-3">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full" :class="transaction.type === 'income' ? 'bg-success/10 text-success' : 'bg-error/10 text-error'">
            <svg v-if="transaction.type === 'income'" viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 19V5M7 10l5-5 5 5" /></svg>
            <svg v-else viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M7 14l5 5 5-5" /></svg>
          </span>
          <button class="min-w-0 flex-1 text-left" type="button" @click="emit('edit', transaction)">
            <span class="block truncate font-medium">{{ transaction.title }}</span>
            <span class="mt-0.5 block text-xs text-base-content/45">{{ categoryName(transaction.categoryId) }} · {{ formatDate(transaction.date) }}</span>
          </button>
          <span class="font-semibold tabular-nums" :class="transaction.type === 'income' ? 'text-success' : 'text-error'">{{ transaction.type === 'income' ? '+' : '-' }}{{ formatAmount(transaction.amountMinor, transaction.currency) }}</span>
        </article>
        <p v-if="filteredTransactions.length === 0" class="px-4 py-10 text-center text-sm text-base-content/55">{{ t('No transactions match these filters.') }}</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useI18n } from '../../i18n';
import type { CategoryDocument, TransactionDocument, TransactionType } from '../../data/types';

const { t } = useI18n();

defineProps<{
  filteredTransactions: TransactionDocument[];
  categories: CategoryDocument[];
  categoryName: (id: string) => string;
  formatDate: (date: string) => string;
  formatAmount: (amountMinor: number, currency: string) => string;
}>();

const emit = defineEmits<{
  newCategory: [];
  edit: [transaction: TransactionDocument];
  delete: [transaction: TransactionDocument];
}>();

const startDate = defineModel<string>('startDate', { required: true });
const endDate = defineModel<string>('endDate', { required: true });
const typeFilter = defineModel<TransactionType | 'all'>('typeFilter', { required: true });
const categoryFilter = defineModel<string | 'all'>('categoryFilter', { required: true });
</script>
