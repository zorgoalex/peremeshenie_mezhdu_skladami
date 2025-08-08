// popups.js

// Логика модальных окон

// Текущее модальное окно
let currentModal = null;
let currentMaterialId = null;

// Инициализация модальных окон
function initializePopups() {
    // НОВАЯ ЧАСТЬ: Рендерим HTML для модальных окон
    renderPopups();
    addNotificationStyles();
    
    // Закрытие модальных окон по клику на крестик
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('close')) {
            const modal = e.target.closest('.modal');
            if (modal) {
                closeModal(modal.id);
            }
        }
    });
}

// НОВАЯ ФУНКЦИЯ: Рендер HTML-структуры модальных окон
function renderPopups() {
    const popoverContainer = document.getElementById('popover');
    if (popoverContainer) {
        popoverContainer.innerHTML = `
            <!-- Модальное окно ввода количества -->
            <div id="quantity-modal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Укажите количество</h3>
                        <span class="close" onclick="closeModal('quantity-modal')">&times;</span>
                    </div>
                    <div class="modal-body">
                        <div class="material-info">
                            <div id="modal-material-name" class="modal-material-name"></div>
                            <div class="stock-info">
                                Доступно: <strong id="modal-available"></strong> <span id="modal-unit"></span>
                            </div>
                        </div>
                        <div class="quantity-input">
                            <label for="move-quantity">Количество к перемещению</label>
                             <div class="quantity-controls">
                                <button class="qty-btn" onclick="changeQuantity(-1)">-</button>
                                <input type="number" id="move-quantity" step="0.1" oninput="validateModalQuantity()">
                                <button class="qty-btn" onclick="changeQuantity(1)">+</button>
                            </div>
                        </div>
                        <div class="quick-select">
                            <button class="btn small tertiary" onclick="setHalfQuantity()">Половина</button>
                            <button class="btn small secondary" onclick="setMaxQuantity()">Максимум</button>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn secondary" onclick="closeModal('quantity-modal')">Отмена</button>
                        <button class="btn primary" onclick="confirmQuantity()">Подтвердить</button>
                    </div>
                </div>
            </div>
        `;
    }
}


// Открытие модального окна для ввода количества
function openQuantityModal(materialId) {
    const material = getCurrentMaterial(materialId);
    if (!material) return;
    
    currentMaterialId = materialId;
    
    // Заполняем данные в модальном окне
    const modalMaterialName = document.getElementById('modal-material-name');
    const modalAvailable = document.getElementById('modal-available');
    const modalUnit = document.getElementById('modal-unit');
    const moveQuantityInput = document.getElementById('move-quantity');
    
    if (modalMaterialName) modalMaterialName.textContent = material.name;
    if (modalAvailable) modalAvailable.textContent = material.maxQuantity;
    if (modalUnit) modalUnit.textContent = material.unit;
    
    if (moveQuantityInput) {
        moveQuantityInput.value = material.moveQuantity > 0 ? material.moveQuantity : 1;
        moveQuantityInput.max = material.maxQuantity;
        moveQuantityInput.min = 0;
        moveQuantityInput.focus();
        moveQuantityInput.select();
    }
    
    // Показываем модальное окно
    showModal('quantity-modal');
}

// Показать модальное окно
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    const overlay = document.getElementById('overlay');
    if (!modal || !overlay) return;
    
    currentModal = modal;
    modal.style.display = 'block';
    overlay.style.display = 'block';
    document.body.style.overflow = 'hidden'; // Блокируем прокрутку фона
    
    // Фокус на первом инпуте
    const firstInput = modal.querySelector('input, select, textarea, button');
    if (firstInput) {
        setTimeout(() => firstInput.focus(), 100);
    }
    
    // Добавляем обработчик для закрытия по ESC
    document.addEventListener('keydown', handleModalKeydown);
}

// Закрыть текущее модальное окно
function closeCurrentModal() {
    if (currentModal) {
        closeModal(currentModal.id);
    }
}
window.closePopover = closeCurrentModal; // Привязываем к оверлею

// Закрыть модальное окно
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    const overlay = document.getElementById('overlay');
    if (!modal || !overlay) return;
    
    modal.style.display = 'none';
    overlay.style.display = 'none';
    document.body.style.overflow = ''; // Восстанавливаем прокрутку
    
    // Убираем обработчики
    document.removeEventListener('keydown', handleModalKeydown);
    
    currentModal = null;
    currentMaterialId = null;
}

// Обработчик нажатия клавиш в модальном окне
function handleModalKeydown(event) {
    if (!currentModal) return;
    
    if (event.key === 'Escape') {
        event.preventDefault();
        closeModal(currentModal.id);
    } else if (event.key === 'Enter' && !event.target.matches('textarea')) {
        // Enter в модальном окне количества
        if (currentModal.id === 'quantity-modal') {
            event.preventDefault();
            confirmQuantity();
        }
        const confirmBtn = currentModal.querySelector('.confirm-btn');
        if(confirmBtn) {
            event.preventDefault();
            confirmBtn.click();
        }
    }
}


// Изменение количества в модальном окне
function changeQuantity(delta) {
    const input = document.getElementById('move-quantity');
    if (!input) return;
    
    const currentValue = parseFloat(input.value) || 0;
    // Для дробных чисел
    const step = input.unit === 'шт' || input.unit === 'лист' || input.unit === 'комп' ? 1 : 0.1;
    const newValue = parseFloat((currentValue + delta * step).toFixed(2));
    
    input.value = newValue;
    validateModalQuantity();
}

// Установка максимального количества
function setMaxQuantity() {
    const input = document.getElementById('move-quantity');
    if (!input) return;
    
    input.value = input.max || 0;
    validateModalQuantity();
}

// Установка половины от максимального количества
function setHalfQuantity() {
    const input = document.getElementById('move-quantity');
    if (!input) return;
    
    const maxValue = parseFloat(input.max) || 0;
    input.value = Math.round((maxValue / 2) * 10) / 10; // Округляем до 1 знака
    validateModalQuantity();
}

// Валидация количества в модальном окне
function validateModalQuantity() {
    const input = document.getElementById('move-quantity');
    if (!input || !currentMaterialId) return;
    
    const material = getCurrentMaterial(currentMaterialId);
    if (!material) return;
    
    let value = parseFloat(input.value) || 0;
    let isValid = true;
    
    if (value < 0) {
        value = 0;
        isValid = false;
        showModalMessage('Количество не может быть отрицательным', 'warning');
    } else if (value > material.maxQuantity) {
        value = material.maxQuantity;
        isValid = false;
        showModalMessage(`Количество превышает остаток (${material.maxQuantity} ${material.unit})`, 'warning');
    }
    
    input.value = value;
    return isValid;
}

// Подтверждение количества
function confirmQuantity() {
    if (!currentMaterialId) return;
    
    const input = document.getElementById('move-quantity');
    if (!input) return;
    
    if (!validateModalQuantity()) return;
    
    const quantity = parseFloat(input.value) || 0;
    
    // Обновляем количество и статус выбора
    updateMaterialInLists(currentMaterialId, {
        selected: quantity > 0,
        moveQuantity: quantity
    });
    
    // Обновляем таблицу
    if(window.tableModule) {
        window.tableModule.updateTable();
    }
    
    // Закрываем модальное окно
    closeModal('quantity-modal');
    
    // Показываем уведомление
    const material = getCurrentMaterial(currentMaterialId);
    if (material) {
        if (quantity === 0) {
            showNotification(`${material.name} убран из перемещения`, 'info');
        } else {
            showNotification(`Для "${material.name}" установлено ${quantity} ${material.unit}`, 'success');
        }
    }
}

// Показать сообщение в модальном окне
function showModalMessage(message, type = 'info') {
    if (!currentModal) return;
    
    const modalBody = currentModal.querySelector('.modal-body');
    if(!modalBody) return;

    // Удаляем предыдущие сообщения
    const existingMessages = modalBody.querySelector('.modal-message');
    if (existingMessages) existingMessages.remove();
    
    // Создаем новое сообщение
    const messageDiv = document.createElement('div');
    messageDiv.className = `modal-message modal-message-${type}`;
    messageDiv.innerHTML = message;
    
    // Стили
    Object.assign(messageDiv.style, {
        margin: '1rem 0 0 0',
        padding: '0.75rem',
        borderRadius: '6px',
        fontSize: '0.9rem',
        background: type === 'warning' ? '#fef3c7' : '#e0f2fe',
        color: type === 'warning' ? '#92400e' : '#0369a1',
        border: `1px solid ${type === 'warning' ? '#fBBF24' : '#38bdf8'}`,
    });
    
    modalBody.appendChild(messageDiv);
    
    // Автоматически убираем через 3 секунды
    setTimeout(() => messageDiv.remove(), 3000);
}

// Модальное окно подтверждения
function showConfirmModal(title, message, onConfirm, onCancel = null) {
    // Удаляем старое окно, если есть
    const oldModal = document.getElementById('confirm-modal');
    if (oldModal) oldModal.remove();

    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'confirm-modal';
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 450px;">
            <div class="modal-header">
                <h3>${title}</h3>
            </div>
            <div class="modal-body">
                <p>${message}</p>
            </div>
            <div class="modal-footer">
                <button class="btn secondary cancel-btn">Отмена</button>
                <button class="btn primary confirm-btn">Да, уверен</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Обработчики кнопок
    const confirmBtn = modal.querySelector('.confirm-btn');
    const cancelBtn = modal.querySelector('.cancel-btn');
    
    const closeModalHandler = () => {
        closeModal('confirm-modal');
        setTimeout(() => modal.remove(), 300);
    };

    confirmBtn.onclick = () => {
        closeModalHandler();
        if (onConfirm) onConfirm();
    };
    
    cancelBtn.onclick = () => {
        closeModalHandler();
        if (onCancel) onCancel();
    };
    
    // Показываем модальное окно
    showModal('confirm-modal');
    
    return modal;
}


// Показать уведомление (toast)
function showNotification(message, type = 'info', duration = 4000) {
    // Создаем контейнер для уведомлений если его нет
    let container = document.getElementById('notifications-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'notifications-container';
        Object.assign(container.style, {
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            zIndex: '2000',
            maxWidth: '350px',
            width: 'calc(100% - 40px)'
        });
        document.body.appendChild(container);
    }
    
    // Создаем уведомление
    const notification = document.createElement('div');
    
    const colors = {
        success: { bg: '#dcfce7', border: '#4ade80', text: '#166534' },
        warning: { bg: '#fef9c3', border: '#facc15', text: '#854d0e' },
        error: { bg: '#fee2e2', border: '#f87171', text: '#991b1b' },
        info: { bg: '#e0f2fe', border: '#7dd3fc', text: '#075985' }
    };
    
    const color = colors[type] || colors.info;
    
     Object.assign(notification.style, {
        background: color.bg,
        color: color.text,
        borderLeft: `5px solid ${color.border}`,
        borderRadius: '8px',
        padding: '1rem',
        marginBottom: '0.75rem',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        animation: 'slideInUp 0.3s ease-out',
        cursor: 'pointer',
        fontSize: '0.9rem',
        lineHeight: '1.4',
        wordWrap: 'break-word'
    });
    
    notification.innerHTML = message;
    
    // Добавляем в контейнер
    container.prepend(notification);
    
    // Обработчик клика для закрытия
    notification.onclick = () => removeNotification(notification);
    
    // Автоматическое удаление
    setTimeout(() => removeNotification(notification), duration);
}

// Удаление уведомления
function removeNotification(notification) {
    if (!notification || !notification.parentNode) return;
    
    notification.style.animation = 'slideOutDown 0.3s ease-in';
    setTimeout(() => notification.remove(), 300);
}

// CSS анимации для уведомлений
function addNotificationStyles() {
    if (document.getElementById('notification-styles')) return;
    
    const style = document.createElement('style');
    style.id = 'notification-styles';
    style.textContent = `
        @keyframes slideInUp {
            from { transform: translateY(100%); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
        @keyframes slideOutDown {
            from { transform: translateY(0); opacity: 1; }
            to { transform: translateY(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}

// Экспорт функций
if (typeof window !== 'undefined') {
    window.popupsModule = {
        initializePopups,
        openQuantityModal,
        showModal,
        closeModal,
        changeQuantity,
        setMaxQuantity,
        setHalfQuantity,
        confirmQuantity,
        showConfirmModal,
        showNotification,
    };
}