// 用户界面交互模块
const UI = {
    currentEditingTask: null,

        // 初始化UI
    init: function() {
        this.bindEvents();
        this.hideModal();
        this.initTheme(); // 添加主题初始化
    },

    // 绑定事件监听器
    bindEvents: function() {
        // 添加任务按钮
        document.getElementById('addTaskBtn').addEventListener('click', () => {
            this.showAddModal();
        });

        // 模态框关闭
        document.getElementById('closeModal').addEventListener('click', () => {
            this.hideModal();
        });

        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.hideModal();
        });
        // 主题切换按钮
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.handleThemeToggle();
        });

        // 点击模态框背景关闭
        document.getElementById('taskModal').addEventListener('click', (e) => {
            if (e.target.id === 'taskModal') {
                this.hideModal();
            }
        });

        // 任务表单提交
        document.getElementById('taskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleTaskSubmit();
        });

        // 筛选和排序
        document.getElementById('statusFilter').addEventListener('change', (e) => {
            TaskManager.setFilter('status', e.target.value);
        });

        document.getElementById('priorityFilter').addEventListener('change', (e) => {
            TaskManager.setFilter('priority', e.target.value);
        });

        document.getElementById('sortBy').addEventListener('change', (e) => {
            TaskManager.setSort(e.target.value);
        });

        // 搜索 - 使用防抖
        document.getElementById('searchInput').addEventListener('input', 
            Utils.debounce((e) => {
                TaskManager.searchTasks(e.target.value.trim());
            }, 300)
        );

        // 批量操作按钮
        document.addEventListener('click', (e) => {
            if (e.target.id === 'clearCompletedBtn') {
                this.handleClearCompleted();
            }
            if (e.target.id === 'completeAllBtn') {
                this.handleCompleteAll();
            }
            if (e.target.id === 'exportBtn') {
                this.handleExport();
            }
            if (e.target.id === 'importBtn') {
                this.handleImport();
            }
        });
    },

    // 显示添加任务模态框
    showAddModal: function() {
        this.currentEditingTask = null;
        document.getElementById('modalTitle').textContent = '添加任务';
        document.getElementById('taskForm').reset();
        document.getElementById('dueDate').value = '';
        this.showModal();
    },

    // 显示编辑任务模态框
    showEditModal: function(task) {
        this.currentEditingTask = task;
        document.getElementById('modalTitle').textContent = '编辑任务';
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskDescription').value = task.description || '';
        document.getElementById('taskPriority').value = task.priority;
        document.getElementById('dueDate').value = task.dueDate || '';
        this.showModal();
    },

    // 显示模态框
    showModal: function() {
        document.getElementById('taskModal').style.display = 'block';
        document.getElementById('taskTitle').focus();
    },
    // 处理主题切换
    handleThemeToggle: function() {
        const newTheme = Utils.ThemeManager.toggleTheme();
        this.updateThemeButton(newTheme);
    },

    // 更新主题按钮文本
    updateThemeButton: function(theme) {
        const themeButton = document.getElementById('themeToggle');
        if (themeButton) {
            themeButton.textContent = Utils.ThemeManager.getThemeText(theme);
        }
    },

    // 初始化主题
    initTheme: function() {
        const currentTheme = Utils.ThemeManager.initTheme();
        this.updateThemeButton(currentTheme);
    },
    // 隐藏模态框
    hideModal: function() {
        document.getElementById('taskModal').style.display = 'none';
        this.currentEditingTask = null;
    },

    // 处理任务表单提交
    handleTaskSubmit: function() {
        const formData = {
            title: document.getElementById('taskTitle').value,
            description: document.getElementById('taskDescription').value,
            priority: document.getElementById('taskPriority').value,
            dueDate: document.getElementById('dueDate').value
        };

        try {
            if (this.currentEditingTask) {
                // 编辑现有任务
                TaskManager.updateTask(this.currentEditingTask.id, formData);
                this.showMessage('任务更新成功！', 'success');
            } else {
                // 添加新任务
                TaskManager.addTask(formData);
                this.showMessage('任务添加成功！', 'success');
            }
            this.hideModal();
        } catch (error) {
            this.showMessage(error.message, 'error');
        }
    },

    // 渲染任务列表
    renderTasks: function(tasks) {
        const taskList = document.getElementById('taskList');
        const emptyState = document.getElementById('emptyState');

        if (!taskList) {
            console.error('找不到任务列表元素');
            return;
        }

        if (tasks.length === 0) {
            // 清空任务列表，显示空状态
            taskList.innerHTML = '';
            if (emptyState) {
                taskList.appendChild(emptyState);
                emptyState.style.display = 'block';
            } else {
                // 如果空状态元素不存在，创建一个
                const emptyEl = document.createElement('div');
                emptyEl.className = 'empty-state';
                emptyEl.id = 'emptyState';
                emptyEl.innerHTML = '<p>暂无任务，点击"添加任务"开始管理你的任务吧！</p>';
                taskList.appendChild(emptyEl);
            }
            return;
        }

        // 隐藏空状态
        if (emptyState) {
            emptyState.style.display = 'none';
        }
        
        const tasksHTML = tasks.map(task => this.createTaskHTML(task)).join('');
        taskList.innerHTML = tasksHTML;

        // 绑定任务项的事件
        this.bindTaskEvents();
    },

    // 创建任务HTML
    createTaskHTML: function(task) {
        const priorityColor = Utils.getPriorityColor(task.priority);
        const priorityText = Utils.getPriorityText(task.priority);
        const dueDateText = task.dueDate ? Utils.formatDate(task.dueDate) : '-';
        const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completed;

        return `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-checkbox">
                    <input type="checkbox" ${task.completed ? 'checked' : ''} 
                           id="checkbox-${task.id}">
                    <label for="checkbox-${task.id}"></label>
                </div>
                
                <div class="task-content">
                    <div class="task-header">
                        <h3 class="task-title">${this.escapeHTML(task.title)}</h3>
                        <span class="task-priority" style="background: ${priorityColor}">
                            ${priorityText}
                        </span>
                    </div>
                    
                    ${task.description ? `
                        <p class="task-description">${this.escapeHTML(task.description)}</p>
                    ` : ''}
                    
                    <div class="task-meta">
                        <span class="task-date ${isOverdue ? 'overdue' : ''}">
                            📅 ${dueDateText}
                            ${isOverdue ? ' (已过期)' : ''}
                        </span>
                        <span class="task-created">
                            创建: ${Utils.formatDate(task.createdAt)}
                        </span>
                    </div>
                </div>
                
                <div class="task-actions">
                    <button class="btn btn-edit" title="编辑任务">
                        ✏️
                    </button>
                    <button class="btn btn-delete" title="删除任务">
                        🗑️
                    </button>
                </div>
            </div>
        `;
    },

    // 绑定任务项事件
    bindTaskEvents: function() {
        // 复选框事件 - 切换完成状态
        document.querySelectorAll('.task-checkbox input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const taskId = e.target.closest('.task-item').dataset.taskId;
                TaskManager.toggleTaskCompletion(taskId);
            });
        });

        // 编辑按钮事件
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const taskId = e.target.closest('.task-item').dataset.taskId;
                const task = TaskManager.currentTasks.find(t => t.id === taskId);
                if (task) {
                    this.showEditModal(task);
                }
            });
        });

        // 删除按钮事件
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const taskId = e.target.closest('.task-item').dataset.taskId;
                if (confirm('确定要删除这个任务吗？')) {
                    TaskManager.deleteTask(taskId);
                    this.showMessage('任务已删除！', 'success');
                }
            });
        });
    },

    // 更新统计信息显示
    updateStats: function(total, completed) {
        const totalEl = document.getElementById('totalTasks');
        const completedEl = document.getElementById('completedTasks');
        
        if (totalEl) totalEl.textContent = total;
        if (completedEl) completedEl.textContent = completed;
        
        // 更新完成率
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
        const progressFill = document.querySelector('.progress-fill');
        const progressText = document.querySelector('.progress-text');
        
        if (progressFill) {
            progressFill.style.width = `${completionRate}%`;
        }
        if (progressText) {
            progressText.textContent = `完成率: ${completionRate}%`;
        }
    },

    // 处理清除已完成任务
    handleClearCompleted: function() {
        const completedCount = TaskManager.getTaskStats().completed;
        if (completedCount === 0) {
            this.showMessage('没有已完成的任务可清除', 'info');
            return;
        }

        if (confirm(`确定要清除 ${completedCount} 个已完成的任务吗？`)) {
            const clearedCount = TaskManager.clearCompletedTasks();
            this.showMessage(`已清除 ${clearedCount} 个已完成任务`, 'success');
        }
    },

    // 处理标记所有任务完成
    handleCompleteAll: function() {
        const activeCount = TaskManager.getTaskStats().active;
        if (activeCount === 0) {
            this.showMessage('没有进行中的任务可标记', 'info');
            return;
        }

        if (confirm(`确定要将 ${activeCount} 个任务标记为完成吗？`)) {
            const completedCount = TaskManager.completeAllTasks();
            this.showMessage(`已标记 ${completedCount} 个任务为完成`, 'success');
        }
    },

    // 处理导出任务
    handleExport: function() {
        try {
            const exportedCount = Storage.exportTasks();
            this.showMessage(`已导出 ${exportedCount} 个任务`, 'success');
        } catch (error) {
            this.showMessage('导出失败: ' + error.message, 'error');
        }
    },

    // 处理导入任务
    handleImport: function() {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.json';
        
        fileInput.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const merge = confirm('是否合并导入？选择"取消"将替换现有任务。');
            
            Storage.importTasks(file, merge)
                .then(result => {
                    TaskManager.loadTasks();
                    this.showMessage(
                        `导入成功！导入了 ${result.imported} 个任务，当前共 ${result.total} 个任务`,
                        'success'
                    );
                })
                .catch(error => {
                    this.showMessage('导入失败: ' + error.message, 'error');
                });
        };
        
        fileInput.click();
    },

    // 显示消息提示
    showMessage: function(message, type = 'info') {
        // 移除现有的消息
        const existingMessage = document.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // 创建新消息
        const messageEl = document.createElement('div');
        messageEl.className = `message message-${type}`;
        messageEl.textContent = message;
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 4px;
            color: white;
            z-index: 1001;
            background: ${type === 'error' ? '#e74c3c' : type === 'success' ? '#27ae60' : '#3498db'};
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        `;

        document.body.appendChild(messageEl);

        // 3秒后自动消失
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.remove();
            }
        }, 3000);
    },

    // HTML转义，防止XSS
    escapeHTML: function(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
};