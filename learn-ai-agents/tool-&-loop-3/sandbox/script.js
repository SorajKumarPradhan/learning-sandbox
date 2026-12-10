// DOM Elements
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoPriority = document.getElementById('todo-priority');
const todoList = document.getElementById('todo-list');
const currentDateEl = document.getElementById('current-date');
const taskCounter = document.getElementById('task-counter');
const clearCompletedBtn = document.getElementById('clear-completed-btn');
const filterBtns = document.querySelectorAll('.filter-btn');
const emptyState = document.getElementById('empty-state');

// App State
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

// Display current date
function updateDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
    const today = new Date();
    currentDateEl.textContent = today.toLocaleDateString('en-US', options);
}

// Save to LocalStorage
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Add Todo
function addTodo(e) {
    e.preventDefault();
    const text = todoInput.value.trim();
    const priority = todoPriority.value;

    if (!text) return;

    const newTodo = {
        id: Date.now(),
        text: text,
        completed: false,
        priority: priority
    };

    todos.unshift(newTodo); // Add to top of list
    saveTodos();
    renderTodos();

    todoInput.value = '';
    todoPriority.value = 'medium';
    todoInput.focus();
}

// Toggle Todo Completed State
function toggleTodo(id) {
    todos = todos.map(todo => {
        if (todo.id === id) {
            return { ...todo, completed: !todo.completed };
        }
        return todo;
    });
    saveTodos();
    renderTodos();
}

// Delete Todo
function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos();
    renderTodos();
}

// Clear Completed Todos
function clearCompleted() {
    todos = todos.filter(todo => !todo.completed);
    saveTodos();
    renderTodos();
}

// Filter Todos
function getFilteredTodos() {
    if (currentFilter === 'active') {
        return todos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        return todos.filter(todo => todo.completed);
    }
    return todos;
}

// Update Active Task Counter
function updateCounter() {
    const activeCount = todos.filter(todo => !todo.completed).length;
    taskCounter.textContent = `${activeCount} item${activeCount === 1 ? '' : 's'} left`;
}

// Render Todos to DOM
function renderTodos() {
    const filteredTodos = getFilteredTodos();
    
    todoList.innerHTML = '';

    if (filteredTodos.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <div class="todo-left">
                    <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleTodo(${todo.id})">
                    <span class="todo-text">${escapeHTML(todo.text)}</span>
                </div>
                <div class="todo-right">
                    <span class="priority-badge ${todo.priority}">${todo.priority}</span>
                    <button class="delete-btn" onclick="deleteTodo(${todo.id})" title="Delete task"><i class="fa-solid fa-trash"></i></button>
                </div>
            `;
            
            todoList.appendChild(li);
        });
    }

    updateCounter();
}

// Helper to prevent XSS
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

// Event Listeners
todoForm.addEventListener('submit', addTodo);
clearCompletedBtn.addEventListener('click', clearCompleted);

filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.getAttribute('data-filter');
        renderTodos();
    });
});

// Initial Load
updateDate();
renderTodos();
