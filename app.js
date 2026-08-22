const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');

// Load tasks from storage when the page opens
document.addEventListener('DOMContentLoaded', loadTasks);

addBtn.addEventListener('click', addTask);

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('Service Worker registered with scope:', registration.scope);
            })
            .catch(error => {
                console.error('Service Worker registration failed:', error);
            });
    });
}

function addTask() {
    const taskText = taskInput.value.trim();
    if (taskText === '') return;

    // Create the visual list item
    const li = document.createElement('li');
    li.textContent = taskText;
    taskList.appendChild(li);

    // Save to browser memory
    saveTaskToLocal(taskText);

    // Clear the input
    taskInput.value = '';
}

function saveTaskToLocal(task) {
    let tasks = [];
    // Check if there are already tasks saved
    if (localStorage.getItem('tasks')) {
        tasks = JSON.parse(localStorage.getItem('tasks'));
    }
    // Add the new task and save it back
    tasks.push(task);
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasks() {
    let tasks = [];
    if (localStorage.getItem('tasks')) {
        tasks = JSON.parse(localStorage.getItem('tasks'));
    }

    // Create a list item for every saved task
    tasks.forEach(function (task) {
        const li = document.createElement('li');
        li.textContent = task;
        taskList.appendChild(li);
    });
}