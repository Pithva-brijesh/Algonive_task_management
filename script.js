// Check authentication
const currentUser = localStorage.getItem('currentUser');
if (!currentUser) {
    window.location.href = 'login.html';
}

// Get user data
const users = JSON.parse(localStorage.getItem('users')) || {};
const userData = users[currentUser];

// Display user name
document.getElementById('user-name').textContent = `Hello, ${userData?.name || 'User'}!`;

// Logout functionality
document.getElementById('logout-btn').addEventListener('click', () => {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }
});

// Task management
let tasks = [];
let currentFilter = 'all';
let editingTaskId = null;

// Load tasks from localStorage
function loadTasks() {
    const userTasks = localStorage.getItem(`tasks_${currentUser}`);
    tasks = userTasks ? JSON.parse(userTasks) : [];
    renderTasks();
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem(`tasks_${currentUser}`, JSON.stringify(tasks));
}

// Add task
const taskForm = document.getElementById('task-form');
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const title = document.getElementById('task-title').value.trim();
    const description = document.getElementById('task-description').value.trim();
    const date = document.getElementById('task-date').value;
    
    if (!title || !date) {
        alert('Please fill in all required fields');
        return;
    }
    
    const newTask = {
        id: Date.now().toString(),
        title: title,
        description: description,
        dueDate: date,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.unshift(newTask);
    saveTasks();
    renderTasks();
    taskForm.reset();
});

// Render tasks
function renderTasks() {
    const tasksList = document.getElementById('tasks-list');
    const emptyState = document.getElementById('empty-state');
    
    // Filter tasks
    let filteredTasks = tasks;
    if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    } else if (currentFilter === 'incomplete') {
        filteredTasks = tasks.filter(task => !task.completed);
    }
    
    // Show/hide empty state
    if (filteredTasks.length === 0) {
        tasksList.innerHTML = '';
        emptyState.style.display = 'block';
        if (currentFilter !== 'all') {
            emptyState.querySelector('p').textContent = `No ${currentFilter} tasks found.`;
        } else {
            emptyState.querySelector('p').textContent = 'No tasks yet. Add your first task above! 🚀';
        }
        return;
    }
    
    emptyState.style.display = 'none';
    
    // Render task cards
    tasksList.innerHTML = filteredTasks.map(task => `
        <div class="task-card ${task.completed ? 'completed' : ''}" data-id="${task.id}">
            <div class="task-header">
                <div class="task-title-section">
                    <h3 class="task-title">${escapeHtml(task.title)}</h3>
                    <span class="task-date">📅 ${formatDate(task.dueDate)}</span>
                </div>
            </div>
            ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
            <div class="task-actions">
                ${task.completed 
                    ? '<button class="btn-incomplete" onclick="toggleTask(\'' + task.id + '\')">Mark Incomplete</button>'
                    : '<button class="btn-complete" onclick="toggleTask(\'' + task.id + '\')">Mark Complete</button>'
                }
                <button class="btn-edit" onclick="openEditModal('${task.id}')">Edit</button>
                <button class="btn-delete" onclick="deleteTask('${task.id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

// Toggle task completion
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

// Delete task
function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
    }
}

// Filter tasks
const filterBtns = document.querySelectorAll('.filter-btn');
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        currentFilter = btn.getAttribute('data-filter');
        
        // Update active button
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        renderTasks();
    });
});

// Edit task modal
const editModal = document.getElementById('edit-modal');
const editForm = document.getElementById('edit-task-form');
const closeModalBtn = document.querySelector('.close-modal');
const cancelEditBtn = document.querySelector('.cancel-edit');

function openEditModal(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    editingTaskId = id;
    document.getElementById('edit-task-title').value = task.title;
    document.getElementById('edit-task-description').value = task.description || '';
    document.getElementById('edit-task-date').value = task.dueDate;
    
    editModal.classList.add('show');
}

function closeEditModal() {
    editModal.classList.remove('show');
    editingTaskId = null;
    editForm.reset();
}

closeModalBtn.addEventListener('click', closeEditModal);
cancelEditBtn.addEventListener('click', closeEditModal);

// Close modal when clicking outside
editModal.addEventListener('click', (e) => {
    if (e.target === editModal) {
        closeEditModal();
    }
});

// Edit task form submit
editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const task = tasks.find(t => t.id === editingTaskId);
    if (!task) return;
    
    const title = document.getElementById('edit-task-title').value.trim();
    const description = document.getElementById('edit-task-description').value.trim();
    const date = document.getElementById('edit-task-date').value;
    
    if (!title || !date) {
        alert('Please fill in all required fields');
        return;
    }
    
    task.title = title;
    task.description = description;
    task.dueDate = date;
    
    saveTasks();
    renderTasks();
    closeEditModal();
});

// Helper functions
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Set minimum date to today
document.getElementById('task-date').min = new Date().toISOString().split('T')[0];
document.getElementById('edit-task-date').min = new Date().toISOString().split('T')[0];

// Initialize
loadTasks();
