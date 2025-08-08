// main.js

// Основная логика приложения для заявки на перемещение материалов

// Глобальное состояние приложения
let appState = {
  movementRequest: {
      number: '',
      priority: 'Средний',
      plannedDate: '',
      sourceWarehouse: null,
      destinationWarehouse: null,
      transport: null,
      driver: null,
      comment: '',
      selectedMaterials: [],
      status: 'Новая'
  },
  isFormDirty: false,
  lastSaved: null
};

// Инициализация приложения
document.addEventListener('DOMContentLoaded', function() {
  initializeApp();
});

// Основная функция инициализации
function initializeApp() {
  console.log('Инициализация системы логистики...');
  
  // ШАГ 1: Рендерим основную разметку
  renderLayout();

  // Инициализируем модули
  if (typeof window.filtersModule !== 'undefined') {
      window.filtersModule.initializeFilters();
  }
  
  if (typeof window.tableModule !== 'undefined') {
      window.tableModule.initializeTable();
  }
  
  if (typeof window.popupsModule !== 'undefined') {
      window.popupsModule.initializePopups();
  }
  
  // Инициализируем форму
  initializeForm();
  
  // Настраиваем обработчики событий
  setupEventHandlers();
  
  // Устанавливаем значения по умолчанию
  setDefaultValues();
  
  // Инициализируем отслеживание изменений формы
  initializeFormTracking();
  
  console.log('Система успешно инициализирована');
  showNotification('Система готова к работе', 'success', 2000);
}

// НОВАЯ ФУНКЦИЯ: Генерация основной разметки
function renderLayout() {
    // Рендер шапки заявки
    const requestHeader = document.getElementById('request-header');
    if (requestHeader) {
        requestHeader.innerHTML = `
            <section>
                <div class="movement-fields">
                    <div class="field-group">
                        <label for="movement-number">Номер заявки</label>
                        <input type="text" id="movement-number" readonly>
                    </div>
                    <div class="field-group">
                        <label for="priority">Приоритет</label>
                        <select id="priority">
                            ${priorities.map(p => `<option value="${p}" ${p === 'Средний' ? 'selected' : ''}>${p}</option>`).join('')}
                        </select>
                    </div>
                    <div class="field-group">
                        <label for="planned-date">Плановая дата</label>
                        <input type="date" id="planned-date">
                    </div>
                </div>
            </section>
            <section>
                 <h2>Маршрут перемещения</h2>
                 <div class="route-fields">
                    <div class="field-group">
                        <label for="source-warehouse">Склад-отправитель</label>
                        <select id="source-warehouse">
                            <option value="">-- Выберите склад --</option>
                            ${Object.values(warehouses).map(w => `<option value="${w.id}">${w.name}</option>`).join('')}
                        </select>
                    </div>
                    <div class="arrow">→</div>
                    <div class="field-group">
                        <label for="destination-warehouse">Склад-получатель</label>
                        <select id="destination-warehouse">
                            <option value="">-- Выберите склад --</option>
                            ${Object.values(warehouses).map(w => `<option value="${w.id}">${w.name}</option>`).join('')}
                        </select>
                    </div>
                 </div>
            </section>
        `;
    }

    // Рендер кнопок действий
    const footerActions = document.getElementById('footer-actions');
    if (footerActions) {
        footerActions.innerHTML = `
             <section>
                <h2>Дополнительная информация</h2>
                <div class="additional-info">
                     <div class="field-group">
                        <label for="transport">Транспорт</label>
                        <select id="transport">
                            <option value="">-- Выберите транспорт --</option>
                            ${Object.values(vehicles).map(v => `<option value="${v.id}">${v.model} (${v.plate})</option>`).join('')}
                        </select>
                    </div>
                    <div class="field-group">
                        <label for="driver">Водитель</label>
                        <select id="driver">
                            <option value="">-- Выберите водителя --</option>
                            ${Object.values(employees).filter(e => e.role === 'Водитель').map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group full-width field-group">
                        <label for="comment">Комментарий</label>
                        <textarea id="comment" rows="3" placeholder="Добавьте комментарий к заявке..."></textarea>
                    </div>
                </div>
            </section>
            <div class="action-buttons">
                <button class="btn primary" onclick="saveMovementRequest()">
                    <span class="icon">💾</span> Создать заявку на перемещение
                </button>
                <button class="btn secondary" onclick="saveDraft()">
                    <span class="icon">📋</span> Сохранить как черновик
                </button>
                <button class="btn tertiary" onclick="clearForm()">
                    <span class="icon">🗑️</span> Очистить форму
                </button>
                 <button class="btn tertiary" onclick="printMovementRequest()">
                    <span class="icon">🖨️</span> Печать
                </button>
            </div>
            <div class="last-action">
                <span>Последнее обновление: -</span>
            </div>
        `;
    }
}


// Инициализация формы
function initializeForm() {
  // Генерируем номер заявки
  const movementNumber = generateMovementNumber();
  const numberInput = document.getElementById('movement-number');
  if (numberInput) {
      numberInput.value = movementNumber;
      appState.movementRequest.number = movementNumber;
  }
  
  // Устанавливаем завтрашнюю дату по умолчанию
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const plannedDateInput = document.getElementById('planned-date');
  if (plannedDateInput) {
      const dateStr = tomorrow.toISOString().slice(0, 10);
      plannedDateInput.value = dateStr;
      appState.movementRequest.plannedDate = dateStr;
  }
}

// Настройка обработчиков событий
function setupEventHandlers() {
  // Изменение приоритета
  const prioritySelect = document.getElementById('priority');
  if (prioritySelect) {
      prioritySelect.addEventListener('change', handlePriorityChange);
  }
  
  // Изменение плановой даты
  const plannedDateInput = document.getElementById('planned-date');
  if (plannedDateInput) {
      plannedDateInput.addEventListener('change', handlePlannedDateChange);
  }
  
  // Изменение складов
  const sourceWarehouse = document.getElementById('source-warehouse');
  if (sourceWarehouse) {
      sourceWarehouse.addEventListener('change', handleSourceWarehouseChange);
  }
  
  const destinationWarehouse = document.getElementById('destination-warehouse');
  if (destinationWarehouse) {
      destinationWarehouse.addEventListener('change', handleDestinationWarehouseChange);
  }
  
  // Изменение транспорта и водителя
  const transportSelect = document.getElementById('transport');
  if (transportSelect) {
      transportSelect.addEventListener('change', handleTransportChange);
  }
  
  const driverSelect = document.getElementById('driver');
  if (driverSelect) {
      driverSelect.addEventListener('change', handleDriverChange);
  }
  
  // Изменение комментария
  const commentTextarea = document.getElementById('comment');
  if (commentTextarea) {
      commentTextarea.addEventListener('input', handleCommentChange);
  }
  
  // Обработчик закрытия страницы
  window.addEventListener('beforeunload', handlePageUnload);
  
  // Автосохранение каждые 30 секунд
  setInterval(autoSave, 30000);
}

// Установка значений по умолчанию
function setDefaultValues() {
  // Можно добавить дополнительную логику для установки значений по умолчанию
}

// Инициализация отслеживания изменений формы
function initializeFormTracking() {
  const form = document.querySelector('.container');
  
  // Отслеживаем изменения всех input, select, textarea
  form.addEventListener('input', markFormAsDirty);
  form.addEventListener('change', markFormAsDirty);
}

// Обработчики изменений полей формы
function handlePriorityChange(event) {
  appState.movementRequest.priority = event.target.value;
  markFormAsDirty();
}

function handlePlannedDateChange(event) {
  appState.movementRequest.plannedDate = event.target.value;
  markFormAsDirty();
  
  // Валидируем дату
  const selectedDate = new Date(event.target.value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (selectedDate < today) {
      showNotification('Внимание: выбрана дата в прошлом', 'warning');
  }
}

function handleSourceWarehouseChange(event) {
  const warehouseId = parseInt(event.target.value) || null;
  appState.movementRequest.sourceWarehouse = warehouseId;
  markFormAsDirty();
  
  // Проверяем, что склад-получатель не совпадает с отправителем
  validateWarehouses();
  
  // Загружаем материалы с нового склада
  if (typeof window.filtersModule !== 'undefined') {
      window.filtersModule.loadSourceStock();
  }
}

function handleDestinationWarehouseChange(event) {
  const warehouseId = parseInt(event.target.value) || null;
  appState.movementRequest.destinationWarehouse = warehouseId;
  markFormAsDirty();
  
  // Проверяем, что склады не совпадают
  validateWarehouses();
}

function handleTransportChange(event) {
  appState.movementRequest.transport = parseInt(event.target.value) || null;
  markFormAsDirty();
  
  // Если выбран транспорт, можем предложить соответствующего водителя
  if (appState.movementRequest.transport && vehicles[appState.movementRequest.transport]) {
      const vehicle = vehicles[appState.movementRequest.transport];
      showNotification(`Рекомендуемый водитель для ${vehicle.model} ${vehicle.plate}: ${vehicle.driver}`, 'info');
  }
}

function handleDriverChange(event) {
  appState.movementRequest.driver = parseInt(event.target.value) || null;
  markFormAsDirty();
}

function handleCommentChange(event) {
  appState.movementRequest.comment = event.target.value;
  markFormAsDirty();
}

// Валидация складов
function validateWarehouses() {
  const sourceId = appState.movementRequest.sourceWarehouse;
  const destId = appState.movementRequest.destinationWarehouse;
  
  if (sourceId && destId && sourceId === destId) {
      showNotification('Склад-отправитель и склад-получатель не могут быть одинаковыми', 'error');
      
      // Сбрасываем склад-получатель
      const destSelect = document.getElementById('destination-warehouse');
      if (destSelect) {
          destSelect.value = '';
          appState.movementRequest.destinationWarehouse = null;
      }
  }
}

// Отметка формы как измененной
function markFormAsDirty() {
  appState.isFormDirty = true;
}

// Отметка формы как сохраненной
function markFormAsClean() {
  appState.isFormDirty = false;
  appState.lastSaved = new Date();
  updateLastActionInfo();
}

// Обновление информации о последнем действии
function updateLastActionInfo() {
  const lastActionElement = document.querySelector('.last-action span');
  if (lastActionElement && appState.lastSaved) {
      const timeStr = appState.lastSaved.toLocaleTimeString('ru-RU', { 
          hour: '2-digit', 
          minute: '2-digit' 
      });
      const dateStr = appState.lastSaved.toLocaleDateString('ru-RU');
      lastActionElement.textContent = `Последнее обновление: ${dateStr} ${timeStr}, Пользователь: Воронин Д.В.`;
  }
}

// Автосохранение
function autoSave() {
  if (appState.isFormDirty && hasSelectedMaterials()) {
      console.log('Автосохранение черновика...');
      saveDraft(true); // true = автосохранение
  }
}

// Создание заявки на перемещение
function saveMovementRequest() {
  // Валидация формы
  const validationErrors = validateMovementForm();
  if (validationErrors.length > 0) {
      showValidationErrors(validationErrors);
      return;
  }
  
  // Собираем данные заявки
  const movementData = collectMovementData();
  
  // Показываем подтверждение
  showConfirmModal(
      'Создание заявки на перемещение',
      `Вы уверены, что хотите создать заявку на перемещение ${movementData.selectedMaterials.length} позиций материалов?`,
      () => {
          // Подтверждено - сохраняем заявку
          performSaveMovementRequest(movementData);
      }
  );
}

// Выполнение сохранения заявки
function performSaveMovementRequest(movementData) {
  // Показываем индикатор загрузки
  showSavingIndicator();
  
  // Имитируем отправку на сервер
  setTimeout(() => {
      console.log('Заявка на перемещение создана:', movementData);
      
      // Обновляем состояние
      appState.movementRequest.status = 'Утверждена';
      markFormAsClean();
      
      hideSavingIndicator();
      
      showNotification(
          `Заявка на перемещение №${movementData.number} успешно создана!`, 
          'success',
          5000
      );
      
      // Можем перенаправить на список заявок или очистить форму
      setTimeout(() => {
          if (confirm('Перейти к списку заявок на перемещение?')) {
              goBack();
          } else {
              performClearForm(true); // тихое очищение
          }
      }, 2000);
      
  }, 1500);
}

// Сохранение как черновик
function saveDraft(isAutoSave = false) {
  const selectedMaterials = getSelectedMaterials();
  
  if (!isAutoSave && selectedMaterials.length === 0) {
      showNotification('Нет выбранных материалов для сохранения', 'warning');
      return;
  }
  
  const draftData = collectMovementData();
  draftData.status = 'Черновик';
  
  if (!isAutoSave) {
      showSavingIndicator();
  }
  
  // Имитируем сохранение черновика
  setTimeout(() => {
      console.log('Черновик сохранен:', draftData);
      
      markFormAsClean();
      
      if (!isAutoSave) {
          hideSavingIndicator();
          showNotification('Черновик успешно сохранен', 'success');
      } else {
          console.log('Автосохранение выполнено');
          showNotification('Черновик автосохранен', 'info', 1500);
      }
      
  }, isAutoSave ? 500 : 1000);
}

// Сбор данных заявки
function collectMovementData() {
  const selectedMaterials = getSelectedMaterials();
  
  return {
      number: appState.movementRequest.number,
      priority: appState.movementRequest.priority,
      plannedDate: appState.movementRequest.plannedDate,
      sourceWarehouse: appState.movementRequest.sourceWarehouse,
      destinationWarehouse: appState.movementRequest.destinationWarehouse,
      transport: appState.movementRequest.transport,
      driver: appState.movementRequest.driver,
      comment: appState.movementRequest.comment,
      selectedMaterials: selectedMaterials.map(item => ({
          materialId: item.id,
          materialName: item.name,
          quantity: item.moveQuantity,
          unit: item.unit,
          weight: (item.weight || 0) * item.moveQuantity,
          volume: (item.volume || 0) * item.moveQuantity
      })),
      totalPositions: selectedMaterials.length,
      totalWeight: selectedMaterials.reduce((sum, item) => sum + (item.weight || 0) * item.moveQuantity, 0),
      totalVolume: selectedMaterials.reduce((sum, item) => sum + (item.volume || 0) * item.moveQuantity, 0),
      createdBy: 'Воронин Д.В.',
      createdAt: new Date().toISOString(),
      status: appState.movementRequest.status
  };
}

// Валидация формы перемещения
function validateMovementForm() {
  const errors = [];
  
  // Проверка обязательных полей
  if (!appState.movementRequest.sourceWarehouse) {
      errors.push('Не выбран склад-отправитель');
  }
  
  if (!appState.movementRequest.destinationWarehouse) {
      errors.push('Не выбран склад-получатель');
  }
  
  if (appState.movementRequest.sourceWarehouse && appState.movementRequest.sourceWarehouse === appState.movementRequest.destinationWarehouse) {
      errors.push('Склад-отправитель и склад-получатель не могут быть одинаковыми');
  }
  
  if (!appState.movementRequest.plannedDate) {
      errors.push('Не указана плановая дата перемещения');
  }
  
  // Проверка выбранных материалов
  const selectedMaterials = getSelectedMaterials();
  if (selectedMaterials.length === 0) {
      errors.push('Не выбраны материалы для перемещения');
  }
  
  // Проверка корректности количеств
  selectedMaterials.forEach(item => {
      if (item.moveQuantity <= 0) {
          errors.push(`Некорректное количество для материала "${item.name}"`);
      }
      if (item.moveQuantity > item.stock) {
          errors.push(`Количество "${item.name}" превышает остаток на складе`);
      }
  });
  
  // Проверка плановой даты
  const plannedDate = new Date(appState.movementRequest.plannedDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (plannedDate < today) {
      errors.push('Плановая дата не может быть в прошлом');
  }
  
  return errors;
}

// Показ ошибок валидации
function showValidationErrors(errors) {
  const errorMessage = errors.length === 1 
      ? errors[0] 
      : `Обнаружены следующие ошибки:\n<ul>${errors.map((err) => `<li>${err}</li>`).join('')}</ul>`;
  
  showNotification(errorMessage, 'error', 8000);
}

// Очистка формы
function clearForm() {
  showConfirmModal(
      'Очистка формы',
      'Вы уверены, что хотите очистить форму? Все несохраненные данные будут потеряны.',
      () => {
          performClearForm();
      }
  );
}

// Выполнение очистки формы
function performClearForm(silent = false) {
  // Очищаем состояние приложения
  appState.movementRequest = {
      number: generateMovementNumber(),
      priority: 'Средний',
      plannedDate: '',
      sourceWarehouse: null,
      destinationWarehouse: null,
      transport: null,
      driver: null,
      comment: '',
      selectedMaterials: [],
      status: 'Новая'
  };
  
  // Очищаем поля формы
  const numberInput = document.getElementById('movement-number');
  if (numberInput) numberInput.value = appState.movementRequest.number;
  
  const prioritySelect = document.getElementById('priority');
  if (prioritySelect) prioritySelect.value = 'Средний';
  
  const plannedDateInput = document.getElementById('planned-date');
  if (plannedDateInput) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = tomorrow.toISOString().slice(0, 10);
      plannedDateInput.value = dateStr;
      appState.movementRequest.plannedDate = dateStr;
  }
  
  const sourceWarehouse = document.getElementById('source-warehouse');
  if (sourceWarehouse) sourceWarehouse.value = '';
  
  const destinationWarehouse = document.getElementById('destination-warehouse');
  if (destinationWarehouse) destinationWarehouse.value = '';
  
  const transportSelect = document.getElementById('transport');
  if (transportSelect) transportSelect.value = '';
  
  const driverSelect = document.getElementById('driver');
  if (driverSelect) driverSelect.value = '';
  
  const commentTextarea = document.getElementById('comment');
  if (commentTextarea) commentTextarea.value = '';
  
  // Очищаем фильтры и таблицу
  if (typeof window.filtersModule !== 'undefined') {
      window.filtersModule.clearFilters();
      window.filtersModule.loadSourceStock(); // это обновит таблицу на пустое состояние
  }
  
  markFormAsClean();
  
  if (!silent) {
    showNotification('Форма очищена', 'info');
  }
}

// Возврат к списку заявок
function goBack() {
  if (appState.isFormDirty) {
      showConfirmModal(
          'Несохраненные изменения',
          'У вас есть несохраненные изменения. Вы хотите сохранить их перед выходом?',
          () => {
              saveDraft();
              setTimeout(() => navigateToList(), 1000);
          },
          () => {
              navigateToList();
          }
      );
  } else {
      navigateToList();
  }
}

// Переход к списку заявок
function navigateToList() {
  // В реальном приложении здесь был бы переход на другую страницу
  showNotification('Переход к списку заявок на перемещение...', 'info');
  
  // Имитируем переход
  setTimeout(() => {
      console.log('Переход к списку заявок');
      // window.location.href = '/movement-requests';
  }, 1000);
}

// Показ индикатора сохранения
function showSavingIndicator() {
  const saveBtn = document.querySelector('.btn.primary');
  if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.innerHTML = '<span class="spinner" style="display:inline-block; animation: spin 1s linear infinite;">⟳</span> Сохранение...';
      saveBtn.style.opacity = '0.7';
  }
  const style = document.createElement('style');
  style.innerHTML = `@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`;
  document.head.appendChild(style);
}

// Скрытие индикатора сохранения
function hideSavingIndicator() {
  const saveBtn = document.querySelector('.btn.primary');
  if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.innerHTML = '<span class="icon">💾</span> Создать заявку на перемещение';
      saveBtn.style.opacity = '1';
  }
}

// Обработчик закрытия страницы
function handlePageUnload(event) {
  if (appState.isFormDirty) {
      event.preventDefault();
      event.returnValue = 'У вас есть несохраненные изменения. Вы уверены, что хотите покинуть страницу?';
  }
}

// Переключение мобильного меню
function toggleMobileMenu() {
  // Логика для мобильного меню (если потребуется)
  console.log('Переключение мобильного меню');
}


// Функции для экспорта/импорта (для будущего использования)
function exportMovementRequest() {
  const movementData = collectMovementData();
  const dataStr = JSON.stringify(movementData, null, 2);
  const dataBlob = new Blob([dataStr], {type: 'application/json'});
  
  const link = document.createElement('a');
  link.href = URL.createObjectURL(dataBlob);
  link.download = `movement-request-${movementData.number}.json`;
  link.click();
  
  showNotification('Заявка экспортирована в файл', 'success');
}

function importMovementRequest(file) {
  // Логика импорта заявки из файла
  console.log('Импорт заявки из файла:', file.name);
  showNotification('Функция импорта будет реализована позже', 'info');
}

// Функции печати
function printMovementRequest() {
  const movementData = collectMovementData();
  
  if (movementData.selectedMaterials.length === 0) {
      showNotification('Нет данных для печати', 'warning');
      return;
  }
  
  // Создаем окно для печати
  const printWindow = window.open('', '_blank');
  const printContent = generatePrintContent(movementData);
  
  printWindow.document.write(printContent);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => { printWindow.print(); }, 500); // Таймаут для загрузки стилей
  
  showNotification('Документ отправлен на печать', 'success');
}

// Генерация содержимого для печати
function generatePrintContent(movementData) {
  const sourceWarehouse = warehouses[movementData.sourceWarehouse];
  const destWarehouse = warehouses[movementData.destinationWarehouse];
  
  return `
      <!DOCTYPE html>
      <html lang="ru">
      <head>
          <title>Заявка на перемещение №${movementData.number}</title>
          <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .info { margin-bottom: 20px; }
              table { width: 100%; border-collapse: collapse; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
              .totals { margin-top: 20px; text-align: right; }
              .footer { margin-top: 50px; }
              @media print { .no-print { display: none; } }
          </style>
      </head>
      <body>
          <div class="header">
              <h1>Заявка на перемещение материалов №${movementData.number}</h1>
              <p>Дата создания: ${new Date(movementData.createdAt).toLocaleDateString('ru-RU')}</p>
          </div>
          
          <div class="info">
              <p><strong>Приоритет:</strong> ${movementData.priority}</p>
              <p><strong>Плановая дата:</strong> ${new Date(movementData.plannedDate).toLocaleDateString('ru-RU')}</p>
              <p><strong>Склад-отправитель:</strong> ${sourceWarehouse?.name || 'Не указан'}</p>
              <p><strong>Склад-получатель:</strong> ${destWarehouse?.name || 'Не указан'}</p>
              <p><strong>Комментарий:</strong> ${movementData.comment || 'Нет'}</p>
          </div>
          
          <h3>Материалы к перемещению:</h3>
          <table>
              <thead>
                  <tr>
                      <th>№</th>
                      <th>Наименование</th>
                      <th style="text-align:right;">Кол-во</th>
                      <th>Ед.</th>
                      <th style="text-align:right;">Вес (кг)</th>
                      <th style="text-align:right;">Объем (м³)</th>
                  </tr>
              </thead>
              <tbody>
                  ${movementData.selectedMaterials.map((item, index) => `
                      <tr>
                          <td>${index + 1}</td>
                          <td>${item.materialName}</td>
                          <td style="text-align:right;">${item.quantity}</td>
                          <td>${item.unit}</td>
                          <td style="text-align:right;">${item.weight.toFixed(2)}</td>
                          <td style="text-align:right;">${item.volume.toFixed(3)}</td>
                      </tr>
                  `).join('')}
              </tbody>
          </table>
          
          <div class="totals">
              <p><strong>Итого позиций:</strong> ${movementData.totalPositions}</p>
              <p><strong>Общий вес:</strong> ${movementData.totalWeight.toFixed(1)} кг</p>
              <p><strong>Общий объем:</strong> ${movementData.totalVolume.toFixed(3)} м³</p>
          </div>
          
          <div class="footer">
              <p>Создал: _________________ ${movementData.createdBy}</p>
              <p style="margin-top:20px;">Получил: _________________</p>
          </div>
      </body>
      </html>
  `;
}

// Экспорт основных функций для глобального использования
if (typeof window !== 'undefined') {
  // Основные функции приложения
  window.saveMovementRequest = saveMovementRequest;
  window.saveDraft = saveDraft;
  window.clearForm = clearForm;
  window.goBack = goBack;
  window.toggleMobileMenu = toggleMobileMenu;
  
  // Функции модулей, чтобы избежать ошибок "is not defined"
  window.loadSourceStock = () => window.filtersModule?.loadSourceStock();
  window.clearFilters = () => window.filtersModule?.clearFilters();
  window.refreshStock = () => window.filtersModule?.refreshStock();
  
  window.updateTable = () => window.tableModule?.updateTable();
  window.updateSummary = () => window.tableModule?.updateSummary();
  window.toggleSelectAll = () => window.tableModule?.toggleSelectAll();
  window.toggleMaterialSelection = (id) => window.tableModule?.toggleMaterialSelection(id);
  window.addMaterialToMovement = (id) => window.tableModule?.addMaterialToMovement(id);
  window.removeMaterialFromMovement = (id) => window.tableModule?.removeMaterialFromMovement(id);
  window.updateMoveQuantity = (id, qty) => window.tableModule?.updateMoveQuantity(id, qty);
  window.validateQuantity = (id, input) => window.tableModule?.validateQuantity(id, input);
  window.editQuantity = (id) => window.tableModule?.editQuantity(id);
  window.showOrderDetails = (id) => window.tableModule?.showOrderDetails(id);
  
  window.openQuantityModal = (id) => window.popupsModule?.openQuantityModal(id);
  window.closeModal = (id) => window.popupsModule?.closeModal(id);
  window.changeQuantity = (delta) => window.popupsModule?.changeQuantity(delta);
  window.setMaxQuantity = () => window.popupsModule?.setMaxQuantity();
  window.setHalfQuantity = () => window.popupsModule?.setHalfQuantity();
  window.confirmQuantity = () => window.popupsModule?.confirmQuantity();
  window.showConfirmModal = (title, msg, onConfirm, onCancel) => 
      window.popupsModule?.showConfirmModal(title, msg, onConfirm, onCancel);
  window.showNotification = (msg, type, duration) => 
      window.popupsModule?.showNotification(msg, type, duration);
  
  // Дополнительные функции
  window.exportMovementRequest = exportMovementRequest;
  window.importMovementRequest = importMovementRequest;
  window.printMovementRequest = printMovementRequest;
  
  // Состояние приложения
  window.appState = appState;
}

console.log('main.js загружен успешно');