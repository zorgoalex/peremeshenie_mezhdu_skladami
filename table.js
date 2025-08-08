// table.js

// Логика работы с таблицей материалов

// Инициализация таблицы
function initializeTable() {
    // НОВАЯ ЧАСТЬ: Рендерим структуру таблицы и сводки
    renderTableLayout();
  
    updateTable();
    
    // Настройка обработчиков событий для адаптивности
    window.addEventListener('resize', debounce(updateTable, 250));
  }
  
  // НОВАЯ ФУНКЦИЯ: Рендер структуры таблицы
  function renderTableLayout() {
      const tableHolder = document.getElementById('table-holder');
      if (tableHolder) {
          tableHolder.innerHTML = `
              <section class="selected-summary">
                  <h2>Выбранные позиции</h2>
                  <div class="summary-cards">
                      <div class="summary-card">
                          <span class="label">Позиций</span>
                          <span class="value" id="selected-positions">0</span>
                      </div>
                      <div class="summary-card">
                          <span class="label">Общий вес</span>
                          <span class="value" id="total-weight">0.0 кг</span>
                      </div>
                      <div class="summary-card">
                          <span class="label">Общий объем</span>
                          <span class="value" id="total-volume">0.000 м³</span>
                      </div>
                  </div>
                  <div class="selected-items-container" style="margin-top: 1rem;">
                      <div id="selected-items-list">
                           <div style="text-align: center; color: #6b7280; padding: 2rem;">
                              Выберите материалы для перемещения
                           </div>
                      </div>
                  </div>
              </section>
              <section>
                  <div class="section-header">
                      <h2>Доступные материалы на складе</h2>
                      <div class="summary">
                          <span id="total-items">Всего позиций: 0</span>
                          <span id="selected-items">Выбрано: 0</span>
                      </div>
                  </div>
                  <div class="table-container">
                      <table id="materials-table">
                          <thead>
                              <tr>
                                  <th class="select-col">
                                      <input type="checkbox" id="select-all" onchange="toggleSelectAll()">
                                  </th>
                                  <th class="material-col">Материал</th>
                                  <th class="stock-col">Остаток</th>
                                  <th class="unit-col">Ед.изм.</th>
                                  <th class="move-qty-col">К перемещению</th>
                                  <th class="order-col">Связанные заказы</th>
                                  <th class="actions-col">Действия</th>
                              </tr>
                          </thead>
                          <tbody id="materials-tbody">
                              <!-- Сюда будут добавляться строки материалов -->
                          </tbody>
                      </table>
                  </div>
              </section>
          `;
      }
  }
  
  
  // Обновление таблицы материалов
  function updateTable() {
    const tbody = document.getElementById('materials-tbody');
    if (!tbody) return;
    
    const materials = getFilteredMaterials();
    
    if (!materials.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7">
                    <div style="text-align: center; padding: 2rem; color: #6b7280;">
                        ${currentFilters.sourceWarehouse ? 
                            'Нет материалов, соответствующих выбранным фильтрам' : 
                            'Выберите склад-отправитель для просмотра доступных материалов'
                        }
                    </div>
                </td>
            </tr>
        `;
    } else {
      tbody.innerHTML = materials.map(item => createTableRow(item)).join('');
    }
    
    // Обновляем счетчики и состояние чекбокса "Выбрать все"
    updateSummary();
    updateSelectAllState();
  }
  
  // Создание строки таблицы для материала
  function createTableRow(item) {
    const stockLevel = getStockLevel(item.stock, item.unit);
    const stockClass = `stock-${stockLevel}`;
    const orders = getOrdersByMaterial(item.id);
    
    return `
        <tr class="${item.selected ? 'selected-row' : ''}" data-material-id="${item.id}" style="${item.selected ? 'background-color: #f0f9ff;' : ''}">
            <td class="select-col">
                <input type="checkbox" 
                       ${item.selected ? 'checked' : ''} 
                       onchange="toggleMaterialSelection(${item.id})"
                       ${item.stock === 0 ? 'disabled' : ''}>
            </td>
            <td class="material-col">
                <div class="material-info">
                    <div class="material-name">${item.name}</div>
                    <div class="material-type">${item.type}</div>
                </div>
            </td>
            <td class="stock-col">
                <span class="stock-value ${stockClass}">${item.stock}</span>
            </td>
            <td class="unit-col">${item.unit}</td>
            <td class="move-qty-col">
                ${item.selected ? `
                    <input type="number" 
                           class="quantity-input-small" 
                           value="${item.moveQuantity}" 
                           min="0" 
                           max="${item.maxQuantity}"
                           step="0.1"
                           oninput="updateMoveQuantity(${item.id}, this.value)"
                           onblur="validateQuantity(${item.id}, this)">
                ` : `
                    <span style="color: #9ca3af;">—</span>
                `}
            </td>
            <td class="order-col">
                <div class="order-links">
                    ${orders.length > 0 ? 
                        orders.map(order => 
                            `<a href="javascript:void(0)" class="order-link" onclick="showOrderDetails(${order.id})" title="${order.name}">
                                №${order.id}
                            </a>`
                        ).join('') 
                        : '<span style="color: #9ca3af;">—</span>'
                    }
                </div>
            </td>
            <td class="actions-col">
                <div class="action-btns">
                    ${!item.selected ? `
                        <button class="action-btn add" 
                                onclick="addMaterialToMovement(${item.id})" 
                                title="Добавить к перемещению"
                                ${item.stock === 0 ? 'disabled' : ''}>
                            +
                        </button>
                    ` : `
                        <button class="action-btn remove" 
                                onclick="removeMaterialFromMovement(${item.id})" 
                                title="Убрать из перемещения">
                            -
                        </button>
                    `}
                </div>
            </td>
        </tr>
    `;
  }
  
  // Обновление сводной информации
  function updateSummary() {
    const totalItems = document.getElementById('total-items');
    const selectedItems = document.getElementById('selected-items');
    
    const materials = getFilteredMaterials();
    const selectedMaterials = getSelectedMaterials();
    
    if (totalItems) {
        totalItems.textContent = `Всего позиций: ${materials.length}`;
    }
    
    if (selectedItems) {
        selectedItems.textContent = `Выбрано: ${selectedMaterials.length}`;
    }
    
    // Обновляем сводку выбранных позиций
    updateSelectedSummary();
    updateSelectedItemsList();
  }
  
  // Обновление сводки выбранных позиций  
  function updateSelectedSummary() {
    const selectedMaterials = getSelectedMaterials();
    
    const selectedPositions = document.getElementById('selected-positions');
    const totalWeight = document.getElementById('total-weight');
    const totalVolume = document.getElementById('total-volume');
    
    let weight = 0;
    let volume = 0;
    
    selectedMaterials.forEach(item => {
        weight += (item.weight || 0) * item.moveQuantity;
        volume += (item.volume || 0) * item.moveQuantity;
    });
    
    if (selectedPositions) {
        selectedPositions.textContent = selectedMaterials.length;
    }
    if (totalWeight) {
        totalWeight.textContent = `${weight.toFixed(1)} кг`;
    }
    if (totalVolume) {
        totalVolume.textContent = `${volume.toFixed(3)} м³`;
    }
  }
  
  // Обновление списка выбранных позиций
  function updateSelectedItemsList() {
    const container = document.getElementById('selected-items-list');
    if (!container) return;
    
    const selectedMaterials = getSelectedMaterials();
    
    if (!selectedMaterials.length) {
        container.innerHTML = `
            <div style="text-align: center; color: #6b7280; padding: 2rem;">
                Выберите материалы для перемещения
            </div>
        `;
        return;
    }
    
    container.innerHTML = selectedMaterials.map(item => `
        <div class="selected-item" data-material-id="${item.id}">
            <div class="selected-item-info">
                <div class="selected-item-name">${item.name}</div>
                <div class="selected-item-details">
                    <strong style="color:#0c4a6e;">${item.moveQuantity} ${item.unit}</strong> из ${item.stock} ${item.unit} 
                    (${item.stock > 0 ? ((item.moveQuantity / item.stock) * 100).toFixed(0) : '0'}%)
                </div>
            </div>
            <div class="selected-item-actions">
                <button class="btn small tertiary" onclick="editQuantity(${item.id})">
                    Изменить
                </button>
                <button class="btn small tertiary" onclick="removeMaterialFromMovement(${item.id})">
                    Удалить
                </button>
            </div>
        </div>
    `).join('');
  }
  
  // Переключение выбора всех материалов
  function toggleSelectAll() {
    const selectAllCheckbox = document.getElementById('select-all');
    if(!selectAllCheckbox) return;
    const isChecked = selectAllCheckbox.checked;
    
    const materials = getFilteredMaterials();
    materials.forEach(item => {
        if (item.stock > 0) { // Только доступные материалы
            updateMaterialInLists(item.id, {
                selected: isChecked,
                moveQuantity: isChecked ? 1 : 0 // По умолчанию добавляем 1
            });
        }
    });
    
    updateTable();
  }
  
  // Переключение выбора материала
  function toggleMaterialSelection(materialId) {
    const material = getCurrentMaterial(materialId);
    if (!material || material.stock === 0) return;
    
    const newSelected = !material.selected;
    let newQuantity = material.moveQuantity;
    
    if(newSelected && newQuantity === 0) {
        newQuantity = 1; // Если выбираем впервые, ставим 1
    } else if (!newSelected) {
        newQuantity = 0; // Если снимаем выбор, обнуляем
    }
  
    updateMaterialInLists(materialId, {
        selected: newSelected,
        moveQuantity: newQuantity
    });
    
    updateTable();
  }
  
  // Добавление материала к перемещению
  function addMaterialToMovement(materialId) {
    const material = getCurrentMaterial(materialId);
    if (!material || material.stock === 0) return;
    
    updateMaterialInLists(materialId, {
        selected: true,
        moveQuantity: material.moveQuantity > 0 ? material.moveQuantity : 1
    });
    openQuantityModal(materialId);
  }
  
  // Удаление материала из перемещения
  function removeMaterialFromMovement(materialId) {
    updateMaterialInLists(materialId, {
        selected: false,
        moveQuantity: 0
    });
    
    updateTable();
  }
  
  // Обновление количества для перемещения
  function updateMoveQuantity(materialId, value) {
    const material = getCurrentMaterial(materialId);
    if (!material) return;
    
    let quantity = parseFloat(value) || 0;
    
    updateMaterialInLists(materialId, {
        moveQuantity: quantity,
        selected: quantity > 0
    });
    
    updateSummary(); // Обновляем сводку в реальном времени
  }
  
  // Валидация количества при потере фокуса
  function validateQuantity(materialId, input) {
    const material = getCurrentMaterial(materialId);
    if (!material) return;
    
    let value = parseFloat(input.value) || 0;
    
    if (value < 0) {
        value = 0;
        showNotification('Количество не может быть отрицательным', 'warning');
    } else if (value > material.maxQuantity) {
        value = material.maxQuantity;
        showNotification(`Количество не может превышать остаток (${material.maxQuantity} ${material.unit})`, 'warning');
    }
    
    input.value = value;
    
    // Обновляем состояние и таблицу
    updateMaterialInLists(materialId, {
        moveQuantity: value,
        selected: value > 0
    });
  
    updateTable();
  }
  
  // Обновление состояния чекбокса "Выбрать все"
  function updateSelectAllState() {
    const selectAllCheckbox = document.getElementById('select-all');
    if (!selectAllCheckbox) return;
    
    const availableMaterials = getFilteredMaterials().filter(item => item.stock > 0);
    if (availableMaterials.length === 0) {
        selectAllCheckbox.checked = false;
        selectAllCheckbox.indeterminate = false;
        selectAllCheckbox.disabled = true;
        return;
    }
    selectAllCheckbox.disabled = false;
    
    const selectedMaterials = availableMaterials.filter(item => item.selected);
    
    if (selectedMaterials.length === 0) {
        selectAllCheckbox.checked = false;
        selectAllCheckbox.indeterminate = false;
    } else if (selectedMaterials.length === availableMaterials.length) {
        selectAllCheckbox.checked = true;
        selectAllCheckbox.indeterminate = false;
    } else {
        selectAllCheckbox.checked = false;
        selectAllCheckbox.indeterminate = true;
    }
  }
  
  // Редактирование количества через модальное окно
  function editQuantity(materialId) {
    openQuantityModal(materialId);
  }
  
  // Показ деталей заказа
  function showOrderDetails(orderId) {
    const order = clientOrders[orderId];
    if (!order) return;
    
    showNotification(`
        <div style="font-weight:bold; margin-bottom: 5px;">Заказ №${order.id}</div>
        <div><strong>Клиент:</strong> ${order.client}</div>
        <div><strong>Менеджер:</strong> ${order.manager}</div>
        <div><strong>Статус:</strong> ${order.status}</div>
    `, 'info', 5000);
  }
  
  // Экспорт функций
  if (typeof window !== 'undefined') {
    window.tableModule = {
        initializeTable,
        updateTable,
        updateSummary,
        toggleSelectAll,
        toggleMaterialSelection,
        addMaterialToMovement,
        removeMaterialFromMovement,
        updateMoveQuantity,
        validateQuantity,
        editQuantity,
        showOrderDetails
    };
  }