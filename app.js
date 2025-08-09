// Mobile Todo App JavaScript

class TodoApp {
    constructor() {
        this.tasks = [
            {
                id: 1,
                title: "Review quarterly report",
                completed: false,
                priority: "high",
                dueDate: "2025-08-08",
                notes: "Focus on Q3 metrics and revenue growth",
                category: "Work"
            },
            {
                id: 2,
                title: "Buy groceries",
                completed: false,
                priority: "medium",
                dueDate: "2025-08-07",
                notes: "Milk, bread, eggs, vegetables",
                category: "Personal"
            },
            {
                id: 3,
                title: "Call mom",
                completed: true,
                priority: "low",
                dueDate: "2025-08-06",
                notes: "",
                category: "Personal"
            },
            {
                id: 4,
                title: "Prepare presentation",
                completed: false,
                priority: "high",
                dueDate: "2025-08-09",
                notes: "Client meeting slides for new project proposal",
                category: "Work"
            },
            {
                id: 5,
                title: "Exercise",
                completed: false,
                priority: "medium",
                dueDate: "2025-08-07",
                notes: "30 minutes cardio workout",
                category: "Health"
            }
        ];
        
        this.categories = [
            { name: "Work", color: "#4A90E2", count: 2 },
            { name: "Personal", color: "#7ED321", count: 2 },
            { name: "Health", color: "#F5A623", count: 1 },
            { name: "Shopping", color: "#D0021B", count: 0 }
        ];

        this.currentView = 'today';
        this.nextTaskId = 6;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderTasks();
        this.updateTaskCount();
        this.setTodayAsDefault();
    }

    bindEvents() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const view = e.currentTarget.dataset.view;
                this.switchView(view);
            });
        });

        // FAB
        document.getElementById('add-task-fab').addEventListener('click', () => {
            this.openAddTaskModal();
        });

        // Add task modal
        document.getElementById('close-add-modal').addEventListener('click', () => {
            this.closeAddTaskModal();
        });
        document.getElementById('cancel-add-task').addEventListener('click', () => {
            this.closeAddTaskModal();
        });
        document.querySelector('#add-task-modal .modal-backdrop').addEventListener('click', () => {
            this.closeAddTaskModal();
        });
        document.getElementById('add-task-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        // Task details modal
        document.getElementById('close-details-modal').addEventListener('click', () => {
            this.closeTaskDetailsModal();
        });
        document.getElementById('close-task-details').addEventListener('click', () => {
            this.closeTaskDetailsModal();
        });
        document.querySelector('#task-details-modal .modal-backdrop').addEventListener('click', () => {
            this.closeTaskDetailsModal();
        });
        document.getElementById('delete-task').addEventListener('click', () => {
            this.deleteCurrentTask();
        });
    }

    switchView(view) {
        this.currentView = view;
        
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-view="${view}"]`).classList.add('active');

        // Update header title
        const titles = {
            today: "Today's Tasks",
            upcoming: "Upcoming Tasks",
            completed: "Completed Tasks",
            categories: "Categories"
        };
        document.querySelector('.app-title').textContent = titles[view];

        this.renderTasks();
        this.updateTaskCount();
    }

    getFilteredTasks() {
        const today = new Date().toISOString().split('T')[0];
        const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];

        switch (this.currentView) {
            case 'today':
                return this.tasks.filter(task => 
                    !task.completed && (task.dueDate === today || task.dueDate < today)
                );
            case 'upcoming':
                return this.tasks.filter(task => 
                    !task.completed && task.dueDate >= tomorrow
                );
            case 'completed':
                return this.tasks.filter(task => task.completed);
            case 'categories':
                return this.tasks.filter(task => !task.completed);
            default:
                return this.tasks.filter(task => !task.completed);
        }
    }

    renderTasks() {
        const taskList = document.getElementById('task-list');
        const emptyState = document.getElementById('empty-state');
        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            taskList.innerHTML = '';
            emptyState.classList.remove('hidden');
            return;
        }

        emptyState.classList.add('hidden');
        taskList.innerHTML = filteredTasks.map(task => this.createTaskHTML(task)).join('');

        // Bind task events
        this.bindTaskEvents();
    }

    createTaskHTML(task) {
        const dueDate = this.formatDueDate(task.dueDate);
        const dueDateClass = this.getDueDateClass(task.dueDate);

        return `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-header">
                    <button class="task-checkbox ${task.completed ? 'checked' : ''}" data-task-id="${task.id}">
                    </button>
                    <div class="task-content">
                        <h4 class="task-title">${this.escapeHtml(task.title)}</h4>
                        <div class="task-meta">
                            <span class="task-category">${task.category}</span>
                            <div class="priority-indicator ${task.priority}"></div>
                            ${task.dueDate ? `<span class="task-due-date ${dueDateClass}">
                                <i class="fas fa-calendar"></i>
                                ${dueDate}
                            </span>` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    bindTaskEvents() {
        // Task completion checkboxes
        document.querySelectorAll('.task-checkbox').forEach(checkbox => {
            checkbox.addEventListener('click', (e) => {
                e.stopPropagation();
                const taskId = parseInt(e.currentTarget.dataset.taskId);
                this.toggleTaskCompletion(taskId);
            });
        });

        // Task items click for details
        document.querySelectorAll('.task-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.classList.contains('task-checkbox')) return;
                const taskId = parseInt(e.currentTarget.dataset.taskId);
                this.openTaskDetailsModal(taskId);
            });
        });
    }

    toggleTaskCompletion(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        const taskItem = document.querySelector(`[data-task-id="${taskId}"]`);
        taskItem.classList.add('completing');

        setTimeout(() => {
            task.completed = !task.completed;
            this.renderTasks();
            this.updateTaskCount();
        }, 150);
    }

    openAddTaskModal() {
        document.getElementById('add-task-modal').classList.remove('hidden');
        document.getElementById('task-title').focus();
        this.setDefaultDueDate();
    }

    closeAddTaskModal() {
        document.getElementById('add-task-modal').classList.add('hidden');
        document.getElementById('add-task-form').reset();
    }

    setDefaultDueDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('task-due-date').value = today;
    }

    addTask() {
        const title = document.getElementById('task-title').value.trim();
        const category = document.getElementById('task-category').value;
        const priority = document.getElementById('task-priority').value;
        const dueDate = document.getElementById('task-due-date').value;
        const notes = document.getElementById('task-notes').value.trim();

        if (!title) return;

        const newTask = {
            id: this.nextTaskId++,
            title,
            completed: false,
            priority,
            dueDate: dueDate || null,
            notes,
            category
        };

        this.tasks.unshift(newTask);
        this.closeAddTaskModal();
        
        // Switch to appropriate view to show the new task
        if (this.currentView === 'completed' || this.currentView === 'categories') {
            this.switchView('today');
        } else {
            this.renderTasks();
            this.updateTaskCount();
        }

        // Show brief success feedback
        this.showFeedback('Task added successfully!');
    }

    openTaskDetailsModal(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        this.currentTaskId = taskId;

        document.getElementById('detail-task-title').textContent = task.title;
        document.getElementById('detail-category').textContent = task.category;
        
        const priorityElement = document.getElementById('detail-priority');
        priorityElement.textContent = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
        priorityElement.className = `detail-value priority-badge ${task.priority}`;
        
        document.getElementById('detail-due-date').textContent = 
            task.dueDate ? this.formatDueDate(task.dueDate) : 'No due date';
        
        const notesSection = document.getElementById('detail-notes-section');
        const notesElement = document.getElementById('detail-notes');
        if (task.notes) {
            notesSection.style.display = 'flex';
            notesElement.textContent = task.notes;
        } else {
            notesSection.style.display = 'none';
        }

        document.getElementById('task-details-modal').classList.remove('hidden');
    }

    closeTaskDetailsModal() {
        document.getElementById('task-details-modal').classList.add('hidden');
        this.currentTaskId = null;
    }

    deleteCurrentTask() {
        if (!this.currentTaskId) return;

        this.tasks = this.tasks.filter(task => task.id !== this.currentTaskId);
        this.closeTaskDetailsModal();
        this.renderTasks();
        this.updateTaskCount();
        this.showFeedback('Task deleted');
    }

    updateTaskCount() {
        const filteredTasks = this.getFilteredTasks();
        const count = filteredTasks.length;
        const taskCountElement = document.getElementById('task-count');
        
        if (count === 0) {
            taskCountElement.textContent = 'No tasks';
        } else if (count === 1) {
            taskCountElement.textContent = '1 task';
        } else {
            taskCountElement.textContent = `${count} tasks`;
        }
    }

    formatDueDate(dateString) {
        if (!dateString) return '';
        
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const dateOnly = date.toDateString();
        const todayOnly = today.toDateString();
        const tomorrowOnly = tomorrow.toDateString();

        if (dateOnly === todayOnly) {
            return 'Today';
        } else if (dateOnly === tomorrowOnly) {
            return 'Tomorrow';
        } else {
            return date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
            });
        }
    }

    getDueDateClass(dateString) {
        if (!dateString) return '';
        
        const date = new Date(dateString);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        date.setHours(0, 0, 0, 0);

        if (date < today) {
            return 'overdue';
        } else if (date.getTime() === today.getTime()) {
            return 'today';
        }
        return '';
    }

    setTodayAsDefault() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('task-due-date').value = today;
    }

    showFeedback(message) {
        // Create and show a temporary feedback toast
        const toast = document.createElement('div');
        toast.className = 'feedback-toast';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 100px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--color-primary);
            color: var(--color-btn-primary-text);
            padding: 12px 24px;
            border-radius: 24px;
            font-size: 14px;
            font-weight: 500;
            z-index: 1000;
            animation: toast-in 0.3s ease-out forwards;
        `;

        // Add animation styles
        const style = document.createElement('style');
        style.textContent = `
            @keyframes toast-in {
                from {
                    opacity: 0;
                    transform: translateX(-50%) translateY(-20px);
                }
                to {
                    opacity: 1;
                    transform: translateX(-50%) translateY(0);
                }
            }
            @keyframes toast-out {
                from {
                    opacity: 1;
                    transform: translateX(-50%) translateY(0);
                }
                to {
                    opacity: 0;
                    transform: translateX(-50%) translateY(-20px);
                }
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'toast-out 0.3s ease-out forwards';
            setTimeout(() => {
                document.body.removeChild(toast);
                document.head.removeChild(style);
            }, 300);
        }, 2000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new TodoApp();
    app.init();
});

// Add some smooth scroll behavior and touch improvements
document.addEventListener('DOMContentLoaded', () => {
    // Smooth scrolling for better mobile experience
    document.documentElement.style.scrollBehavior = 'smooth';
    
    // Prevent double-tap zoom on buttons
    document.addEventListener('touchstart', (e) => {
        if (e.target.matches('button, .task-item, .nav-item')) {
            e.preventDefault();
        }
    }, { passive: false });

    // Add haptic feedback simulation for task completion (visual only)
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('task-checkbox')) {
            e.target.style.transform = 'scale(0.9)';
            setTimeout(() => {
                e.target.style.transform = '';
            }, 100);
        }
    });
});