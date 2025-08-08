// filters.js

// Логика фильтрации материалов

// Текущие активные фильтры
let currentFilters = {
  search: '',
  materialType: '',
  stockLevel: '',
  relatedOrder: '',
  sourceWarehouse: null
};

// Отфильтрованные данные
let filteredMaterials = [];
let allAvailableMaterials = [];

// Инициализация фильтров
function initializeFilters() {
  // НОВАЯ ЧАСТЬ: Рендерим HTML для фильтров
  renderFilters();

  // Загрузка материалов для выбранного склада
  loadSourceStock();
  
  // Настройка обработчиков событий
  setupFilterEventHandlers();
}

// НОВАЯ ФУНКЦИЯ: Генерация HTML для фильтров
function renderFilters() {
    const filtersContainer = document.getElementById('main-filters');
    if (filtersContainer) {
        // Собираем уникальные типы материалов и ID заказов для выпадающих списков
        const allMaterialTypes = [...new Set(materials.map(m => m.type))];
        const allClientOrders = Object.values(clientOrders);

        filtersContainer.innerHTML = `
            <section>
                <h2>Выбор материалов</h2>
                <div class="filters-grid">
                    <div class="field-group">
                        <label for="material-search">Поиск по названию</label>
                        <input type="text" id="material-search" placeholder="Напр., ЛДСП Kronospan...">
                    </div>
                     <div class="field-group">
                        <label for="material-type-filter">Тип материала</label>
                        <select id="material-type-filter">
                            <option value="">Все типы</option>
                            ${allMaterialTypes.map(type => `<option value="${type}">${type}</option>`).join('')}
                        </select>
                    </div>
                     <div class="field-group">
                        <label for="stock-filter">Остаток на складе</label>
                        <select id="stock-filter">
                            <option value="">Все</option>
                            <option value="available">Есть в наличии</option>
                            <option value="low">Мало</option>
                            <option value="zero">Нулевые остатки</option>
                        </select>
                    </div>
                     <div class="field-group">
                        <label for="order-filter">Связанный заказ</label>
                        <select id="order-filter">
                            <option value="">Все заказы</option>
                            ${allClientOrders.map(order => `<option value="${order.id}">№${order.id} - ${order.name}</option>`).join('')}
                        </select>
                    </div>
                </div>
                <div class="filter-actions">
                    <button class="btn secondary" onclick="clearFilters()">Сбросить фильтры</button>
                    <button class="btn secondary" onclick="refreshStock()">Обновить остатки</button>
                </div>
            </section>
        `;
    }
}


// Настройка обработчиков событий для фильтров
function setupFilterEventHandlers() {
  // Поиск по материалу
  const searchInput = document.getElementById('material-search');
  if (searchInput) {
      searchInput.addEventListener('input', debounce(handleSearchFilter, 300));
  }
  
  // Фильтр по типу материала
  const typeFilter = document.getElementById('material-type-filter');
  if (typeFilter) {
      typeFilter.addEventListener('change', handleTypeFilter);
  }
  
  // Фильтр по остаткам
  const stockFilter = document.getElementById('stock-filter'); 
  if (stockFilter) {
      stockFilter.addEventListener('change', handleStockFilter);
  }
  
  // Фильтр по заказам
  const orderFilter = document.getElementById('order-filter');
  if (orderFilter) {
      orderFilter.addEventListener('change', handleOrderFilter);
  }
}

// Debounce функция для оптимизации поиска
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
      const later = () => {
          clearTimeout(timeout);
          func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
  };
}

// Загрузка материалов с выбранного склада
function loadSourceStock() {
  const sourceWarehouseSelect = document.getElementById('source-warehouse');
  if (!sourceWarehouseSelect || !sourceWarehouseSelect.value) {
      allAvailableMaterials = [];
      filteredMaterials = [];
      if (window.tableModule) {
        window.tableModule.updateTable();
      }
      return;
  }
  
  const warehouseId = parseInt(sourceWarehouseSelect.value);
  currentFilters.sourceWarehouse = warehouseId;
  
  // Получаем все доступные материалы на складе
  allAvailableMaterials = getAvailableMaterials(warehouseId).map(item => ({
      ...item.material, // Разворачиваем свойства материала
      stock: item.stock,
      selected: false,
      moveQuantity: 0,
      maxQuantity: item.stock
  }));
  
  // Применяем текущие фильтры
  applyAllFilters();
}

// Обработчик поискового фильтра
function handleSearchFilter(event) {
  currentFilters.search = event.target.value.toLowerCase().trim();
  applyAllFilters();
}

// Обработчик фильтра по типу материала
function handleTypeFilter(event) {
  currentFilters.materialType = event.target.value;
  applyAllFilters();
}

// Обработчик фильтра по остаткам
function handleStockFilter(event) {
  currentFilters.stockLevel = event.target.value;
  applyAllFilters();
}

// Обработчик фильтра по заказам  
function handleOrderFilter(event) {
  currentFilters.relatedOrder = event.target.value;
  applyAllFilters();
}

// Применение всех активных фильтров
function applyAllFilters() {
  if (!allAvailableMaterials.length) {
      filteredMaterials = [];
      if (window.tableModule) window.tableModule.updateTable();
      return;
  }
  
  filteredMaterials = allAvailableMaterials.filter(item => {
      // Фильтр по поиску (название материала)
      if (currentFilters.search && 
          !item.name.toLowerCase().includes(currentFilters.search)) {
          return false;
      }
      
      // Фильтр по типу материала
      if (currentFilters.materialType && 
          item.type !== currentFilters.materialType) {
          return false;
      }
      
      // Фильтр по уровню остатков
      if (currentFilters.stockLevel) {
          const stockLevel = getStockLevel(item.stock, item.unit);
          if (currentFilters.stockLevel === 'available' && item.stock === 0) {
              return false;
          }
          if (currentFilters.stockLevel === 'low' && stockLevel !== 'low') {
              return false;
          }
          if (currentFilters.stockLevel === 'zero' && stockLevel !== 'zero') {
              return false;
          }
      }
      
      // Фильтр по связанным заказам
      if (currentFilters.relatedOrder) {
          const orderId = parseInt(currentFilters.relatedOrder);
          if (!item.relatedOrders.includes(orderId)) {
              return false;
          }
      }
      
      return true;
  });
  
  if (window.tableModule) {
    window.tableModule.updateTable();
    window.tableModule.updateSummary();
  }
}

// Очистка всех фильтров
function clearFilters() {
  // Очищаем поля фильтров
  const searchInput = document.getElementById('material-search');
  if (searchInput) searchInput.value = '';
  
  const typeFilter = document.getElementById('material-type-filter');
  if (typeFilter) typeFilter.value = '';
  
  const stockFilter = document.getElementById('stock-filter');
  if (stockFilter) stockFilter.value = '';
  
  const orderFilter = document.getElementById('order-filter');
  if (orderFilter) orderFilter.value = '';
  
  // Сбрасываем внутренние фильтры
  currentFilters = {
      ...currentFilters,
      search: '',
      materialType: '',
      stockLevel: '',
      relatedOrder: ''
  };
  
  // Применяем пустые фильтры
  applyAllFilters();
}

// Обновление остатков (имитация)
function refreshStock() {
  // Показываем индикатор загрузки
  showLoadingIndicator();
  
  // Имитируем загрузку данных с сервера
  setTimeout(() => {
    if(currentFilters.sourceWarehouse) {
      // Генерируем случайные небольшие изменения остатков
      allAvailableMaterials.forEach(item => {
          const change = Math.floor(Math.random() * 5) - 2; // от -2 до +2
          item.stock = Math.max(0, item.stock + change);
          item.maxQuantity = item.stock;
          
          // Если количество к перемещению больше нового остатка, корректируем
          if (item.moveQuantity > item.stock) {
              item.moveQuantity = item.stock;
              if (item.stock === 0) {
                  item.selected = false;
                  item.moveQuantity = 0;
              }
          }
      });
      showNotification('Остатки обновлены', 'success');
    } else {
       showNotification('Сначала выберите склад-отправитель', 'warning');
    }
      
      // Обновляем отображение
      applyAllFilters();
      hideLoadingIndicator();
      
  }, 1000);
}

// Показать индикатор загрузки
function showLoadingIndicator() {
  const refreshBtn = document.querySelector('.filter-actions button:last-child');
  if (refreshBtn) {
      refreshBtn.disabled = true;
      refreshBtn.innerHTML = '<span class="spinner" style="display:inline-block; animation: spin 1s linear infinite;">⟳</span> Обновление...';
      refreshBtn.style.opacity = '0.6';
  }
   const style = document.createElement('style');
  style.innerHTML = `@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`;
  document.head.appendChild(style);
}

// Скрыть индикатор загрузки
function hideLoadingIndicator() {
  const refreshBtn = document.querySelector('.filter-actions button:last-child');
  if (refreshBtn) {
      refreshBtn.disabled = false;
      refreshBtn.innerHTML = 'Обновить остатки';
      refreshBtn.style.opacity = '1';
  }
}

// Получение текущих отфильтрованных материалов
function getFilteredMaterials() {
  return filteredMaterials;
}

// Получение всех доступных материалов
function getAllAvailableMaterials() {
  return allAvailableMaterials;
}

// Обновление материала в списках
function updateMaterialInLists(materialId, updates) {
  // Обновляем в основном списке
  const mainIndex = allAvailableMaterials.findIndex(item => item.id === materialId);
  if (mainIndex !== -1) {
      Object.assign(allAvailableMaterials[mainIndex], updates);
  }
  
  // Обновляем в отфильтрованном списке
  const filteredIndex = filteredMaterials.findIndex(item => item.id === materialId);
  if (filteredIndex !== -1) {
      Object.assign(filteredMaterials[filteredIndex], updates);
  }
}

// Получение материала по ID из текущих списков
function getCurrentMaterial(materialId) {
  return allAvailableMaterials.find(item => item.id === materialId);
}

// Проверка наличия выбранных материалов
function hasSelectedMaterials() {
  return allAvailableMaterials.some(item => item.selected && item.moveQuantity > 0);
}

// Получение выбранных материалов
function getSelectedMaterials() {
  return allAvailableMaterials.filter(item => item.selected && item.moveQuantity > 0);
}

// Валидация фильтров
function validateFilters() {
  const errors = [];
  
  if (!currentFilters.sourceWarehouse) {
      errors.push('Не выбран склад-отправитель');
  }
  
  const destinationWarehouse = document.getElementById('destination-warehouse');
  if (!destinationWarehouse || !destinationWarehouse.value) {
      errors.push('Не выбран склад-получатель');
  }
  
  if (currentFilters.sourceWarehouse && destinationWarehouse && 
      currentFilters.sourceWarehouse === parseInt(destinationWarehouse.value)) {
      errors.push('Склад-отправитель и склад-получатель не могут быть одинаковыми');
  }
  
  return errors;
}

// Экспорт функций
if (typeof window !== 'undefined') {
  window.filtersModule = {
      initializeFilters,
      loadSourceStock,
      clearFilters,
      refreshStock,
      applyAllFilters,
      getFilteredMaterials,
      getAllAvailableMaterials,
      updateMaterialInLists,
      getCurrentMaterial,
      hasSelectedMaterials,
      getSelectedMaterials,
      validateFilters,
      currentFilters
  };
}