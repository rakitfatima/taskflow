// ==========================================
// TASKFLOW - JAVASCRIPT
// ==========================================

// ---------- DOM ELEMENTS ----------

const tasksContainer = document.getElementById("tasksContainer");
const emptyState = document.getElementById("emptyState");

const modal = document.getElementById("modal");
const openModal = document.getElementById("openModal");
const emptyAddButton = document.getElementById("emptyAddButton");
const closeModal = document.getElementById("closeModal");
const cancelModal = document.getElementById("cancelModal");

const taskForm = document.getElementById("taskForm");

const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");

const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");

const themeButton = document.getElementById("themeButton");

const allCount = document.getElementById("allCount");
const activeCount = document.getElementById("activeCount");
const completedCount = document.getElementById("completedCount");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const doneTasks = document.getElementById("doneTasks");
const completionRate = document.getElementById("completionRate");

const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const progressMessage = document.getElementById("progressMessage");

const currentDate = document.getElementById("currentDate");

const toast = document.getElementById("toast");


// ---------- DATA ----------

let tasks = JSON.parse(localStorage.getItem("taskflow_tasks")) || [];

let currentFilter = "all";


// ---------- DEFAULT TASKS ----------

if (tasks.length === 0) {

    tasks = [
        {
            id: Date.now(),
            title: "Préparer la présentation",
            description: "Préparer les slides pour la présentation du projet.",
            priority: "high",
            date: getToday(),
            completed: false
        },
        {
            id: Date.now() + 1,
            title: "Réviser JavaScript",
            description: "Revoir les concepts principaux de JavaScript.",
            priority: "medium",
            date: getTomorrow(),
            completed: false
        },
        {
            id: Date.now() + 2,
            title: "Créer le portfolio",
            description: "Finaliser la page portfolio personnelle.",
            priority: "low",
            date: getTomorrow(),
            completed: true
        }
    ];

    saveTasks();
}


// ==========================================
// INITIALISATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    displayDate();
    renderTasks();
    updateStatistics();
    loadTheme();

});


// ==========================================
// DATE
// ==========================================

function displayDate() {

    const today = new Date();

    const options = {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    };

    currentDate.textContent = today.toLocaleDateString(
        "fr-FR",
        options
    );
}


function getToday() {

    const date = new Date();

    return date.toISOString().split("T")[0];

}


function getTomorrow() {

    const date = new Date();

    date.setDate(date.getDate() + 1);

    return date.toISOString().split("T")[0];

}


// ==========================================
// LOCAL STORAGE
// ==========================================

function saveTasks() {

    localStorage.setItem(
        "taskflow_tasks",
        JSON.stringify(tasks)
    );

}


// ==========================================
// MODAL
// ==========================================

function showModal() {

    modal.classList.add("show");

    taskTitle.focus();

}


function hideModal() {

    modal.classList.remove("show");

    taskForm.reset();

}


openModal.addEventListener("click", showModal);

emptyAddButton.addEventListener("click", showModal);

closeModal.addEventListener("click", hideModal);

cancelModal.addEventListener("click", hideModal);


modal.addEventListener("click", (event) => {

    if (event.target === modal) {

        hideModal();

    }

});


// ==========================================
// ADD TASK
// ==========================================

taskForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const title = taskTitle.value.trim();

    const description = taskDescription.value.trim();

    const priority = taskPriority.value;

    const date = taskDate.value;


    if (!title) {

        showToast("Veuillez entrer un nom de tâche.");

        return;

    }


    const newTask = {

        id: Date.now(),

        title: title,

        description: description,

        priority: priority,

        date: date,

        completed: false

    };


    tasks.unshift(newTask);

    saveTasks();

    renderTasks();

    updateStatistics();

    hideModal();

    showToast("Tâche ajoutée avec succès ✓");

});


// ==========================================
// DISPLAY TASKS
// ==========================================

function renderTasks() {

    const search = searchInput.value.toLowerCase().trim();

    const selectedPriority = priorityFilter.value;


    let filteredTasks = tasks.filter((task) => {

        // Filter by status

        if (currentFilter === "active" && task.completed) {
            return false;
        }

        if (currentFilter === "completed" && !task.completed) {
            return false;
        }


        // Search

        const matchesSearch =
            task.title.toLowerCase().includes(search) ||
            task.description.toLowerCase().includes(search);


        if (!matchesSearch) {
            return false;
        }


        // Priority

        if (
            selectedPriority !== "all" &&
            task.priority !== selectedPriority
        ) {

            return false;

        }


        return true;

    });


    tasksContainer.innerHTML = "";


    if (filteredTasks.length === 0) {

        emptyState.style.display = "block";

        return;

    }


    emptyState.style.display = "none";


    filteredTasks.forEach((task) => {

        const taskElement = createTaskElement(task);

        tasksContainer.appendChild(taskElement);

    });

}


// ==========================================
// CREATE TASK ELEMENT
// ==========================================

function createTaskElement(task) {

    const article = document.createElement("article");

    article.className = "task-item";

    if (task.completed) {

        article.classList.add("completed");

    }


    const checkbox = document.createElement("button");

    checkbox.className = "task-checkbox";

    checkbox.innerHTML = task.completed ? "✓" : "";

    checkbox.addEventListener("click", () => {

        toggleTask(task.id);

    });


    const info = document.createElement("div");

    info.className = "task-info";


    const title = document.createElement("div");

    title.className = "task-title";

    title.textContent = task.title;


    const description = document.createElement("div");

    description.className = "task-description";

    description.textContent =
        task.description || "Aucune description";


    info.appendChild(title);

    info.appendChild(description);


    const meta = document.createElement("div");

    meta.className = "task-meta";


    const priority = document.createElement("span");

    priority.className =
        `priority ${task.priority}`;

    priority.textContent =
        getPriorityLabel(task.priority);


    meta.appendChild(priority);


    if (task.date) {

        const date = document.createElement("span");

        date.className = "task-date";

        date.textContent = formatDate(task.date);

        meta.appendChild(date);

    }


    const actions = document.createElement("div");

    actions.className = "task-actions";


    const editButton = document.createElement("button");

    editButton.className = "task-action";

    editButton.innerHTML = "✏️";

    editButton.title = "Modifier";

    editButton.addEventListener("click", () => {

        editTask(task.id);

    });


    const deleteButton = document.createElement("button");

    deleteButton.className = "task-action delete";

    deleteButton.innerHTML = "🗑️";

    deleteButton.title = "Supprimer";

    deleteButton.addEventListener("click", () => {

        deleteTask(task.id);

    });


    actions.appendChild(editButton);

    actions.appendChild(deleteButton);


    article.appendChild(checkbox);

    article.appendChild(info);

    article.appendChild(meta);

    article.appendChild(actions);


    return article;

}


// ==========================================
// TOGGLE TASK
// ==========================================

function toggleTask(id) {

    const task = tasks.find(
        (task) => task.id === id
    );


    if (!task) return;


    task.completed = !task.completed;


    saveTasks();

    renderTasks();

    updateStatistics();


    if (task.completed) {

        showToast("Tâche terminée 🎉");

    } else {

        showToast("Tâche remise en cours.");

    }

}


// ==========================================
// DELETE TASK
// ==========================================

function deleteTask(id) {

    const confirmed = confirm(
        "Voulez-vous vraiment supprimer cette tâche ?"
    );


    if (!confirmed) return;


    tasks = tasks.filter(
        (task) => task.id !== id
    );


    saveTasks();

    renderTasks();

    updateStatistics();

    showToast("Tâche supprimée.");

}


// ==========================================
// EDIT TASK
// ==========================================

function editTask(id) {

    const task = tasks.find(
        (task) => task.id === id
    );


    if (!task) return;


    taskTitle.value = task.title;

    taskDescription.value = task.description;

    taskPriority.value = task.priority;

    taskDate.value = task.date;


    showModal();


    taskForm.onsubmit = function(event) {

        event.preventDefault();


        task.title = taskTitle.value.trim();

        task.description =
            taskDescription.value.trim();

        task.priority =
            taskPriority.value;

        task.date =
            taskDate.value;


        saveTasks();

        renderTasks();

        updateStatistics();

        hideModal();

        showToast("Tâche modifiée ✓");


        // Restore normal submit listener

        taskForm.onsubmit = null;

    };

}


// ==========================================
// STATISTICS
// ==========================================

function updateStatistics() {

    const total = tasks.length;

    const completed =
        tasks.filter(
            (task) => task.completed
        ).length;

    const active = total - completed;


    const percentage =
        total === 0
            ? 0
            : Math.round(
                (completed / total) * 100
            );


    totalTasks.textContent = total;

    pendingTasks.textContent = active;

    doneTasks.textContent = completed;

    completionRate.textContent =
        `${percentage}%`;


    allCount.textContent = total;

    activeCount.textContent = active;

    completedCount.textContent = completed;


    progressFill.style.width =
        `${percentage}%`;

    progressText.textContent =
        `${percentage}%`;


    if (percentage === 0) {

        progressMessage.textContent =
            "Commencez votre journée !";

    } else if (percentage < 50) {

        progressMessage.textContent =
            "Continuez comme ça 💪";

    } else if (percentage < 100) {

        progressMessage.textContent =
            "Vous êtes presque arrivé ! 🚀";

    } else {

        progressMessage.textContent =
            "Toutes les tâches sont terminées 🎉";

    }

}


// ==========================================
// FILTER
// ==========================================

document.querySelectorAll(".nav-item")
    .forEach((button) => {

        button.addEventListener("click", () => {

            document
                .querySelectorAll(".nav-item")
                .forEach((item) => {

                    item.classList.remove("active");

                });


            button.classList.add("active");


            currentFilter =
                button.dataset.filter;


            renderTasks();

        });

    });


// ==========================================
// SEARCH
// ==========================================

searchInput.addEventListener(
    "input",
    renderTasks
);


priorityFilter.addEventListener(
    "change",
    renderTasks
);


// ==========================================
// PRIORITY LABEL
// ==========================================

function getPriorityLabel(priority) {

    const labels = {

        high: "Haute",

        medium: "Moyenne",

        low: "Faible"

    };


    return labels[priority] || priority;

}


// ==========================================
// DATE FORMAT
// ==========================================

function formatDate(dateString) {

    if (!dateString) return "";


    const date = new Date(
        dateString + "T00:00:00"
    );


    return date.toLocaleDateString(
        "fr-FR",
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        }
    );

}


// ==========================================
// DARK MODE
// ==========================================

themeButton.addEventListener("click", () => {

    document.body.classList.toggle("dark");


    const isDark =
        document.body.classList.contains("dark");


    localStorage.setItem(
        "taskflow_theme",
        isDark ? "dark" : "light"
    );


    themeButton.textContent =
        isDark ? "☀️" : "🌙";

});


function loadTheme() {

    const theme =
        localStorage.getItem(
            "taskflow_theme"
        );


    if (theme === "dark") {

        document.body.classList.add("dark");

        themeButton.textContent = "☀️";

    }

}


// ==========================================
// TOAST
// ==========================================

let toastTimeout;


function showToast(message) {

    clearTimeout(toastTimeout);


    toast.textContent = message;

    toast.classList.add("show");


    toastTimeout = setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}