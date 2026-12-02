// My Task List - Task Tracker

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const emptyMessage = document.getElementById("emptyMessage");
const filterButtons = document.querySelectorAll(".filter");

// Load tasks saved in the browser. If there are no saved tasks, use an empty array.
let tasks = JSON.parse(localStorage.getItem("myTasks")) || [];
let currentFilter = "all";

// Add a task when the form is submitted.
taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const taskName = taskInput.value.trim();

  if (taskName === "") {
    return;
  }

  const newTask = {
    id: Date.now(),
    name: taskName,
    completed: false
  };

  tasks.push(newTask);
  saveTasks();
  showTasks();

  taskInput.value = "";
});

// Save the task array in localStorage.
function saveTasks() {
  localStorage.setItem("myTasks", JSON.stringify(tasks));
}

// Display tasks according to the selected filter.
function showTasks() {
  taskList.innerHTML = "";

  let filteredTasks = tasks;

  if (currentFilter === "pending") {
    filteredTasks = tasks.filter(function (task) {
      return task.completed === false;
    });
  } else if (currentFilter === "completed") {
    filteredTasks = tasks.filter(function (task) {
      return task.completed === true;
    });
  }

  filteredTasks.forEach(function (task) {
    const li = document.createElement("li");
    li.className = "task";

    if (task.completed) {
      li.classList.add("completed");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark task completed");

    checkbox.addEventListener("change", function () {
      toggleTask(task.id);
    });

    const taskText = document.createElement("span");
    taskText.className = "task-text";
    taskText.textContent = task.name;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.type = "button";

    deleteButton.addEventListener("click", function () {
      deleteTask(task.id);
    });

    li.appendChild(checkbox);
    li.appendChild(taskText);
    li.appendChild(deleteButton);
    taskList.appendChild(li);
  });

  // Update the task count and empty message.
  const pendingTasks = tasks.filter(function (task) {
    return task.completed === false;
  }).length;

  taskCount.textContent = pendingTasks + (pendingTasks === 1 ? " task left" : " tasks left");
  emptyMessage.style.display = filteredTasks.length === 0 ? "block" : "none";

  if (filteredTasks.length === 0 && tasks.length > 0) {
    emptyMessage.textContent = "No tasks in this category.";
  } else {
    emptyMessage.textContent = "No tasks yet. Add one above!";
  }
}

// Mark a task as completed or pending.
function toggleTask(taskId) {
  tasks = tasks.map(function (task) {
    if (task.id === taskId) {
      task.completed = !task.completed;
    }

    return task;
  });

  saveTasks();
  showTasks();
}

// Delete a task from the list.
function deleteTask(taskId) {
  tasks = tasks.filter(function (task) {
    return task.id !== taskId;
  });

  saveTasks();
  showTasks();
}

// Change the task filter when a filter button is clicked.
filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    currentFilter = button.dataset.filter;

    filterButtons.forEach(function (filterButton) {
      filterButton.classList.remove("active");
    });

    button.classList.add("active");
    showTasks();
  });
});

// Show saved tasks when the page opens.
showTasks();
