document.addEventListener('DOMContentLoaded', () => {
    // --- State Management ---
    let expenses = [];
    let chartInstance = null;

    // --- DOM Elements ---
    const form = document.getElementById('expense-form');
    const tableBody = document.querySelector('#expense-table tbody');
    const totalAmountElement = document.getElementById('total-amount');
    const chartCanvas = document.getElementById('expense-chart');
    const noDataChart = document.getElementById('no-data-chart');
    const chartContainer = document.querySelector('.chart-container');

    // --- Inputs ---
    const nameInput = document.getElementById('expense-name');
    const amountInput = document.getElementById('expense-amount');
    const categoryInput = document.getElementById('expense-category');

    // --- Event Listeners ---
    form.addEventListener('submit', handleAddExpense);

    // --- Functions ---
    function handleAddExpense(e) {
        e.preventDefault();

        const name = nameInput.value.trim();
        const amount = parseFloat(amountInput.value);
        const category = categoryInput.value;

        if (!name || isNaN(amount) || amount <= 0 || !category) {
            alert('Please fill in all fields correctly.');
            return;
        }

        const expense = {
            id: Date.now(),
            name,
            amount,
            category,
            date: new Date().toLocaleDateString()
        };

        expenses.push(expense);
        render();
        form.reset();
        nameInput.focus();
    }

    function deleteExpense(id) {
        expenses = expenses.filter(exp => exp.id !== id);
        render();
    }

    function render() {
        renderList();
        renderTotal();
        renderChart();
    }

    function renderList() {
        tableBody.innerHTML = '';

        expenses.forEach(expense => {
            const tr = document.createElement('tr');

            tr.innerHTML = `
                <td>
                    <div style="font-weight: 600;">${expense.name}</div>
                    <div style="font-size: 0.8rem; color: #9ca3af;">${expense.date}</div>
                </td>
                <td><span class="category-tag">${expense.category}</span></td>
                <td class="text-right" style="font-weight: 600;">$${expense.amount.toFixed(2)}</td>
                <td class="text-center">
                    <button class="delete-btn" data-id="${expense.id}">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            `;

            // Attach event listener immediately to avoid delegation issues
            const deleteBtn = tr.querySelector('.delete-btn');
            deleteBtn.onclick = () => deleteExpense(expense.id);

            tableBody.appendChild(tr);
        });
    }

    function renderTotal() {
        const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
        totalAmountElement.textContent = '$' + total.toFixed(2);
    }

    function renderChart() {
        if (expenses.length === 0) {
            chartContainer.style.display = 'none';
            noDataChart.style.display = 'flex';
            return;
        }

        chartContainer.style.display = 'block';
        noDataChart.style.display = 'none';

        // Aggregate data by category
        const categoryTotals = {};
        expenses.forEach(exp => {
            if (categoryTotals[exp.category]) {
                categoryTotals[exp.category] += exp.amount;
            } else {
                categoryTotals[exp.category] = exp.amount;
            }
        });

        const labels = Object.keys(categoryTotals);
        const data = Object.values(categoryTotals);

        // Colors matching the theme
        const backgroundColors = [
            '#6366f1', // Indigo
            '#a855f7', // Purple
            '#ec4899', // Pink
            '#10b981', // Emerald
            '#f59e0b', // Amber
            '#3b82f6', // Blue
            '#ef4444'  // Red
        ];

        if (chartInstance) {
            chartInstance.destroy();
        }

        chartInstance = new Chart(chartCanvas, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: backgroundColors,
                    borderWidth: 2,
                    borderColor: '#ffffff',
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            usePointStyle: true,
                            font: {
                                family: 'Outfit',
                                size: 12
                            }
                        }
                    }
                },
                cutout: '70%'
            }
        });
    }
});
