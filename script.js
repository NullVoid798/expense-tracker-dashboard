const transactionName = document.querySelector("#transaction-name");

const amount = document.querySelector("#amount");

const type = document.querySelector("#type");

const addButton = document.querySelector("#add-transaction");

const balanceDisplay = document.querySelector("#balance");

const incomeDisplay = document.querySelector("#income");

const expensesDisplay = document.querySelector("#expenses");

const transactionList = document.querySelector("#transaction-list");

const searchInput = document.querySelector("#search-transactions");

const filterType = document.querySelector("#filter-type");

const sortSelect = document.querySelector("#sort-transactions");

const category = document.querySelector("#category");

const categoryFilter = document.querySelector("#filter-category");

const monthlyIncomeDisplay = document.querySelector("#monthly-income");

const monthlyExpensesDisplay = document.querySelector("#monthly-expenses");

const monthlyBalanceDisplay = document.querySelector("#monthly-balance");

const monthlyHeading = document.querySelector("#monthly-heading");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

transactions.forEach(function(transaction) {
    if (!transaction.id) {
        transaction.id = crypto.randomUUID();
    }
});

localStorage.setItem("transactions", JSON.stringify(transactions));

let currentId = null;

function updateSummary() {
    let totalIncome = 0;
    let totalExpenses = 0;

    for (const transaction of transactions) {
        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        } else {
            totalExpenses += transaction.amount;
        }
    }

    let totalBalance = totalIncome - totalExpenses;
    balanceDisplay.textContent = currencyFormatter.format(totalBalance);
    incomeDisplay.textContent = currencyFormatter.format(totalIncome);
    expensesDisplay.textContent = currencyFormatter.format(totalExpenses);
    }

const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2
});

function updateMonthlySummary() {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const currentMonthName = now.toLocaleDateString("en-US", {
        month: "long"
    });

    monthlyHeading.textContent = `Monthly Summary — ${currentMonthName} ${currentYear}`;
    
    const monthlyTransactions = transactions.filter(function(transaction) {
        const transactionDate = new Date(transaction.date);

        return (
            transactionDate.getMonth() === currentMonth &&
            transactionDate.getFullYear() === currentYear
        );
    });

    let monthlyExpenses = 0;
    let monthlyIncome = 0;

    for (const transaction of monthlyTransactions) {
        if (transaction.type === "expense") {
            monthlyExpenses += transaction.amount;
        } else if (transaction.type === "income") {
            monthlyIncome += transaction.amount;
        }
    }

    const monthlyBalance = monthlyIncome - monthlyExpenses;
    
    monthlyIncomeDisplay.textContent = currencyFormatter.format(monthlyIncome);
    monthlyExpensesDisplay.textContent = currencyFormatter.format(monthlyExpenses);
    monthlyBalanceDisplay.textContent = currencyFormatter.format(monthlyBalance);
}

function filterTransactions() {
    const searchValue = searchInput.value.toLowerCase().trim();
    const selectedType = filterType.value;
    const selectedCategory = categoryFilter.value;
    const sortValue = sortSelect.value;

    const filteredTransactions = transactions.filter(function(transaction) {
        const matchesSearch = transaction.name
            .toLowerCase()
            .includes(searchValue);

        const matchesType = selectedType === "all" ||
            transaction.type === selectedType;
        
        const matchesCategory = selectedCategory === "all" ||
            transaction.category === selectedCategory;

        return matchesSearch && matchesType && matchesCategory;
    });

    const sortedTransactions = [...filteredTransactions];

    sortedTransactions.sort(function(a, b) {
        if (sortValue === "newest") {
            return new Date(b.date) - new Date(a.date);
        }
        else if (sortValue === "oldest") {
            return new Date(a.date) - new Date(b.date);
        }
        else if (sortValue === "highest") {
            return b.amount - a.amount;
        }
        else if (sortValue === "lowest") {
            return a.amount - b.amount;
        }

        return 0;
    });

    renderTransactions(sortedTransactions);
}

const categoryNames = {
    food: "Food",
    transport: "Transport",
    shopping: "Shopping",
    bills: "Bills",
    entertainment: "Entertainment",
    other: "Other"
};


function renderTransactions(list = transactions) {
    transactionList.innerHTML = "";

   if (list.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.className = "empty-message";
        emptyMessage.textContent = "No matching transactions found.";
        transactionList.appendChild(emptyMessage);
        return;
    }

    list.forEach(function(transaction) {

        const li = document.createElement("li");
        li.className = "transaction-item";

        const transactionInfo = document.createElement("div");
        transactionInfo.className = "transaction-info";

        const transactionNameElement = document.createElement("span");
        transactionNameElement.className = "transaction-name";
        transactionNameElement.textContent = transaction.name;

        const transactionTypeElement = document.createElement("span");
        transactionTypeElement.textContent = transaction.type === "income" ? "Income" : "Expense";
        transactionTypeElement.className = "transaction-type";

        const transactionCategoryElement = document.createElement("span");
        transactionCategoryElement.className = "transaction-category";

        transactionCategoryElement.textContent =
            categoryNames[transaction.category] || "Uncategorized";

        transactionInfo.appendChild(transactionNameElement);
        transactionInfo.appendChild(transactionCategoryElement);
        transactionInfo.appendChild(transactionTypeElement);

        const transactionActions = document.createElement("div");
        transactionActions.className = "transaction-actions";
        
        const transactionAmountElement = document.createElement("span");
        if (transaction.type === "income") {
            transactionAmountElement.textContent = `+${currencyFormatter.format(transaction.amount)}`;
            transactionAmountElement.className = "income-amount";
        } else {
            transactionAmountElement.textContent = `-${currencyFormatter.format(transaction.amount)}`;
            transactionAmountElement.className = "expense-amount";
        }

        transactionActions.appendChild(transactionAmountElement);

        const transactionDate = document.createElement("span");
        transactionDate.className = "transaction-date";
        transactionInfo.appendChild(transactionDate);
        transactionDate.textContent = transaction.date
            ? new Date(transaction.date).toLocaleDateString("en-US", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            })
            : "Date unavailable";
        
        const editButton = document.createElement("button");
        editButton.className = "edit-button";
        transactionActions.appendChild(editButton);
        editButton.textContent = "Edit";
        editButton.addEventListener("click", function() {
            currentId = transaction.id;            
            transactionName.value = transaction.name;
            amount.value = transaction.amount;
            type.value = transaction.type;
            document.querySelector(".transaction-form").scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
            category.value = transaction.category || "other";
            addButton.textContent = "Update Transaction";
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            const shouldDelete = confirm("Are you sure you want to delete this transaction?");
            if (!shouldDelete) {
                return;
            }
            const transactionIndex = transactions.findIndex(function(item) {
                return item.id === transaction.id;
            });
            if (transactionIndex !== -1) {
                transactions.splice(transactionIndex, 1);
            }
            if (currentId === transaction.id) {
                currentId = null;
                addButton.textContent = "Add Transaction";
                transactionName.value = "";
                amount.value = "";
                category.value = "food";
            }
            localStorage.setItem("transactions", JSON.stringify(transactions));

            filterTransactions();
            updateSummary();
            updateMonthlySummary();
        });
        transactionActions.appendChild(deleteButton);
        li.appendChild(transactionInfo);
        li.appendChild(transactionActions);
        transactionList.appendChild(li);
    });
}

addButton.addEventListener("click", function() {

    const nameValue = transactionName.value.trim();
    const amountValue = Number(amount.value);
    const typeValue = type.value;
    const categoryValue = category.value;

    if (
        nameValue === "" ||
        !Number.isFinite(amountValue) ||
        amountValue <= 0
    ) {
        alert("Please enter valid transaction details!");
        return;
    }

    const transactionIndex = currentId !== null
        ? transactions.findIndex(function(item) {
            return item.id === currentId;
        })
        : -1;

    if (currentId !== null && transactionIndex === -1) {
        alert("Transaction not found!");
        currentId = null;
        addButton.textContent = "Add Transaction";
        return;
    }

    const newTransaction = {
        id: currentId !== null
            ? transactions[transactionIndex].id
            : crypto.randomUUID(),

        name: nameValue,
        amount: amountValue,
        type: typeValue,
        category: categoryValue,
        date: currentId !== null
            ? transactions[transactionIndex].date
            : new Date().toISOString()
    };

    if (currentId !== null) {
        transactions[transactionIndex] = newTransaction;
        currentId = null;
        addButton.textContent = "Add Transaction";
    } else {
        transactions.push(newTransaction);
    }

    localStorage.setItem("transactions", JSON.stringify(transactions));

    filterTransactions();
    updateSummary();
    updateMonthlySummary();

    transactionName.value = "";
    amount.value = "";
    category.value = "food";
});

filterTransactions();
updateSummary();
updateMonthlySummary();

searchInput.addEventListener("input", filterTransactions);

filterType.addEventListener("change", filterTransactions);

sortSelect.addEventListener("change", filterTransactions);

categoryFilter.addEventListener("change", filterTransactions);