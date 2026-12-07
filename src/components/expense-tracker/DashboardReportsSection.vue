<template>
  <section id="report-section" class="mt-6">
    <div class="mb-3 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-lg font-semibold">{{ t('Overview and reports') }}</h2>
        <p class="mt-1 text-sm text-base-content/55">{{ rangeLabel }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <select v-model="summaryMode" class="select select-sm" :aria-label="t('Report period')">
          <option value="month">{{ t('Monthly') }}</option>
          <option value="year">{{ t('Yearly') }}</option>
          <option value="range">{{ t('Custom range') }}</option>
        </select>
        <input v-if="summaryMode === 'month'" v-model="selectedMonth" type="month" class="input input-sm" :aria-label="t('Report month')" />
        <input v-if="summaryMode === 'year'" v-model.number="selectedYear" type="number" min="2000" max="2100" class="input input-sm w-28" :aria-label="t('Report year')" />
        <template v-if="summaryMode === 'range'">
          <input v-model="rangeStart" type="date" class="input input-sm" :aria-label="t('Report start date')" />
          <input v-model="rangeEnd" type="date" class="input input-sm" :aria-label="t('Report end date')" />
        </template>
      </div>
    </div>

    <div v-if="cashFlows.length" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <article v-for="cashFlow in cashFlows" :key="cashFlow.currency" class="card border border-base-300/80 bg-base-100">
        <div class="card-body p-4">
          <div class="flex items-center justify-between">
            <h3 class="card-title text-base">{{ cashFlow.currency }}</h3>
            <span class="badge badge-ghost">{{ rangeLabel }}</span>
          </div>
          <div class="mt-3 grid grid-cols-3 gap-2">
            <div><p class="text-xs text-base-content/55">{{ t('Income') }}</p><p class="mt-1 font-semibold tabular-nums text-success">{{ props.formatAmount(cashFlow.incomeMinor, cashFlow.currency) }}</p></div>
            <div><p class="text-xs text-base-content/55">{{ t('Expense') }}</p><p class="mt-1 font-semibold tabular-nums text-error">{{ props.formatAmount(cashFlow.expenseMinor, cashFlow.currency) }}</p></div>
            <div><p class="text-xs text-base-content/55">{{ t('Net') }}</p><p class="mt-1 font-semibold tabular-nums" :class="cashFlow.netMinor < 0 ? 'text-error' : ''">{{ cashFlow.netMinor < 0 ? '-' : '' }}{{ props.formatAmount(cashFlow.netMinor < 0 ? -cashFlow.netMinor : cashFlow.netMinor, cashFlow.currency) }}</p></div>
          </div>
        </div>
      </article>
    </div>
    <div v-else class="card border border-dashed border-base-300/80 bg-base-100 px-4 py-10 text-center">
      <p class="font-medium">{{ t('No transactions recorded for this period') }}</p>
      <p class="mt-1 text-sm text-base-content/55">{{ t('Add a transaction to update this overview.') }}</p>
    </div>

    <div class="mt-3 grid gap-3 lg:grid-cols-2">
      <article class="card border border-base-300/80 bg-base-100">
        <div class="card-body p-4">
          <h3 class="card-title text-base">{{ t('Category spending') }}</h3>
          <div v-if="categorySpending.length" class="mt-2 divide-y divide-base-300/60">
            <div v-for="item in categorySpending" :key="`${item.currency}-${item.categoryId}`" class="flex items-center justify-between gap-3 py-2">
              <span class="text-sm">{{ props.categoryName(item.categoryId) }}</span>
              <span class="text-sm font-semibold tabular-nums">{{ item.currency }} · {{ props.formatAmount(item.spentMinor, item.currency) }}</span>
            </div>
          </div>
          <p v-else class="mt-3 text-sm text-base-content/55">{{ t('No expenses recorded for this period.') }}</p>
        </div>
      </article>

      <article class="card border border-base-300/80 bg-base-100">
        <div class="card-body p-4">
          <h3 class="card-title text-base">{{ t('Budget progress') }}</h3>
          <p class="text-xs text-base-content/45">{{ reportMonthLabel }}</p>
          <div v-if="budgetUsages.length" class="mt-2 space-y-3">
            <div v-for="usage in budgetUsages" :key="usage.budget.id">
              <div class="flex items-end justify-between gap-3">
                <div><p class="text-sm font-medium">{{ props.categoryName(usage.budget.categoryId) }}</p><p class="text-xs text-base-content/45">{{ usage.budget.currency }}</p></div>
                <p class="text-sm tabular-nums">{{ props.formatAmount(usage.spentMinor, usage.budget.currency) }} / {{ props.formatAmount(usage.budget.limitMinor, usage.budget.currency) }}</p>
              </div>
              <progress class="progress mt-2 w-full" :class="usage.isOverBudget ? 'progress-error' : usage.percentageUsed >= 80 ? 'progress-warning' : 'progress-primary'" :value="Math.min(Math.round(usage.percentageUsed), 100)" max="100"></progress>
            </div>
          </div>
          <p v-else class="mt-3 text-sm text-base-content/55">{{ t('No budget defined for the selected month.') }}</p>
        </div>
      </article>
    </div>

    <div class="mt-3 grid gap-3 lg:grid-cols-2">
      <article class="card border border-base-300/80 bg-base-100">
        <div class="card-body p-4">
          <h3 class="card-title text-base">{{ t('Recent transactions') }}</h3>
          <div v-if="recentTransactions.length" class="mt-2 divide-y divide-base-300/60">
            <div v-for="transaction in recentTransactions" :key="transaction.id" class="flex items-center justify-between gap-3 py-2">
              <div class="min-w-0"><p class="truncate text-sm font-medium">{{ transaction.title }}</p><p class="text-xs text-base-content/45">{{ props.formatDate(transaction.date) }} · {{ props.categoryName(transaction.categoryId) }}</p></div>
              <span class="shrink-0 text-sm font-semibold tabular-nums" :class="transaction.type === 'income' ? 'text-success' : 'text-error'">{{ transaction.type === 'income' ? '+' : '-' }}{{ props.formatAmount(transaction.amountMinor, transaction.currency) }}</span>
            </div>
          </div>
          <p v-else class="mt-3 text-sm text-base-content/55">{{ t('No recent transactions to show.') }}</p>
        </div>
      </article>

      <article class="card border border-base-300/80 bg-base-100">
        <div class="card-body p-4">
          <h3 class="card-title text-base">{{ t('Upcoming commitments') }}</h3>
          <p class="mt-1 text-xs text-base-content/45">{{ t('Forecasts are not completed payments.') }}</p>
          <div v-if="upcomingCommitments.length" class="mt-2 divide-y divide-base-300/60">
            <div v-for="item in upcomingCommitments" :key="item.key" class="flex items-center justify-between gap-3 py-2">
              <div><p class="text-sm font-medium">{{ item.title }}</p><p class="text-xs text-base-content/45">{{ item.kind }} · {{ props.formatDate(item.date) }}</p></div>
              <span class="text-sm font-semibold tabular-nums">{{ props.formatAmount(item.amountMinor, item.currency) }}</span>
            </div>
          </div>
          <p v-else class="mt-3 text-sm text-base-content/55">{{ t('No recurring transactions or subscription renewals in the next 30 days.') }}</p>
        </div>
      </article>
    </div>

    <div class="mt-3 alert border border-base-300/80 bg-base-100">
      <div class="w-full">
        <p class="font-medium">{{ t('Subscription summary') }}</p>
        <p class="mt-1 text-sm">{{ normalizedSummary }}</p>
        <p class="mt-1 text-xs text-base-content/45">{{ t('{count} active subscriptions · Normalized monthly cost is not an actual expense; recorded payments enter cash flow only as transactions.', { count: activeSubscriptionCount }) }}</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from '../../i18n';
import { calculateBudgetUsage, getMonthDateRange } from '../../data/budgets';
import { calculateCashFlow, calculateCategorySpending, getYearDateRange } from '../../data/reports';
import { getMonthlyEquivalentMinor, getUpcomingRenewals } from '../../data/subscriptions';
import type { DueOccurrence } from '../../data/recurring';
import type { BudgetDocument, RecurringTransactionDocument, SubscriptionDocument, TransactionDocument } from '../../data/types';
import type { BudgetUsage } from '../../data/budgets';

const props = defineProps<{
  transactions: TransactionDocument[];
  budgets: BudgetDocument[];
  subscriptions: SubscriptionDocument[];
  recurringRules: RecurringTransactionDocument[];
  dueOccurrences: DueOccurrence[];
  categoryName: (id: string) => string;
  formatAmount: (amountMinor: number, currency: string) => string;
  formatDate: (date: string) => string;
  locale: string;
}>();

const { t } = useI18n();

const summaryMode = ref<'month' | 'year' | 'range'>('month');
const today = new Date();
const selectedMonth = ref(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`);
const selectedYear = ref(today.getFullYear());
const rangeStart = ref(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`);
const rangeEnd = ref(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(new Date(today.getFullYear(), today.getMonth() + 1, 0).getUTCDate()).padStart(2, '0')}`);

const selectedRange = computed(() => {
  if (summaryMode.value === 'year') {
    const year = Number.isInteger(selectedYear.value) && selectedYear.value >= 2000 && selectedYear.value <= 2100
      ? selectedYear.value
      : today.getFullYear();
    return getYearDateRange(year);
  }
  if (summaryMode.value === 'range') return {
    startDate: rangeStart.value,
    endDate: rangeEnd.value >= rangeStart.value ? rangeEnd.value : rangeStart.value,
  };
  const [year, month] = selectedMonth.value.split('-').map(Number);
  return getMonthDateRange(year || today.getFullYear(), month || today.getMonth() + 1);
});

const rangeLabel = computed(() => {
  if (summaryMode.value === 'month') {
    const [year, month] = selectedMonth.value.split('-').map(Number);
    const monthLabel = new Intl.DateTimeFormat(props.locale, { month: 'long', year: 'numeric' })
      .format(new Date(year || today.getFullYear(), (month || 1) - 1, 1));
    return t('Monthly summary', { month: monthLabel });
  }
  if (summaryMode.value === 'year') return t('Yearly summary', { year: selectedYear.value });
  return `${props.formatDate(selectedRange.value.startDate)} – ${props.formatDate(selectedRange.value.endDate)}`;
});

const cashFlows = computed(() => calculateCashFlow(props.transactions, selectedRange.value.startDate, selectedRange.value.endDate));
const categorySpending = computed(() => calculateCategorySpending(props.transactions, selectedRange.value.startDate, selectedRange.value.endDate));
const recentTransactions = computed(() => props.transactions
  .filter(transaction => transaction.date >= selectedRange.value.startDate && transaction.date <= selectedRange.value.endDate)
  .sort((left, right) => right.date.localeCompare(left.date) || right.createdAt.localeCompare(left.createdAt))
  .slice(0, 5));

const reportMonth = computed(() => {
  if (summaryMode.value === 'month') {
    const [year, month] = selectedMonth.value.split('-').map(Number);
    return { year: year || today.getFullYear(), month: month || today.getMonth() + 1 };
  }
  return { year: today.getFullYear(), month: today.getMonth() + 1 };
});

const reportMonthLabel = computed(() => {
  const month = new Intl.DateTimeFormat(props.locale, { month: 'long', year: 'numeric' })
    .format(new Date(reportMonth.value.year, reportMonth.value.month - 1, 1));
  return t('Period: {period}', { period: month });
});

const budgetUsages = computed<BudgetUsage[]>(() => props.budgets
  .filter(budget => budget.year === reportMonth.value.year && budget.month === reportMonth.value.month)
  .map(budget => calculateBudgetUsage(budget, props.transactions))
  .sort((left, right) => props.categoryName(left.budget.categoryId).localeCompare(props.categoryName(right.budget.categoryId))));

const activeSubscriptionCount = computed(() => props.subscriptions.filter(subscription => subscription.status === 'active').length);

const normalizedSummary = computed(() => {
  const totals = new Map<string, number>();
  for (const subscription of props.subscriptions) {
    if (subscription.status !== 'active') continue;
    totals.set(subscription.currency, (totals.get(subscription.currency) ?? 0) + getMonthlyEquivalentMinor(subscription));
  }
  if (totals.size === 0) return t('No active subscriptions');
  return Array.from(totals.entries())
    .map(([currency, amountMinor]) => `${props.formatAmount(amountMinor, currency)} / ay`)
    .join(' · ');
});

const upcomingCommitments = computed(() => {
  const asOfDate = new Date().toISOString().slice(0, 10);
  const end = new Date(`${asOfDate}T12:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 30);
  const endDate = end.toISOString().slice(0, 10);
  const items: Array<{ key: string; title: string; kind: string; date: string; amountMinor: number; currency: string }> = [];

  for (const rule of props.recurringRules) {
    if (rule.status === 'active' && rule.nextDueDate >= asOfDate && rule.nextDueDate <= endDate) {
      items.push({
        key: `recurring:${rule.id}`,
        title: rule.title,
        kind: t('Recurring forecast'),
        date: rule.nextDueDate,
        amountMinor: rule.amountMinor,
        currency: rule.currency,
      });
    }
  }
  for (const subscription of getUpcomingRenewals(props.subscriptions, asOfDate, 30)) {
    items.push({
      key: `subscription:${subscription.id}`,
      title: subscription.name,
      kind: t('Subscription renewal'),
      date: subscription.nextRenewalDate,
      amountMinor: subscription.amountMinor,
      currency: subscription.currency,
    });
  }
  for (const due of props.dueOccurrences) {
    items.push({
      key: `due:${due.occurrenceKey}`,
      title: due.rule.title,
      kind: t('Recurring approval pending'),
      date: due.date,
      amountMinor: due.rule.amountMinor,
      currency: due.rule.currency,
    });
  }

  return items.sort((left, right) => left.date.localeCompare(right.date) || left.title.localeCompare(right.title));
});
</script>
