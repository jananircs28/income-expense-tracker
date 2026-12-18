const form = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const errorMessage = document.getElementById("errorMessage");
const transactionList = document.getElementById("transactionList");
const filterInput = document.getElementById("filter");

let transactions = JSON.parse(localStorage.getItem("moneyTrackTransactions")) || [];
let editingId = null;

dateInput.value = new Date().toISOString().slice(0, 10);

function saveTransactions() {
  localStorage.setItem("moneyTrackTransactions", JSON.stringify(transactions));
}

function formatMoney(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);
}

function updateSummary() {
  const income = transactions
    .filter(item => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions
    .filter(item => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  document.getElementById("totalIncome").textContent = formatMoney(income);
  document.getElementById("totalExpense").textContent = formatMoney(expenses);
  document.getElementById("balance").textContent = formatMoney(income - expenses);
}

function renderTransactions() {
  transactionList.innerHTML = "";
  const selectedFilter = filterInput.value;
  const visibleTransactions = transactions.filter(item =>
    selectedFilter === "all" || item.type === selectedFilter
  );

  if (visibleTransactions.length === 0) {
    transactionList.innerHTML = '<p class="empty">No transactions yet. Add your first transaction!</p>';
  } else {
    visibleTransactions.slice().sort((a, b) => b.date.localeCompare(a.date)).forEach(item => {
      const row = document.createElement("article");
      row.className = "transaction";

      const info = document.createElement("div");
      info.className = "transaction-info";
      const title = document.createElement("strong");
      title.textContent = item.description;
      const details = document.createElement("small");
      details.textContent = `${item.category} · ${item.date}`;
      info.append(title, details);

      const amount = document.createElement("span");
      amount.className = `amount ${item.type}`;
      amount.textContent = `${item.type === "income" ? "+" : "-"} ${formatMoney(item.amount)}`;

      const actions = document.createElement("div");
      actions.className = "actions";
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.textContent = "Edit";
      editButton.setAttribute("aria-label", `Edit ${item.description}`);
      editButton.addEventListener("click", () => editTransaction(item.id));

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "Delete";
      deleteButton.setAttribute("aria-label", `Delete ${item.description}`);
      deleteButton.addEventListener("click", () => deleteTransaction(item.id));

      actions.append(editButton, deleteButton);
      row.append(info, amount, actions);
      transactionList.appendChild(row);
    });
  }
  updateSummary();
}

function resetForm() {
  form.reset();
  dateInput.value = new Date().toISOString().slice(0, 10);
  editingId = null;
  document.getElementById("formHeading").textContent = "Add a transaction";
  document.getElementById("submitBtn").textContent = "Add Transaction";
  document.getElementById("cancelEdit").classList.add("hidden");
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const type = typeInput.value;
  const category = categoryInput.value;
  const date = dateInput.value;

  if (!description || !amountInput.value || !category || !date) {
    errorMessage.textContent = "Please fill in all fields.";
    return;
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    errorMessage.textContent = "Amount must be a positive number.";
    return;
  }

  const transaction = {
    id: editingId || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    description, amount, type, category, date
  };

  if (editingId) {
    transactions = transactions.map(item => item.id === editingId ? transaction : item);
  } else {
    transactions.push(transaction);
  }

  saveTransactions();
  renderTransactions();
  resetForm();
  errorMessage.textContent = "";
});

function deleteTransaction(id) {
  transactions = transactions.filter(item => item.id !== id);
  saveTransactions();
  renderTransactions();
  if (editingId === id) resetForm();
}

function editTransaction(id) {
  const item = transactions.find(transaction => transaction.id === id);
  if (!item) return;
  editingId = id;
  descriptionInput.value = item.description;
  amountInput.value = item.amount;
  typeInput.value = item.type;
  categoryInput.value = item.category;
  dateInput.value = item.date;
  document.getElementById("formHeading").textContent = "Edit transaction";
  document.getElementById("submitBtn").textContent = "Save Changes";
  document.getElementById("cancelEdit").classList.remove("hidden");
  errorMessage.textContent = "";
  descriptionInput.focus();
}

document.getElementById("cancelEdit").addEventListener("click", () => {
  resetForm();
  errorMessage.textContent = "";
});
filterInput.addEventListener("change", renderTransactions);

document.getElementById("themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  document.getElementById("themeBtn").textContent = isDark ? "☀" : "☾";
  localStorage.setItem("moneyTrackDarkMode", isDark ? "yes" : "no");
});
if (localStorage.getItem("moneyTrackDarkMode") === "yes") {
  document.body.classList.add("dark");
  document.getElementById("themeBtn").textContent = "☀";
}

renderTransactions();
