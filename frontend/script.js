const API = "http://127.0.0.1:5000/tasks";

let tasks = [];
let currentFilter = "All";

// DOM elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const prioritySelect = document.getElementById("prioritySelect");
const categorySelect = document.getElementById("categorySelect");
const dateInput = document.getElementById("dateInput");
const taskList = document.getElementById("taskList");
const darkToggle = document.getElementById("darkToggle");

// Dark mode toggle
darkToggle.onclick = () => {
  document.body.classList.toggle("dark");
};

// Add task
taskForm.onsubmit = async (e) => {
  e.preventDefault();

  const title = taskInput.value.trim();
  const status = prioritySelect.value;
  const category = categorySelect.value;
  const deadline = dateInput.value;

  if (!title) return;

  await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title,
      status,
      category,
      deadline,
      done: false,
      deleted: false
    }),
  });

  taskForm.reset();
  loadTasks();
};

// Load tasks from backend
async function loadTasks() {
  const res = await fetch(API);
  tasks = await res.json();
  renderTasks();
}

// Render tasks
function renderTasks() {
  taskList.innerHTML = "";

  tasks
    .filter((task) => {
      if (currentFilter === "Trash") return task.deleted;
      if (currentFilter === "Finished") return task.done && !task.deleted;
      if (currentFilter === "All") return !task.deleted;
      return task.status === currentFilter && !task.deleted;
    })
    .forEach((task) => {
      const li = document.createElement("li");
      li.className = `${task.status === "High" ? "high" : ""} ${task.done ? "done" : ""}`;

      li.innerHTML = `
        <input type="checkbox" ${task.done ? "checked" : ""} onclick="toggleDone(${task.id})">
        <strong>${task.title}</strong><br>
        <small>Category: ${task.category || "-"}</small> | 
        <small>Priority: ${task.status}</small><br>
        ${task.deadline ? `<small>Date: ${task.deadline}</small>` : ""}
        ${!task.deleted ? `<button onclick="deleteTask(${task.id})">🗑</button>` : ""}
      `;

      taskList.appendChild(li);
    });
}

// Toggle done
async function toggleDone(id) {
  await fetch(`${API}/${id}`, { method: "PUT" });
  loadTasks();
}

// Soft delete
async function deleteTask(id) {
  await fetch(`${API}/${id}`, { method: "DELETE" });
  loadTasks();
}

// Filter tasks
function setFilter(f) {
  currentFilter = f;
  renderTasks();
}

// Initial load
loadTasks();

