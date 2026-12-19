let items = [
  "Сделать проектную работу",
  "Полить цветы",
  "Пройти туториал по Реакту",
  "Сделать фронт для своего проекта",
  "Прогуляться по улице в солнечный день",
  "Помыть посуду",
];

const storageKey = "tasks";
const listElement = document.querySelector(".to-do__list");
const formElement = document.querySelector(".to-do__form");
const inputElement = document.querySelector(".to-do__input");
const itemTemplate = document.querySelector("#to-do__item-template");

function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(storageKey);
    if (savedTasks === null) return items;

    const tasks = JSON.parse(savedTasks);
    if (Array.isArray(tasks) && tasks.every((task) => typeof task === "string")) {
      return tasks;
    }
  } catch {
    // The list remains usable when storage is disabled or contains invalid data.
  }

  return items;
}

function createItem(item) {
  const clone = itemTemplate.content.querySelector(".to-do__item").cloneNode(true);
  const textElement = clone.querySelector(".to-do__item-text");
  const deleteButton = clone.querySelector(".to-do__item-button_type_delete");
  const duplicateButton = clone.querySelector(".to-do__item-button_type_duplicate");
  const editButton = clone.querySelector(".to-do__item-button_type_edit");
  let originalText = item;

  textElement.textContent = item;

  deleteButton.addEventListener("click", () => {
    clone.remove();
    syncTasks();
  });

  duplicateButton.addEventListener("click", () => {
    const newItem = createItem(textElement.textContent);
    listElement.prepend(newItem);
    syncTasks();
  });

  editButton.addEventListener("click", () => {
    originalText = textElement.textContent;
    textElement.setAttribute("contenteditable", "true");
    textElement.focus();
  });

  textElement.addEventListener("blur", () => {
    textElement.setAttribute("contenteditable", "false");
    textElement.textContent = textElement.textContent.trim() || originalText;
    syncTasks();
  });

  textElement.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    if (event.key === "Enter" || event.key === "Escape") {
      event.preventDefault();
      if (event.key === "Escape") textElement.textContent = originalText;
      textElement.blur();
    }
  });

  return clone;
}

function getTasksFromDOM() {
  const itemsNamesElements = listElement.querySelectorAll(".to-do__item-text");
  const tasks = [];
  itemsNamesElements.forEach((element) => tasks.push(element.textContent));
  return tasks;
}

function saveTasks(tasks) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
  } catch {
    // The current changes remain visible even if storage is unavailable.
  }
}

function syncTasks() {
  items = getTasksFromDOM();
  saveTasks(items);
}

formElement.addEventListener("submit", (event) => {
  event.preventDefault();
  const task = inputElement.value.trim();
  if (!task) return;

  listElement.prepend(createItem(task));
  syncTasks();
  formElement.reset();
  inputElement.focus();
});

items = loadTasks();
items.forEach((item) => listElement.append(createItem(item)));
