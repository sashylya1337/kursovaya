// API базовый URL
const API_BASE = 'http://localhost:3001/api';

// Глобальные переменные
let accounts = [];
let transactions = [];
let statistics = {};
let monthlyData = {};
let categoryChart = null;

// Настройки автоматических транзакций
let autoTransactionSettings = {
    enabled: true,
    interval: 1, // минуты
    minAmount: 100,
    maxAmount: 10000
};

// Таймер для автоматических транзакций
let autoTransactionTimer = null;
let autoTransactionInterval = null;

// Уведомления
let notifications = [];

// Случайные магазины и категории для расходов
const randomExpenseStores = [
    'Пятёрочка', 'Магнит', 'Лента', 'Перекрёсток', 'Ашан', 'Метро',
    'Дикси', 'Спар', 'Билла', 'Самокат', 'Яндекс.Лавка', 'Ozon',
    'Wildberries', 'DNS', 'М.Видео', 'Эльдорадо', 'Связной',
    'Аптека', 'Медтехника', 'Заправка', 'Кафе', 'Ресторан'
];

const randomExpenseCategories = [
    'Продукты', 'Лекарства', 'Бензин', 'Одежда', 'Электроника', 
    'Транспорт', 'Развлечения', 'Здоровье', 'Образование', 
    'Коммунальные услуги', 'Ипотека', 'Кредит', 'Страхование'
];

// Случайные источники доходов
const randomIncomeSources = [
    'Зарплата', 'Премия', 'Подработка', 'Фриланс', 'Дивиденды',
    'Возврат налогов', 'Пенсия', 'Стипендия', 'Подарок'
];

// Генерация случайного номера телефона
function generateRandomPhone() {
    const digits = [];
    for (let i = 0; i < 3; i++) {
        digits.push(Math.floor(Math.random() * 9) + 1);
    }
    return `+7${digits.join('')}*** ** **`;
}

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
    loadInitialData();
});

// Инициализация
function initializeApp() {
    console.log('🏦 Банковское приложение инициализировано');
    
    // Инициализация уведомлений
    updateNotificationBadge();
    
    // Загрузка настроек
    loadSettings();
    
    // Обновление аватарки в заголовке
    updateHeaderAvatar();
    
    // Запуск автоматических транзакций если включены
    const settings = JSON.parse(localStorage.getItem('appSettings') || '{}');
    if (settings.autoTransactionsEnabled) {
        startAutoTransactions();
    }
    
    // Настройка навигации
    setupNavigation();
    
    // Настройка форм
    setupForms();
    
    // Загрузка счетов для платежей
    loadAccountsForPayments();
}

// Настройка навигации
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Убираем активный класс со всех элементов
            navItems.forEach(nav => nav.classList.remove('active'));
            
            // Добавляем активный класс к текущему элементу
            item.classList.add('active');
            
            // Показываем соответствующую секцию
            const sectionId = item.dataset.section;
            showSection(sectionId);
        });
    });
}

// Показать секцию
function showSection(sectionId) {
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => section.classList.remove('active'));
    
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        
        // Загружаем данные для секции
        switch(sectionId) {
            case 'dashboard':
                loadDashboard();
                break;
            case 'accounts':
                loadAccounts();
                break;
            case 'transactions':
                loadTransactions();
                break;
            case 'statistics':
                loadStatistics();
                break;
            case 'payments':
                loadAccountsForPayments();
                break;
        }
    }
}

// Настройка обработчиков событий
function setupEventListeners() {
    // Форма добавления счета
    document.getElementById('addAccountForm').addEventListener('submit', handleAddAccount);
    
    // Форма добавления транзакции
    document.getElementById('addTransactionForm').addEventListener('submit', handleAddTransaction);
    
    // Фильтры транзакций
    document.getElementById('accountFilter').addEventListener('change', filterTransactions);
    document.getElementById('typeFilter').addEventListener('change', filterTransactions);
}

// Настройка форм
function setupForms() {
    // Настройка формы транзакций
    const transactionAccount = document.getElementById('transactionAccount');
    const accountFilter = document.getElementById('accountFilter');
    
    // Заполняем селекты счетов
    loadAccountsForSelects();
}

// Загрузка начальных данных
async function loadInitialData() {
    try {
        console.log('🔄 Начинаем загрузку данных...');
        
        // Проверяем доступность API
        try {
            console.log('📡 Проверяем доступность API...');
            await apiRequest('/accounts');
            console.log('✅ API доступен');
        } catch (apiError) {
            console.warn('⚠️ API недоступен, используем демо-данные:', apiError);
            loadDemoData();
            return;
        }
        
        console.log('📊 Загружаем данные с сервера...');
        await Promise.all([
            loadAccounts(),
            loadTransactions(),
            loadStatistics()
        ]);
        
        // Инициализируем дополнительные функции
        await initializeAdvancedFeatures();
        
        console.log('✅ Все данные загружены');
    } catch (error) {
        console.error('❌ Ошибка загрузки данных:', error);
        loadDemoData();
    }
}

// Загрузка демо-данных
function loadDemoData() {
    console.log('📊 Загружаем демо-данные...');
    
    // Создаем демо-счета
    accounts = [
        {
            id: 1,
            name: 'Основной счет',
            balance: 100000,
            type: 'current',
            currency: 'RUB'
        },
        {
            id: 2,
            name: 'Сберегательный счет',
            balance: 0,
            type: 'savings',
            currency: 'RUB'
        }
    ];
    
    // Создаем демо-транзакции
    transactions = [
        {
            id: 1,
            accountId: 1,
            type: 'expense',
            amount: 1500,
            description: 'Пятёрочка продукты',
            category: 'продукты',
            date: new Date()
        },
        {
            id: 2,
            accountId: 1,
            type: 'income',
            amount: 50000,
            description: 'Зарплата',
            category: 'зарплата',
            date: new Date()
        }
    ];
    
    // Создаем демо-статистику
    statistics = {
        totalIncome: 50000,
        totalExpenses: 1500,
        totalBalance: 100000
    };
    
    displayAccounts();
    displayTransactions();
    displayStatistics();
}

// API функции
async function apiRequest(url, options = {}) {
    try {
        const response = await fetch(`${API_BASE}${url}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Загрузка счетов
async function loadAccounts() {
    try {
        console.log('💳 Загружаем счета...');
        accounts = await apiRequest('/accounts');
        displayAccounts();
        loadAccountsForSelects();
        console.log('✅ Счета загружены:', accounts);
    } catch (error) {
        console.error('❌ Ошибка загрузки счетов:', error);
    }
}

// Отображение счетов
function displayAccounts() {
    const container = document.getElementById('accountsList');
    
    if (accounts.length === 0) {
        container.innerHTML = '<p>Счета не найдены</p>';
        return;
    }
    
    container.innerHTML = accounts.map(account => `
        <div class="account-card">
            <div class="account-header">
                <div class="account-name">${account.name}</div>
                <div class="account-type">${getAccountTypeName(account.type)}</div>
            </div>
            <div class="account-balance">₽${formatNumber(account.balance)}</div>
            <div class="account-currency">${account.currency}</div>
        </div>
    `).join('');
}

// Загрузка счетов для селектов
function loadAccountsForSelects() {
    const selects = [
        'transactionAccount',
        'accountFilter'
    ];
    
    selects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">Выберите счет</option>' +
                accounts.map(account => 
                    `<option value="${account.id}">${account.name}</option>`
                ).join('');
        }
    });
}

// Загрузка транзакций
async function loadTransactions() {
    try {
        console.log('💸 Загружаем транзакции...');
        transactions = await apiRequest('/transactions');
        displayTransactions();
        displayRecentTransactions();
        console.log('✅ Транзакции загружены:', transactions);
    } catch (error) {
        console.error('❌ Ошибка загрузки транзакций:', error);
    }
}

// Отображение транзакций
function displayTransactions() {
    const container = document.getElementById('transactionsList');
    
    if (transactions.length === 0) {
        container.innerHTML = '<p>Транзакции не найдены</p>';
        return;
    }
    
    // Сортируем по дате (новые сверху)
    const sortedTransactions = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    container.innerHTML = `
        <div class="table-header">
            <div>Дата</div>
            <div>Описание</div>
            <div>Счет</div>
            <div>Тип</div>
            <div>Сумма</div>
        </div>
        ${sortedTransactions.map(transaction => `
            <div class="table-row">
                <div>${formatDate(transaction.date)}</div>
                <div>${transaction.description}</div>
                <div>${getAccountName(transaction.accountId)}</div>
                <div>${getTransactionTypeName(transaction.type)}</div>
                <div class="transaction-amount ${transaction.type}">
                    ${transaction.type === 'income' ? '+' : '-'}₽${formatNumber(transaction.amount)}
                </div>
            </div>
        `).join('')}
    `;
}

// Отображение последних транзакций
function displayRecentTransactions() {
    const container = document.getElementById('recentTransactionsList');
    
    // Берем последние 5 транзакций
    const recentTransactions = [...transactions]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    
    if (recentTransactions.length === 0) {
        container.innerHTML = '<p>Транзакции не найдены</p>';
        return;
    }
    
    container.innerHTML = recentTransactions.map(transaction => `
        <div class="transaction-item ${transaction.type}">
            <div class="transaction-info">
                <div class="transaction-description">${transaction.description}</div>
                <div class="transaction-date">${formatDate(transaction.date)}</div>
            </div>
            <div class="transaction-amount ${transaction.type}">
                ${transaction.type === 'income' ? '+' : '-'}₽${formatNumber(transaction.amount)}
            </div>
        </div>
    `).join('');
}

// Загрузка статистики

// Отображение статистики
function displayStatistics() {
    document.getElementById('totalBalance').textContent = `₽${formatNumber(statistics.totalBalance || 0)}`;
    document.getElementById('totalIncome').textContent = `₽${formatNumber(statistics.totalIncome || 0)}`;
    document.getElementById('totalExpenses').textContent = `₽${formatNumber(statistics.totalExpenses || 0)}`;
    document.getElementById('transactionsCount').textContent = statistics.transactionsCount || 0;
}

// Загрузка панели управления
async function loadDashboard() {
    await loadStatistics();
    await loadTransactions();
    displayRecentTransactions();
}

// Обработка добавления счета
async function handleAddAccount(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const accountData = {
        name: document.getElementById('accountName').value,
        type: document.getElementById('accountType').value,
        currency: document.getElementById('accountCurrency').value
    };
    
    try {
        const newAccount = await apiRequest('/accounts', {
            method: 'POST',
            body: JSON.stringify(accountData)
        });
        
        console.log('✅ Счет создан:', newAccount);
        showNotification('Счет успешно создан', 'success');
        closeModal('addAccountModal');
        
        // Обновляем данные
        await loadAccounts();
        await loadStatistics();
        
    } catch (error) {
        console.error('❌ Ошибка создания счета:', error);
        showNotification('Ошибка создания счета', 'error');
    }
}

// Обработка добавления транзакции
async function handleAddTransaction(e) {
    e.preventDefault();
    
    const transactionData = {
        accountId: parseInt(document.getElementById('transactionAccount').value),
        type: document.getElementById('transactionType').value,
        amount: parseFloat(document.getElementById('transactionAmount').value),
        description: document.getElementById('transactionDescription').value,
        category: document.getElementById('transactionCategory').value
    };
    
    try {
        const newTransaction = await apiRequest('/transactions', {
            method: 'POST',
            body: JSON.stringify(transactionData)
        });
        
        console.log('✅ Транзакция создана:', newTransaction);
        showNotification('Транзакция успешно добавлена', 'success');
        closeModal('addTransactionModal');
        
        // Очищаем форму
        e.target.reset();
        
        // Обновляем данные
        await loadAccounts();
        await loadTransactions();
        await loadStatistics();
        displayRecentTransactions();
        
    } catch (error) {
        console.error('❌ Ошибка создания транзакции:', error);
        showNotification('Ошибка создания транзакции', 'error');
    }
}

// Фильтрация транзакций
function filterTransactions() {
    const accountFilter = document.getElementById('accountFilter').value;
    const typeFilter = document.getElementById('typeFilter').value;
    
    let filteredTransactions = [...transactions];
    
    if (accountFilter) {
        filteredTransactions = filteredTransactions.filter(t => t.accountId === parseInt(accountFilter));
    }
    
    if (typeFilter) {
        filteredTransactions = filteredTransactions.filter(t => t.type === typeFilter);
    }
    
    displayFilteredTransactions(filteredTransactions);
}

// Отображение отфильтрованных транзакций
function displayFilteredTransactions(filteredTransactions) {
    const container = document.getElementById('transactionsList');
    
    if (filteredTransactions.length === 0) {
        container.innerHTML = '<p>Транзакции не найдены</p>';
        return;
    }
    
    container.innerHTML = `
        <div class="table-header">
            <div>Дата</div>
            <div>Описание</div>
            <div>Счет</div>
            <div>Тип</div>
            <div>Сумма</div>
        </div>
        ${filteredTransactions.map(transaction => `
            <div class="table-row">
                <div>${formatDate(transaction.date)}</div>
                <div>${transaction.description}</div>
                <div>${getAccountName(transaction.accountId)}</div>
                <div>${getTransactionTypeName(transaction.type)}</div>
                <div class="transaction-amount ${transaction.type}">
                    ${transaction.type === 'income' ? '+' : '-'}₽${formatNumber(transaction.amount)}
                </div>
            </div>
        `).join('')}
    `;
}

// Модальные окна
function showAddAccountModal() {
    document.getElementById('addAccountModal').style.display = 'block';
}

function showAddTransactionModal() {
    document.getElementById('addTransactionModal').style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Утилиты
function formatNumber(num) {
    return new Intl.NumberFormat('ru-RU').format(num);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('ru-RU');
}

function getAccountName(accountId) {
    const account = accounts.find(acc => acc.id === accountId);
    return account ? account.name : 'Неизвестный счет';
}

function getAccountTypeName(type) {
    const types = {
        'current': 'Текущий',
        'savings': 'Сберегательный'
    };
    return types[type] || type;
}

function getTransactionTypeName(type) {
    const types = {
        'income': 'Доход',
        'expense': 'Расход'
    };
    return types[type] || type;
}

// Уведомления
function showNotification(message, type = 'info') {
    // Простая реализация уведомлений
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
        color: white;
        border-radius: 8px;
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Создание случайной транзакции (ручная)
async function createRandomTransaction(isManual = true) {
    try {
        if (accounts.length === 0) {
            showNotification('Нет доступных счетов для создания транзакции', 'error');
            return;
        }
        
        // Выбираем случайный счет
        const randomAccount = accounts[Math.floor(Math.random() * accounts.length)];
        
        // Случайно выбираем тип транзакции (70% расходы, 30% доходы)
        const isIncome = Math.random() < 0.3;
        
        let transactionData;
        
        if (isIncome) {
            // Создаем доход
            const sources = ['Зарплата', 'Премия', 'Дивиденды', 'Фриланс'];
            const source = sources[Math.floor(Math.random() * sources.length)];
            const amount = Math.floor(Math.random() * 50000) + 10000;
            
            transactionData = {
                accountId: randomAccount.id,
                type: 'income',
                amount: amount,
                description: source,
                category: 'зарплата'
            };
        } else {
            // Создаем расход
            const stores = ['Пятёрочка', 'Магнит', 'Лента', 'Перекрёсток', 'Ашан'];
            const categories = ['Продукты', 'Лекарства', 'Бензин', 'Одежда', 'Развлечения'];
            const store = stores[Math.floor(Math.random() * stores.length)];
            const category = categories[Math.floor(Math.random() * categories.length)];
            const amount = Math.floor(Math.random() * 5000) + 100;
            
            transactionData = {
                accountId: randomAccount.id,
                type: 'expense',
                amount: amount,
                description: `${store} ${category}`,
                category: category.toLowerCase()
            };
        }
        
        // Отправляем транзакцию на сервер
        const newTransaction = await apiRequest('/transactions', {
            method: 'POST',
            body: JSON.stringify(transactionData)
        });
        
        console.log('✅ Случайная транзакция создана:', newTransaction);
        showNotification('Случайная транзакция создана', 'success');
        
        // Обновляем данные
        await loadAccounts();
        await loadTransactions();
        await loadStatistics();
        displayRecentTransactions();
        
        // Добавляем уведомление
        addNotification(
            'Случайная транзакция',
            `${transactionData.description} - ₽${formatNumber(transactionData.amount)}`,
            'success'
        );
        
    } catch (error) {
        console.error('❌ Ошибка создания случайной транзакции:', error);
        showNotification('Ошибка создания транзакции', 'error');
    }
}

// Закрытие модальных окон по клику вне их
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// ==================== УВЕДОМЛЕНИЯ ====================


// Показать уведомления
function showNotifications() {
    document.getElementById('notificationsModal').style.display = 'block';
    displayNotifications();
}

// Отображение уведомлений
function displayNotifications() {
    const container = document.getElementById('notificationsList');
    if (!container) return;
    
    if (notifications.length === 0) {
        container.innerHTML = '<div class="notification-item"><div class="notification-content"><div class="notification-title">Нет уведомлений</div><div class="notification-message">У вас пока нет новых уведомлений</div></div></div>';
        return;
    }
    
    container.innerHTML = notifications.map(notification => `
        <div class="notification-item ${notification.unread ? 'unread' : ''}">
            <div class="notification-icon ${notification.type}">
                <i class="fas ${getNotificationIcon(notification.type)}"></i>
            </div>
            <div class="notification-content">
                <div class="notification-title">${notification.title}</div>
                <div class="notification-message">${notification.message}</div>
                <div class="notification-time">${formatTime(notification.timestamp)}</div>
            </div>
        </div>
    `).join('');
}

// Получить иконку для типа уведомления
function getNotificationIcon(type) {
    const icons = {
        success: 'fa-check',
        info: 'fa-info',
        warning: 'fa-exclamation',
        error: 'fa-times'
    };
    return icons[type] || 'fa-bell';
}

// Форматирование времени
function formatTime(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now - time;
    
    if (diff < 60000) return 'только что';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} мин назад`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} ч назад`;
    return time.toLocaleDateString();
}

// Добавить уведомление
function addNotification(title, message, type = 'info') {
    const notification = {
        id: Date.now(),
        title,
        message,
        type,
        timestamp: new Date(),
        unread: true
    };
    
    notifications.unshift(notification);
    updateNotificationBadge();
    
    // Показать уведомление в реальном времени
    if (document.getElementById('notificationsModal').style.display === 'block') {
        displayNotifications();
    }
}

// Тестовая функция для добавления уведомления (для проверки красного кружка)
function testNotification() {
    addNotification(
        'Тестовое уведомление',
        'Это тестовое уведомление для проверки красного кружка',
        'info'
    );
}

// Обновить счетчик уведомлений
function updateNotificationBadge() {
    const unreadCount = notifications.filter(n => n.unread).length;
    const badge = document.getElementById('notificationCount');
    if (badge) {
        if (unreadCount > 0) {
            badge.textContent = `+${unreadCount}`;
            badge.style.display = 'block';
        } else {
            badge.style.display = 'none';
        }
    }
}

// Очистить все уведомления
function clearAllNotifications() {
    notifications = [];
    updateNotificationBadge();
    displayNotifications();
}

// ==================== НАСТРОЙКИ ====================

// Переключение вкладок настроек
function switchSettingsTab(tabName) {
    // Скрываем все вкладки
    document.querySelectorAll('.settings-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Убираем активный класс с кнопок
    document.querySelectorAll('.settings-tabs .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Показываем нужную вкладку
    document.getElementById(tabName + 'Tab').classList.add('active');
    
    // Активируем нужную кнопку
    event.target.closest('.tab-btn').classList.add('active');
}

// Установка темы
function setTheme(theme) {
    document.body.className = theme === 'dark' ? 'dark-theme' : '';
    localStorage.setItem('appTheme', theme);
    
    // Обновляем визуальный выбор темы
    document.querySelectorAll('.theme-option').forEach(option => {
        option.classList.remove('selected');
    });
    event.target.closest('.theme-option').classList.add('selected');
    
    addNotification('Тема изменена', `Переключено на ${theme === 'dark' ? 'темную' : 'светлую'} тему`, 'success');
}

// Автоматическое переключение темы
function toggleAutoTheme() {
    const autoTheme = document.getElementById('autoTheme').checked;
    localStorage.setItem('autoTheme', autoTheme);
    
    if (autoTheme) {
        // Проверяем время и устанавливаем тему
        const hour = new Date().getHours();
        const isDark = hour < 6 || hour > 18;
        setTheme(isDark ? 'dark' : 'light');
    }
}


// Запуск автоматических транзакций
function startAutoTransactions() {
    stopAutoTransactions(); // Останавливаем предыдущие
    
    const settings = JSON.parse(localStorage.getItem('appSettings') || '{}');
    const interval = settings.transactionInterval || 30000; // 30 секунд по умолчанию
    
    autoTransactionInterval = setInterval(() => {
        // Создаем транзакцию напрямую в демо-данных
        createDemoTransaction();
    }, interval);
    
    console.log('🔄 Автоматические транзакции запущены с интервалом:', interval + 'мс');
}

// Создание демо-транзакции
async function createDemoTransaction() {
    try {
        const settings = JSON.parse(localStorage.getItem('appSettings') || '{}');
        const minAmount = settings.minAmount || 50;
        const maxAmount = settings.maxAmount || 5000;
        const includeIncome = settings.includeIncome || false;
        
        // Случайно выбираем тип транзакции
        const isIncome = includeIncome && Math.random() < 0.3;
        
        let transactionData;
        if (isIncome) {
            // Создаем доход
            const sources = ['Зарплата', 'Премия', 'Дивиденды', 'Фриланс'];
            const source = sources[Math.floor(Math.random() * sources.length)];
            const amount = Math.floor(Math.random() * 50000) + 10000;
            
            transactionData = {
                accountId: 1,
                type: 'income',
                amount: amount,
                description: source,
                category: 'зарплата'
            };
        } else {
            // Создаем расход
            const stores = ['Пятёрочка', 'Магнит', 'Лента', 'Перекрёсток', 'Ашан'];
            const categories = ['Продукты', 'Лекарства', 'Бензин', 'Одежда', 'Развлечения'];
            const store = stores[Math.floor(Math.random() * stores.length)];
            const category = categories[Math.floor(Math.random() * categories.length)];
            const amount = Math.floor(Math.random() * (maxAmount - minAmount)) + minAmount;
            
            transactionData = {
                accountId: 1,
                type: 'expense',
                amount: amount,
                description: `${store} ${category}`,
                category: category.toLowerCase()
            };
        }
        
        // Отправляем транзакцию на сервер
        const newTransaction = await apiRequest('/transactions', {
            method: 'POST',
            body: JSON.stringify(transactionData)
        });
        
        console.log('✅ Автоматическая транзакция создана:', newTransaction);
        
        // Обновляем данные
        await loadAccounts();
        await loadTransactions();
        await loadStatistics();
        displayRecentTransactions();
        
        // Добавляем уведомление
        addNotification(
            'Автоматическая транзакция',
            `${transactionData.description} - ₽${formatNumber(transactionData.amount)}`,
            'info'
        );
        
    } catch (error) {
        console.error('❌ Ошибка создания автоматической транзакции:', error);
    }
}

// Остановка автоматических транзакций
function stopAutoTransactions() {
    if (autoTransactionInterval) {
        clearInterval(autoTransactionInterval);
        autoTransactionInterval = null;
        console.log('⏹️ Автоматические транзакции остановлены');
    }
}


// Сброс настроек
function resetSettings() {
    if (confirm('Вы уверены, что хотите сбросить все настройки?')) {
        localStorage.removeItem('appSettings');
        localStorage.removeItem('appTheme');
        location.reload();
    }
}

// ==================== ПРОФИЛЬ ====================

// Показать модальное окно профиля
function showProfileModal() {
    document.getElementById('profileModal').style.display = 'block';
    loadProfileData();
}

// Загрузить данные профиля
function loadProfileData() {
    const profile = getProfileData();
    document.getElementById('profileFirstName').value = profile.firstName;
    document.getElementById('profileLastName').value = profile.lastName;
    document.getElementById('profileEmail').value = profile.email;
    document.getElementById('profilePosition').value = profile.position;
    
    // Загружаем аватар если есть
    if (profile.avatar) {
        document.getElementById('profileAvatar').src = profile.avatar;
        document.getElementById('headerAvatar').src = profile.avatar;
    }
}

// Получить данные профиля из localStorage
function getProfileData() {
    const defaultProfile = {
        firstName: 'Иван',
        lastName: 'Петров',
        email: 'ivan.petrov@bank.com',
        position: 'Финансовый аналитик'
    };
    
    const saved = localStorage.getItem('userProfile');
    return saved ? JSON.parse(saved) : defaultProfile;
}

// Сохранить профиль
function saveProfile() {
    const profile = {
        firstName: document.getElementById('profileFirstName').value,
        lastName: document.getElementById('profileLastName').value,
        email: document.getElementById('profileEmail').value,
        position: document.getElementById('profilePosition').value,
        avatar: document.getElementById('profileAvatar').src
    };
    
    localStorage.setItem('userProfile', JSON.stringify(profile));
    updateUserInfo(profile);
    addNotification('Профиль сохранён', 'Ваши данные успешно обновлены', 'success');
    closeModal('profileModal');
}

// Загрузка аватарки
function handleAvatarUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Проверяем размер файла (максимум 5MB)
    if (file.size > 5 * 1024 * 1024) {
        addNotification('Ошибка загрузки', 'Размер файла не должен превышать 5MB', 'error');
        return;
    }
    
    // Проверяем тип файла
    if (!file.type.startsWith('image/')) {
        addNotification('Ошибка загрузки', 'Выберите изображение', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const avatar = document.getElementById('profileAvatar');
        const headerAvatar = document.getElementById('headerAvatar');
        avatar.src = e.target.result;
        headerAvatar.src = e.target.result;
        
        // Сохраняем в localStorage
        const profileData = getProfileData();
        profileData.avatar = e.target.result;
        localStorage.setItem('userProfile', JSON.stringify(profileData));
        
        addNotification('Аватар обновлен', 'Фото профиля успешно загружено', 'success');
    };
    
    reader.readAsDataURL(file);
}

// Удалить аватар
function removeAvatar() {
    const defaultAvatar = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRjVGNUY1Ii8+CjxjaXJjbGUgY3g9IjUwIiBjeT0iNDAiIHI9IjE1IiBmaWxsPSIjNjY2NjY2Ii8+CjxwYXRoIGQ9Ik0yMCA4MEMyMCA2NS42IDMxLjYgNTQgNDYgNTRINDRDNTguNCA1NCA3MCA2NS42IDcwIDgwVjEwMEgyMFY4MFoiIGZpbGw9IiM2NjY2NjYiLz4KPC9zdmc+';
    
    document.getElementById('profileAvatar').src = defaultAvatar;
    document.getElementById('headerAvatar').src = defaultAvatar;
    
    // Обновляем в localStorage
    const profileData = getProfileData();
    profileData.avatar = defaultAvatar;
    localStorage.setItem('userProfile', JSON.stringify(profileData));
    
    addNotification('Аватар удален', 'Фото профиля удалено', 'info');
}

// Обновить аватарку в заголовке
function updateHeaderAvatar() {
    const profile = getProfileData();
    const headerAvatar = document.getElementById('headerAvatar');
    if (headerAvatar && profile.avatar) {
        headerAvatar.src = profile.avatar;
    }
}

// Обновить информацию о пользователе в заголовке
function updateUserInfo(profile) {
    const userInfo = document.querySelector('.user-info span');
    userInfo.textContent = `Пользователь: ${profile.firstName} ${profile.lastName}`;
}

// Изменить аватар
function changeAvatar() {
    showNotification('Функция смены аватара будет добавлена в следующей версии', 'info');
}

// ==================== НАСТРОЙКИ ====================

// Показать модальное окно настроек
function showSettingsModal() {
    document.getElementById('settingsModal').style.display = 'block';
    loadSettings();
}

// Загрузить настройки
function loadSettings() {
    const settings = getSettings();
    document.getElementById('autoTransactionsEnabled').checked = settings.autoTransactionsEnabled;
    document.getElementById('autoTransactionInterval').value = settings.autoTransactionInterval;
    document.getElementById('autoTransactionMin').value = settings.autoTransactionMin;
    document.getElementById('autoTransactionMax').value = settings.autoTransactionMax;
    document.getElementById('notificationsEnabled').checked = settings.notificationsEnabled;
}

// Получить настройки из localStorage
function getSettings() {
    const defaultSettings = {
        autoTransactionsEnabled: true,
        autoTransactionInterval: 1,
        autoTransactionMin: 100,
        autoTransactionMax: 10000,
        notificationsEnabled: true
    };
    
    const saved = localStorage.getItem('appSettings');
    return saved ? JSON.parse(saved) : defaultSettings;
}

// Сохранить настройки
function saveSettings() {
    const settings = {
        autoTransactionsEnabled: document.getElementById('autoTransactionsEnabled').checked,
        autoTransactionInterval: parseInt(document.getElementById('autoTransactionInterval').value),
        autoTransactionMin: parseInt(document.getElementById('autoTransactionMin').value),
        autoTransactionMax: parseInt(document.getElementById('autoTransactionMax').value),
        notificationsEnabled: document.getElementById('notificationsEnabled').checked
    };
    
    localStorage.setItem('appSettings', JSON.stringify(settings));
    updateAutoTransactionSettings(settings);
    showNotification('Настройки сохранены', 'success');
    closeModal('settingsModal');
}

// Обновить настройки автоматических транзакций
function updateAutoTransactionSettings(settings) {
    autoTransactionSettings = settings;
    
    // Останавливаем текущий таймер
    if (autoTransactionTimer) {
        clearInterval(autoTransactionTimer);
    }
    
    // Запускаем новый таймер если включено
    if (settings.autoTransactionsEnabled) {
        startAutoTransactions();
    }
}

// ==================== АВТОМАТИЧЕСКИЕ ТРАНЗАКЦИИ ====================


// ==================== ДОПОЛНИТЕЛЬНЫЕ ФУНКЦИИ ====================

// Экспорт данных
function exportData() {
    const data = {
        accounts: accounts,
        transactions: transactions,
        statistics: statistics,
        exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bank_data_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('Данные экспортированы', 'success');
}

// Импорт данных
function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const data = JSON.parse(e.target.result);
                    showNotification('Функция импорта будет добавлена в следующей версии', 'info');
                } catch (error) {
                    showNotification('Ошибка чтения файла', 'error');
                }
            };
            reader.readAsText(file);
        }
    };
    input.click();
}

// Поиск транзакций
function searchTransactions() {
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase();
    if (!searchTerm) return;
    
    const filtered = transactions.filter(transaction => 
        transaction.description.toLowerCase().includes(searchTerm) ||
        transaction.category.toLowerCase().includes(searchTerm)
    );
    
    displayFilteredTransactions(filtered);
}

// ==================== СТАТИСТИКА И ДИАГРАММЫ ====================

// Генерация исторических данных
function generateHistoricalData() {
    const months = ['2024-05', '2024-06', '2024-07', '2024-08', '2024-09', '2024-10'];
    const categories = ['продукты', 'лекарства', 'бензин', 'ипотека', 'коммунальные_услуги', 'транспорт', 'развлечения'];
    
    months.forEach(month => {
        const monthData = {
            income: Math.floor(Math.random() * 80000) + 20000, // 20,000 - 100,000
            expenses: Math.floor(Math.random() * 60000) + 15000, // 15,000 - 75,000
            categories: {}
        };
        
        // Генерируем расходы по категориям
        categories.forEach(category => {
            monthData.categories[category] = Math.floor(Math.random() * 10000) + 1000;
        });
        
        monthlyData[month] = monthData;
    });
    
    console.log('📊 Исторические данные сгенерированы:', monthlyData);
}

// Загрузка статистики
async function loadStatistics() {
    try {
        console.log('📊 Загружаем статистику...');
        statistics = await apiRequest('/statistics');
        generateHistoricalData();
        displayStatistics();
        displayMonthlyStats();
        createCategoryChart();
        displayTopCategories();
        console.log('✅ Статистика загружена:', statistics);
    } catch (error) {
        console.error('❌ Ошибка загрузки статистики:', error);
    }
}

// Отображение месячной статистики
function displayMonthlyStats() {
    const monthFilter = document.getElementById('monthFilter');
    const selectedMonth = monthFilter ? monthFilter.value : 'current';
    
    let monthData;
    if (selectedMonth === 'current') {
        monthData = {
            income: statistics.totalIncome || 0,
            expenses: statistics.totalExpenses || 0,
            balance: (statistics.totalIncome || 0) - (statistics.totalExpenses || 0)
        };
    } else {
        monthData = monthlyData[selectedMonth] || {
            income: 0,
            expenses: 0,
            balance: 0
        };
    }
    
    document.getElementById('monthlyIncome').textContent = `₽${formatNumber(monthData.income)}`;
    document.getElementById('monthlyExpenses').textContent = `₽${formatNumber(monthData.expenses)}`;
    document.getElementById('monthlyBalance').textContent = `₽${formatNumber(monthData.balance)}`;
}

// Создание диаграммы-пирога
function createCategoryChart() {
    const monthFilter = document.getElementById('monthFilter');
    const selectedMonth = monthFilter ? monthFilter.value : 'current';
    
    let categoryData;
    if (selectedMonth === 'current') {
        // Используем реальные данные текущего месяца
        categoryData = getCurrentMonthCategories();
    } else {
        // Используем исторические данные
        categoryData = monthlyData[selectedMonth]?.categories || {};
    }
    
    console.log('📊 Данные для диаграммы:', categoryData);
    
    const ctx = document.getElementById('categoryChart');
    if (!ctx) {
        console.error('❌ Canvas элемент не найден');
        return;
    }
    
    // Уничтожаем предыдущую диаграмму
    if (categoryChart) {
        categoryChart.destroy();
    }
    
    const labels = Object.keys(categoryData);
    const data = Object.values(categoryData);
    
    // Если нет данных, показываем заглушку
    if (labels.length === 0) {
        console.log('⚠️ Нет данных для диаграммы, создаем заглушку');
        categoryData = {
            'продукты': 5000,
            'лекарства': 3000,
            'бензин': 2000,
            'ипотека': 15000,
            'коммунальные_услуги': 4000
        };
        const labels = Object.keys(categoryData);
        const data = Object.values(categoryData);
    }
    
    const colors = [
        '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57',
        '#ff9ff3', '#54a0ff', '#5f27cd', '#00d2d3', '#ff9f43',
        '#10ac84', '#ee5a24', '#0984e3', '#6c5ce7', '#a29bfe'
    ];
    
    categoryChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels.map(cat => getCategoryDisplayName(cat)),
            datasets: [{
                data: data,
                backgroundColor: colors.slice(0, labels.length),
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: {
                padding: {
                    right: 20
                }
            },
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 15,
                        usePointStyle: true,
                        boxWidth: 12,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.parsed;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${context.label}: ₽${formatNumber(value)} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
    
    console.log('✅ Диаграмма создана');
}

// Получение категорий текущего месяца
function getCurrentMonthCategories() {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const currentMonthTransactions = transactions.filter(t => 
        t.date.startsWith(currentMonth) && t.type === 'expense'
    );
    
    const categories = {};
    currentMonthTransactions.forEach(transaction => {
        const category = transaction.category || 'other';
        categories[category] = (categories[category] || 0) + transaction.amount;
    });
    
    return categories;
}

// Получение отображаемого имени категории
function getCategoryDisplayName(category) {
    const names = {
        'продукты': 'Продукты',
        'лекарства': 'Лекарства',
        'бензин': 'Бензин',
        'ипотека': 'Ипотека',
        'коммунальные_услуги': 'Коммунальные',
        'транспорт': 'Транспорт',
        'развлечения': 'Развлечения',
        'credit': 'Кредиты',
        'mortgage': 'Ипотека',
        'transfer': 'Переводы',
        'utilities': 'Коммунальные'
    };
    return names[category] || category;
}

// Отображение топ категорий
function displayTopCategories() {
    const monthFilter = document.getElementById('monthFilter');
    const selectedMonth = monthFilter ? monthFilter.value : 'current';
    
    let categoryData;
    if (selectedMonth === 'current') {
        categoryData = getCurrentMonthCategories();
    } else {
        categoryData = monthlyData[selectedMonth]?.categories || {};
    }
    
    // Сортируем по сумме
    const sortedCategories = Object.entries(categoryData)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5);
    
    const container = document.getElementById('topCategoriesList');
    if (!container) return;
    
    if (sortedCategories.length === 0) {
        container.innerHTML = '<p>Нет данных за выбранный период</p>';
        return;
    }
    
    container.innerHTML = sortedCategories.map(([category, amount]) => `
        <div class="category-item">
            <span class="category-name">${getCategoryDisplayName(category)}</span>
            <span class="category-amount">₽${formatNumber(amount)}</span>
        </div>
    `).join('');
}

// Обработка изменения фильтра месяца
document.addEventListener('DOMContentLoaded', () => {
    const monthFilter = document.getElementById('monthFilter');
    if (monthFilter) {
        monthFilter.addEventListener('change', () => {
            displayMonthlyStats();
            createCategoryChart();
            displayTopCategories();
        });
    }
});

// ==================== ПЛАТЕЖИ И ПЕРЕВОДЫ ====================

// Показать модальное окно платежей
function showPaymentModal() {
    document.getElementById('paymentModal').style.display = 'block';
    loadAccountsForPayments();
}

// Загрузить счета для платежей
function loadAccountsForPayments() {
    console.log('💳 Загружаем счета для платежей...');
    console.log('📊 Доступные счета:', accounts);
    
    const selects = [
        'creditAccount',
        'mortgageAccount', 
        'transferFromAccount',
        'utilitiesAccount'
    ];
    
    selects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">Выберите счет</option>' +
                accounts.map(account => 
                    `<option value="${account.id}">${account.name} (₽${formatNumber(account.balance)})</option>`
                ).join('');
            console.log(`✅ Счета загружены в ${selectId}`);
        } else {
            console.warn(`⚠️ Элемент ${selectId} не найден`);
        }
    });
}

// Переключение вкладок платежей
function switchPaymentTab(tabName) {
    // Убираем активный класс со всех вкладок и кнопок
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.payment-tab').forEach(tab => tab.classList.remove('active'));
    
    // Активируем выбранную вкладку
    document.querySelector(`[onclick="switchPaymentTab('${tabName}')"]`).classList.add('active');
    document.getElementById(`${tabName}Tab`).classList.add('active');
    
    // Загружаем счета для платежей
    loadAccountsForPayments();
}

// Обработка погашения кредита
document.addEventListener('DOMContentLoaded', () => {
    // Обработчики форм платежей
    document.getElementById('creditPaymentForm')?.addEventListener('submit', handleCreditPayment);
    document.getElementById('mortgagePaymentForm')?.addEventListener('submit', handleMortgagePayment);
    document.getElementById('transferForm')?.addEventListener('submit', handleTransfer);
    document.getElementById('utilitiesForm')?.addEventListener('submit', handleUtilitiesPayment);
    
    // Валидация полей ввода
    setupFormValidation();
});

// Настройка валидации форм
function setupFormValidation() {
    // Валидация номера карты
    const transferCard = document.getElementById('transferCard');
    if (transferCard) {
        transferCard.addEventListener('input', function(e) {
            // Удаляем все кроме цифр
            let value = e.target.value.replace(/\D/g, '');
            // Добавляем пробелы каждые 4 цифры
            value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
            e.target.value = value;
        });
    }
    
    // Валидация кредитного договора
    const creditContract = document.getElementById('creditContract');
    if (creditContract) {
        creditContract.addEventListener('input', function(e) {
            // Только цифры
            e.target.value = e.target.value.replace(/\D/g, '');
        });
    }
    
    // Валидация ипотечного договора
    const mortgageContract = document.getElementById('mortgageContract');
    if (mortgageContract) {
        mortgageContract.addEventListener('input', function(e) {
            let value = e.target.value;
            // Если не начинается с "ИП-", добавляем
            if (!value.startsWith('ИП-')) {
                value = 'ИП-' + value.replace(/[^0-9]/g, '');
            } else {
                // Удаляем все кроме цифр после "ИП-"
                value = 'ИП-' + value.substring(3).replace(/\D/g, '');
            }
            e.target.value = value;
        });
    }
    
    // Валидация лицевого счета
    const utilitiesAccount = document.getElementById('utilitiesAccountNumber');
    if (utilitiesAccount) {
        utilitiesAccount.addEventListener('input', function(e) {
            // Только цифры
            e.target.value = e.target.value.replace(/\D/g, '');
        });
    }
}

// Погашение кредита
async function handleCreditPayment(e) {
    e.preventDefault();
    
    const accountId = parseInt(document.getElementById('creditAccount').value);
    const amount = parseFloat(document.getElementById('creditAmount').value);
    const contract = document.getElementById('creditContract').value;
    
    await createPaymentTransaction(accountId, amount, `Погашение кредита ${contract}`, 'credit');
}

// Ипотека
async function handleMortgagePayment(e) {
    e.preventDefault();
    
    const accountId = parseInt(document.getElementById('mortgageAccount').value);
    const amount = parseFloat(document.getElementById('mortgageAmount').value);
    const contract = document.getElementById('mortgageContract').value;
    
    await createPaymentTransaction(accountId, amount, `Ипотечный платеж ${contract}`, 'mortgage');
}

// Перевод
async function handleTransfer(e) {
    e.preventDefault();
    
    const accountId = parseInt(document.getElementById('transferFromAccount').value);
    const amount = parseFloat(document.getElementById('transferAmount').value);
    const card = document.getElementById('transferCard').value;
    const purpose = document.getElementById('transferPurpose').value;
    
    await createPaymentTransaction(accountId, amount, `Перевод на карту ${card} - ${purpose}`, 'transfer');
}

// Коммунальные услуги
async function handleUtilitiesPayment(e) {
    e.preventDefault();
    
    const accountId = parseInt(document.getElementById('utilitiesAccount').value);
    const amount = parseFloat(document.getElementById('utilitiesAmount').value);
    const type = document.getElementById('utilitiesType').value;
    const accountNumber = document.getElementById('utilitiesAccountNumber').value;
    
    const typeNames = {
        electricity: 'Электричество',
        water: 'Вода',
        gas: 'Газ',
        heating: 'Отопление',
        internet: 'Интернет'
    };
    
    await createPaymentTransaction(accountId, amount, `${typeNames[type]} (л/с ${accountNumber})`, 'utilities');
}

// Создать транзакцию платежа
async function createPaymentTransaction(accountId, amount, description, category) {
    try {
        const transactionData = {
            accountId: accountId,
            type: 'expense',
            amount: amount,
            description: description,
            category: category
        };
        
        const newTransaction = await apiRequest('/transactions', {
            method: 'POST',
            body: JSON.stringify(transactionData)
        });
        
        console.log('💳 Платеж создан:', newTransaction);
        showNotification(`Платеж выполнен: ${description} - ₽${formatNumber(amount)}`, 'success');
        closeModal('paymentModal');
        
        // Очищаем формы
        document.querySelectorAll('#paymentModal form').forEach(form => form.reset());
        
        // Обновляем данные
        await loadAccounts();
        await loadTransactions();
        await loadStatistics();
        displayRecentTransactions();
        
    } catch (error) {
        console.error('❌ Ошибка создания платежа:', error);
        showNotification('Ошибка выполнения платежа', 'error');
    }
}

// ==================== ИНИЦИАЛИЗАЦИЯ ДОПОЛНИТЕЛЬНЫХ ФУНКЦИЙ ====================

// Инициализация после загрузки данных
async function initializeAdvancedFeatures() {
    // Загружаем настройки
    const settings = getSettings();
    updateAutoTransactionSettings(settings);
    
    // Загружаем профиль
    const profile = getProfileData();
    updateUserInfo(profile);
    
    // Запускаем автоматические транзакции если включены
    if (settings.autoTransactionsEnabled) {
        startAutoTransactions();
    }
    
    console.log('🚀 Дополнительные функции инициализированы');
}




