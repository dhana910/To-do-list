const taskInput = document.getElementById("task-input");
const addBtn = document.getElementById("add-btn");
const categorySelect = document.getElementById("category-select");
const taskList = document.getElementById("task-list");
const filterBtns = document.querySelectorAll(".filter-btn");
const categoryFilterBtns = document.querySelectorAll(".category-filter-btn");
const clearCompletedBtn = document.getElementById("clear-completed");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";
let currentCategory = "all";

renderTasks();

// Add Task
addBtn.addEventListener("click", () => {
    const text = taskInput.value.trim();
    const category = categorySelect.value;
    if(text) {
        tasks.push({ text, completed: false, category });
        saveTasks();
        taskInput.value = "";
        renderTasks();
    }
});

// Render Tasks
function renderTasks() {
    taskList.innerHTML = "";
    let filteredTasks = tasks.filter(task => {
        let statusCheck = (currentFilter === "all") || 
                          (currentFilter === "completed" && task.completed) || 
                          (currentFilter === "pending" && !task.completed);
        let categoryCheck = currentCategory === "all" || task.category === currentCategory;
        return statusCheck && categoryCheck;
    });

    filteredTasks.forEach((task, index) => {
        const li = document.createElement("li");
        li.draggable = true;
        li.dataset.category = task.category;

        const span = document.createElement("span");
        span.textContent = task.text;
        span.classList.add("task-text");
        if(task.completed) li.classList.add("completed");

        span.addEventListener("click", () => {
            tasks[index].completed = !tasks[index].completed;
            saveTasks();
            renderTasks();
        });

        // Edit Button
        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.classList.add("edit-btn");
        editBtn.addEventListener("click", e => {
            e.stopPropagation();
            const newText = prompt("Edit task:", task.text);
            if(newText && newText.trim() !== "") {
                tasks[index].text = newText.trim();
                saveTasks();
                renderTasks();
            }
        });

        // Delete Button
        const delBtn = document.createElement("button");
        delBtn.textContent = "Delete";
        delBtn.classList.add("delete-btn");
        delBtn.addEventListener("click", e => {
            e.stopPropagation();
            tasks.splice(index,1);
            saveTasks();
            renderTasks();
        });

        li.appendChild(span);
        li.appendChild(editBtn);
        li.appendChild(delBtn);

        // Drag & Drop
        li.addEventListener("dragstart", e => e.dataTransfer.setData("text/plain", index));
        li.addEventListener("dragover", e => e.preventDefault());
        li.addEventListener("drop", e => {
            const draggedIndex = e.dataTransfer.getData("text/plain");
            const targetIndex = index;
            const temp = tasks[draggedIndex];
            tasks.splice(draggedIndex,1);
            tasks.splice(targetIndex,0,temp);
            saveTasks();
            renderTasks();
        });

        taskList.appendChild(li);
    });

    // Update active filters
    filterBtns.forEach(btn => btn.classList.remove("active"));
    document.querySelector(`.filter-btn[data-filter=${currentFilter}]`).classList.add("active");
    categoryFilterBtns.forEach(btn => btn.classList.remove("active"));
    document.querySelector(`.category-filter-btn[data-category=${currentCategory}]`).classList.add("active");
}

// Filter by status
filterBtns.forEach(btn => btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    renderTasks();
}));

// Filter by category
categoryFilterBtns.forEach(btn => btn.addEventListener("click", () => {
    currentCategory = btn.dataset.category;
    renderTasks();
}));

// Clear Completed
clearCompletedBtn.addEventListener("click", () => {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
});

// Save Tasks
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}