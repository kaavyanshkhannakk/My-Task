// Task Tracker - beginner-friendly JavaScript
// Tasks are stored in the browser's localStorage so they remain after refresh.

const STORAGE_KEY = "taskflow-tasks";

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const totalCount = document.getElementById("totalCount");
const completedCount = document.getElementById("completedCount");
const pendingCount = document.getElementById("pendingCount");
const footerCount = document.getElementById("footerCount");
const clearCompletedButton = document.getElementById("clearCompleted");
const filterButtons = document.querySelectorAll(".filter-button");
const todayLabel = document.getElementById("todayLabel");

// Load saved tasks when the page starts.
let tasks = loadTasks();
let currentFilter = "all";

// Show today's date in the header.
todayLabel.textContent = new Date().toLocaleDateString("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short"
});

// Read tasks safely from localStorage.
function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    return savedTasks ? JSON.parse(savedTasks) : [];
  } catch (error) {
    console.error("Could not load saved tasks:", error);
    return [];
  }
}

// Save the latest tasks to localStorage.
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Add a new task when the form is submitted.
taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const taskName = taskInput.value.trim();
  if (taskName === "") return;

  const newTask = {
    id: Date.now(),
    text: taskName,
    completed: false
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();

  taskInput.value = "";
  taskInput.focus();
});

// Update the task list and the counters on the page.
function renderTasks() {
  taskList.innerHTML = "";

  const visibleTasks = tasks.filter(function (task) {
    if (currentFilter === "pending") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  visibleTasks.forEach(function (task) {
    const listItem = document.createElement("li");
    listItem.className = "task-item";
    if (task.completed) listItem.classList.add("completed");

    // Complete / undo button.
    const completeButton = document.createElement("button");
    completeButton.className = "task-check";
    completeButton.type = "button";
    completeButton.setAttribute("aria-label", task.completed ? "Mark task as pending" : "Mark task as completed");
    completeButton.setAttribute("aria-pressed", String(task.completed));
    completeButton.textContent = task.completed ? "✓" : "";

    completeButton.addEventListener("click", function () {
      toggleTask(task.id);
    });

    // Task text is added with textContent to avoid treating user input as HTML.
    const taskText = document.createElement("span");
    taskText.className = "task-text";
    taskText.textContent = task.text;

    // Delete button.
    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", "Delete task");
    deleteButton.title = "Delete task";
    deleteButton.textContent = "×";

    deleteButton.addEventListener("click", function () {
      deleteTask(task.id);
    });

    listItem.append(completeButton, taskText, deleteButton);
    taskList.appendChild(listItem);
  });

  // Show the empty message only when the current filter has no tasks.
  emptyState.hidden = visibleTasks.length > 0;
  if (visibleTasks.length === 0) {
    if (tasks.length === 0) {
      emptyState.querySelector("h2").textContent = "Nothing here yet";
      emptyState.querySelector("p").textContent = "Add your first task and get started.";
    } else {
      emptyState.querySelector("h2").textContent = "No matching tasks";
      emptyState.querySelector("p").textContent = "Try another filter to see your tasks.";
    }
  }

  // Update the summary numbers.
  const completedTotal = tasks.filter(function (task) {
    return task.completed;
  }).length;
  const pendingTotal = tasks.length - completedTotal;

  totalCount.textContent = tasks.length;
  completedCount.textContent = completedTotal;
  pendingCount.textContent = pendingTotal;
  footerCount.textContent = pendingTotal + (pendingTotal === 1 ? " task left" : " tasks left");

  clearCompletedButton.disabled = completedTotal === 0;
  clearCompletedButton.style.opacity = completedTotal === 0 ? "0.45" : "1";
}

// Mark a task complete or pending.
function toggleTask(taskId) {
  tasks = tasks.map(function (task) {
    if (task.id === taskId) {
      return { ...task, completed: !task.completed };
    }
    return task;
  });

  saveTasks();
  renderTasks();
}

// Delete a task by its ID.
function deleteTask(taskId) {
  tasks = tasks.filter(function (task) {
    return task.id !== taskId;
  });

  saveTasks();
  renderTasks();
}

// Change the current filter (All / Pending / Completed).
filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    currentFilter = button.dataset.filter;

    filterButtons.forEach(function (filterButton) {
      const isActive = filterButton.dataset.filter === currentFilter;
      filterButton.classList.toggle("active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });

    renderTasks();
  });
});

// Remove every completed task.
clearCompletedButton.addEventListener("click", function () {
  tasks = tasks.filter(function (task) {
    return !task.completed;
  });

  saveTasks();
  renderTasks();
});

// Render the saved tasks for the first time.
renderTasks();
