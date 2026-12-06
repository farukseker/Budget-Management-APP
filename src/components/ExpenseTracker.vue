<template>
  <main class="finance-shell min-h-screen text-base-content md:flex">
    <aside class="hidden w-64 shrink-0 border-r border-base-300/70 bg-base-100/70 px-4 py-6 md:flex md:flex-col">
      <div class="flex h-10 items-center gap-3 px-2">
        <span class="grid h-9 w-9 place-items-center rounded-lg bg-neutral text-neutral-content">
          <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M4 7.5h16M7 3.5v4M17 3.5v4M5.5 11.5h13v8h-13z" />
          </svg>
        </span>
        <span class="text-lg font-semibold tracking-tight">Cüzdan</span>
      </div>

      <nav class="mt-8 space-y-1" aria-label="Ana menü">
        <button class="flex w-full items-center gap-3 rounded-lg bg-base-200 px-3 py-2.5 text-left text-sm font-medium" type="button">
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" /></svg>
          İşlemler
        </button>
        <button class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-base-content/65" type="button" disabled>
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 19V9m5 10V5m5 14v-7m5 7V7" /></svg>
          Raporlar
        </button>
        <button class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-base-content/65" type="button" disabled>
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M12 8v8M8 12h8" /></svg>
          Bütçe
        </button>
        <button class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-base-content/65" type="button" disabled>
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5" /></svg>
          Abonelikler
        </button>
      </nav>

      <div class="mt-auto border-t border-base-300/70 pt-4">
        <button class="flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-base-content/65" type="button" disabled>
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.5-2.4 1a7 7 0 0 0-1.8-1L14.4 3h-4.8l-.4 3a7 7 0 0 0-1.8 1l-2.4-1-2 3.5 2 1.5a7 7 0 0 0 0 2l-2 1.5 2 3.5 2.4-1a7 7 0 0 0 1.8 1l.4 3h4.8l.4-3a7 7 0 0 0 1.8-1l2.4 1 2-3.5-2-1.5c.1-.3.1-.7.1-1z" /></svg>
          Ayarlar
        </button>
      </div>
    </aside>

    <div class="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-5 sm:px-6 md:px-8 md:pb-10 md:pt-8">
      <header class="flex items-center justify-between gap-4">
        <div>
          <p class="text-sm text-base-content/55">Çevrimdışı finans</p>
          <h1 class="mt-1 text-2xl font-semibold tracking-tight md:text-[28px]">İşlemler</h1>
        </div>
        <button class="btn btn-primary min-h-11 px-4" type="button" @click="openNewTransaction">
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          <span class="hidden sm:inline">Yeni işlem</span>
          <span class="sm:hidden">Yeni</span>
        </button>
      </header>

      <section class="mt-6 grid gap-3 lg:grid-cols-[1.45fr_1fr_1fr]">
        <div class="balance-panel relative min-h-44 overflow-hidden rounded-box border border-base-content/10 p-5 sm:p-6">
          <p class="text-sm text-neutral-content/65">Toplam bakiye</p>
          <p class="mt-3 text-3xl font-semibold tabular-nums tracking-tight sm:text-4xl">{{ formattedBalance }}</p>
          <div class="absolute bottom-5 left-5 right-5 flex items-end justify-between sm:left-6 sm:right-6">
            <span class="text-xs text-neutral-content/55">Son kayıt {{ transactions.length ? formatDate(filteredTransactions[0]?.date ?? '') : 'henüz yok' }}</span>
            <span class="grid h-9 w-9 place-items-center rounded-full border border-neutral-content/15">
              <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M14 7l5 5-5 5" /></svg>
            </span>
          </div>
        </div>

        <article class="card border border-base-300/80 bg-base-100">
          <div class="card-body min-h-44 justify-between p-5">
            <div class="flex items-center justify-between">
              <span class="text-sm text-base-content/60">Gelir</span>
              <span class="grid h-8 w-8 place-items-center rounded-full bg-success/10 text-success">
                <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 19V5M7 10l5-5 5 5" /></svg>
              </span>
            </div>
            <p class="text-2xl font-semibold tabular-nums text-success">{{ formattedIncome }}</p>
          </div>
        </article>

        <article class="card border border-base-300/80 bg-base-100">
          <div class="card-body min-h-44 justify-between p-5">
            <div class="flex items-center justify-between">
              <span class="text-sm text-base-content/60">Gider</span>
              <span class="grid h-8 w-8 place-items-center rounded-full bg-error/10 text-error">
                <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M7 14l5 5 5-5" /></svg>
              </span>
            </div>
            <p class="text-2xl font-semibold tabular-nums text-error">{{ formattedExpenses }}</p>
          </div>
        </article>
      </section>

      <section class="mt-6">
        <div class="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 class="text-lg font-semibold">Hareketler</h2>
            <p class="mt-1 text-sm text-base-content/55">{{ filteredTransactions.length }} kayıt gösteriliyor</p>
          </div>
          <button class="btn btn-ghost btn-sm" type="button" @click="openNewCategory">
            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 13l-7 7-9-9V4h7z" /><circle cx="7.5" cy="7.5" r="1" /></svg>
            Kategoriler
          </button>
        </div>

        <div class="card border border-base-300/80 bg-base-100">
          <div class="grid gap-3 border-b border-base-300/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <label class="fieldset"><span class="fieldset-legend text-xs">Başlangıç</span><input v-model="startDate" type="date" class="input input-sm w-full" /></label>
            <label class="fieldset"><span class="fieldset-legend text-xs">Bitiş</span><input v-model="endDate" type="date" class="input input-sm w-full" /></label>
            <label class="fieldset"><span class="fieldset-legend text-xs">Tür</span><select v-model="typeFilter" class="select select-sm w-full"><option value="all">Tümü</option><option value="income">Gelir</option><option value="expense">Gider</option></select></label>
            <label class="fieldset"><span class="fieldset-legend text-xs">Kategori</span><select v-model="categoryFilter" class="select select-sm w-full"><option value="all">Tümü</option><option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option></select></label>
          </div>

          <div class="hidden overflow-x-auto md:block">
            <table class="table">
              <thead><tr class="text-xs text-base-content/45"><th>Tarih</th><th>İşlem</th><th>Kategori</th><th>Tür</th><th class="text-right">Tutar</th><th><span class="sr-only">İşlemler</span></th></tr></thead>
              <tbody>
                <tr v-for="transaction in filteredTransactions" :key="transaction.id" class="border-base-300/60">
                  <td class="whitespace-nowrap text-sm text-base-content/55">{{ formatDate(transaction.date) }}</td>
                  <td><div class="font-medium">{{ transaction.title }}</div><div v-if="transaction.description" class="mt-0.5 max-w-xs truncate text-xs text-base-content/45">{{ transaction.description }}</div></td>
                  <td><span class="inline-flex items-center gap-2 text-sm"><span class="h-2 w-2 rounded-full bg-base-content/25"></span>{{ categoryName(transaction.categoryId) }}</span></td>
                  <td><span class="text-sm">{{ transaction.type === 'income' ? 'Gelir' : 'Gider' }}</span></td>
                  <td class="text-right"><span class="font-semibold tabular-nums" :class="transaction.type === 'income' ? 'text-success' : 'text-error'">{{ transaction.type === 'income' ? '+' : '-' }}{{ formatAmount(transaction.amountMinor, transaction.currency) }}</span></td>
                  <td>
                    <div class="flex justify-end gap-1">
                      <button class="btn btn-ghost btn-xs" type="button" :aria-label="`${transaction.title} düzenle`" @click="openEditTransaction(transaction)">
                        <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 20h4l11-11-4-4L4 16zM13 7l4 4" /></svg>
                      </button>
                      <button class="btn btn-ghost btn-xs text-error" type="button" :aria-label="`${transaction.title} sil`" @click="deleteTransaction(transaction)">
                        <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
                <tr v-if="filteredTransactions.length === 0"><td colspan="6" class="py-12 text-center text-base-content/55">Bu filtrelere uygun işlem bulunamadı.</td></tr>
              </tbody>
            </table>
          </div>

          <div class="divide-y divide-base-300/60 md:hidden">
            <article v-for="transaction in filteredTransactions" :key="transaction.id" class="flex items-center gap-3 px-4 py-3">
              <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full" :class="transaction.type === 'income' ? 'bg-success/10 text-success' : 'bg-error/10 text-error'">
                <svg v-if="transaction.type === 'income'" viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 19V5M7 10l5-5 5 5" /></svg>
                <svg v-else viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M7 14l5 5 5-5" /></svg>
              </span>
              <button class="min-w-0 flex-1 text-left" type="button" @click="openEditTransaction(transaction)">
                <span class="block truncate font-medium">{{ transaction.title }}</span>
                <span class="mt-0.5 block text-xs text-base-content/45">{{ categoryName(transaction.categoryId) }} · {{ formatDate(transaction.date) }}</span>
              </button>
              <span class="font-semibold tabular-nums" :class="transaction.type === 'income' ? 'text-success' : 'text-error'">{{ transaction.type === 'income' ? '+' : '-' }}{{ formatAmount(transaction.amountMinor, transaction.currency) }}</span>
            </article>
            <p v-if="filteredTransactions.length === 0" class="px-4 py-10 text-center text-sm text-base-content/55">Bu filtrelere uygun işlem bulunamadı.</p>
          </div>
        </div>
      </section>

      <section class="mt-6 border-t border-base-300/70 pt-5">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-semibold">Kategoriler</h2>
          <button class="btn btn-ghost btn-xs" type="button" @click="openNewCategory">Kategori ekle</button>
        </div>
        <div class="mt-3 flex gap-2 overflow-x-auto pb-1">
          <div v-for="category in categories" :key="category.id" class="flex shrink-0 items-center gap-2 rounded-field border border-base-300/80 bg-base-100 px-3 py-2 text-sm">
            <span class="h-2 w-2 rounded-full bg-base-content/30"></span>
            {{ category.name }}
            <button type="button" class="text-base-content/45 hover:text-base-content" :aria-label="`${category.name} düzenle`" @click="openEditCategory(category)">
              <svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 20h4l11-11-4-4L4 16z" /></svg>
            </button>
            <button v-if="!category.isDefault" type="button" class="text-base-content/45 hover:text-error" :aria-label="`${category.name} sil`" @click="requestDeleteCategory(category)">
              <svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13" /></svg>
            </button>
          </div>
        </div>
      </section>
    </div>

    <nav class="dock dock-sm fixed bottom-0 left-0 right-0 z-20 border-t border-base-300 bg-base-100 md:hidden" aria-label="Mobil menü">
      <button class="dock-active"><svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" /></svg><span class="dock-label">İşlemler</span></button>
      <button disabled><svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 19V9m5 10V5m5 14v-7m5 7V7" /></svg><span class="dock-label">Raporlar</span></button>
      <button disabled><svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 13l-7 7-9-9V4h7z" /></svg><span class="dock-label">Bütçe</span></button>
    </nav>

    <dialog id="transaction-dialog" ref="transactionDialog" class="modal">
      <div class="modal-box max-w-lg">
        <h3 class="text-lg font-semibold">{{ editingTransactionId ? 'İşlem düzenle' : 'Yeni işlem' }}</h3>
        <form class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2" @submit.prevent="saveTransaction">
          <label class="fieldset md:col-span-2"><span class="fieldset-legend">Başlık</span><input v-model="form.title" type="text" class="input w-full" maxlength="200" /></label>
          <label class="fieldset md:col-span-2"><span class="fieldset-legend">Açıklama</span><textarea v-model="form.description" class="textarea w-full" maxlength="1000"></textarea></label>
          <label class="fieldset"><span class="fieldset-legend">Tür</span><select v-model="form.type" class="select w-full" @change="ensureCompatibleCategory"><option value="income">Gelir</option><option value="expense">Gider</option></select></label>
          <label class="fieldset"><span class="fieldset-legend">Tutar</span><input v-model="amountInput" type="text" inputmode="decimal" class="input w-full" placeholder="125,50" /></label>
          <label class="fieldset"><span class="fieldset-legend">Tarih</span><input v-model="form.date" type="date" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">Kategori</span><select v-model="form.categoryId" class="select w-full"><option value="">Kategori seçin</option><option v-for="category in compatibleCategories" :key="category.id" :value="category.id">{{ category.name }}</option></select></label>
          <label class="fieldset md:col-span-2"><span class="fieldset-legend">Para birimi</span><input v-model="form.currency" type="text" class="input w-full uppercase" maxlength="3" /></label>
          <p v-if="formErrors.length" class="alert alert-error md:col-span-2"><span>{{ formErrors.join(' ') }}</span></p>
          <div class="modal-action md:col-span-2"><button class="btn" type="button" @click="closeTransactionDialog">İptal</button><button class="btn btn-primary" type="submit">Kaydet</button></div>
        </form>
      </div>
      <form method="dialog" class="modal-backdrop"><button>Kapat</button></form>
    </dialog>

    <dialog id="category-dialog" ref="categoryDialog" class="modal">
      <div class="modal-box">
        <h3 class="text-lg font-semibold">{{ editingCategoryId ? 'Kategori düzenle' : 'Yeni kategori' }}</h3>
        <form class="mt-4 grid gap-3" @submit.prevent="saveCategory">
          <label class="fieldset"><span class="fieldset-legend">Ad</span><input v-model="categoryForm.name" type="text" class="input w-full" maxlength="100" /></label>
          <label class="fieldset"><span class="fieldset-legend">Tür</span><select v-model="categoryForm.type" class="select w-full"><option value="both">Gelir ve gider</option><option value="income">Gelir</option><option value="expense">Gider</option></select></label>
          <p v-if="categoryError" class="alert alert-error"><span>{{ categoryError }}</span></p>
          <div class="modal-action"><button class="btn" type="button" @click="closeCategoryDialog">İptal</button><button class="btn btn-primary" type="submit">Kaydet</button></div>
        </form>
      </div>
      <form method="dialog" class="modal-backdrop"><button>Kapat</button></form>
    </dialog>

    <dialog id="delete-category-dialog" ref="deleteCategoryDialog" class="modal">
      <div class="modal-box">
        <h3 class="text-lg font-semibold">Kategori sil</h3>
        <p class="py-3"><strong>{{ deletingCategory?.name }}</strong> kategorisini kullanan işlemler başka kategoriye aktarılmalı.</p>
        <label class="fieldset"><span class="fieldset-legend">Aktarılacak kategori</span><select v-model="reassignmentCategoryId" class="select w-full"><option value="">Kategori seçin</option><option v-for="category in categories.filter(item => item.id !== deletingCategory?.id)" :key="category.id" :value="category.id">{{ category.name }}</option></select></label>
        <p v-if="categoryError" class="alert alert-error mt-3"><span>{{ categoryError }}</span></p>
        <div class="modal-action"><button class="btn" type="button" @click="closeDeleteCategoryDialog">İptal</button><button class="btn btn-error" type="button" @click="confirmDeleteCategory">Sil ve aktar</button></div>
      </div>
    </dialog>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { formatMinorUnits, minorUnitsToDecimal, parseDecimalMinorUnits } from '../data/money';
import { createId, createCategoryRepository, createTransactionRepository, getOrCreateSettings, seedDefaultCategories } from '../data/repositories';
import { filterAndSortTransactions, validateTransactionInput } from '../data/transactions';
import type { CategoryDocument, SettingsDocument, TransactionDocument, TransactionType } from '../data/types';

const transactions = ref<TransactionDocument[]>([]);
const categories = ref<CategoryDocument[]>([]);
const settings = ref<SettingsDocument | null>(null);
const transactionRepository = createTransactionRepository();
const categoryRepository = createCategoryRepository();

const startDate = ref('');
const endDate = ref('');
const typeFilter = ref<TransactionType | 'all'>('all');
const categoryFilter = ref<string | 'all'>('all');

const transactionDialog = ref<HTMLDialogElement | null>(null);
const categoryDialog = ref<HTMLDialogElement | null>(null);
const deleteCategoryDialog = ref<HTMLDialogElement | null>(null);
const editingTransactionId = ref('');
const editingCategoryId = ref('');
const deletingCategory = ref<CategoryDocument | null>(null);
const reassignmentCategoryId = ref('');
const amountInput = ref('');
const formErrors = ref<string[]>([]);
const categoryError = ref('');

const form = ref({
  type: 'expense' as TransactionType,
  currency: 'TRY',
  date: new Date().toISOString().slice(0, 10),
  categoryId: '',
  title: '',
  description: '',
});
const categoryForm = ref({
  name: '',
  type: 'both' as CategoryDocument['type'],
});

const compatibleCategories = computed(() => categories.value.filter(category =>
  category.type === 'both' || category.type === form.value.type,
));

const filteredTransactions = computed(() => filterAndSortTransactions(transactions.value, {
  startDate: startDate.value,
  endDate: endDate.value,
  type: typeFilter.value,
  categoryId: categoryFilter.value,
}));

const formattedBalance = computed(() => formatMinorUnits(transactions.value.reduce((total, transaction) =>
  total + (transaction.type === 'income' ? transaction.amountMinor : -transaction.amountMinor), 0),
settings.value?.defaultCurrency ?? 'TRY', settings.value?.locale));

const formattedIncome = computed(() => formatMinorUnits(transactions.value.reduce((total, transaction) =>
  total + (transaction.type === 'income' ? transaction.amountMinor : 0), 0),
settings.value?.defaultCurrency ?? 'TRY', settings.value?.locale));

const formattedExpenses = computed(() => formatMinorUnits(transactions.value.reduce((total, transaction) =>
  total + (transaction.type === 'expense' ? transaction.amountMinor : 0), 0),
settings.value?.defaultCurrency ?? 'TRY', settings.value?.locale));

async function load() {
  settings.value = await getOrCreateSettings();
  form.value.currency = settings.value.defaultCurrency;
  categories.value = await seedDefaultCategories();
  transactions.value = await transactionRepository.list();
}

function formatAmount(amountMinor: number, currency: string) {
  return formatMinorUnits(amountMinor, currency, settings.value?.locale);
}

function formatDate(date: string) {
  if (!date) return '';
  const parsed = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat(settings.value?.locale ?? 'tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

function ensureCompatibleCategory() {
  const category = categories.value.find(item => item.id === form.value.categoryId);
  if (category && category.type !== 'both' && category.type !== form.value.type) {
    form.value.categoryId = 'uncategorized';
  }
}

function categoryName(id: string) {
  return categories.value.find(category => category.id === id)?.name ?? 'Uncategorized';
}

function openNewTransaction() {
  editingTransactionId.value = '';
  amountInput.value = '';
  formErrors.value = [];
  form.value = {
    type: 'expense',
    currency: settings.value?.defaultCurrency ?? 'TRY',
    date: new Date().toISOString().slice(0, 10),
    categoryId: 'uncategorized',
    title: '',
    description: '',
  };
  const dialog = transactionDialog.value ?? document.getElementById('transaction-dialog') as HTMLDialogElement | null;
  if (dialog && !dialog.open) dialog.showModal();
}

function openEditTransaction(transaction: TransactionDocument) {
  editingTransactionId.value = transaction.id;
  amountInput.value = minorUnitsToDecimal(transaction.amountMinor);
  formErrors.value = [];
  form.value = {
    type: transaction.type,
    currency: transaction.currency,
    date: transaction.date,
    categoryId: transaction.categoryId,
    title: transaction.title,
    description: transaction.description,
  };
  const dialog = transactionDialog.value ?? document.getElementById('transaction-dialog') as HTMLDialogElement | null;
  if (dialog && !dialog.open) dialog.showModal();
}

function closeTransactionDialog() {
  transactionDialog.value?.close();
}

async function saveTransaction() {
  const amountMinor = parseDecimalMinorUnits(amountInput.value);
  const input = { ...form.value, amountMinor: amountMinor ?? 0, currency: form.value.currency.trim().toUpperCase() };
  formErrors.value = validateTransactionInput(input);
  if (formErrors.value.length) return;

  const now = new Date().toISOString();
  if (editingTransactionId.value) {
    await transactionRepository.update(editingTransactionId.value, {
      ...input,
      title: input.title.trim(),
      description: input.description.trim(),
      updatedAt: now,
    });
  } else {
    await transactionRepository.create({
      id: createId(),
      ...input,
      title: input.title.trim(),
      description: input.description.trim(),
      source: 'manual',
      subscriptionId: '',
      occurrenceKey: '',
      createdAt: now,
      updatedAt: now,
    });
  }
  closeTransactionDialog();
  await load();
}

async function deleteTransaction(transaction: TransactionDocument) {
  if (!window.confirm(`"${transaction.title}" işlemini silmek istiyor musunuz? Bu işlem geri alınamaz.`)) return;
  await transactionRepository.delete(transaction.id);
  await load();
}

function openNewCategory() {
  editingCategoryId.value = '';
  categoryError.value = '';
  categoryForm.value = { name: '', type: 'both' };
  const dialog = categoryDialog.value ?? document.getElementById('category-dialog') as HTMLDialogElement | null;
  if (dialog && !dialog.open) dialog.showModal();
}

function openEditCategory(category: CategoryDocument) {
  editingCategoryId.value = category.id;
  categoryError.value = '';
  categoryForm.value = { name: category.name, type: category.type };
  const dialog = categoryDialog.value ?? document.getElementById('category-dialog') as HTMLDialogElement | null;
  if (dialog && !dialog.open) dialog.showModal();
}

function closeCategoryDialog() {
  categoryDialog.value?.close();
}

async function saveCategory() {
  const name = categoryForm.value.name.trim();
  if (!name) {
    categoryError.value = 'Enter a category name';
    return;
  }
  const now = new Date().toISOString();
  if (editingCategoryId.value) {
    await categoryRepository.update(editingCategoryId.value, { name, type: categoryForm.value.type, updatedAt: now });
  } else {
    await categoryRepository.create({
      id: createId(),
      name,
      type: categoryForm.value.type,
      icon: 'tag',
      color: 'neutral',
      isDefault: false,
      createdAt: now,
      updatedAt: now,
    });
  }
  closeCategoryDialog();
  await load();
}

async function requestDeleteCategory(category: CategoryDocument) {
  if (category.isDefault) return;
  categoryError.value = '';
  deletingCategory.value = category;
  reassignmentCategoryId.value = 'uncategorized';
  try {
    await categoryRepository.delete(category.id);
    await load();
  } catch (error) {
    deleteCategoryDialog.value?.showModal();
  }
}

function closeDeleteCategoryDialog() {
  deleteCategoryDialog.value?.close();
}

async function confirmDeleteCategory() {
  if (!deletingCategory.value) return;
  if (!reassignmentCategoryId.value) {
    categoryError.value = 'Select a reassignment category';
    return;
  }
  try {
    await categoryRepository.deleteWithReassignment(deletingCategory.value.id, reassignmentCategoryId.value);
    closeDeleteCategoryDialog();
    await load();
  } catch (error) {
    categoryError.value = error instanceof Error ? error.message : 'Could not delete category';
  }
}

onMounted(load);
</script>