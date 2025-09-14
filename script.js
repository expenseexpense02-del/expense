class ExpenseTracker {
    constructor() {
        this.transactions = JSON.parse(localStorage.getItem('transactions')) || [];
        this.initEventListeners();
        this.setDefaultDate();
        this.displayTransactions();
        this.updateSummary();
    }

    initEventListeners() {
        // Form submission
        document.getElementById('transaction-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTransaction();
        });

        // Filter transactions
        document.getElementById('filter-type').addEventListener('change', () => {
            this.displayTransactions();
        });

        // Clear all transactions
        document.getElementById('clear-all').addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all transactions?')) {
                this.clearAllTransactions();
            }
        });
    }

    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('date').value = today;
    }

    addTransaction() {
        const description = document.getElementById('description').value.trim();
        const amount = parseFloat(document.getElementById('amount').value);
        const category = document.getElementById('category').value;
        const type = document.getElementById('type').value;
        const date = document.getElementById('date').value;

        if (!description || !amount || !category || !type || !date) {
            alert('Please fill in all fields');
            return;
        }

        if (amount <= 0) {
            alert('Amount must be greater than 0');
            return;
        }

        const transaction = {
            id: Date.now(),
            description,
            amount,
            category,
            type,
            date,
            timestamp: new Date().toISOString()
        };

        this.transactions.unshift(transaction);
        this.saveToLocalStorage();
        this.displayTransactions();
        this.updateSummary();
        this.clearForm();

        // Show success message
        this.showNotification('Transaction added successfully!', 'success');
    }

    deleteTransaction(id) {
        if (confirm('Are you sure you want to delete this transaction?')) {
            this.transactions = this.transactions.filter(transaction => transaction.id !== id);
            this.saveToLocalStorage();
            this.displayTransactions();
            this.updateSummary();
            this.showNotification('Transaction deleted successfully!', 'success');
        }
    }

    displayTransactions() {
        const filterType = document.getElementById('filter-type').value;
        const transactionsList = document.getElementById('transactions-list');

        let filteredTransactions = this.transactions;
        if (filterType !== 'all') {
            filteredTransactions = this.transactions.filter(transaction => transaction.type === filterType);
        }

        if (filteredTransactions.length === 0) {
            transactionsList.innerHTML = '<p class="no-transactions">No transactions found.</p>';
            return;
        }

        const transactionsHTML = filteredTransactions.map(transaction => {
            const formattedDate = new Date(transaction.date).toLocaleDateString();
            const categoryEmoji = this.getCategoryEmoji(transaction.category);
            
            return `
                <div class="transaction-item ${transaction.type}">
                    <div class="transaction-details">
                        <h4>${categoryEmoji} ${transaction.description}</h4>
                        <p>Category: ${this.formatCategory(transaction.category)}</p>
                        <p>Date: ${formattedDate}</p>
                    </div>
                    <div class="transaction-amount">
                        <span class="amount ${transaction.type}">
                            ${transaction.type === 'income' ? '+' : '-'}$${transaction.amount.toFixed(2)}
                        </span>
                        <button class="delete-btn" onclick="tracker.deleteTransaction(${transaction.id})">
                            Delete
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        transactionsList.innerHTML = transactionsHTML;
    }

    updateSummary() {
        const totalIncome = this.transactions
            .filter(transaction => transaction.type === 'income')
            .reduce((sum, transaction) => sum + transaction.amount, 0);

        const totalExpense = this.transactions
            .filter(transaction => transaction.type === 'expense')
            .reduce((sum, transaction) => sum + transaction.amount, 0);

        const balance = totalIncome - totalExpense;

        document.getElementById('total-income').textContent = totalIncome.toFixed(2);
        document.getElementById('total-expense').textContent = totalExpense.toFixed(2);
        document.getElementById('balance').textContent = balance.toFixed(2);

        // Change balance color based on positive/negative
        const balanceElement = document.getElementById('balance');
        balanceElement.style.color = balance >= 0 ? '#4CAF50' : '#f44336';
    }

    getCategoryEmoji(category) {
        const emojis = {
            food: '🍽️',
            transport: '🚗',
            shopping: '🛍️',
            entertainment: '🎬',
            bills: '📋',
            healthcare: '🏥',
            salary: '💰',
            freelance: '💻',
            other: '📝'
        };
        return emojis[category] || '📝';
    }

    formatCategory(category) {
        const categories = {
            food: 'Food & Dining',
            transport: 'Transportation',
            shopping: 'Shopping',
            entertainment: 'Entertainment',
            bills: 'Bills & Utilities',
            healthcare: 'Healthcare',
            salary: 'Salary',
            freelance: 'Freelance',
            other: 'Other'
        };
        return categories[category] || category;
    }

    clearForm() {
        document.getElementById('transaction-form').reset();
        this.setDefaultDate();
    }

    clearAllTransactions() {
        this.transactions = [];
        this.saveToLocalStorage();
        this.displayTransactions();
        this.updateSummary();
        this.showNotification('All transactions cleared!', 'success');
    }

    saveToLocalStorage() {
        localStorage.setItem('transactions', JSON.stringify(this.transactions));
    }

    showNotification(message, type) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Add styles
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            backgroundColor: type === 'success' ? '#4CAF50' : '#f44336',
            color: 'white',
            borderRadius: '5px',
            zIndex: '1000',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        });

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Initialize the expense tracker
const tracker = new ExpenseTracker();