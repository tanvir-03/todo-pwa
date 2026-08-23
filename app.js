// ==========================================
// UI & DATABASE LOGIC (app.js)
// ==========================================
const { collection, addDoc, deleteDoc, doc, onSnapshot, updateDoc } = window.firestoreLib;
const db = window.db;

const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');

// 1. ADD A TASK
addBtn.addEventListener('click', () => {
    const taskText = taskInput.value.trim();
    if (taskText === '') return;

    addDoc(collection(db, "tasks"), {
        text: taskText,
        completed: false,
        timestamp: new Date()
    }).catch(e => console.error("Error: ", e));

    taskInput.value = '';
});

// 2. LISTEN FOR CHANGES (Real-time Sync)
onSnapshot(collection(db, "tasks"), (snapshot) => {
    taskList.innerHTML = '';

    const tasks = [];
    snapshot.forEach(doc => tasks.push({ id: doc.id, ...doc.data() }));
    tasks.sort((a, b) => b.timestamp - a.timestamp);

    tasks.forEach(task => renderTask(task));
});

// 3. RENDER THE UI
function renderTask(task) {
    const li = document.createElement('li');
    li.className = 'task-item';

    const leftPanel = document.createElement('div');
    leftPanel.className = 'task-left-panel';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'task-content';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = !!task.completed;
    checkbox.addEventListener('change', (e) => {
        toggleTaskStatus(task.id, e.target.checked);
    });

    const textSpan = document.createElement('span');
    textSpan.className = 'task-text';
    textSpan.textContent = task.text;
    if (task.completed) {
        textSpan.classList.add('completed');
    }

    contentDiv.appendChild(checkbox);
    contentDiv.appendChild(textSpan);

    const metaSpan = document.createElement('div');
    metaSpan.className = 'task-meta';

    let dateObj = (task.timestamp && typeof task.timestamp.toDate === 'function')
        ? task.timestamp.toDate()
        : (task.timestamp ? new Date(task.timestamp) : new Date());

    metaSpan.textContent = `ID: ${task.id.slice(0, 5)}... | Added: ${dateObj.toLocaleString()}`;

    leftPanel.appendChild(contentDiv);
    leftPanel.appendChild(metaSpan);

    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'task-actions';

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
        // 1. Show a confirmation popup
        const isConfirmed = confirm(`Are you sure you want to delete "${task.text}"?`);

        // 2. Only delete if the user clicks "OK"
        if (isConfirmed) {
            deleteDoc(doc(db, "tasks", task.id)).catch(e => {
                console.error("Error deleting document: ", e);
            });
        }
    });

    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(leftPanel);
    li.appendChild(actionsDiv);
    taskList.appendChild(li);
}

// 4. UPDATE FUNCTIONS
function toggleTaskStatus(taskId, isNowCompleted) {
    const taskRef = doc(db, "tasks", taskId);
    updateDoc(taskRef, { completed: isNowCompleted })
        .catch(e => console.error("Error updating status: ", e));
}

function editTask(taskId, currentText) {
    const newText = prompt("Edit task:", currentText);
    if (newText !== null && newText.trim() !== "" && newText !== currentText) {
        const taskRef = doc(db, "tasks", taskId);
        updateDoc(taskRef, { text: newText.trim() })
            .catch(e => console.error("Error updating text: ", e));
    }
}