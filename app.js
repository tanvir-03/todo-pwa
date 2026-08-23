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
// 2. UI ELEMENTS & FIREBASE CLOUD DATABASE
// ==========================================
const { collection, addDoc, deleteDoc, doc, onSnapshot, updateDoc } = window.firestoreLib;
const db = window.db;

const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');

// 1. ADD A TASK TO CLOUD (Updated for Offline)
addBtn.addEventListener('click', () => { // <-- Removed 'async'
    const taskText = taskInput.value.trim();
    if (taskText === '') return;

    // Fire off the save command, but don't 'await' it!
    // Firebase will queue it locally and sync it later automatically.
    addDoc(collection(db, "tasks"), {
        text: taskText,
        completed: false,
        timestamp: new Date()
    }).catch(e => console.error("Error: ", e));

    // Clear the input instantly so the UI feels fast
    taskInput.value = '';
});

// 2. LISTEN FOR CHANGES (Real-time Sync)
// onSnapshot runs immediately, AND whenever data changes in the cloud
onSnapshot(collection(db, "tasks"), (snapshot) => {
    taskList.innerHTML = '';

    // Convert snapshot to array and sort by newest first
    const tasks = [];
    snapshot.forEach(doc => tasks.push({ id: doc.id, ...doc.data() }));
    tasks.sort((a, b) => b.timestamp - a.timestamp);

    tasks.forEach(task => renderTask(task));
});

// 3. RENDER THE COMPLEX UI
function renderTask(task) {
    const li = document.createElement('li');
    li.className = 'task-item';

    // The left panel holds the task content (checkbox+text) and the date below it
    const leftPanel = document.createElement('div');
    leftPanel.className = 'task-left-panel';

    // Container for the checkbox and text
    const contentDiv = document.createElement('div');
    contentDiv.className = 'task-content';

    // 1. Create the Checkbox
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox'
    checkbox.checked = !!task.completed; // Check it if task is completed
    checkbox.addEventListener('change', (e) => {
        // Trigger status update when checked/unchecked
        toggleTaskStatus(task.id, e.target.checked);
    });

    // 2. The actual task text
    const textSpan = document.createElement('span');
    textSpan.className = 'task-text';
    textSpan.textContent = task.text;
    if (task.completed) {
        textSpan.classList.add('completed'); // Adds strikethrough
    }

    contentDiv.appendChild(checkbox);
    contentDiv.appendChild(textSpan);

    // 3. The Date Bug Fix
    const metaSpan = document.createElement('div');
    metaSpan.className = 'task-meta';

    let dateObj;
    // Check if it's an old Firestore Timestamp (it will have a .toDate() function)
    if (task.timestamp && typeof task.timestamp.toDate === 'function') {
        dateObj = task.timestamp.toDate();
    }
    // Otherwise, treat it as a standard number/string
    else if (task.timestamp) {
        dateObj = new Date(task.timestamp);
    }
    // Fallback just in case a task has no timestamp
    else {
        dateObj = new Date();
    }

    metaSpan.textContent = `ID: ${task.id.slice(0, 5)}... | Added: ${dateObj.toLocaleString()}`;

    leftPanel.appendChild(contentDiv);
    leftPanel.appendChild(metaSpan);

    // Container for buttons
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'task-actions';

    // Edit Button
    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.className = 'edit-btn';
    editBtn.addEventListener('click', () => {
        editTask(task.id, task.text);
    });

    // Delete Button
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'X';
    deleteBtn.className = 'delete-btn';
    deleteBtn.addEventListener('click', () => {
        deleteDoc(doc(db, "tasks", task.id));
    });

    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(leftPanel);
    li.appendChild(actionsDiv);
    taskList.appendChild(li);
}

// 4. UPDATE FUNCTIONS

// Toggle Done/Undone
function toggleTaskStatus(taskId, isNowCompleted) {
    const taskRef = doc(db, "tasks", taskId);
    updateDoc(taskRef, {
        completed: isNowCompleted
    }).catch(e => console.error("Error updating status: ", e));
}

// Edit Text
function editTask(taskId, currentText) {
    const newText = prompt("Edit task:", currentText);

    // Only update if they typed something new and didn't hit cancel
    if (newText !== null && newText.trim() !== "" && newText !== currentText) {
        const taskRef = doc(db, "tasks", taskId);
        updateDoc(taskRef, {
            text: newText.trim()
        }).catch(e => console.error("Error updating text: ", e));
    }
}

// 5. DELETE A TASK FROM CLOUD
async function deleteTaskFromCloud(taskId) {
    try {
        // Point exactly to the document and delete it
        await deleteDoc(doc(db, "tasks", taskId));
    } catch (e) {
        console.error("Error deleting document: ", e);
    }
}


// ==========================================
// 3. PWA INSTALLATION LOGIC
// ==========================================
// Define the missing variables here!
let deferredPrompt;
const installBtn = document.getElementById('installBtn');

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