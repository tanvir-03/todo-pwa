// ==========================================
// 1. SERVICE WORKER REGISTRATION
// ==========================================
// This tells the browser to install and use our sw.js file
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


// ==========================================
// 2. UI ELEMENTS & EVENT LISTENERS
// ==========================================
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');

addBtn.addEventListener('click', () => {
    const taskText = taskInput.value.trim();
    if (taskText === '') return;

    // Save to DB and get the new ID back so we can attach it to the delete button immediately
    const transaction = db.transaction(['tasks'], 'readwrite');
    const store = transaction.objectStore('tasks');
    const request = store.add({ text: taskText });

    request.onsuccess = function (event) {
        // event.target.result holds the new auto-incremented ID
        const newTaskId = event.target.result;

        // Render the task on the screen with its new ID
        renderTask(taskText, newTaskId);
    };

    taskInput.value = '';
});

function renderTask(taskText, taskId) {
    const li = document.createElement('li');
    li.textContent = taskText;

    // Create the delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'X';
    deleteBtn.style.marginLeft = '10px';
    deleteBtn.style.backgroundColor = 'red';

    // When clicked, call the delete function and pass the specific ID
    deleteBtn.addEventListener('click', () => {
        deleteTaskFromDB(taskId, li);
    });

    li.appendChild(deleteBtn);
    taskList.appendChild(li);
}

function deleteTaskFromDB(taskId, liElement) {
    const transaction = db.transaction(['tasks'], 'readwrite');
    const store = transaction.objectStore('tasks');

    // Delete the task using its unique ID
    const request = store.delete(taskId);

    request.onsuccess = function () {
        // If the database deletion was successful, remove it from the screen
        liElement.remove();
        console.log(`Task ${taskId} deleted successfully.`);
    };

    request.onerror = function () {
        console.error("Failed to delete task.");
    };
}


// ==========================================
// 3. INDEXED-DB LOGIC (Advanced Data Storage)
// ==========================================
let db;
// Open (or create) a database called 'TodoDatabase', version 1
const dbRequest = indexedDB.open('TodoDatabase', 1);

// This runs ONLY when the database is first created or the version number increases
dbRequest.onupgradeneeded = function (event) {
    db = event.target.result;
    // Create an "object store" (like a table) called 'tasks'
    // 'autoIncrement: true' automatically assigns a unique ID to each new task
    db.createObjectStore('tasks', { keyPath: 'id', autoIncrement: true });
};

// This runs every time the app successfully connects to the database
dbRequest.onsuccess = function (event) {
    db = event.target.result;
    loadTasks(); // Fetch existing tasks and display them
};

// Function to save a new task into the database
function saveTaskToDB(taskText) {
    const transaction = db.transaction(['tasks'], 'readwrite');
    const store = transaction.objectStore('tasks');

    // Add the task as an object
    store.add({ text: taskText });
}

// Function to pull all tasks from the database and display them
function loadTasks() {
    taskList.innerHTML = ''; // Clear the visual list first

    const transaction = db.transaction(['tasks'], 'readonly');
    const store = transaction.objectStore('tasks');
    const request = store.getAll();

    request.onsuccess = function () {
        const tasks = request.result;
        tasks.forEach(task => {
            // task.id is generated automatically by IndexedDB
            renderTask(task.text, task.id);
        });
    };
}


// ==========================================
// PWA INSTALLATION LOGIC
// ==========================================

// 1. Listen for the browser's install event
window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent the default mini-infobar from appearing on mobile
    e.preventDefault();

    // Save the event so it can be triggered later
    deferredPrompt = e;

    // Show our custom install button
    installBtn.style.display = 'block';
});

// 2. What happens when the user clicks our button
installBtn.addEventListener('click', async () => {
    if (deferredPrompt !== null) {
        // Show the actual browser install prompt
        deferredPrompt.prompt();

        // Wait for the user to respond to the prompt
        const { outcome } = await deferredPrompt.userChoice;

        if (outcome === 'accepted') {
            console.log('User accepted the install prompt');
        } else {
            console.log('User dismissed the install prompt');
        }

        // We've used the prompt, so we must clear it and hide the button
        deferredPrompt = null;
        installBtn.style.display = 'none';
    }
});

// 3. Hide the button once the app is successfully installed
window.addEventListener('appinstalled', () => {
    installBtn.style.display = 'none';
    deferredPrompt = null;
    console.log('PWA was installed');
});