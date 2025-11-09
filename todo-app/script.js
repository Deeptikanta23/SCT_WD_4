// Data structures
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let lists = JSON.parse(localStorage.getItem('lists')) || [{ id: 'default', name: 'Default List' }];
let currentList = 'default';

// DOM elements
const taskForm = document.getElementById('task-form');
const taskTitle = document.getElementById('task-title');
const taskDesc = document.getElementById('task-desc');
const taskDatetime = document.getElementById('task-datetime');
const taskPriority = document.getElementById('task-priority');
const taskStatus = document.getElementById('task-status');
const taskTags = document.getElementById('task-tags');
const taskList = document.getElementById('task-list');
const searchInput = document.getElementById('search-input');
const tasksContainer = document.getElementById('tasks-container');
const listsContainer = document.getElementById('lists-container');
const addListBtn = document.getElementById('add-list-btn');

// Initialize app
function init() {
    updateListsDropdown();
    renderLists();
    renderTasks();
    searchInput.addEventListener('input', renderTasks);
}

// Add task
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newTask = {
        id: Date.now(),
        title: taskTitle.value,
        description: taskDesc.value,
        datetime: taskDatetime.value,
        priority: taskPriority.value,
        status: taskStatus.value,
        tags: taskTags.value.split(',').map(tag => tag.trim()).filter(tag => tag),
        listId: taskList.value,
        completed: false
    };
    tasks.push(newTask);
    saveData();
    renderTasks();
    taskForm.reset();
});

// Add list
addListBtn.addEventListener('click', () => {
    const listName = prompt('Enter list name:');
    if (listName) {
        const newList = {
            id: Date.now().toString(),
            name: listName
        };
        lists.push(newList);
        saveData();
        updateListsDropdown();
        renderLists();
    }
});

// Render tasks
function renderTasks() {
    tasksContainer.innerHTML = '';
    let filteredTasks = tasks.filter(task => task.listId === currentList);

    // Apply search filter
    const searchTerm = searchInput.value.toLowerCase();
    if (searchTerm) {
        filteredTasks = filteredTasks.filter(task =>
            task.title.toLowerCase().includes(searchTerm) ||
            task.description.toLowerCase().includes(searchTerm) ||
            task.tags.some(tag => tag.toLowerCase().includes(searchTerm))
        );
    }

    filteredTasks.forEach(task => {
        const taskElement = document.createElement('div');
        taskElement.className = `task-item priority-${task.priority} status-${task.status} ${task.completed ? 'completed' : ''}`;
        const tagsHtml = task.tags.map(tag => `<span class="tag">${tag}</span>`).join('');
        const statusButtons = `
            <div class="status-buttons">
                <button class="status-btn ${task.status === 'not-started' ? 'active' : ''}" onclick="changeStatus(${task.id}, 'not-started')">Not Started</button>
                <button class="status-btn ${task.status === 'working' ? 'active' : ''}" onclick="changeStatus(${task.id}, 'working')">Working</button>
                <button class="status-btn ${task.status === 'completed' ? 'active' : ''}" onclick="changeStatus(${task.id}, 'completed')">Completed</button>
            </div>
        `;
        taskElement.innerHTML = `
            <div class="task-info">
                <h3>${task.title}</h3>
                <p>${task.description}</p>
                <small>${task.datetime ? new Date(task.datetime).toLocaleString() : ''}</small>
                <div class="tags">${tagsHtml}</div>
                ${statusButtons}
            </div>
            <div class="task-actions">
                <button class="edit-btn" onclick="editTask(${task.id})">Edit</button>
                <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
                <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleComplete(${task.id})">
            </div>
        `;
        tasksContainer.appendChild(taskElement);
    });
}

// Render lists
function renderLists() {
    listsContainer.innerHTML = '';
    lists.forEach(list => {
        const listElement = document.createElement('div');
        listElement.className = 'list-item';
        listElement.innerHTML = `
            <span class="list-name" onclick="switchList('${list.id}')">${list.name}</span>
            ${list.id !== 'default' ? `<button class="delete-btn" onclick="deleteList('${list.id}')">Delete</button>` : ''}
        `;
        listsContainer.appendChild(listElement);
    });
}

// Update lists dropdown
function updateListsDropdown() {
    taskList.innerHTML = '';
    lists.forEach(list => {
        const option = document.createElement('option');
        option.value = list.id;
        option.textContent = list.name;
        taskList.appendChild(option);
    });
}

// Switch list
function switchList(listId) {
    currentList = listId;
    renderTasks();
}

// Edit task
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        taskTitle.value = task.title;
        taskDesc.value = task.description;
        taskDatetime.value = task.datetime;
        taskPriority.value = task.priority;
        taskStatus.value = task.status;
        taskTags.value = task.tags.join(', ');
        taskList.value = task.listId;
        deleteTask(id);
    }
}

// Delete task
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveData();
    renderTasks();
}

// Delete list
function deleteList(id) {
    if (confirm('Are you sure you want to delete this list and all its tasks?')) {
        lists = lists.filter(l => l.id !== id);
        tasks = tasks.filter(t => t.listId !== id);
        if (currentList === id) {
            currentList = 'default';
        }
        saveData();
        updateListsDropdown();
        renderLists();
        renderTasks();
    }
}

// Toggle complete
function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveData();
        renderTasks();
    }
}

// Change status
function changeStatus(id, newStatus) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.status = newStatus;
        saveData();
        renderTasks();
    }
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    localStorage.setItem('lists', JSON.stringify(lists));
}

// Initialize app
init();
