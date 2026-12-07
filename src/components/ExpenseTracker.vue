<template>
  <main class="finance-shell min-h-screen text-base-content md:flex">
    <aside class="hidden w-64 shrink-0 border-r border-base-300/70 bg-base-100/70 px-4 py-6 md:flex md:flex-col">
      <div class="flex h-10 items-center gap-3 px-2">
        <span class="grid h-9 w-9 place-items-center rounded-lg bg-neutral text-neutral-content">
          <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M4 7.5h16M7 3.5v4M17 3.5v4M5.5 11.5h13v8h-13z" />
          </svg>
        </span>
        <span class="text-lg font-semibold tracking-tight">{{ t('Wallet') }}</span>
      </div>

      <nav class="mt-8 space-y-1" :aria-label="t('Main menu')">
        <a
          :href="sectionRoutes.transactions"
          class="flex w-full items-center gap-3 rounded-lg border-l-2 border-transparent px-3 py-2.5 text-left text-sm"
          :class="activeSection === 'transactions' ? 'border-primary bg-base-200 font-medium' : ''"
          :aria-current="activeSection === 'transactions' ? 'page' : undefined"
        >
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" /></svg>
          {{ t('Transactions') }}
        </a>
        <a
          :href="sectionRoutes.recurring"
          class="flex w-full items-center gap-3 rounded-lg border-l-2 border-transparent px-3 py-2.5 text-left text-sm"
          :class="activeSection === 'recurring' ? 'border-primary bg-base-200 font-medium' : ''"
          :aria-current="activeSection === 'recurring' ? 'page' : undefined"
        >
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 7v5h-5M4 17v-5h5M18 12a7 7 0 0 0-12-4M6 12a7 7 0 0 0 12 4" /></svg>
          {{ t('Recurring transactions') }}
        </a>
        <a
          :href="sectionRoutes.reports"
          class="flex w-full items-center gap-3 rounded-lg border-l-2 border-transparent px-3 py-2.5 text-left text-sm"
          :class="activeSection === 'reports' ? 'border-primary bg-base-200 font-medium' : ''"
          :aria-current="activeSection === 'reports' ? 'page' : undefined"
        >
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 19V9m5 10V5m5 14v-7m5 7V7" /></svg>
          {{ t('Reports') }}
        </a>
        <a
          :href="sectionRoutes.budgets"
          class="flex w-full items-center gap-3 rounded-lg border-l-2 border-transparent px-3 py-2.5 text-left text-sm"
          :class="activeSection === 'budgets' ? 'border-primary bg-base-200 font-medium' : ''"
          :aria-current="activeSection === 'budgets' ? 'page' : undefined"
        >
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M12 8v8M8 12h8" /></svg>
          {{ t('Budgets') }}
        </a>
        <a
          :href="sectionRoutes.subscriptions"
          class="flex w-full items-center gap-3 rounded-lg border-l-2 border-transparent px-3 py-2.5 text-left text-sm"
          :class="activeSection === 'subscriptions' ? 'border-primary bg-base-200 font-medium' : ''"
          :aria-current="activeSection === 'subscriptions' ? 'page' : undefined"
        >
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5" /></svg>
          {{ t('Subscriptions') }}
        </a>
      </nav>

      <div class="mt-auto border-t border-base-300/70 pt-4">
        <button class="flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-base-content/65" type="button" @click="openNotificationSettings">
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.5-2.4 1a7 7 0 0 0-1.8-1L14.4 3h-4.8l-.4 3a7 7 0 0 0-1.8 1l-2.4-1-2 3.5 2 1.5a7 7 0 0 0 0 2l-2 1.5 2 3.5 2.4-1a7 7 0 0 0 1.8 1l.4 3h4.8l.4-3a7 7 0 0 0 1.8-1l2.4 1 2-3.5-2-1.5c.1-.3.1-.7.1-1z" /></svg>
          {{ t('Settings') }}
        </button>
      </div>
    </aside>

    <div class="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-5 sm:px-6 md:px-8 md:pb-10 md:pt-8">
      <header class="flex items-center justify-between gap-4">
        <div>
          <p class="text-sm text-base-content/55">{{ t('Offline finance') }}</p>
          <h1 class="mt-1 text-2xl font-semibold tracking-tight md:text-[28px]">{{ sectionTitle }}</h1>
        </div>
        <div class="ml-auto flex items-center gap-2">
          <button
            class="btn btn-square btn-sm md:hidden"
            type="button"
            :aria-label="t('Settings')"
            @click="openNotificationSettings"
          >
            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.5-2.4 1a7 7 0 0 0-1.8-1L14.4 3h-4.8l-.4 3a7 7 0 0 0-1.8 1l-2.4-1-2 3.5 2 1.5a7 7 0 0 0 0 2l-2 1.5 2 3.5 2.4-1a7 7 0 0 0 1.8 1l.4 3h4.8l.4-3a7 7 0 0 0 1.8-1l2.4 1 2-3.5-2-1.5c.1-.3.1-.7.1-1z" /></svg>
          </button>
          <label class="sr-only" for="language-select">{{ t('Language') }}</label>
          <select id="language-select" class="select select-sm" :value="language" :aria-label="t('Language')" :disabled="!settings" @change="changeLanguage">
            <option value="tr">Türkçe</option>
            <option value="en">English</option>
          </select>
          <button v-if="activeSection === 'transactions'" class="btn btn-primary min-h-11 px-4" type="button" @click="openNewTransaction">
            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            <span class="hidden sm:inline">{{ t('New transaction') }}</span>
            <span class="sm:hidden">{{ t('New') }}</span>
          </button>
          <button v-else-if="activeSection === 'recurring'" class="btn btn-primary min-h-11 px-4" type="button" @click="openNewRecurring">
            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            {{ t('Add recurring') }}
          </button>
          <button v-else-if="activeSection === 'budgets'" class="btn btn-primary min-h-11 px-4" type="button" @click="openNewBudget">
            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            {{ t('New budget') }}
          </button>
          <button v-else-if="activeSection === 'subscriptions'" class="btn btn-primary min-h-11 px-4" type="button" @click="openNewSubscription">
            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            {{ t('New subscription') }}
          </button>
        </div>
      </header>

      <div v-if="databaseError" class="alert alert-error mt-4" role="alert">
        <span>{{ databaseError }}</span>
        <button class="btn btn-sm" type="button" :aria-label="t('Retry database load')" @click="retryDatabaseLoad">{{ t('Try again') }}</button>
      </div>
      <div v-if="languageError" class="alert alert-error mt-4" role="alert">
        <span>{{ languageError }}</span>
      </div>

      <template v-if="activeSection === 'transactions'">
        <BalanceSummary
          :currency="settings?.defaultCurrency ?? 'TRY'"
          :balance="formattedBalance"
          :income="formattedIncome"
          :expenses="formattedExpenses"
          :last-record-date="transactions.length ? formatDate(filteredTransactions[0]?.date ?? '') : t('Not yet recorded')"
        />

        <TransactionsSection
          v-model:start-date="startDate"
          v-model:end-date="endDate"
          v-model:type-filter="typeFilter"
          v-model:category-filter="categoryFilter"
          :filtered-transactions="filteredTransactions"
          :categories="categories"
          :category-name="categoryName"
          :format-date="formatDate"
          :format-amount="formatAmount"
          @new-category="openNewCategory"
          @edit="openEditTransaction"
          @delete="deleteTransaction"
        />

        <CategoriesSection
          :categories="categories"
          :category-name="categoryName"
          @create="openNewCategory"
          @edit="openEditCategory"
          @delete="requestDeleteCategory"
        />
      </template>

      <DashboardReportsSection
        v-if="activeSection === 'reports'"
        :transactions="transactions"
        :budgets="budgets"
        :subscriptions="subscriptions"
        :recurring-rules="recurringRules"
        :due-occurrences="dueOccurrences"
        :category-name="categoryName"
        :format-amount="formatAmount"
        :format-date="formatDate"
        :locale="settings?.locale ?? 'tr-TR'"
      />

      <RecurringTransactionsSection
        v-if="activeSection === 'recurring'"
        :rules="recurringRules"
        :due-occurrences="dueOccurrences"
        :format-date="formatDate"
        :format-amount="formatAmount"
        :frequency-label="recurringFrequencyLabel"
        @create="openNewRecurring"
        @edit="openEditRecurring"
        @change-status="changeRecurringStatus"
        @confirm-due="confirmDue"
        @skip-due="skipDue"
        @edit-due="openEditDue"
      />

      <SubscriptionsSection
        v-if="activeSection === 'subscriptions'"
        :subscriptions="subscriptions"
        :filtered-subscriptions="filteredSubscriptions"
        :upcoming-renewals="upcomingRenewals"
        :filter="subscriptionFilter"
        :normalized-summary="subscriptionNormalizedSummary"
        :format-forecast-total="formatForecastTotal"
        :format-date="formatDate"
        :format-amount="formatAmount"
        :get-monthly-equivalent="getMonthlyEquivalent"
        :frequency-label="subscriptionFrequencyLabel"
        @update:filter="subscriptionFilter = $event"
        @create="openNewSubscription"
        @edit="openEditSubscription"
        @record-payment="openRecordSubscriptionPayment"
        @change-status="changeSubscriptionStatus"
      />

      <BudgetsSection
        v-if="activeSection === 'budgets'"
        v-model:selected-month="selectedBudgetMonth"
        :usages="budgetUsages"
        :categories-without-budget="categoriesWithoutBudget"
        :category-name="categoryName"
        :format-amount="formatAmount"
        @create="openNewBudget"
        @edit="openEditBudget"
        @delete="deleteBudget"
      />

    </div>

    <nav class="dock dock-sm fixed bottom-0 left-0 right-0 z-20 border-t border-base-300 bg-base-100 md:hidden" :aria-label="t('Mobile menu')">
      <a :href="sectionRoutes.transactions" :class="{ 'dock-active': activeSection === 'transactions' }" :aria-current="activeSection === 'transactions' ? 'page' : undefined"><svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" /></svg><span class="dock-label">{{ t('Transactions') }}</span></a>
      <a :href="sectionRoutes.recurring" :class="{ 'dock-active': activeSection === 'recurring' }" :aria-current="activeSection === 'recurring' ? 'page' : undefined"><svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 7v5h-5M4 17v-5h5M18 12a7 7 0 0 0-12-4M6 12a7 7 0 0 0 12 4" /></svg><span class="dock-label">{{ t('Recurring') }}</span></a>
      <a :href="sectionRoutes.reports" :class="{ 'dock-active': activeSection === 'reports' }" :aria-current="activeSection === 'reports' ? 'page' : undefined"><svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 19V9m5 10V5m5 14v-7m5 7V7" /></svg><span class="dock-label">{{ t('Reports') }}</span></a>
      <a :href="sectionRoutes.budgets" :class="{ 'dock-active': activeSection === 'budgets' }" :aria-current="activeSection === 'budgets' ? 'page' : undefined"><svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 13l-7 7-9-9V4h7z" /></svg><span class="dock-label">{{ t('Budgets') }}</span></a>
      <a :href="sectionRoutes.subscriptions" :class="{ 'dock-active': activeSection === 'subscriptions' }" :aria-current="activeSection === 'subscriptions' ? 'page' : undefined"><svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5" /></svg><span class="dock-label">{{ t('Subscription') }}</span></a>
      <button type="button" :aria-label="t('Settings')" @click="openNotificationSettings"><svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.5-2.4 1a7 7 0 0 0-1.8-1L14.4 3h-4.8l-.4 3a7 7 0 0 0-1.8 1l-2.4-1-2 3.5 2 1.5a7 7 0 0 0 0 2l-2 1.5 2 3.5 2.4-1a7 7 0 0 0 1.8 1l.4 3h4.8l.4-3a7 7 0 0 0 1.8-1l2.4 1 2-3.5-2-1.5c.1-.3.1-.7.1-1z" /></svg><span class="dock-label">{{ t('Settings') }}</span></button>
    </nav>

    <dialog id="transaction-dialog" ref="transactionDialog" class="modal">
      <div class="modal-box max-w-lg">
        <h3 class="text-lg font-semibold">{{ t(editingTransactionId ? 'Edit transaction' : 'New transaction') }}</h3>
        <form class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2" @submit.prevent="saveTransaction">
          <label class="fieldset md:col-span-2"><span class="fieldset-legend">{{ t('Title') }}</span><input v-model="form.title" type="text" class="input w-full" maxlength="200" /></label>
          <label class="fieldset md:col-span-2"><span class="fieldset-legend">{{ t('Description') }}</span><textarea v-model="form.description" class="textarea w-full" maxlength="1000"></textarea></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Type') }}</span><select v-model="form.type" class="select w-full" @change="ensureCompatibleCategory"><option value="income">{{ t('Income') }}</option><option value="expense">{{ t('Expense') }}</option></select></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Amount') }}</span><input v-model="amountInput" type="text" inputmode="decimal" class="input w-full" :placeholder="amountPlaceholder" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Date') }}</span><input v-model="form.date" type="date" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Category') }}</span><select v-model="form.categoryId" class="select w-full"><option value="">{{ t('Select a category') }}</option><option v-for="category in compatibleCategories" :key="category.id" :value="category.id">{{ categoryName(category.id) }}</option></select></label>
          <label class="fieldset md:col-span-2"><span class="fieldset-legend">{{ t('Currency') }}</span><input v-model="form.currency" type="text" class="input w-full uppercase" maxlength="3" /></label>
          <p v-if="formErrors.length" class="alert alert-error md:col-span-2"><span>{{ formErrors.join(' ') }}</span></p>
          <div class="modal-action md:col-span-2"><button class="btn" type="button" @click="closeTransactionDialog">{{ t('Cancel') }}</button><button class="btn btn-primary" type="submit">{{ t('Save') }}</button></div>
        </form>
      </div>
      <form method="dialog" class="modal-backdrop"><button>{{ t('Close') }}</button></form>
    </dialog>

    <dialog id="recurring-dialog" ref="recurringDialog" class="modal">
      <div class="modal-box max-w-lg">
        <h3 class="text-lg font-semibold">{{ t(editingRecurringId ? 'Edit recurring transaction' : 'New recurring transaction') }}</h3>
        <form class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2" @submit.prevent="saveRecurring">
          <label class="fieldset md:col-span-2"><span class="fieldset-legend">{{ t('Title') }}</span><input v-model="recurringForm.title" type="text" class="input w-full" maxlength="200" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Type') }}</span><select v-model="recurringForm.type" class="select w-full" @change="ensureRecurringCategory"><option value="income">{{ t('Income') }}</option><option value="expense">{{ t('Expense') }}</option></select></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Amount') }}</span><input v-model="recurringAmountInput" type="text" inputmode="decimal" class="input w-full" :placeholder="amountPlaceholder" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Start') }}</span><input v-model="recurringForm.startDate" type="date" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Optional end date') }}</span><input v-model="recurringForm.endDate" type="date" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Frequency') }}</span><select v-model="recurringForm.frequency" class="select w-full"><option value="weekly">{{ t('Weekly') }}</option><option value="monthly">{{ t('Monthly') }}</option><option value="yearly">{{ t('Yearly') }}</option></select></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Interval') }}</span><input v-model.number="recurringForm.interval" type="number" min="1" step="1" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Category') }}</span><select v-model="recurringForm.categoryId" class="select w-full"><option value="">{{ t('Select a category') }}</option><option v-for="category in recurringCompatibleCategories" :key="category.id" :value="category.id">{{ categoryName(category.id) }}</option></select></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Currency') }}</span><input v-model="recurringForm.currency" type="text" class="input w-full uppercase" maxlength="3" /></label>
          <label class="fieldset md:col-span-2"><span class="fieldset-legend">{{ t('Handling mode') }}</span><select v-model="recurringForm.handlingMode" class="select w-full"><option value="prompt">{{ t('Ask for confirmation (recommended)') }}</option><option value="automatic">{{ t('Create transactions automatically') }}</option></select></label>
          <p class="text-xs text-base-content/55 md:col-span-2">{{ t('Monthly dates 29/30/31 are clamped to the last day of shorter months; February 29 becomes February 28 in non-leap years. Overdue items are processed when the app opens, and transactions are created only when automatic mode is explicitly selected.') }}</p>
          <p v-if="recurringErrors.length" class="alert alert-error md:col-span-2"><span>{{ recurringErrors.join(' ') }}</span></p>
          <div class="modal-action md:col-span-2"><button class="btn" type="button" @click="closeRecurringDialog">{{ t('Cancel') }}</button><button class="btn btn-primary" type="submit">{{ t('Save') }}</button></div>
        </form>
      </div>
      <form method="dialog" class="modal-backdrop"><button>{{ t('Close') }}</button></form>
    </dialog>

    <dialog id="subscription-dialog" ref="subscriptionDialog" class="modal">
      <div class="modal-box max-w-2xl">
        <h3 class="text-lg font-semibold">{{ t(editingSubscriptionId ? 'Edit subscription' : 'New subscription') }}</h3>
        <form class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2" @submit.prevent="saveSubscription">
          <label class="fieldset"><span class="fieldset-legend">{{ t('Service name') }}</span><input v-model="subscriptionForm.name" type="text" class="input w-full" maxlength="200" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Provider') }}</span><input v-model="subscriptionForm.provider" type="text" class="input w-full" maxlength="200" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Amount') }}</span><input v-model="subscriptionAmountInput" type="text" inputmode="decimal" class="input w-full" :placeholder="amountPlaceholder" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Currency') }}</span><input v-model="subscriptionForm.currency" type="text" class="input w-full uppercase" maxlength="3" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Billing interval') }}</span><select v-model="subscriptionForm.billingInterval" class="select w-full"><option value="weekly">{{ t('Weekly') }}</option><option value="monthly">{{ t('Monthly') }}</option><option value="quarterly">{{ t('Quarterly') }}</option><option value="yearly">{{ t('Yearly') }}</option><option value="custom">{{ t('Custom') }}</option></select></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Interval count') }}</span><input v-model.number="subscriptionForm.intervalCount" type="number" min="1" step="1" class="input w-full" /></label>
          <label v-if="subscriptionForm.billingInterval === 'custom'" class="fieldset md:col-span-2"><span class="fieldset-legend">{{ t('Custom unit') }}</span><select v-model="subscriptionForm.customUnit" class="select w-full"><option value="day">{{ t('Day') }}</option><option value="week">{{ t('Week') }}</option><option value="month">{{ t('Month') }}</option><option value="year">{{ t('Year') }}</option></select></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Start') }}</span><input v-model="subscriptionForm.startDate" type="date" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Next renewal') }}</span><input v-model="subscriptionForm.nextRenewalDate" type="date" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Last payment (optional)') }}</span><input v-model="subscriptionForm.lastPaymentDate" type="date" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('End date (optional)') }}</span><input v-model="subscriptionForm.endDate" type="date" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Category') }}</span><select v-model="subscriptionForm.categoryId" class="select w-full"><option value="">{{ t('Select a category') }}</option><option v-for="category in expenseCategories" :key="category.id" :value="category.id">{{ categoryName(category.id) }}</option></select></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Payment method label') }}</span><input v-model="subscriptionForm.paymentMethodLabel" type="text" class="input w-full" maxlength="100" :placeholder="t('Personal card')" /></label>
          <label class="fieldset md:col-span-2"><span class="fieldset-legend">{{ t('Website') }}</span><input v-model="subscriptionForm.website" type="url" class="input w-full" maxlength="500" placeholder="https://example.com" /></label>
          <label class="fieldset md:col-span-2"><span class="fieldset-legend">{{ t('Reminder days') }}</span><input v-model="subscriptionReminderInput" type="text" class="input w-full" placeholder="7, 3, 1" /></label>
          <label class="fieldset md:col-span-2"><span class="fieldset-legend">{{ t('Notes') }}</span><textarea v-model="subscriptionForm.notes" class="textarea w-full" maxlength="2000"></textarea></label>
          <p v-if="subscriptionErrors.length" class="alert alert-error md:col-span-2"><span>{{ subscriptionErrors.join(' ') }}</span></p>
          <div class="modal-action md:col-span-2">
            <button v-if="editingSubscriptionId" class="btn btn-error mr-auto" type="button" @click="deleteSubscription">{{ t('Delete') }}</button>
            <button class="btn" type="button" @click="closeSubscriptionDialog">{{ t('Cancel') }}</button>
            <button class="btn btn-primary" type="submit">{{ t('Save') }}</button>
          </div>
        </form>
      </div>
      <form method="dialog" class="modal-backdrop"><button>{{ t('Close') }}</button></form>
    </dialog>

    <dialog id="subscription-payment-dialog" ref="subscriptionPaymentDialog" class="modal">
      <div class="modal-box">
        <h3 class="text-lg font-semibold">{{ t('Record subscription payment') }}</h3>
        <p class="mt-2 text-sm text-base-content/55">{{ recordingSubscription?.name }}</p>
        <form class="mt-4 grid gap-3" @submit.prevent="recordSubscriptionPayment">
          <label class="fieldset"><span class="fieldset-legend">{{ t('Payment date') }}</span><input v-model="subscriptionPaymentDate" type="date" class="input w-full" /></label>
          <p class="text-xs text-base-content/55">{{ t('This creates an actual expense. Re-recording the same billing period will not duplicate the transaction.') }}</p>
          <p v-if="subscriptionPaymentError" class="alert alert-error"><span>{{ subscriptionPaymentError }}</span></p>
          <div class="modal-action"><button class="btn" type="button" @click="closeSubscriptionPaymentDialog">{{ t('Cancel') }}</button><button class="btn btn-primary" type="submit">{{ t('Save payment') }}</button></div>
        </form>
      </div>
      <form method="dialog" class="modal-backdrop"><button>{{ t('Close') }}</button></form>
    </dialog>

    <dialog id="due-dialog" ref="dueDialog" class="modal">
      <div class="modal-box">
        <h3 class="text-lg font-semibold">{{ t('Edit overdue transaction') }}</h3>
        <form class="mt-4 grid gap-3" @submit.prevent="confirmEditDue">
          <label class="fieldset"><span class="fieldset-legend">{{ t('Title') }}</span><input v-model="dueEdit.title" type="text" class="input w-full" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Amount') }}</span><input v-model="dueEditAmount" type="text" inputmode="decimal" class="input w-full" :placeholder="amountPlaceholder" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Accounting date') }}</span><input v-model="dueEdit.date" type="date" class="input w-full" /></label>
          <p v-if="dueError" class="alert alert-error"><span>{{ dueError }}</span></p>
          <div class="modal-action"><button class="btn" type="button" @click="closeDueDialog">{{ t('Cancel') }}</button><button class="btn btn-primary" type="submit">{{ t('Confirm and save') }}</button></div>
        </form>
      </div>
    </dialog>

    <dialog id="budget-dialog" ref="budgetDialog" class="modal">
      <div class="modal-box">
        <h3 class="text-lg font-semibold">{{ t(editingBudgetId ? 'Edit budget' : 'New monthly budget') }}</h3>
        <form class="mt-4 grid gap-3" @submit.prevent="saveBudget">
          <label class="fieldset"><span class="fieldset-legend">{{ t('Category') }}</span><select v-model="budgetForm.categoryId" class="select w-full"><option value="">{{ t('Select a category') }}</option><option v-for="category in expenseCategories" :key="category.id" :value="category.id">{{ categoryName(category.id) }}</option></select></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Amount') }}</span><input v-model="budgetLimitInput" type="text" inputmode="decimal" class="input w-full" :placeholder="budgetAmountPlaceholder" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Currency') }}</span><input v-model="budgetForm.currency" type="text" class="input w-full uppercase" maxlength="3" /></label>
          <p class="text-xs text-base-content/55">{{ t('Period: {month}. Budget does not roll over; only actual expenses in the selected month are counted.', { month: selectedBudgetMonth }) }}</p>
          <p v-if="budgetErrors.length" class="alert alert-error"><span>{{ budgetErrors.join(' ') }}</span></p>
          <div class="modal-action"><button class="btn" type="button" @click="closeBudgetDialog">{{ t('Cancel') }}</button><button class="btn btn-primary" type="submit">{{ t('Save') }}</button></div>
        </form>
      </div>
      <form method="dialog" class="modal-backdrop"><button>{{ t('Close') }}</button></form>
    </dialog>

    <dialog id="notification-settings-dialog" ref="notificationSettingsDialog" class="modal">
      <div class="modal-box max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <h3 class="text-lg font-semibold">{{ t('Notifications') }}</h3>
        <p class="mt-2 text-sm text-base-content/55">
          {{ t('Notifications remind you about monthly financial reviews and subscription renewals. The operating system attempts delivery even when the app is closed; app logic does not run while the app is closed.') }}
        </p>
        <form class="mt-4 grid gap-3" @submit.prevent="saveNotificationSettings">
          <label class="fieldset">
            <span class="fieldset-legend">{{ t('Monthly financial review') }}</span>
            <span class="flex items-center gap-3">
              <input v-model="monthlyReminderEnabled" type="checkbox" class="toggle toggle-primary" />
              <span class="text-sm">{{ monthlyReminderEnabled ? t('Enabled') : t('Disabled') }}</span>
            </span>
          </label>
          <label class="fieldset">
            <span class="fieldset-legend">{{ t('Day of month') }}</span>
            <input v-model.number="monthlyReminderDay" type="number" min="1" max="31" class="input w-full" />
          </label>
          <label class="fieldset">
            <span class="fieldset-legend">{{ t('Local time') }}</span>
            <input v-model="monthlyReminderTime" type="time" class="input w-full" />
          </label>
          <div class="alert alert-info">
            <span class="text-sm">
              {{ t('If you choose day 29, 30, or 31, it is adjusted to the last day of shorter months. Notification permission is requested only after explaining its purpose.') }}
            </span>
          </div>
          <p class="text-sm">{{ t('Permission status: {status}', { status: notificationPermissionLabel }) }}</p>
          <p v-if="notificationSettingsError" class="alert alert-error"><span>{{ notificationSettingsError }}</span></p>
          <div class="modal-action flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            <button class="btn w-full sm:w-auto" type="button" @click="closeNotificationSettings">{{ t('Close') }}</button>
            <button v-if="notificationPermissionState !== 'granted'" class="btn w-full sm:w-auto" type="button" @click="requestNotificationPermission">{{ t('Request permission') }}</button>
            <button class="btn w-full sm:w-auto" type="button" @click="openBackupDialog">{{ t('Backup') }}</button>
            <button class="btn btn-primary w-full sm:w-auto" type="submit">{{ t('Save') }}</button>
          </div>
        </form>
      </div>
      <form method="dialog" class="modal-backdrop"><button>{{ t('Close') }}</button></form>
    </dialog>

    <dialog id="backup-dialog" ref="backupDialog" class="modal">
      <div class="modal-box max-w-lg">
        <h3 class="text-lg font-semibold">{{ t('Backup and transfer') }}</h3>
        <p class="mt-2 text-sm text-base-content/55">
          {{ t('Your local data is never sent to a server. The backup includes transactions, categories, recurring rules, subscriptions, budgets, and settings.') }}
        </p>
        <div class="mt-4 grid gap-3">
          <button class="btn btn-primary" type="button" @click="exportBackup">
            {{ t('Export full backup (.json)') }}
          </button>
          <button class="btn" type="button" @click="exportTransactionCsv">
            {{ t('Export transactions as CSV') }}
          </button>
          <label class="fieldset">
            <span class="fieldset-legend">{{ t('Restore backup') }}</span>
            <input type="file" accept=".json,application/json" class="file-input w-full" @change="handleBackupFile" />
          </label>
          <p class="text-xs text-base-content/55">
            {{ t('Restoring replaces all existing data with the backup. A recovery snapshot is saved before this destructive action.') }}
          </p>
          <p v-if="backupStatus" class="alert" :class="backupStatusError ? 'alert-error' : 'alert-success'">
            <span>{{ backupStatus }}</span>
          </p>
        </div>
        <div class="modal-action">
          <button class="btn" type="button" @click="closeBackupDialog">{{ t('Close') }}</button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop"><button>{{ t('Close') }}</button></form>
    </dialog>

    <dialog id="category-dialog" ref="categoryDialog" class="modal">
      <div class="modal-box">
        <h3 class="text-lg font-semibold">{{ t(editingCategoryId ? 'Edit category' : 'New category') }}</h3>
        <form class="mt-4 grid gap-3" @submit.prevent="saveCategory">
          <label class="fieldset"><span class="fieldset-legend">{{ t('Name') }}</span><input v-model="categoryForm.name" type="text" class="input w-full" maxlength="100" /></label>
          <label class="fieldset"><span class="fieldset-legend">{{ t('Type') }}</span><select v-model="categoryForm.type" class="select w-full"><option value="both">{{ t('Income and expense') }}</option><option value="income">{{ t('Income') }}</option><option value="expense">{{ t('Expense') }}</option></select></label>
          <p v-if="categoryError" class="alert alert-error"><span>{{ categoryError }}</span></p>
          <div class="modal-action"><button class="btn" type="button" @click="closeCategoryDialog">{{ t('Cancel') }}</button><button class="btn btn-primary" type="submit">{{ t('Save') }}</button></div>
        </form>
      </div>
      <form method="dialog" class="modal-backdrop"><button>{{ t('Close') }}</button></form>
    </dialog>

    <dialog id="delete-category-dialog" ref="deleteCategoryDialog" class="modal">
      <div class="modal-box">
        <h3 class="text-lg font-semibold">{{ t('Delete category') }}</h3>
        <p class="py-3">{{ t('Transactions using {category} must be reassigned to another category.', { category: categoryName(deletingCategory?.id ?? '') }) }}</p>
        <label class="fieldset"><span class="fieldset-legend">{{ t('Reassign to category') }}</span><select v-model="reassignmentCategoryId" class="select w-full"><option value="">{{ t('Select a category') }}</option><option v-for="category in categories.filter(item => item.id !== deletingCategory?.id)" :key="category.id" :value="category.id">{{ categoryName(category.id) }}</option></select></label>
        <p v-if="categoryError" class="alert alert-error mt-3"><span>{{ categoryError }}</span></p>
        <div class="modal-action"><button class="btn" type="button" @click="closeDeleteCategoryDialog">{{ t('Cancel') }}</button><button class="btn btn-error" type="button" @click="confirmDeleteCategory">{{ t('Delete and reassign') }}</button></div>
      </div>
    </dialog>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import BalanceSummary from './expense-tracker/BalanceSummary.vue';
import BudgetsSection from './expense-tracker/BudgetsSection.vue';
import CategoriesSection from './expense-tracker/CategoriesSection.vue';
import DashboardReportsSection from './expense-tracker/DashboardReportsSection.vue';
import RecurringTransactionsSection from './expense-tracker/RecurringTransactionsSection.vue';
import SubscriptionsSection from './expense-tracker/SubscriptionsSection.vue';
import TransactionsSection from './expense-tracker/TransactionsSection.vue';
import { formatMinorUnits, minorUnitsToDecimal, parseDecimalMinorUnits } from '../data/money';
import { createId, createBudgetRepository, createCategoryRepository, createRecurringTransactionRepository, createSubscriptionRepository, createTransactionRepository, getOrCreateSettings, seedDefaultCategories, updateSettings } from '../data/repositories';
import { filterAndSortTransactions, validateTransactionInput } from '../data/transactions';
import { validateRecurringInput, type DueOccurrence } from '../data/recurring';
import { getAnnualizedCostMinor, getMonthlyEquivalentMinor, getUpcomingRenewals, validateSubscriptionInput } from '../data/subscriptions';
import { checkNotificationPermission, explainAndRequestNotificationPermission, reconcileNativeNotifications, registerNotificationLifecycleReconciliation } from '../data/nativeNotifications';
import { calculateBudgetUsage, validateBudgetInput } from '../data/budgets';
import { createBackup, restoreBackup, transactionsToCsv, validateBackup } from '../data/backup';
import type { BudgetDocument, CategoryDocument, RecurringTransactionDocument, SettingsDocument, SubscriptionDocument, TransactionDocument, TransactionType } from '../data/types';
import { localeCode, normalizeLanguage, setLanguage, useI18n, type TranslationKey } from '../i18n';

type FinanceSection = 'transactions' | 'recurring' | 'reports' | 'budgets' | 'subscriptions';

const props = defineProps<{ section: FinanceSection }>();
const activeSection = props.section;
const { language, t } = useI18n();
const sectionRoutes: Record<FinanceSection, string> = {
  transactions: '/index.html',
  recurring: '/recurring/index.html',
  reports: '/reports/index.html',
  budgets: '/budgets/index.html',
  subscriptions: '/subscriptions/index.html',
};
const sectionTitles: Record<FinanceSection, TranslationKey> = {
  transactions: 'Transactions',
  recurring: 'Recurring transactions',
  reports: 'Reports',
  budgets: 'Budgets',
  subscriptions: 'Subscriptions',
};
const sectionTitle = computed(() => t(sectionTitles[activeSection]));

const transactions = ref<TransactionDocument[]>([]);
const categories = ref<CategoryDocument[]>([]);
const settings = ref<SettingsDocument | null>(null);
const recurringRules = ref<RecurringTransactionDocument[]>([]);
const dueOccurrences = ref<DueOccurrence[]>([]);
const subscriptions = ref<SubscriptionDocument[]>([]);
const budgets = ref<BudgetDocument[]>([]);
const databaseError = ref('');
const languageError = ref('');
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
const backupDialog = ref<HTMLDialogElement | null>(null);
const notificationPermissionState = ref<'unknown' | 'prompt' | 'granted' | 'denied'>('unknown');
const notificationSettingsError = ref('');
const backupStatus = ref('');
const backupStatusError = ref(false);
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

const amountPlaceholder = computed(() => language.value === 'tr' ? '125,50' : '125.50');
const budgetAmountPlaceholder = computed(() => language.value === 'tr' ? '5000,00' : '5000.00');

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
  unknown: t('Not determined yet'),
  prompt: t('Permission can be requested'),
  granted: t('Granted'),
  denied: t('Denied'),
}[notificationPermissionState.value]));

const defaultCategoryTranslationKeys: Record<string, TranslationKey> = {
  uncategorized: 'Uncategorized',
  salary: 'Salary',
  freelance: 'Freelance',
  groceries: 'Groceries',
  transport: 'Transport',
  bills: 'Bills',
};

const defaultCategoryEnglishNames: Record<string, string> = {
  uncategorized: 'Uncategorized',
  salary: 'Salary',
  freelance: 'Freelance',
  groceries: 'Groceries',
  transport: 'Transport',
  bills: 'Bills',
};

const subscriptionNormalizedSummary = computed(() => {
  const totals = new Map<string, number>();
  const annualTotals = new Map<string, number>();
  for (const subscription of subscriptions.value) {
    if (subscription.status !== 'active') continue;
    totals.set(subscription.currency, (totals.get(subscription.currency) ?? 0) + getMonthlyEquivalentMinor(subscription));
    annualTotals.set(subscription.currency, (annualTotals.get(subscription.currency) ?? 0) + getAnnualizedCostMinor(subscription));
  }
  if (totals.size === 0) return t('No active subscriptions');
  const monthly = Array.from(totals.entries())
    .map(([currency, amount]) => t('Monthly estimate: {amount}', { amount: formatAmount(amount, currency) }))
    .join(' · ');
  const annual = Array.from(annualTotals.entries())
    .map(([currency, amount]) => t('Estimated yearly: {amount}', { amount: formatAmount(amount, currency) }))
    .join(' · ');
  return `${monthly} · ${annual}`;
});

const filteredTransactions = computed(() => filterAndSortTransactions(transactions.value, {
  startDate: startDate.value,
  endDate: endDate.value,
  type: typeFilter.value,
  categoryId: categoryFilter.value,
}));

const formattedBalance = computed(() => formatMinorUnits(transactions.value.reduce((total, transaction) =>
  transaction.currency === (settings.value?.defaultCurrency ?? 'TRY')
    ? total + (transaction.type === 'income' ? transaction.amountMinor : -transaction.amountMinor)
    : total, 0),
settings.value?.defaultCurrency ?? 'TRY', settings.value?.locale));

const formattedIncome = computed(() => formatMinorUnits(transactions.value.reduce((total, transaction) =>
  transaction.currency === (settings.value?.defaultCurrency ?? 'TRY') && transaction.type === 'income'
    ? total + transaction.amountMinor
    : total, 0),
settings.value?.defaultCurrency ?? 'TRY', settings.value?.locale));

const formattedExpenses = computed(() => formatMinorUnits(transactions.value.reduce((total, transaction) =>
  transaction.currency === (settings.value?.defaultCurrency ?? 'TRY') && transaction.type === 'expense'
    ? total + transaction.amountMinor
    : total, 0),
settings.value?.defaultCurrency ?? 'TRY', settings.value?.locale));

async function load() {
  databaseError.value = '';
  try {
    settings.value = await getOrCreateSettings();
    setLanguage(normalizeLanguage(settings.value.locale));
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
  } catch (error) {
    databaseError.value = error instanceof Error
      ? t('Local data could not be loaded: {error}', { error: error.message })
      : t('Local data could not be loaded.');
  }
}

async function changeLanguage(event: Event) {
  const selectedLanguage = (event.target as HTMLSelectElement).value;
  if (selectedLanguage !== 'tr' && selectedLanguage !== 'en') return;

  languageError.value = '';
  try {
    settings.value = await updateSettings({ locale: localeCode(selectedLanguage) });
    setLanguage(selectedLanguage);
  } catch (error) {
    languageError.value = error instanceof Error
      ? `${t('Could not save language preference.')} ${error.message}`
      : t('Could not save language preference.');
  }
}

function updateDocumentLanguage() {
  document.documentElement.lang = localeCode(language.value);
  document.title = `${sectionTitle.value} · ${t('Wallet')}`;
}

watch(language, updateDocumentLanguage);

async function retryDatabaseLoad() {
  await load();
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
  const category = categories.value.find(item => item.id === id);
  if (!category) return t('Uncategorized');
  const translationKey = defaultCategoryTranslationKeys[id];
  if (category.isDefault && translationKey && category.name === defaultCategoryEnglishNames[id]) {
    return t(translationKey);
  }
  return category.name;
}

const validationErrorKeys: Record<string, TranslationKey> = {
  'Enter a title': 'Enter a title',
  'Select a transaction type': 'Select a transaction type',
  'Amount must be a positive whole minor-unit value': 'Amount must be a positive whole minor-unit value',
  'Currency must be a three-letter ISO code': 'Currency must be a three-letter ISO code',
  'Enter a valid transaction date': 'Enter a valid transaction date',
  'Select a category': 'Select a category',
  'Enter a valid start date': 'Enter a valid start date',
  'Enter a valid end date': 'Enter a valid end date',
  'End date cannot be before the start date': 'End date cannot be before the start date',
  'Interval must be at least 1': 'Interval must be at least 1',
  'Select a handling mode': 'Select a handling mode',
  'Enter a subscription name': 'Enter a subscription name',
  'Enter a provider': 'Enter a provider',
  'Interval count must be at least 1': 'Interval count must be at least 1',
  'Enter a valid renewal date': 'Enter a valid renewal date',
  'Next renewal cannot be before the start date': 'Next renewal cannot be before the start date',
  'Select a custom interval unit': 'Select a custom interval unit',
  'Website must start with http:// or https://': 'Website must start with http:// or https://',
  'Reminder days must be non-negative whole numbers': 'Reminder days must be non-negative whole numbers',
  'Enter a valid year': 'Enter a valid year',
  'Enter a valid month': 'Enter a valid month',
  'Limit must be a positive whole minor-unit value': 'Limit must be a positive whole minor-unit value',
};

function localizeError(message: string) {
  const key = validationErrorKeys[message];
  return key ? t(key) : message;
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
  formErrors.value = validateTransactionInput(input).map(localizeError);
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
  if (!window.confirm(t('Are you sure you want to delete transaction "{name}"? This cannot be undone.', {
    name: transaction.title,
  }))) return;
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
    categoryError.value = t('Enter a category name');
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
    categoryError.value = t('Select a reassignment category');
    return;
  }
  try {
    await categoryRepository.deleteWithReassignment(deletingCategory.value.id, reassignmentCategoryId.value);
    closeDeleteCategoryDialog();
    await load();
  } catch (error) {
    categoryError.value = error instanceof Error ? localizeError(error.message) : t('Could not delete category');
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

function openBackupDialog() {
  backupStatus.value = '';
  backupStatusError.value = false;
  backupDialog.value?.showModal();
}

function closeBackupDialog() {
  backupDialog.value?.close();
}

function downloadText(filename: string, text: string, mimeType: string) {
  const blob = new Blob([text], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

async function exportBackup() {
  backupStatusError.value = false;
  try {
    const backup = await createBackup();
    downloadText(
      `cuzdan-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(backup, null, 2),
      'application/json',
    );
    backupStatus.value = t('Full backup exported.');
  } catch (error) {
    backupStatusError.value = true;
    backupStatus.value = error instanceof Error ? localizeError(error.message) : t('Backup could not be exported');
  }
}

function exportTransactionCsv() {
  backupStatusError.value = false;
  try {
    const csv = `\ufeff${transactionsToCsv(transactions.value, settings.value?.locale ?? 'tr-TR')}`;
    downloadText(
      `cuzdan-islemler-${new Date().toISOString().slice(0, 10)}.csv`,
      csv,
      'text/csv',
    );
    backupStatus.value = t('Transactions CSV exported.');
  } catch (error) {
    backupStatusError.value = true;
    backupStatus.value = error instanceof Error ? localizeError(error.message) : t('CSV could not be exported');
  }
}

async function handleBackupFile(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  backupStatusError.value = false;
  backupStatus.value = '';

  try {
    const parsed: unknown = JSON.parse(await file.text());
    validateBackup(parsed);
    const confirmed = window.confirm(
      t('Restoring replaces all transactions, categories, recurring rules, subscriptions, budgets, and settings with the backup. A recovery snapshot is saved automatically. Continue?'),
    );
    if (!confirmed) {
      input.value = '';
      return;
    }
    await restoreBackup(parsed);
    await load();
    backupStatus.value = t('Backup restored. A recovery snapshot of the previous data was saved.');
  } catch (error) {
    backupStatusError.value = true;
    backupStatus.value = error instanceof Error ? localizeError(error.message) : t('Backup could not be restored');
  } finally {
    input.value = '';
  }
}

async function requestNotificationPermission() {
  notificationSettingsError.value = '';
  try {
    notificationPermissionState.value = await explainAndRequestNotificationPermission();
  } catch (error) {
    notificationSettingsError.value = error instanceof Error ? localizeError(error.message) : t('Notification permission could not be obtained');
  }
}

async function saveNotificationSettings() {
  if (!Number.isInteger(monthlyReminderDay.value) || monthlyReminderDay.value < 1 || monthlyReminderDay.value > 31) {
    notificationSettingsError.value = t('Day of month must be between 1 and 31');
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
    notificationSettingsError.value = error instanceof Error ? localizeError(error.message) : t('Notification settings could not be saved');
  }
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
  budgetErrors.value = validateBudgetInput(input).map(localizeError);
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
    budgetErrors.value = [error instanceof Error ? localizeError(error.message) : t('Budget could not be saved')];
  }
}

async function deleteBudget(budget: BudgetDocument) {
  if (!window.confirm(t('Are you sure you want to delete the {currency} budget for {category}?', {
    currency: budget.currency,
    category: categoryName(budget.categoryId),
  }))) return;
  await budgetRepository.delete(budget.id);
  budgets.value = await budgetRepository.list();
}

function getMonthlyEquivalent(subscription: SubscriptionDocument) {
  return getMonthlyEquivalentMinor(subscription);
}

function subscriptionFrequencyLabel(subscription: SubscriptionDocument) {
  if (subscription.billingInterval === 'weekly') return subscription.intervalCount === 1
    ? t('Weekly')
    : t('Every {count} weeks', { count: subscription.intervalCount });
  if (subscription.billingInterval === 'monthly') return subscription.intervalCount === 1
    ? t('Monthly')
    : t('Every {count} months', { count: subscription.intervalCount });
  if (subscription.billingInterval === 'quarterly') return subscription.intervalCount === 1
    ? t('Quarterly')
    : t('Every {count} months', { count: subscription.intervalCount * 3 });
  if (subscription.billingInterval === 'yearly') return subscription.intervalCount === 1
    ? t('Yearly')
    : t('Every {count} years', { count: subscription.intervalCount });
  const customUnit = subscription.customUnit;
  if (customUnit === 'day') return t('Every {count} days', { count: subscription.intervalCount });
  if (customUnit === 'week') return t('Every {count} weeks', { count: subscription.intervalCount });
  if (customUnit === 'month') return t('Every {count} months', { count: subscription.intervalCount });
  if (customUnit === 'year') return t('Every {count} years', { count: subscription.intervalCount });
  return t('Custom');
}

function formatForecastTotal(days: number) {
  const renewals = getUpcomingRenewals(subscriptions.value, new Date().toISOString().slice(0, 10), days);
  const totals = new Map<string, number>();
  for (const subscription of renewals) {
    totals.set(subscription.currency, (totals.get(subscription.currency) ?? 0) + subscription.amountMinor);
  }
  if (totals.size === 0) return t('No payments');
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
  subscriptionErrors.value = validateSubscriptionInput(input).map(localizeError);
  if (subscriptionErrors.value.length) return;

  const now = new Date().toISOString();
  const dayOfMonth = Number(subscriptionForm.value.startDate.slice(-2));
  try {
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
  } catch (error) {
    subscriptionErrors.value = [
      error instanceof Error ? `${t('Subscription could not be saved')}: ${localizeError(error.message)}` : t('Subscription could not be saved'),
    ];
    return;
  }
  closeSubscriptionDialog();
  await reconcileNativeNotifications();
}

async function deleteSubscription() {
  if (!editingSubscriptionId.value) return;
  const subscription = subscriptions.value.find(item => item.id === editingSubscriptionId.value);
  if (!subscription) return;
  if (!window.confirm(t('Are you sure you want to delete subscription "{name}"? Future reminders will be cancelled.', {
    name: subscription.name,
  }))) return;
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
    subscriptionPaymentError.value = error instanceof Error ? localizeError(error.message) : t('Could not record payment');
  }
}

function recurringFrequencyLabel(rule: RecurringTransactionDocument) {
  if (rule.frequency === 'weekly') return rule.interval === 1 ? t('Weekly') : t('Every {count} weeks', { count: rule.interval });
  if (rule.frequency === 'monthly') return rule.interval === 1 ? t('Monthly') : t('Every {count} months', { count: rule.interval });
  if (rule.frequency === 'yearly') return rule.interval === 1 ? t('Yearly') : t('Every {count} years', { count: rule.interval });
  return t('Custom');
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
  recurringErrors.value = validateRecurringInput(input).map(localizeError);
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
    dueError.value = t('Invalid amount');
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
  updateDocumentLanguage();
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