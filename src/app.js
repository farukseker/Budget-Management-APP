import { createId, createTransactionRepository, getOrCreateSettings } from './data/repositories.ts';
import { formatMinorUnits, parseDecimalMinorUnits } from './data/money.ts';

const repository = createTransactionRepository();

function renderTransactions(transactions) {
  const list = document.getElementById('transactions');
  list.replaceChildren();
  let incomeMinor = 0;
  let expenseMinor = 0;

  transactions.forEach((transaction) => {
    const item = document.createElement('li');
    item.textContent = `${transaction.description} - ${transaction.type === 'income' ? '+' : '-'}${formatMinorUnits(transaction.amountMinor, transaction.currency)}`;
    list.appendChild(item);
    if (transaction.type === 'income') incomeMinor += transaction.amountMinor;
    else expenseMinor += transaction.amountMinor;
  });

  document.getElementById('balance').textContent =
    `Balance: ${formatMinorUnits(incomeMinor - expenseMinor)}`;
}

async function addTransaction(event) {
  event.preventDefault();
  const description = document.getElementById('description').value.trim();
  const amountMinor = parseDecimalMinorUnits(document.getElementById('amount').value);
  const type = document.getElementById('type').value;
  if (!description || amountMinor === null) return;

  const settings = await getOrCreateSettings();
  const now = new Date().toISOString();
  await repository.create({
    id: createId(),
    description,
    title: description,
    amountMinor,
    currency: settings.defaultCurrency,
    date: now.slice(0, 10),
    categoryId: 'uncategorized',
    type,
    source: 'manual',
    subscriptionId: '',
    occurrenceKey: '',
    createdAt: now,
    updatedAt: now,
  });
  renderTransactions(await repository.list());
  event.target.reset();
}

async function init() {
  renderTransactions(await repository.list());
  document.getElementById('add-transaction').addEventListener('submit', addTransaction);
}

init();
