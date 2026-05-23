const STORAGE_KEY = "study-planner-items";

const form = document.querySelector("#studyForm");
const subjectInput = document.querySelector("#subjectInput");
const taskInput = document.querySelector("#taskInput");
const timeInput = document.querySelector("#timeInput");
const priorityInput = document.querySelector("#priorityInput");
const taskList = document.querySelector("#taskList");
const emptyMessage = document.querySelector("#emptyMessage");
const totalCount = document.querySelector("#totalCount");
const doneCount = document.querySelector("#doneCount");
const leftCount = document.querySelector("#leftCount");
const goalRate = document.querySelector("#goalRate");
const todayLabel = document.querySelector("#todayLabel");
const clearDoneBtn = document.querySelector("#clearDoneBtn");
const filterButtons = document.querySelectorAll(".tab");

let tasks = loadTasks();
let currentFilter = "all";

const priorityLabels = {
  high: "높음",
  normal: "보통",
  low: "낮음"
};

todayLabel.textContent = new Intl.DateTimeFormat("ko-KR", {
  month: "long",
  day: "numeric",
  weekday: "short"
}).format(new Date());

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const subject = subjectInput.value.trim();
  const title = taskInput.value.trim();

  if (!subject || !title) {
    return;
  }

  tasks.unshift({
    id: crypto.randomUUID(),
    subject,
    title,
    time: timeInput.value,
    priority: priorityInput.value,
    done: false,
    createdAt: Date.now()
  });

  saveTasks();
  render();
  form.reset();
  priorityInput.value = "normal";
  subjectInput.focus();
});

taskList.addEventListener("click", (event) => {
  const item = event.target.closest(".task-item");

  if (!item) {
    return;
  }

  const taskId = item.dataset.id;

  if (event.target.matches(".check")) {
    tasks = tasks.map((task) => {
      if (task.id !== taskId) {
        return task;
      }

      return { ...task, done: event.target.checked };
    });
  }

  if (event.target.matches(".delete-btn")) {
    tasks = tasks.filter((task) => task.id !== taskId);
  }

  saveTasks();
  render();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    render();
  });
});

clearDoneBtn.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  saveTasks();
  render();
});

function loadTasks() {
  const savedTasks = localStorage.getItem(STORAGE_KEY);

  if (!savedTasks) {
    return [];
  }

  try {
    return JSON.parse(savedTasks);
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getVisibleTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.done);
  }

  if (currentFilter === "done") {
    return tasks.filter((task) => task.done);
  }

  return tasks;
}

function render() {
  const visibleTasks = getVisibleTasks();
  const completed = tasks.filter((task) => task.done).length;
  const total = tasks.length;
  const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

  totalCount.textContent = total;
  doneCount.textContent = completed;
  leftCount.textContent = total - completed;
  goalRate.textContent = `${rate}%`;
  emptyMessage.classList.toggle("show", visibleTasks.length === 0);

  taskList.innerHTML = visibleTasks.map((task) => {
    const timeText = task.time ? task.time : "시간 미정";

    return `
      <li class="task-item ${task.done ? "done" : ""}" data-id="${task.id}">
        <input class="check" type="checkbox" ${task.done ? "checked" : ""} aria-label="완료 표시">
        <div class="task-content">
          <p class="task-title">${escapeHtml(task.title)}</p>
          <div class="meta">
            <span class="badge">${escapeHtml(task.subject)}</span>
            <span class="badge">${timeText}</span>
            <span class="badge priority-${task.priority}">중요도 ${priorityLabels[task.priority]}</span>
          </div>
        </div>
        <button class="delete-btn" type="button" aria-label="계획 삭제">×</button>
      </li>
    `;
  }).join("");
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

render();
