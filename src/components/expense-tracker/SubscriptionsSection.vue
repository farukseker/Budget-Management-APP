<template>
  <section id="subscription-section" class="mt-6">
    <div class="mb-3 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-lg font-semibold">Abonelikler</h2>
        <p class="mt-1 text-sm text-base-content/55">{{ subscriptions.length }} tanımlı</p>
      </div>
      <button class="btn btn-ghost btn-sm" type="button" @click="emit('create')">Abonelik ekle</button>
    </div>

    <div class="mb-3 grid gap-3 sm:grid-cols-3">
      <article class="card border border-base-300/80 bg-base-100">
        <div class="card-body p-4"><p class="text-xs text-base-content/55">Aktif ödemeler · 7 gün</p><p class="mt-2 text-xl font-semibold tabular-nums">{{ formatForecastTotal(7) }}</p></div>
      </article>
      <article class="card border border-base-300/80 bg-base-100">
        <div class="card-body p-4"><p class="text-xs text-base-content/55">Aktif ödemeler · 30 gün</p><p class="mt-2 text-xl font-semibold tabular-nums">{{ formatForecastTotal(30) }}</p></div>
      </article>
      <article class="card border border-base-300/80 bg-base-100">
        <div class="card-body p-4"><p class="text-xs text-base-content/55">Aktif ödemeler · 90 gün</p><p class="mt-2 text-xl font-semibold tabular-nums">{{ formatForecastTotal(90) }}</p></div>
      </article>
    </div>

    <div class="mb-3 alert border border-base-300/80 bg-base-100">
      <div>
        <p class="font-medium">Tahmini aylık eşdeğer</p>
        <p class="text-sm text-base-content/55">{{ normalizedSummary }}</p>
        <p class="mt-1 text-xs text-base-content/45">Bu değer analiz amaçlıdır; gerçek nakit akışına dahil edilmez. Farklı para birimleri ayrı gösterilir.</p>
      </div>
    </div>

    <div class="card border border-base-300/80 bg-base-100">
      <div class="flex flex-wrap items-center gap-2 border-b border-base-300/70 p-3">
        <button class="btn btn-sm" :class="filter === 'all' ? 'btn-active' : 'btn-ghost'" type="button" @click="emit('update:filter', 'all')">Tümü</button>
        <button class="btn btn-sm" :class="filter === 'active' ? 'btn-active' : 'btn-ghost'" type="button" @click="emit('update:filter', 'active')">Aktif</button>
        <button class="btn btn-sm" :class="filter === 'paused' ? 'btn-active' : 'btn-ghost'" type="button" @click="emit('update:filter', 'paused')">Duraklatıldı</button>
        <button class="btn btn-sm" :class="filter === 'cancelled' ? 'btn-active' : 'btn-ghost'" type="button" @click="emit('update:filter', 'cancelled')">İptal edildi</button>
      </div>
      <div class="divide-y divide-base-300/60">
        <article v-for="subscription in filteredSubscriptions" :key="subscription.id" class="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
          <button class="min-w-0 text-left" type="button" @click="emit('edit', subscription)">
            <span class="block truncate font-medium">{{ subscription.name }}</span>
            <span class="mt-0.5 block text-xs text-base-content/45">{{ subscription.provider || 'Sağlayıcı belirtilmedi' }} · {{ frequencyLabel(subscription) }}</span>
            <span class="mt-1 block text-xs text-base-content/55">Sonraki yenileme: {{ subscription.status === 'active' ? formatDate(subscription.nextRenewalDate) : 'Yenileme yok' }}</span>
          </button>
          <div class="text-left sm:text-right">
            <span class="block font-semibold tabular-nums">{{ formatAmount(subscription.amountMinor, subscription.currency) }}</span>
            <span class="block text-xs text-base-content/45">Tahmini ay: {{ formatAmount(getMonthlyEquivalent(subscription), subscription.currency) }}</span>
          </div>
          <div class="flex flex-wrap gap-1">
            <button v-if="subscription.status === 'active'" class="btn btn-primary btn-sm" type="button" @click="emit('record-payment', subscription)">Ödeme kaydet</button>
            <select
              class="select select-sm w-32"
              :value="subscription.status"
              :aria-label="`${subscription.name} durumu`"
              @change="emit('change-status', subscription, ($event.target as HTMLSelectElement).value)"
            >
              <option value="active">Aktif</option>
              <option value="paused">Duraklatıldı</option>
              <option value="cancelled">İptal edildi</option>
              <option value="archived">Arşivlendi</option>
            </select>
          </div>
        </article>
        <p v-if="filteredSubscriptions.length === 0" class="px-4 py-8 text-center text-sm text-base-content/55">Bu filtrede abonelik bulunamadı.</p>
      </div>
    </div>

    <div v-if="upcomingRenewals.length" class="mt-3 card border border-base-300/80 bg-base-100">
      <div class="card-body p-4">
        <h3 class="card-title text-base">Yaklaşan yenilemeler</h3>
        <div class="mt-2 grid gap-2 md:grid-cols-2 lg:grid-cols-3">
          <div v-for="subscription in upcomingRenewals" :key="subscription.id" class="flex items-center justify-between rounded-field border border-base-300/70 px-3 py-2">
            <div><span class="block text-sm font-medium">{{ subscription.name }}</span><span class="text-xs text-base-content/45">{{ formatDate(subscription.nextRenewalDate) }}</span></div>
            <span class="font-semibold tabular-nums">{{ formatAmount(subscription.amountMinor, subscription.currency) }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { SubscriptionDocument } from '../../data/types';

type SubscriptionFilter = 'all' | 'active' | 'paused' | 'cancelled';

defineProps<{
  subscriptions: SubscriptionDocument[];
  filteredSubscriptions: SubscriptionDocument[];
  upcomingRenewals: SubscriptionDocument[];
  filter: SubscriptionFilter;
  normalizedSummary: string;
  formatForecastTotal: (days: number) => string;
  formatDate: (date: string) => string;
  formatAmount: (amountMinor: number, currency: string) => string;
  getMonthlyEquivalent: (subscription: SubscriptionDocument) => number;
  frequencyLabel: (subscription: SubscriptionDocument) => string;
}>();

const emit = defineEmits<{
  create: [];
  edit: [subscription: SubscriptionDocument];
  'record-payment': [subscription: SubscriptionDocument];
  'change-status': [subscription: SubscriptionDocument, status: string];
  'update:filter': [filter: SubscriptionFilter];
}>();
</script>
