
interface Task {
  id: number;
  title: string;
  description: string;
  priority: string;
  dueDate: string;
  status: string; 
  createdAt: number;
}


let tasks: Task[] = JSON.parse(localStorage.getItem("kanban-tasks") || "[]");
let editId = 0; 

const board = document.querySelector<HTMLElement>("#board")!;
const modal = document.querySelector<HTMLDialogElement>("#modal")!;
const form = document.querySelector<HTMLFormElement>("#form")!;
const titleInput = document.querySelector<HTMLInputElement>('[name="title"]')!;
const descInput = document.querySelector<HTMLTextAreaElement>('[name="description"]')!;
const priorityInput = document.querySelector<HTMLSelectElement>('[name="priority"]')!;
const dateInput = document.querySelector<HTMLInputElement>('[name="dueDate"]')!;
const modalTitle = document.querySelector<HTMLElement>("#modal-title")!;
const submitBtn = document.querySelector<HTMLElement>("#submit")!;
const counter = document.querySelector<HTMLElement>("#counter")!;
const toast = document.querySelector<HTMLElement>("#toast")!;

function saveTasks(): void {
  localStorage.setItem("kanban-tasks", JSON.stringify(tasks));
}

function showMessage(message: string): void {
  toast.textContent = message;
  toast.classList.remove("hidden");
  setTimeout(function () {
    toast.classList.add("hidden");
  }, 2500);
}

function cleanText(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function getTimeAgo(time: number): string {
  const minutes = Math.floor((Date.now() - time) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return minutes + "m ago";
  if (minutes < 1440) return Math.floor(minutes / 60) + "h ago";
  return Math.floor(minutes / 1440) + "d ago";
}


function getPriorityBadge(priority: string): string {
  let color = "bg-amber-50 text-amber-600";
  if (priority === "low") color = "bg-blue-50 text-blue-600";
  if (priority === "high") color = "bg-red-50 text-red-600";
  return `<span class="rounded px-2 py-0.5 text-xs font-bold ${color}">● ${priority.toUpperCase()}</span>`;
}


function getDueBadge(task: Task): string {
  let text = "";
  let color = "bg-orange-50 text-orange-600";

  if (task.status === "done") {
    text = "✓ DONE";
    color = "bg-emerald-50 text-emerald-600";
  } else if (task.dueDate !== "") {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(task.dueDate + "T00:00:00");
    const days = Math.round((due.getTime() - today.getTime()) / 86400000);

    if (days < 0) {
      text = "OVERDUE";
      color = "bg-red-100 text-red-700";
    } else if (days <= 2) {
      text = "DUE SOON";
    }
  }

  if (text === "") return "";
  return `<span class="rounded px-2 py-0.5 text-xs font-bold ${color}">${text}</span>`;
}

function getMoveButtons(task: Task): string {
  let buttons = "";
  const style = "rounded-md px-3 py-1 text-xs font-bold";

  if (task.status !== "todo") {
    buttons += `<button data-action="todo" data-id="${task.id}" class="${style} bg-slate-100 text-slate-600">↺ To Do</button>`;
  }
  if (task.status !== "progress") {
    buttons += `<button data-action="progress" data-id="${task.id}" class="${style} bg-amber-100 text-amber-700">▶ Start</button>`;
  }
  if (task.status !== "done") {
    buttons += `<button data-action="done" data-id="${task.id}" class="${style} bg-emerald-100 text-emerald-700">✓ Complete</button>`;
  }
  return buttons;
}


function getCard(task: Task): string {
  let date = "";
  if (task.dueDate !== "") {
    const due = new Date(task.dueDate + "T00:00:00");
    date = "📅 " + due.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  return `
    <article class="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div class="flex justify-between text-xs text-slate-400">
        <span>#${String(task.id).padStart(3, "0")}</span>
        <span class="flex gap-3">
          <button data-action="edit" data-id="${task.id}" aria-label="Edit task">✏️</button>
          <button data-action="delete" data-id="${task.id}" aria-label="Delete task">🗑️</button>
        </span>
      </div>
      <h3 dir="auto" class="font-bold break-words ${task.status === "done" ? "line-through" : ""}">${cleanText(task.title)}</h3>
      <p dir="auto" class="text-sm text-slate-500 break-words">${cleanText(task.description)}</p>
      <div class="flex gap-2">${getPriorityBadge(task.priority)} ${getDueBadge(task)}</div>
      <p class="text-xs text-slate-400">${date} 🕒 ${getTimeAgo(task.createdAt)}</p>
      <div class="flex gap-2">${getMoveButtons(task)}</div>
    </article>`;
}

function getColumn(title: string, status: string): string {
  let cards = "";
  let count = 0;

  for (const task of tasks) {
    if (task.status === status) {
      cards += getCard(task);
      count++;
    }
  }

  if (count === 0) {
    cards = `<p class="py-12 text-center text-sm text-slate-400">📂<br />No tasks yet<br />Click + to add one</p>`;
  }

  return `
    <section class="min-h-72 rounded-2xl border border-slate-200 bg-slate-50 p-3">
      <h2 class="mb-3 font-bold">${title} <span class="text-xs text-slate-400">(${count})</span></h2>
      <div class="space-y-3">${cards}</div>
    </section>`;
}

function showTasks(): void {
  board.innerHTML =
    getColumn("📋 To Do", "todo") +
    getColumn("⏳ In Progress", "progress") +
    getColumn("✅ Completed", "done");
}


document.getElementById("add-btn")!.addEventListener("click", function () {
  editId = 0;
  form.reset();
  modalTitle.textContent = "Create New Task";
  submitBtn.textContent = "+ Add Task";
  counter.textContent = "0/500";
  modal.showModal();
});

document.querySelectorAll("[data-close]").forEach(function (button) {
  button.addEventListener("click", function () {
    modal.close();
  });
});

descInput.addEventListener("input", function () {
  counter.textContent = descInput.value.length + "/500";
});


form.addEventListener("submit", function (event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  if (title === "") return;

  if (editId === 0) {
    let newId = 1;
    for (const task of tasks) {
      if (task.id >= newId) newId = task.id + 1;
    }

    tasks.push({
      id: newId,
      title: title,
      description: descInput.value.trim(),
      priority: priorityInput.value,
      dueDate: dateInput.value,
      status: "todo",
      createdAt: Date.now(),
    });
    showMessage("Task added successfully!");
  } else {
    for (const task of tasks) {
      if (task.id === editId) {
        task.title = title;
        task.description = descInput.value.trim();
        task.priority = priorityInput.value;
        task.dueDate = dateInput.value;
      }
    }
    showMessage("Task updated successfully!");
  }

  saveTasks();
  showTasks();
  modal.close();
});


board.addEventListener("click", function (event) {
  if (!(event.target instanceof Element)) return;
const button = event.target.closest("button");
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action!;
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  if (action === "edit") {
    editId = id;
    titleInput.value = task.title;
    descInput.value = task.description;
    priorityInput.value = task.priority;
    dateInput.value = task.dueDate;
    modalTitle.textContent = "Edit Task";
    submitBtn.textContent = "Save Changes";
    counter.textContent = task.description.length + "/500";
    modal.showModal();
    return;
  }

  if (action === "delete") {
    if (!confirm("Delete this task?")) return;
    tasks = tasks.filter((t) => t.id !== id);
    showMessage("Task deleted successfully!");
  } else {
    task.status = action;
  }

  saveTasks();
  showTasks();
});

showTasks();