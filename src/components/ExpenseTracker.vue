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
        <button class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm" type="button" @click="openRecurringSection">
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 7v5h-5M4 17v-5h5M18 12a7 7 0 0 0-12-4M6 12a7 7 0 0 0 12 4" /></svg>
          Tekrarlanan
        </button>
        <button class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-base-content/65" type="button" disabled>
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 19V9m5 10V5m5 14v-7m5 7V7" /></svg>
          Raporlar
        </button>
        <button class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm" type="button" @click="openBudgetSection">
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M12 8v8M8 12h8" /></svg>
          Bütçe
        </button>
        <button class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm" type="button" @click="openSubscriptionSection">
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5" /></svg>
          Abonelikler
        </button>
      </nav>

      <div class="mt-auto border-t border-base-300/70 pt-4">
        <button class="flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-base-content/65" type="button" @click="openNotificationSettings">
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

      <section id="recurring-section" class="mt-6">
        <div class="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 class="text-lg font-semibold">Tekrarlanan işlemler</h2>
            <p class="mt-1 text-sm text-base-content/55">{{ recurringRules.length }} tanımlı</p>
          </div>
          <button class="btn btn-ghost btn-sm" type="button" @click="openNewRecurring">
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
                <button class="btn btn-ghost btn-sm" type="button" @click="skipDue(due)">Atla</button>
                <button class="btn btn-sm" type="button" @click="openEditDue(due)">Düzenle</button>
                <button class="btn btn-primary btn-sm" type="button" @click="confirmDue(due)">Onayla</button>
              </div>
            </div>
          </article>
        </div>

        <div class="card border border-base-300/80 bg-base-100">
          <div class="divide-y divide-base-300/60">
            <article v-for="rule in recurringRules" :key="rule.id" class="flex items-center gap-3 px-4 py-3">
              <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full" :class="rule.type === 'income' ? 'bg-success/10 text-success' : 'bg-error/10 text-error'">
                {{ rule.type === 'income' ? '+' : '-' }}
              </span>
              <button class="min-w-0 flex-1 text-left" type="button" @click="openEditRecurring(rule)">
                <span class="block truncate font-medium">{{ rule.title }}</span>
                <span class="mt-0.5 block text-xs text-base-content/45">{{ recurringFrequencyLabel(rule) }} · Sonraki {{ formatDate(rule.nextDueDate) }}</span>
              </button>
              <span class="hidden font-semibold tabular-nums sm:block">{{ formatAmount(rule.amountMinor, rule.currency) }}</span>
              <select class="select select-sm w-28" :value="rule.status" :aria-label="`${rule.title} durumu`" @change="changeRecurringStatus(rule, ($event.target as HTMLSelectElement).value)">
                <option value="active">Aktif</option>
                <option value="paused">Duraklatıldı</option>
                <option value="ended">Sonlandırıldı</option>
              </select>
            </article>
            <p v-if="recurringRules.length === 0" class="px-4 py-8 text-center text-sm text-base-content/55">Henüz tekrarlanan işlem tanımlanmadı.</p>
          </div>
        </div>
      </section>

      <section id="subscription-section" class="mt-6">
        <div class="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 class="text-lg font-semibold">Abonelikler</h2>
            <p class="mt-1 text-sm text-base-content/55">{{ subscriptions.length }} tanımlı</p>
          </div>
          <button class="btn btn-ghost btn-sm" type="button" @click="openNewSubscription">Abonelik ekle</button>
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
            <p class="text-sm text-base-content/55">{{ subscriptionNormalizedSummary }}</p>
            <p class="mt-1 text-xs text-base-content/45">Bu değer analiz amaçlıdır; gerçek nakit akışına dahil edilmez. Farklı para birimleri ayrı gösterilir.</p>
          </div>
        </div>

        <div class="card border border-base-300/80 bg-base-100">
          <div class="flex flex-wrap items-center gap-2 border-b border-base-300/70 p-3">
            <button class="btn btn-sm" :class="subscriptionFilter === 'all' ? 'btn-active' : 'btn-ghost'" type="button" @click="subscriptionFilter = 'all'">Tümü</button>
            <button class="btn btn-sm" :class="subscriptionFilter === 'active' ? 'btn-active' : 'btn-ghost'" type="button" @click="subscriptionFilter = 'active'">Aktif</button>
            <button class="btn btn-sm" :class="subscriptionFilter === 'paused' ? 'btn-active' : 'btn-ghost'" type="button" @click="subscriptionFilter = 'paused'">Duraklatıldı</button>
            <button class="btn btn-sm" :class="subscriptionFilter === 'cancelled' ? 'btn-active' : 'btn-ghost'" type="button" @click="subscriptionFilter = 'cancelled'">İptal edildi</button>
          </div>
          <div class="divide-y divide-base-300/60">
            <article v-for="subscription in filteredSubscriptions" :key="subscription.id" class="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
              <button class="min-w-0 text-left" type="button" @click="openEditSubscription(subscription)">
                <span class="block truncate font-medium">{{ subscription.name }}</span>
                <span class="mt-0.5 block text-xs text-base-content/45">{{ subscription.provider || 'Sağlayıcı belirtilmedi' }} · {{ subscriptionFrequencyLabel(subscription) }}</span>
                <span class="mt-1 block text-xs text-base-content/55">Sonraki yenileme: {{ subscription.status === 'active' ? formatDate(subscription.nextRenewalDate) : 'Yenileme yok' }}</span>
              </button>
              <div class="text-left sm:text-right">
                <span class="block font-semibold tabular-nums">{{ formatAmount(subscription.amountMinor, subscription.currency) }}</span>
                <span class="block text-xs text-base-content/45">Tahmini ay: {{ formatAmount(getMonthlyEquivalent(subscription), subscription.currency) }}</span>
              </div>
              <div class="flex flex-wrap gap-1">
                <button v-if="subscription.status === 'active'" class="btn btn-primary btn-sm" type="button" @click="openRecordSubscriptionPayment(subscription)">Ödeme kaydet</button>
                <select class="select select-sm w-32" :value="subscription.status" :aria-label="`${subscription.name} durumu`" @change="changeSubscriptionStatus(subscription, ($event.target as HTMLSelectElement).value)">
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

      <section id="budget-section" class="mt-6">
        <div class="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 class="text-lg font-semibold">Aylık bütçeler</h2>
            <p class="mt-1 text-sm text-base-content/55">Gerçek gider hareketleriyle karşılaştırılır</p>
          </div>
          <div class="flex items-center gap-2">
            <input v-model="selectedBudgetMonth" type="month" class="input input-sm" :aria-label="'Bütçe dönemi'" />
            <button class="btn btn-ghost btn-sm" type="button" @click="openNewBudget">Bütçe ekle</button>
          </div>
        </div>

        <div class="grid gap-3 lg:grid-cols-2">
          <article v-for="usage in budgetUsages" :key="usage.budget.id" class="card border border-base-300/80 bg-base-100">
            <div class="card-body p-4">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <h3 class="card-title text-base">{{ categoryName(usage.budget.categoryId) }}</h3>
                  <p class="text-xs text-base-content/45">{{ usage.budget.currency }} · Aylık limit</p>
                </div>
                <div class="flex gap-1">
                  <button class="btn btn-ghost btn-xs" type="button" :aria-label="`${categoryName(usage.budget.categoryId)} bütçesini düzenle`" @click="openEditBudget(usage.budget)">Düzenle</button>
                  <button class="btn btn-ghost btn-xs text-error" type="button" :aria-label="`${categoryName(usage.budget.categoryId)} bütçesini sil`" @click="deleteBudget(usage.budget)">Sil</button>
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
                <button class="btn btn-sm" type="button" @click="openNewBudget(category.id)">Bütçe ekle</button>
              </div>
            </div>
          </article>
        </div>
        <p v-if="budgetUsages.length === 0 && categoriesWithoutBudget.length === 0" class="card border border-base-300/80 bg-base-100 px-4 py-8 text-center text-sm text-base-content/55">Bu dönemde gösterilecek harcama kategorisi bulunamadı.</p>
      </section>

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
      <button type="button" @click="openSubscriptionSection"><svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5" /></svg><span class="dock-label">Abonelikler</span></button>
      <button disabled><svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 19V9m5 10V5m5 14v-7m5 7V7" /></svg><span class="dock-label">Raporlar</span></button>
      <button type="button" @click="openBudgetSection"><svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 13l-7 7-9-9V4h7z" /></svg><span class="dock-label">Bütçe</span></button>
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

    <dialog id="recurring-dialog" ref="recurringDialog" class="modal">
      <div class="modal-box max-w-lg">
        <h3 class="text-lg font-semibold">{{ editingRecurringId ? 'Tekrarlanan işlem düzenle' : 'Yeni tekrarlanan işlem' }}</h3>
        <form class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2" @submit.prevent="saveRecurring">
          <label class="fieldset md:col-span-2"><span class="fieldset-legend">Başlık</span><input v-model="recurringForm.title" type="text" class="input w-full" maxlength="200" /></label>
          <label class="fieldset"><span class="fieldset-legend">Tür</span><select v-model="recurringForm.type" class="select w-full" @change="ensureRecurringCategory"><option value="income">Gelir</option><option value="expense">Gider</option></select></label>
          <label class="fieldset"><span class="fieldset-legend">Tutar</span><input v-model="recurringAmountInput" type="text" inputmode="decimal" class="input w-full" placeholder="125,50" /></label>
          <label class="fieldset"><span class="fieldset-legend">Başlangıç</span><input v-model="recurringForm.startDate" type="date" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">Bitiş (isteğe bağlı)</span><input v-model="recurringForm.endDate" type="date" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">Sıklık</span><select v-model="recurringForm.frequency" class="select w-full"><option value="weekly">Haftalık</option><option value="monthly">Aylık</option><option value="yearly">Yıllık</option></select></label>
          <label class="fieldset"><span class="fieldset-legend">Aralık</span><input v-model.number="recurringForm.interval" type="number" min="1" step="1" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">Kategori</span><select v-model="recurringForm.categoryId" class="select w-full"><option value="">Kategori seçin</option><option v-for="category in recurringCompatibleCategories" :key="category.id" :value="category.id">{{ category.name }}</option></select></label>
          <label class="fieldset"><span class="fieldset-legend">Para birimi</span><input v-model="recurringForm.currency" type="text" class="input w-full uppercase" maxlength="3" /></label>
          <label class="fieldset md:col-span-2"><span class="fieldset-legend">İşleme modu</span><select v-model="recurringForm.handlingMode" class="select w-full"><option value="prompt">Onay sor (önerilen)</option><option value="automatic">Otomatik işlem oluştur</option></select></label>
          <p class="text-xs text-base-content/55 md:col-span-2">Aylık 29/30/31. günler kısa aylarda ayın son gününe; 29 Şubat yıllık takvimlerde artık olmayan yıllarda 28 Şubat'a ayarlanır. Gecikmiş işaretler uygulama açıldığında işlendi ve otomatik mod açıkça seçilirse işlem oluşturulur.</p>
          <p v-if="recurringErrors.length" class="alert alert-error md:col-span-2"><span>{{ recurringErrors.join(' ') }}</span></p>
          <div class="modal-action md:col-span-2"><button class="btn" type="button" @click="closeRecurringDialog">İptal</button><button class="btn btn-primary" type="submit">Kaydet</button></div>
        </form>
      </div>
      <form method="dialog" class="modal-backdrop"><button>Kapat</button></form>
    </dialog>

    <dialog id="subscription-dialog" ref="subscriptionDialog" class="modal">
      <div class="modal-box max-w-2xl">
        <h3 class="text-lg font-semibold">{{ editingSubscriptionId ? 'Abonelik düzenle' : 'Yeni abonelik' }}</h3>
        <form class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2" @submit.prevent="saveSubscription">
          <label class="fieldset"><span class="fieldset-legend">Hizmet adı</span><input v-model="subscriptionForm.name" type="text" class="input w-full" maxlength="200" /></label>
          <label class="fieldset"><span class="fieldset-legend">Sağlayıcı</span><input v-model="subscriptionForm.provider" type="text" class="input w-full" maxlength="200" /></label>
          <label class="fieldset"><span class="fieldset-legend">Tutar</span><input v-model="subscriptionAmountInput" type="text" inputmode="decimal" class="input w-full" placeholder="125,50" /></label>
          <label class="fieldset"><span class="fieldset-legend">Para birimi</span><input v-model="subscriptionForm.currency" type="text" class="input w-full uppercase" maxlength="3" /></label>
          <label class="fieldset"><span class="fieldset-legend">Faturalama aralığı</span><select v-model="subscriptionForm.billingInterval" class="select w-full"><option value="weekly">Haftalık</option><option value="monthly">Aylık</option><option value="quarterly">Üç aylık</option><option value="yearly">Yıllık</option><option value="custom">Özel</option></select></label>
          <label class="fieldset"><span class="fieldset-legend">Aralık sayısı</span><input v-model.number="subscriptionForm.intervalCount" type="number" min="1" step="1" class="input w-full" /></label>
          <label v-if="subscriptionForm.billingInterval === 'custom'" class="fieldset md:col-span-2"><span class="fieldset-legend">Özel birim</span><select v-model="subscriptionForm.customUnit" class="select w-full"><option value="day">Gün</option><option value="week">Hafta</option><option value="month">Ay</option><option value="year">Yıl</option></select></label>
          <label class="fieldset"><span class="fieldset-legend">Başlangıç</span><input v-model="subscriptionForm.startDate" type="date" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">Sonraki yenileme</span><input v-model="subscriptionForm.nextRenewalDate" type="date" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">Son ödeme (opsiyonel)</span><input v-model="subscriptionForm.lastPaymentDate" type="date" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">Son tarih (opsiyonel)</span><input v-model="subscriptionForm.endDate" type="date" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">Kategori</span><select v-model="subscriptionForm.categoryId" class="select w-full"><option value="">Kategori seçin</option><option v-for="category in expenseCategories" :key="category.id" :value="category.id">{{ category.name }}</option></select></label>
          <label class="fieldset"><span class="fieldset-legend">Ödeme yöntemi etiketi</span><input v-model="subscriptionForm.paymentMethodLabel" type="text" class="input w-full" maxlength="100" placeholder="Kişisel kart" /></label>
          <label class="fieldset md:col-span-2"><span class="fieldset-legend">Web sitesi</span><input v-model="subscriptionForm.website" type="url" class="input w-full" maxlength="500" placeholder="https://example.com" /></label>
          <label class="fieldset md:col-span-2"><span class="fieldset-legend">Hatırlatma günleri</span><input v-model="subscriptionReminderInput" type="text" class="input w-full" placeholder="7, 3, 1" /></label>
          <label class="fieldset md:col-span-2"><span class="fieldset-legend">Notlar</span><textarea v-model="subscriptionForm.notes" class="textarea w-full" maxlength="2000"></textarea></label>
          <p v-if="subscriptionErrors.length" class="alert alert-error md:col-span-2"><span>{{ subscriptionErrors.join(' ') }}</span></p>
          <div class="modal-action md:col-span-2">
            <button v-if="editingSubscriptionId" class="btn btn-error mr-auto" type="button" @click="deleteSubscription">Sil</button>
            <button class="btn" type="button" @click="closeSubscriptionDialog">İptal</button>
            <button class="btn btn-primary" type="submit">Kaydet</button>
          </div>
        </form>
      </div>
      <form method="dialog" class="modal-backdrop"><button>Kapat</button></form>
    </dialog>

    <dialog id="subscription-payment-dialog" ref="subscriptionPaymentDialog" class="modal">
      <div class="modal-box">
        <h3 class="text-lg font-semibold">Abonelik ödemesi kaydet</h3>
        <p class="mt-2 text-sm text-base-content/55">{{ recordingSubscription?.name }}</p>
        <form class="mt-4 grid gap-3" @submit.prevent="recordSubscriptionPayment">
          <label class="fieldset"><span class="fieldset-legend">Ödeme tarihi</span><input v-model="subscriptionPaymentDate" type="date" class="input w-full" /></label>
          <p class="text-xs text-base-content/55">Bu işlem gerçek bir gider hareketi oluşturur. Aynı faturalama dönemi tekrar kaydedilirse işlem çoğaltılmaz.</p>
          <p v-if="subscriptionPaymentError" class="alert alert-error"><span>{{ subscriptionPaymentError }}</span></p>
          <div class="modal-action"><button class="btn" type="button" @click="closeSubscriptionPaymentDialog">İptal</button><button class="btn btn-primary" type="submit">Ödemeyi kaydet</button></div>
        </form>
      </div>
      <form method="dialog" class="modal-backdrop"><button>Kapat</button></form>
    </dialog>

    <dialog id="due-dialog" ref="dueDialog" class="modal">
      <div class="modal-box">
        <h3 class="text-lg font-semibold">Gecikmiş işlemi düzenle</h3>
        <form class="mt-4 grid gap-3" @submit.prevent="confirmEditDue">
          <label class="fieldset"><span class="fieldset-legend">Başlık</span><input v-model="dueEdit.title" type="text" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">Tutar</span><input v-model="dueEditAmount" type="text" inputmode="decimal" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">Muhasebe tarihi</span><input v-model="dueEdit.date" type="date" class="input w-full" /></label>
          <p v-if="dueError" class="alert alert-error"><span>{{ dueError }}</span></p>
          <div class="modal-action"><button class="btn" type="button" @click="closeDueDialog">İptal</button><button class="btn btn-primary" type="submit">Onayla ve kaydet</button></div>
        </form>
      </div>
    </dialog>

    <dialog id="budget-dialog" ref="budgetDialog" class="modal">
      <div class="modal-box">
        <h3 class="text-lg font-semibold">{{ editingBudgetId ? 'Bütçe düzenle' : 'Yeni aylık bütçe' }}</h3>
        <form class="mt-4 grid gap-3" @submit.prevent="saveBudget">
          <label class="fieldset"><span class="fieldset-legend">Kategori</span><select v-model="budgetForm.categoryId" class="select w-full"><option value="">Kategori seçin</option><option v-for="category in expenseCategories" :key="category.id" :value="category.id">{{ category.name }}</option></select></label>
          <label class="fieldset"><span class="fieldset-legend">Tutar</span><input v-model="budgetLimitInput" type="text" inputmode="decimal" class="input w-full" placeholder="5000,00" /></label>
          <label class="fieldset"><span class="fieldset-legend">Para birimi</span><input v-model="budgetForm.currency" type="text" class="input w-full uppercase" maxlength="3" /></label>
          <p class="text-xs text-base-content/55">Dönem: {{ selectedBudgetMonth }}. Bütçe devri uygulanmaz; yalnızca seçili ayın gerçek giderleri sayılır.</p>
          <p v-if="budgetErrors.length" class="alert alert-error"><span>{{ budgetErrors.join(' ') }}</span></p>
          <div class="modal-action"><button class="btn" type="button" @click="closeBudgetDialog">İptal</button><button class="btn btn-primary" type="submit">Kaydet</button></div>
        </form>
      </div>
      <form method="dialog" class="modal-backdrop"><button>Kapat</button></form>
    </dialog>

    <dialog id="notification-settings-dialog" ref="notificationSettingsDialog" class="modal">
      <div class="modal-box max-w-lg">
        <h3 class="text-lg font-semibold">Bildirimler</h3>
        <p class="mt-2 text-sm text-base-content/55">
          Bildirimler aylık finans özeti ve abonelik yenilemelerini hatırlatır. Ayarlanan bildirimler cihazın işletim sistemi tarafından kapalıyken bile teslim edilmeyi dener; uygulama açık değilken iş mantığı çalışmaz.
        </p>
        <form class="mt-4 grid gap-3" @submit.prevent="saveNotificationSettings">
          <label class="fieldset">
            <span class="fieldset-legend">Aylık finans özeti</span>
            <span class="flex items-center gap-3">
              <input v-model="monthlyReminderEnabled" type="checkbox" class="toggle toggle-primary" />
              <span class="text-sm">{{ monthlyReminderEnabled ? 'Etkin' : 'Devre dışı' }}</span>
            </span>
          </label>
          <label class="fieldset">
            <span class="fieldset-legend">Ayın günü</span>
            <input v-model.number="monthlyReminderDay" type="number" min="1" max="31" class="input w-full" />
          </label>
          <label class="fieldset">
            <span class="fieldset-legend">Yerel saat</span>
            <input v-model="monthlyReminderTime" type="time" class="input w-full" />
          </label>
          <div class="alert alert-info">
            <span class="text-sm">
              29, 30 veya 31 günü seçerseniz kısa aylarda ayın son gününe ayarlanır. Bildirim için cihaz izni önce anlaşılır amaç açıklamasıyla istenir.
            </span>
          </div>
          <p class="text-sm">İzin durumu: <strong>{{ notificationPermissionLabel }}</strong></p>
          <p v-if="notificationSettingsError" class="alert alert-error"><span>{{ notificationSettingsError }}</span></p>
          <div class="modal-action">
            <button class="btn" type="button" @click="closeNotificationSettings">Kapat</button>
            <button v-if="notificationPermissionState !== 'granted'" class="btn" type="button" @click="requestNotificationPermission">İzin iste</button>
            <button class="btn btn-primary" type="submit">Kaydet</button>
          </div>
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
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { formatMinorUnits, minorUnitsToDecimal, parseDecimalMinorUnits } from '../data/money';
import { createId, createBudgetRepository, createCategoryRepository, createRecurringTransactionRepository, createSubscriptionRepository, createTransactionRepository, getOrCreateSettings, seedDefaultCategories, updateSettings } from '../data/repositories';
import { filterAndSortTransactions, validateTransactionInput } from '../data/transactions';
import { validateRecurringInput, type DueOccurrence } from '../data/recurring';
import { getAnnualizedCostMinor, getMonthlyEquivalentMinor, getUpcomingRenewals, validateSubscriptionInput } from '../data/subscriptions';
import { checkNotificationPermission, explainAndRequestNotificationPermission, reconcileNativeNotifications, registerNotificationLifecycleReconciliation } from '../data/nativeNotifications';
import { calculateBudgetUsage, validateBudgetInput } from '../data/budgets';
import type { BudgetDocument, CategoryDocument, RecurringTransactionDocument, SettingsDocument, SubscriptionDocument, TransactionDocument, TransactionType } from '../data/types';

const transactions = ref<TransactionDocument[]>([]);
const categories = ref<CategoryDocument[]>([]);
const settings = ref<SettingsDocument | null>(null);
const recurringRules = ref<RecurringTransactionDocument[]>([]);
const dueOccurrences = ref<DueOccurrence[]>([]);
const subscriptions = ref<SubscriptionDocument[]>([]);
const budgets = ref<BudgetDocument[]>([]);
const transactionRepository = createTransactionRepository();
const categoryRepository = createCategoryRepository();
const recurringRepository = createRecurringTransactionRepository();
const subscriptionRepository = createSubscriptionRepository();
const budgetRepository = createBudgetRepository();

const startDate = ref('');
const endDate = ref('');
const typeFilter = ref<TransactionType | 'all'>('all');
const categoryFilter = ref<string | 'all'>('all');

const transactionDialog = ref<HTMLDialogElement | null>(null);
const categoryDialog = ref<HTMLDialogElement | null>(null);
const deleteCategoryDialog = ref<HTMLDialogElement | null>(null);
const recurringDialog = ref<HTMLDialogElement | null>(null);
const dueDialog = ref<HTMLDialogElement | null>(null);
const subscriptionDialog = ref<HTMLDialogElement | null>(null);
const subscriptionPaymentDialog = ref<HTMLDialogElement | null>(null);
const notificationSettingsDialog = ref<HTMLDialogElement | null>(null);
const budgetDialog = ref<HTMLDialogElement | null>(null);
const notificationPermissionState = ref<'unknown' | 'prompt' | 'granted' | 'denied'>('unknown');
const notificationSettingsError = ref('');
const notificationLifecycleCleanup = ref<(() => void) | null>(null);
const monthlyReminderEnabled = ref(false);
const monthlyReminderDay = ref(1);
const monthlyReminderTime = ref('09:00');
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

const editingRecurringId = ref('');
const recurringAmountInput = ref('');
const recurringErrors = ref<string[]>([]);
const recurringForm = ref({
  title: '',
  type: 'expense' as TransactionType,
  currency: 'TRY',
  categoryId: 'uncategorized',
  frequency: 'monthly' as 'weekly' | 'monthly' | 'yearly',
  interval: 1,
  startDate: new Date().toISOString().slice(0, 10),
  endDate: '',
  handlingMode: 'prompt' as 'prompt' | 'automatic',
});
const editingDue = ref<DueOccurrence | null>(null);
const dueEdit = ref({ title: '', date: '' });
const dueEditAmount = ref('');
const dueError = ref('');

const subscriptionFilter = ref<'all' | 'active' | 'paused' | 'cancelled'>('all');
const editingSubscriptionId = ref('');
const subscriptionAmountInput = ref('');
const subscriptionReminderInput = ref('');
const subscriptionErrors = ref<string[]>([]);
const recordingSubscription = ref<SubscriptionDocument | null>(null);
const subscriptionPaymentDate = ref(new Date().toISOString().slice(0, 10));
const subscriptionPaymentError = ref('');
const subscriptionForm = ref({
  name: '',
  provider: '',
  categoryId: 'uncategorized',
  currency: 'TRY',
  billingInterval: 'monthly' as SubscriptionDocument['billingInterval'],
  intervalCount: 1,
  customUnit: 'month' as NonNullable<SubscriptionDocument['customUnit']>,
  startDate: new Date().toISOString().slice(0, 10),
  lastPaymentDate: '',
  nextRenewalDate: new Date().toISOString().slice(0, 10),
  endDate: '',
  paymentMethodLabel: '',
  website: '',
  notes: '',
});

const selectedBudgetMonth = ref(new Date().toISOString().slice(0, 7));
const editingBudgetId = ref('');
const budgetLimitInput = ref('');
const budgetErrors = ref<string[]>([]);
const budgetForm = ref({
  categoryId: 'uncategorized',
  currency: 'TRY',
});

const compatibleCategories = computed(() => categories.value.filter(category =>
  category.type === 'both' || category.type === form.value.type,
));

const recurringCompatibleCategories = computed(() => categories.value.filter(category =>
  category.type === 'both' || category.type === recurringForm.value.type,
));

const expenseCategories = computed(() => categories.value.filter(category =>
  category.type === 'both' || category.type === 'expense',
));

const budgetPeriod = computed(() => {
  const [year, month] = selectedBudgetMonth.value.split('-').map(Number);
  return { year: year || new Date().getFullYear(), month: month || new Date().getMonth() + 1 };
});

const budgetUsages = computed(() => budgets.value
  .filter(budget => budget.year === budgetPeriod.value.year && budget.month === budgetPeriod.value.month)
  .map(budget => calculateBudgetUsage(budget, transactions.value))
  .sort((left, right) => categoryName(left.budget.categoryId).localeCompare(categoryName(right.budget.categoryId))));

const categoriesWithoutBudget = computed(() => {
  const periodBudgets = budgets.value.filter(budget =>
    budget.year === budgetPeriod.value.year && budget.month === budgetPeriod.value.month);
  return expenseCategories.value.filter(category =>
    !periodBudgets.some(budget => budget.categoryId === category.id));
});

const filteredSubscriptions = computed(() => subscriptions.value
  .filter(subscription => subscriptionFilter.value === 'all' || subscription.status === subscriptionFilter.value)
  .sort((left, right) => left.name.localeCompare(right.name)));

const upcomingRenewals = computed(() => getUpcomingRenewals(subscriptions.value, new Date().toISOString().slice(0, 10), 30));

const notificationPermissionLabel = computed(() => ({
  unknown: 'Henüz belirlenmedi',
  prompt: 'İzin sorulabilir',
  granted: 'Verildi',
  denied: 'Reddedildi',
}[notificationPermissionState.value]));

const subscriptionNormalizedSummary = computed(() => {
  const totals = new Map<string, number>();
  const annualTotals = new Map<string, number>();
  for (const subscription of subscriptions.value) {
    if (subscription.status !== 'active') continue;
    totals.set(subscription.currency, (totals.get(subscription.currency) ?? 0) + getMonthlyEquivalentMinor(subscription));
    annualTotals.set(subscription.currency, (annualTotals.get(subscription.currency) ?? 0) + getAnnualizedCostMinor(subscription));
  }
  if (totals.size === 0) return 'Aktif abonelik yok';
  const monthly = Array.from(totals.entries()).map(([currency, amount]) => `${formatAmount(amount, currency)} / ay`).join(' · ');
  const annual = Array.from(annualTotals.entries()).map(([currency, amount]) => `${formatAmount(amount, currency)} / yıl tahmini`).join(' · ');
  return `${monthly} · ${annual}`;
});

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
  monthlyReminderEnabled.value = settings.value.monthlyReminderEnabled;
  monthlyReminderDay.value = settings.value.monthlyReminderDay;
  monthlyReminderTime.value = settings.value.monthlyReminderTime;
  notificationPermissionState.value = await checkNotificationPermission();
  form.value.currency = settings.value.defaultCurrency;
  recurringForm.value.currency = settings.value.defaultCurrency;
  subscriptionForm.value.currency = settings.value.defaultCurrency;
  budgetForm.value.currency = settings.value.defaultCurrency;
  categories.value = await seedDefaultCategories();
  transactions.value = await transactionRepository.list();
  subscriptions.value = await subscriptionRepository.list();
  budgets.value = await budgetRepository.list();
  await processRecurringOnForeground();
  await reconcileNativeNotifications();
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

async function openNotificationSettings() {
  if (settings.value) {
    monthlyReminderEnabled.value = settings.value.monthlyReminderEnabled;
    monthlyReminderDay.value = settings.value.monthlyReminderDay;
    monthlyReminderTime.value = settings.value.monthlyReminderTime;
  }
  notificationPermissionState.value = await checkNotificationPermission();
  notificationSettingsError.value = '';
  notificationSettingsDialog.value?.showModal();
}

function closeNotificationSettings() {
  notificationSettingsDialog.value?.close();
}

async function requestNotificationPermission() {
  notificationSettingsError.value = '';
  try {
    notificationPermissionState.value = await explainAndRequestNotificationPermission();
  } catch (error) {
    notificationSettingsError.value = error instanceof Error ? error.message : 'Bildirim izni alınamadı';
  }
}

async function saveNotificationSettings() {
  if (!Number.isInteger(monthlyReminderDay.value) || monthlyReminderDay.value < 1 || monthlyReminderDay.value > 31) {
    notificationSettingsError.value = 'Ayın günü 1 ile 31 arasında olmalıdır';
    return;
  }
  try {
    settings.value = await updateSettings({
      monthlyReminderEnabled: monthlyReminderEnabled.value,
      monthlyReminderDay: monthlyReminderDay.value,
      monthlyReminderTime: monthlyReminderTime.value,
      notificationPermissionState: notificationPermissionState.value,
    });
    await reconcileNativeNotifications();
    notificationSettingsError.value = '';
  } catch (error) {
    notificationSettingsError.value = error instanceof Error ? error.message : 'Bildirim ayarları kaydedilemedi';
  }
}

function openSubscriptionSection() {
  document.getElementById('subscription-section')?.scrollIntoView({ behavior: 'smooth' });
}

function openBudgetSection() {
  document.getElementById('budget-section')?.scrollIntoView({ behavior: 'smooth' });
}

function openNewBudget(categoryId = 'uncategorized') {
  editingBudgetId.value = '';
  budgetErrors.value = [];
  budgetLimitInput.value = '';
  budgetForm.value = {
    categoryId,
    currency: settings.value?.defaultCurrency ?? 'TRY',
  };
  budgetDialog.value?.showModal();
}

function openEditBudget(budget: BudgetDocument) {
  editingBudgetId.value = budget.id;
  budgetErrors.value = [];
  budgetLimitInput.value = minorUnitsToDecimal(budget.limitMinor);
  budgetForm.value = {
    categoryId: budget.categoryId,
    currency: budget.currency,
  };
  budgetDialog.value?.showModal();
}

function closeBudgetDialog() {
  budgetDialog.value?.close();
}

async function saveBudget() {
  const limitMinor = parseDecimalMinorUnits(budgetLimitInput.value);
  const input = {
    categoryId: budgetForm.value.categoryId,
    year: budgetPeriod.value.year,
    month: budgetPeriod.value.month,
    limitMinor: limitMinor ?? 0,
    currency: budgetForm.value.currency.trim().toUpperCase(),
  };
  budgetErrors.value = validateBudgetInput(input);
  if (budgetErrors.value.length) return;

  const now = new Date().toISOString();
  try {
    if (editingBudgetId.value) {
      await budgetRepository.update(editingBudgetId.value, input);
    } else {
      await budgetRepository.create({
        id: createId(),
        period: 'monthly',
        ...input,
        createdAt: now,
        updatedAt: now,
      });
    }
    budgets.value = await budgetRepository.list();
    closeBudgetDialog();
  } catch (error) {
    budgetErrors.value = [error instanceof Error ? error.message : 'Bütçe kaydedilemedi'];
  }
}

async function deleteBudget(budget: BudgetDocument) {
  if (!window.confirm(`${categoryName(budget.categoryId)} için ${budget.currency} bütçesini silmek istiyor musunuz?`)) return;
  await budgetRepository.delete(budget.id);
  budgets.value = await budgetRepository.list();
}

function getMonthlyEquivalent(subscription: SubscriptionDocument) {
  return getMonthlyEquivalentMinor(subscription);
}

function subscriptionFrequencyLabel(subscription: SubscriptionDocument) {
  if (subscription.billingInterval === 'weekly') return subscription.intervalCount === 1 ? 'Haftalık' : `${subscription.intervalCount} haftada bir`;
  if (subscription.billingInterval === 'monthly') return subscription.intervalCount === 1 ? 'Aylık' : `${subscription.intervalCount} ayda bir`;
  if (subscription.billingInterval === 'quarterly') return subscription.intervalCount === 1 ? 'Üç aylık' : `${subscription.intervalCount * 3} ayda bir`;
  if (subscription.billingInterval === 'yearly') return subscription.intervalCount === 1 ? 'Yıllık' : `${subscription.intervalCount} yılda bir`;
  const units: Record<NonNullable<SubscriptionDocument['customUnit']>, string> = { day: 'gün', week: 'hafta', month: 'ay', year: 'yıl' };
  return `${subscription.intervalCount} ${subscription.customUnit ? units[subscription.customUnit] : 'özel'}de bir`;
}

function formatForecastTotal(days: number) {
  const renewals = getUpcomingRenewals(subscriptions.value, new Date().toISOString().slice(0, 10), days);
  const totals = new Map<string, number>();
  for (const subscription of renewals) {
    totals.set(subscription.currency, (totals.get(subscription.currency) ?? 0) + subscription.amountMinor);
  }
  if (totals.size === 0) return 'Ödeme yok';
  return Array.from(totals.entries()).map(([currency, amount]) => formatAmount(amount, currency)).join(' · ');
}

function openNewSubscription() {
  editingSubscriptionId.value = '';
  subscriptionErrors.value = [];
  subscriptionAmountInput.value = '';
  subscriptionReminderInput.value = '7, 3, 1';
  const today = new Date().toISOString().slice(0, 10);
  subscriptionForm.value = {
    name: '',
    provider: '',
    categoryId: 'uncategorized',
    currency: settings.value?.defaultCurrency ?? 'TRY',
    billingInterval: 'monthly',
    intervalCount: 1,
    customUnit: 'month',
    startDate: today,
    lastPaymentDate: '',
    nextRenewalDate: today,
    endDate: '',
    paymentMethodLabel: '',
    website: '',
    notes: '',
  };
  subscriptionDialog.value?.showModal();
}

function openEditSubscription(subscription: SubscriptionDocument) {
  editingSubscriptionId.value = subscription.id;
  subscriptionErrors.value = [];
  subscriptionAmountInput.value = minorUnitsToDecimal(subscription.amountMinor);
  subscriptionReminderInput.value = subscription.reminderDays.join(', ');
  subscriptionForm.value = {
    name: subscription.name,
    provider: subscription.provider,
    categoryId: subscription.categoryId,
    currency: subscription.currency,
    billingInterval: subscription.billingInterval,
    intervalCount: subscription.intervalCount,
    customUnit: subscription.customUnit ?? 'month',
    startDate: subscription.startDate,
    lastPaymentDate: subscription.lastPaymentDate ?? '',
    nextRenewalDate: subscription.nextRenewalDate,
    endDate: subscription.endDate ?? '',
    paymentMethodLabel: subscription.paymentMethodLabel ?? '',
    website: subscription.website ?? '',
    notes: subscription.notes ?? '',
  };
  subscriptionDialog.value?.showModal();
}

function closeSubscriptionDialog() {
  subscriptionDialog.value?.close();
}

async function saveSubscription() {
  const amountMinor = parseDecimalMinorUnits(subscriptionAmountInput.value);
  const reminderDays = subscriptionReminderInput.value
    .split(',')
    .map(value => value.trim())
    .filter(Boolean)
    .map(value => Number(value));
  const input = {
    name: subscriptionForm.value.name,
    provider: subscriptionForm.value.provider,
    categoryId: subscriptionForm.value.categoryId,
    amountMinor: amountMinor ?? 0,
    currency: subscriptionForm.value.currency.trim().toUpperCase(),
    billingInterval: subscriptionForm.value.billingInterval,
    intervalCount: subscriptionForm.value.intervalCount,
    customUnit: subscriptionForm.value.billingInterval === 'custom' ? subscriptionForm.value.customUnit : undefined,
    startDate: subscriptionForm.value.startDate,
    nextRenewalDate: subscriptionForm.value.nextRenewalDate,
    endDate: subscriptionForm.value.endDate || undefined,
    paymentMethodLabel: subscriptionForm.value.paymentMethodLabel.trim() || undefined,
    website: subscriptionForm.value.website.trim() || undefined,
    reminderDays,
    notes: subscriptionForm.value.notes.trim() || undefined,
  };
  subscriptionErrors.value = validateSubscriptionInput(input);
  if (subscriptionErrors.value.length) return;

  const now = new Date().toISOString();
  const dayOfMonth = Number(subscriptionForm.value.startDate.slice(-2));
  if (editingSubscriptionId.value) {
    await subscriptionRepository.update(editingSubscriptionId.value, {
      ...input,
      dayOfMonth,
      lastPaymentDate: subscriptionForm.value.lastPaymentDate || undefined,
      status: 'active',
      updatedAt: now,
    });
  } else {
    await subscriptionRepository.create({
      id: createId(),
      ...input,
      dayOfMonth,
      lastPaymentDate: subscriptionForm.value.lastPaymentDate || undefined,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });
  }
  subscriptions.value = await subscriptionRepository.list();
  closeSubscriptionDialog();
  await reconcileNativeNotifications();
}

async function deleteSubscription() {
  if (!editingSubscriptionId.value) return;
  const subscription = subscriptions.value.find(item => item.id === editingSubscriptionId.value);
  if (!subscription) return;
  if (!window.confirm(`"${subscription.name}" aboneliğini silmek istiyor musunuz? Gelecek hatırlatmalar iptal edilir.`)) return;
  await subscriptionRepository.delete(subscription.id);
  subscriptions.value = await subscriptionRepository.list();
  closeSubscriptionDialog();
  await reconcileNativeNotifications();
}

async function changeSubscriptionStatus(subscription: SubscriptionDocument, status: string) {
  const today = new Date().toISOString().slice(0, 10);
  if (status === 'paused') await subscriptionRepository.pause(subscription.id);
  else if (status === 'cancelled') await subscriptionRepository.cancel(subscription.id, today);
  else if (status === 'archived') await subscriptionRepository.archive(subscription.id);
  else await subscriptionRepository.resume(subscription.id);
  subscriptions.value = await subscriptionRepository.list();
  await reconcileNativeNotifications();
}

function openRecordSubscriptionPayment(subscription: SubscriptionDocument) {
  recordingSubscription.value = subscription;
  subscriptionPaymentDate.value = new Date().toISOString().slice(0, 10);
  subscriptionPaymentError.value = '';
  subscriptionPaymentDialog.value?.showModal();
}

function closeSubscriptionPaymentDialog() {
  subscriptionPaymentDialog.value?.close();
}

async function recordSubscriptionPayment() {
  if (!recordingSubscription.value) return;
  try {
    await subscriptionRepository.recordPayment(recordingSubscription.value.id, subscriptionPaymentDate.value);
    subscriptions.value = await subscriptionRepository.list();
    transactions.value = await transactionRepository.list();
    closeSubscriptionPaymentDialog();
    await reconcileNativeNotifications();
  } catch (error) {
    subscriptionPaymentError.value = error instanceof Error ? error.message : 'Could not record payment';
  }
}

function openRecurringSection() {
  document.getElementById('recurring-section')?.scrollIntoView({ behavior: 'smooth' });
}

function recurringFrequencyLabel(rule: RecurringTransactionDocument) {
  if (rule.frequency === 'weekly') return rule.interval === 1 ? 'Haftalık' : `${rule.interval} haftada bir`;
  if (rule.frequency === 'monthly') return rule.interval === 1 ? 'Aylık' : `${rule.interval} ayda bir`;
  if (rule.frequency === 'yearly') return rule.interval === 1 ? 'Yıllık' : `${rule.interval} yılda bir`;
  return 'Özel';
}

function openNewRecurring() {
  editingRecurringId.value = '';
  recurringErrors.value = [];
  recurringAmountInput.value = '';
  recurringForm.value = {
    title: '',
    type: 'expense',
    currency: settings.value?.defaultCurrency ?? 'TRY',
    categoryId: 'uncategorized',
    frequency: 'monthly',
    interval: 1,
    startDate: new Date().toISOString().slice(0, 10),
    endDate: '',
    handlingMode: 'prompt',
  };
  recurringDialog.value?.showModal();
}

function openEditRecurring(rule: RecurringTransactionDocument) {
  editingRecurringId.value = rule.id;
  recurringErrors.value = [];
  recurringAmountInput.value = minorUnitsToDecimal(rule.amountMinor);
  recurringForm.value = {
    title: rule.title,
    type: rule.type,
    currency: rule.currency,
    categoryId: rule.categoryId,
    frequency: rule.frequency === 'custom' ? 'monthly' : rule.frequency,
    interval: rule.interval,
    startDate: rule.startDate,
    endDate: rule.endDate ?? '',
    handlingMode: rule.handlingMode,
  };
  recurringDialog.value?.showModal();
}

function closeRecurringDialog() {
  recurringDialog.value?.close();
}

function ensureRecurringCategory() {
  const category = categories.value.find(item => item.id === recurringForm.value.categoryId);
  if (category && category.type !== 'both' && category.type !== recurringForm.value.type) {
    recurringForm.value.categoryId = 'uncategorized';
  }
}

async function saveRecurring() {
  const amountMinor = parseDecimalMinorUnits(recurringAmountInput.value);
  const input = {
    ...recurringForm.value,
    amountMinor: amountMinor ?? 0,
    currency: recurringForm.value.currency.trim().toUpperCase(),
  };
  recurringErrors.value = validateRecurringInput(input);
  if (recurringErrors.value.length) return;

  const start = new Date(`${input.startDate}T12:00:00Z`);
  const dayOfMonth = start.getUTCDate();
  const monthOfYear = start.getUTCMonth() + 1;
  const now = new Date().toISOString();

  if (editingRecurringId.value) {
    await recurringRepository.update(editingRecurringId.value, {
      title: input.title.trim(),
      type: input.type,
      amountMinor: input.amountMinor,
      currency: input.currency,
      categoryId: input.categoryId,
      frequency: input.frequency,
      interval: input.interval,
      startDate: input.startDate,
      nextDueDate: input.startDate,
      endDate: input.endDate || undefined,
      dayOfMonth,
      monthOfYear,
      handlingMode: input.handlingMode,
      status: 'active',
      updatedAt: now,
    });
  } else {
    await recurringRepository.create({
      id: createId(),
      title: input.title.trim(),
      type: input.type,
      amountMinor: input.amountMinor,
      currency: input.currency,
      categoryId: input.categoryId,
      frequency: input.frequency,
      interval: input.interval,
      startDate: input.startDate,
      nextDueDate: input.startDate,
      endDate: input.endDate || undefined,
      dayOfMonth,
      monthOfYear,
      handlingMode: input.handlingMode,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });
  }
  closeRecurringDialog();
  await refreshRecurring();
}

async function changeRecurringStatus(rule: RecurringTransactionDocument, status: string) {
  if (status === 'paused') await recurringRepository.pause(rule.id);
  else if (status === 'ended') await recurringRepository.end(rule.id);
  else await recurringRepository.resume(rule.id);
  await refreshRecurring();
}

async function processRecurringOnForeground() {
  recurringRules.value = await recurringRepository.list();
  await recurringRepository.processAutomatic(new Date().toISOString().slice(0, 10));
  await refreshRecurring();
  transactions.value = await transactionRepository.list();
}

async function refreshRecurring() {
  recurringRules.value = await recurringRepository.list();
  dueOccurrences.value = await recurringRepository.listDue(new Date().toISOString().slice(0, 10));
  dueOccurrences.value = dueOccurrences.value.filter(item => item.rule.handlingMode === 'prompt');
}

async function confirmDue(due: DueOccurrence) {
  await recurringRepository.confirmOccurrence(due.rule.id, due.date);
  await refreshRecurring();
  transactions.value = await transactionRepository.list();
}

async function skipDue(due: DueOccurrence) {
  await recurringRepository.skipOccurrence(due.rule.id, due.date);
  await refreshRecurring();
}

function openEditDue(due: DueOccurrence) {
  editingDue.value = due;
  dueEdit.value = { title: due.rule.title, date: due.date };
  dueEditAmount.value = minorUnitsToDecimal(due.rule.amountMinor);
  dueError.value = '';
  dueDialog.value?.showModal();
}

function closeDueDialog() {
  dueDialog.value?.close();
}

async function confirmEditDue() {
  if (!editingDue.value) return;
  const amountMinor = parseDecimalMinorUnits(dueEditAmount.value);
  if (!amountMinor) {
    dueError.value = 'Enter a valid positive amount';
    return;
  }
  await recurringRepository.confirmOccurrence(editingDue.value.rule.id, editingDue.value.date, {
    amountMinor,
    title: dueEdit.value.title.trim(),
    date: dueEdit.value.date,
  });
  closeDueDialog();
  await refreshRecurring();
  transactions.value = await transactionRepository.list();
}

async function handleVisibilityChange() {
  if (document.visibilityState === 'visible') {
    await processRecurringOnForeground();
    await reconcileNativeNotifications();
  }
}

onMounted(() => {
  load();
  document.addEventListener('visibilitychange', handleVisibilityChange);
  registerNotificationLifecycleReconciliation().then(cleanup => {
    notificationLifecycleCleanup.value = cleanup;
  });
});

onUnmounted(() => {
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  notificationLifecycleCleanup.value?.();
});
</script>