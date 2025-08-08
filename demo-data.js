// Демо данные для системы логистики

// Склады
const warehouses = {
  1: { id: 1, name: "Цех №1 - Склад материалов", workshop: "Цех №1", type: "Материалы" },
  2: { id: 2, name: "Цех №1 - Склад готовой продукции", workshop: "Цех №1", type: "Готовая продукция" },
  3: { id: 3, name: "Цех №2 - Склад материалов", workshop: "Цех №2", type: "Материалы" },
  4: { id: 4, name: "Цех №2 - Склад готовой продукции", workshop: "Цех №2", type: "Готовая продукция" },
  5: { id: 5, name: "Цех №3 - Склад материалов", workshop: "Цех №3", type: "Материалы" },
  6: { id: 6, name: "Цех №3 - Склад готовой продукции", workshop: "Цех №3", type: "Готовая продукция" },
  7: { id: 7, name: "Основной склад - Материалы", workshop: "Основной склад", type: "Материалы" }
};

// Типы материалов
const materialTypes = {
  LDSP: "ЛДСП",
  MDF: "МДФ", 
  EDGE: "Кромка",
  HARDWARE: "Фурнитура",
  GLUE: "Клей",
  PRODUCT: "Готовое изделие",
  FILM: "Пленка",
  LACQUER: "Лак"
};

// Материалы
const materials = [
  // ЛДСП
  {
      id: 1,
      name: "ЛДСП Kronospan 16мм Белый",
      type: "ЛДСП",
      unit: "лист",
      weight: 45.2, // кг за лист
      volume: 0.045, // м³ за лист
      relatedOrders: [123, 124],
      description: "Ламинированная древесно-стружечная плита белого цвета"
  },
  {
      id: 2,
      name: "ЛДСП Kronospan 18мм Дуб Сонома",
      type: "ЛДСП", 
      unit: "лист",
      weight: 51.8,
      volume: 0.051,
      relatedOrders: [125],
      description: "ЛДСП с декором под дуб"
  },
  {
      id: 3,
      name: "ЛДСП Egger 16мм Венге",
      type: "ЛДСП",
      unit: "лист", 
      weight: 44.8,
      volume: 0.044,
      relatedOrders: [123],
      description: "Премиум ЛДСП темного цвета"
  },
  {
      id: 4,
      name: "ЛДСП Swisspan 10мм Белый",
      type: "ЛДСП",
      unit: "лист",
      weight: 28.2,
      volume: 0.028,
      relatedOrders: [],
      description: "Тонкая ЛДСП для задних стенок"
  },
  
  // МДФ
  {
      id: 5,
      name: "МДФ Kronospan 16мм",
      type: "МДФ",
      unit: "лист",
      weight: 42.5,
      volume: 0.043,
      relatedOrders: [124, 125],
      description: "Стандартный МДФ для фрезеровки"
  },
  {
      id: 6,
      name: "МДФ влагостойкий 18мм",
      type: "МДФ",
      unit: "лист",
      weight: 48.1,
      volume: 0.048,
      relatedOrders: [124],
      description: "Влагостойкий МДФ для кухонь"
  },
  {
      id: 7,
      name: "МДФ фрезерованный под радиус",
      type: "МДФ",
      unit: "шт",
      weight: 2.5,
      volume: 0.008,
      relatedOrders: [125],
      description: "Готовые фрезерованные детали"
  },
  
  // Кромка
  {
      id: 8,
      name: "Кромка ПВХ 0.4мм Белая",
      type: "Кромка",
      unit: "пог.м",
      weight: 0.12,
      volume: 0.0001,
      relatedOrders: [123, 124],
      description: "Стандартная белая кромка"
  },
  {
      id: 9,
      name: "Кромка ПВХ 2мм Дуб Сонома",
      type: "Кромка", 
      unit: "пог.м",
      weight: 0.15,
      volume: 0.0002,
      relatedOrders: [125],
      description: "Толстая кромка под дерево"
  },
  {
      id: 10,
      name: "Кромка АБС 1мм Венге",
      type: "Кромка",
      unit: "пог.м", 
      weight: 0.13,
      volume: 0.00015,
      relatedOrders: [123],
      description: "Премиум кромка АБС"
  },
  
  // Фурнитура
  {
      id: 11,
      name: "Петля Blum Clip top",
      type: "Фурнитура",
      unit: "шт",
      weight: 0.25,
      volume: 0.0005,
      relatedOrders: [123, 124, 125],
      description: "Накладная петля с доводчиком"
  },
  {
      id: 12,
      name: "Направляющие Blum Tandem 500мм",
      type: "Фурнитура",
      unit: "комп",
      weight: 1.8,
      volume: 0.003,
      relatedOrders: [124, 125],
      description: "Направляющие полного выдвижения"
  },
  {
      id: 13,
      name: "Ручки мебельные 128мм Хром",
      type: "Фурнитура",
      unit: "шт",
      weight: 0.08,
      volume: 0.0002,
      relatedOrders: [123, 125],
      description: "Хромированные ручки-рейлинги"
  },
  {
      id: 14,
      name: "Доводчик для дверей Blum",
      type: "Фурнитура", 
      unit: "шт",
      weight: 0.15,
      volume: 0.0003,
      relatedOrders: [124],
      description: "Доводчик мебельных дверей"
  },
  
  // Клей и расходники
  {
      id: 15,
      name: "Клей-расплав для кромки",
      type: "Клей",
      unit: "кг",
      weight: 1.0,
      volume: 0.001,
      relatedOrders: [123, 124, 125],
      description: "Термоплавкий клей для оклейки кромкой"
  },
  {
      id: 16,
      name: "ПВА столярный Д3",
      type: "Клей",
      unit: "кг", 
      weight: 1.0,
      volume: 0.0009,
      relatedOrders: [123, 125],
      description: "Водостойкий столярный клей"
  },
  {
      id: 17,
      name: "Саморезы 4x30 фосфат",
      type: "Фурнитура",
      unit: "шт",
      weight: 0.008,
      volume: 0.00001,
      relatedOrders: [123, 124, 125],
      description: "Саморезы для крепления петель"
  },
  
  // Готовые изделия
  {
      id: 18,
      name: "Дверь распашная 600x700",
      type: "Готовое изделие",
      unit: "шт", 
      weight: 12.5,
      volume: 0.045,
      relatedOrders: [123],
      description: "Готовая мебельная дверь"
  },
  {
      id: 19,
      name: "Ящик с доводчиком 500x450",
      type: "Готовое изделие", 
      unit: "шт",
      weight: 8.2,
      volume: 0.025,
      relatedOrders: [124],
      description: "Готовый выдвижной ящик"
  },
  {
      id: 20,
      name: "Полка регулируемая 800x300",
      type: "Готовое изделие",
      unit: "шт",
      weight: 2.8,
      volume: 0.012,
      relatedOrders: [125],
      description: "Полка с регулируемой высотой"
  },
  
  // Дополнительные материалы
  {
      id: 21,
      name: "Пленка самоклеящаяся Дуб",
      type: "Пленка",
      unit: "пог.м",
      weight: 0.25,
      volume: 0.0008,
      relatedOrders: [124],
      description: "Декоративная пленка под дерево"
  },
  {
      id: 22,
      name: "Лак полиуретановый матовый",
      type: "Лак",
      unit: "л",
      weight: 1.1,
      volume: 0.001,
      relatedOrders: [125],
      description: "Защитный лак для МДФ"
  },
  {
      id: 23,
      name: "Стяжка межсекционная 200мм",
      type: "Фурнитура",
      unit: "шт",
      weight: 0.3,
      volume: 0.001,
      relatedOrders: [123, 125],
      description: "Крепеж для соединения секций"
  }
];

// Остатки на складах (warehouse_id -> material_id -> quantity)
const warehouseStock = {
  // Цех №1 - Склад материалов
  1: {
      1: 8,   // ЛДСП Белый
      2: 12,  // ЛДСП Дуб
      3: 0,   // ЛДСП Венге (нет в наличии)
      4: 25,  // ЛДСП тонкий
      5: 15,  // МДФ 16мм
      8: 450, // Кромка белая
      9: 0,   // Кромка дуб (нет)
      15: 12, // Клей-расплав
      16: 8,  // ПВА
      17: 2500 // Саморезы
  },
  
  // Цех №1 - Готовая продукция
  2: {
      18: 45, // Двери
      19: 28, // Ящики
      20: 67, // Полки
      7: 15   // МДФ фрезерованный
  },
  
  // Цех №2 - Склад материалов  
  3: {
      1: 22,  // ЛДСП Белый
      2: 5,   // ЛДСП Дуб (мало)
      3: 18,  // ЛДСП Венге
      5: 8,   // МДФ 16мм (мало)
      6: 12,  // МДФ влагостойкий
      8: 380, // Кромка белая
      9: 95,  // Кромка дуб
      10: 120, // Кромка венге
      11: 180, // Петли
      12: 65,  // Направляющие
      13: 240, // Ручки
      14: 85,  // Доводчики
      21: 85,  // Пленка
      23: 45   // Стяжки
  },
  
  // Цех №2 - Готовая продукция
  4: {
      18: 12, // Двери
      19: 0,  // Ящики (нет)
      20: 35  // Полки
  },
  
  // Цех №3 - Склад материалов
  5: {
      2: 8,   // ЛДСП Дуб (мало)
      3: 15,  // ЛДСП Венге
      6: 6,   // МДФ влагостойкий (мало)
      9: 220, // Кромка дуб
      11: 95, // Петли
      15: 18, // Клей-расплав
      22: 12  // Лак
  },
  
  // Цех №3 - Готовая продукция
  6: {
      7: 8,   // МДФ фрезерованный (мало)
      18: 22, // Двери
      20: 15  // Полки
  },
  
  // Основной склад
  7: {
      1: 85,  // ЛДСП Белый
      2: 42,  // ЛДСП Дуб  
      3: 38,  // ЛДСП Венге
      4: 95,  // ЛДСП тонкий
      5: 55,  // МДФ 16мм
      6: 35,  // МДФ влагостойкий
      8: 2500, // Кромка белая
      9: 1200, // Кромка дуб
      10: 800, // Кромка венге
      11: 500, // Петли
      12: 250, // Направляющие
      13: 380, // Ручки
      14: 180, // Доводчики
      15: 45,  // Клей-расплав
      16: 25,  // ПВА
      17: 15000, // Саморезы
      21: 180, // Пленка
      22: 35,  // Лак
      23: 125  // Стяжки
  }
};

// Заказы клиентов
const clientOrders = {
  123: {
      id: 123,
      name: "Корпусная мебель, Иванов",
      client: "Иванов С.П.",
      manager: "Иванов И.И.",
      date: "2025-08-02",
      status: "В работе",
      department: "Распил"
  },
  124: {
      id: 124,
      name: "Кухня под заказ, Петрова", 
      client: "Петрова М.А.",
      manager: "Петрова Е.В.",
      date: "2025-08-05",
      status: "Новая",
      department: "Фрезеровка"
  },
  125: {
      id: 125,
      name: "Шкаф-купе, Петров",
      client: "Петров А.Н.",
      manager: "Петров В.И.",
      date: "2025-08-06", 
      status: "Завершена",
      department: "Оклейка"
  }
};

// Сотрудники  
const employees = {
  1: { id: 1, name: "Воронин Д.В.", role: "Начальник цеха", workshop: "Цех №1" },
  2: { id: 2, name: "Соловьев П.П.", role: "Начальник цеха", workshop: "Цех №2" },
  3: { id: 3, name: "Миронова Л.А.", role: "Начальник цеха", workshop: "Цех №3" },
  4: { id: 4, name: "Сидоров И.П.", role: "Водитель", vehicle: "Газель А123БВ45" },
  5: { id: 5, name: "Козлов А.В.", role: "Водитель", vehicle: "Газель В456ГД78" }
};

// Транспорт
const vehicles = {
  1: { id: 1, model: "Газель", plate: "А123БВ45", driver: "Сидоров И.П." },
  2: { id: 2, model: "Газель", plate: "В456ГД78", driver: "Козлов А.В." }
};

// Приоритеты заявок
const priorities = [
  "Низкий",
  "Средний", 
  "Высокий",
  "Срочный"
];

// Статусы заявок на перемещение
const movementStatuses = [
  "Новая",
  "Утверждена", 
  "В работе",
  "Выполнена",
  "Отменена"
];

// Функция получения материала по ID
function getMaterialById(id) {
  return materials.find(m => m.id === id);
}

// Функция получения остатка материала на складе  
function getStock(warehouseId, materialId) {
  if (!warehouseStock[warehouseId] || !warehouseStock[warehouseId][materialId]) {
      return 0;
  }
  return warehouseStock[warehouseId][materialId];
}

// Функция получения всех материалов доступных на складе
function getAvailableMaterials(warehouseId) {
  const stock = warehouseStock[warehouseId] || {};
  return Object.keys(stock)
      .map(materialId => ({
          material: getMaterialById(parseInt(materialId)),
          stock: stock[materialId]
      }))
      .filter(item => item.material);
}

// Функция получения заказов по материалу
function getOrdersByMaterial(materialId) {
  const material = getMaterialById(materialId);
  if (!material || !material.relatedOrders) return [];
  
  return material.relatedOrders.map(orderId => clientOrders[orderId]).filter(order => order);
}

// Функция классификации уровня остатков
function getStockLevel(stock, unit) {
  if (stock === 0) return 'zero';
  if (unit === 'шт' && stock < 10) return 'low';
  if (unit === 'лист' && stock < 5) return 'low'; 
  if (unit === 'пог.м' && stock < 50) return 'low';
  if (unit === 'кг' && stock < 5) return 'low';
  if (unit === 'л' && stock < 2) return 'low';
  if (unit === 'комп' && stock < 10) return 'low';
  return 'normal';
}

// Функция генерации номера заявки
function generateMovementNumber() {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
  const timeStr = String(Math.floor(Math.random() * 999)).padStart(3, '0');
  return `ПМ-${dateStr}-${timeStr}`;
}

// Экспорт для использования в других модулях
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
      warehouses,
      materialTypes,
      materials,
      warehouseStock,
      clientOrders,
      employees,
      vehicles,
      priorities,
      movementStatuses,
      getMaterialById,
      getStock,
      getAvailableMaterials,
      getOrdersByMaterial,
      getStockLevel,
      generateMovementNumber
  };
}