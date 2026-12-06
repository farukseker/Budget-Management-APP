<template>
  <section id="recurring-section" class="mt-6">
    <div class="mb-3 flex items-end justify-between gap-3">
      <div>
        <h2 class="text-lg font-semibold">Tekrarlanan işlemler</h2>
        <p class="mt-1 text-sm text-base-content/55">{{ rules.length }} tanımlı</p>
      </div>
      <button class="btn btn-ghost btn-sm" type="button" @click="emit('create')">
        Tekrar ekle
      </button>
    </div>

    <div v-if="dueOccurrences.length" class="mb-3 alert alert-warning">
      <div class="flex-1">
        <p class="font-medium">{{ dueOccurrences.length }} işlem onay bekliyor</p>
        <p class="text-xs">Prompt modundaki gecikmiş işlemler yalnızca onaylandığında kayda eklenir.</p>
      </div>
    </div>

    <div v-if="dueOccurrences.length" class="mb-3 grid gap-3 md:grid-cols-2">
      <article v-for="due in dueOccurrences" :key="due.occurrenceKey" class="card border border-warning/30 bg-base-100">
        <div class="card-body p-4">
          <h3 class="card-title text-base">{{ due.rule.title }}</h3>
          <p class="text-sm text-base-content/55">{{ formatDate(due.date) }} · {{ formatAmount(due.rule.amountMinor, due.rule.currency) }}</p>
          <div v-if="due.rule.handlingMode === 'prompt'" class="card-actions mt-2">
            <button class="btn btn-ghost btn-sm" type="button" @click="emit('skip-due', due)">Atla</button>
            <button class="btn btn-sm" type="button" @click="emit('edit-due', due)">Düzenle</button>
            <button class="btn btn-primary btn-sm" type="button" @click="emit('confirm-due', due)">Onayla</button>
          </div>
        </div>
      </article>
    </div>

    <div class="card border border-base-300/80 bg-base-100">
      <div class="divide-y divide-base-300/60">
        <article v-for="rule in rules" :key="rule.id" class="flex items-center gap-3 px-4 py-3">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full" :class="rule.type === 'income' ? 'bg-success/10 text-success' : 'bg-error/10 text-error'">
            {{ rule.type === 'income' ? '+' : '-' }}
          </span>
          <button class="min-w-0 flex-1 text-left" type="button" @click="emit('edit', rule)">
            <span class="block truncate font-medium">{{ rule.title }}</span>
            <span class="mt-0.5 block text-xs text-base-content/45">{{ frequencyLabel(rule) }} · Sonraki {{ formatDate(rule.nextDueDate) }}</span>
          </button>
          <span class="hidden font-semibold tabular-nums sm:block">{{ formatAmount(rule.amountMinor, rule.currency) }}</span>
          <select
            class="select select-sm w-28"
            :value="rule.status"
            :aria-label="`${rule.title} durumu`"
            @change="emit('change-status', rule, ($event.target as HTMLSelectElement).value)"
          >
            <option value="active">Aktif</option>
            <option value="paused">Duraklatıldı</option>
            <option value="ended">Sonlandırıldı</option>
          </select>
        </article>
        <p v-if="rules.length === 0" class="px-4 py-8 text-center text-sm text-base-content/55">Henüz tekrarlanan işlem tanımlanmadı.</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { DueOccurrence } from '../../data/recurring';
import type { RecurringTransactionDocument } from '../../data/types';

defineProps<{
  rules: RecurringTransactionDocument[];
  dueOccurrences: DueOccurrence[];
  formatDate: (date: string) => string;
  formatAmount: (amountMinor: number, currency: string) => string;
  frequencyLabel: (rule: RecurringTransactionDocument) => string;
}>();

const emit = defineEmits<{
  create: [];
  edit: [rule: RecurringTransactionDocument];
  'change-status': [rule: RecurringTransactionDocument, status: string];
  'confirm-due': [due: DueOccurrence];
  'skip-due': [due: DueOccurrence];
  'edit-due': [due: DueOccurrence];
}>();
</script>
