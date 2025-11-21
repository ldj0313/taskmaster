// 任务管理核心逻辑模块
const TaskManager = {
    currentTasks: [],
    filters: {
        status: 'all',
        priority: 'all',
        search: ''
    },
    sortBy: 'createdAt',

    // 初始化任务管理器
    init: function() {
        this.loadTasks();
        // 移除 setupEventListeners 调用，因为事件都在 UI 中绑定
    },

    // 从存储加载任务
    loadTasks: function() {
        this.currentTasks = Storage.getTasks();
        this.renderTasks();
        this.updateStats();
    },

    // 设置事件监听器 - 现在在 UI 模块中处理
    setupEventListeners: function() {
        // 移至 UI 模块
    },

    // 添加新任务
    addTask: function(taskData) {
        const newTask = {
            id: Utils.generateId(),
            title: taskData.title.trim(),
            description: taskData.description.trim(),
            priority: taskData.priority,
            completed: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            dueDate: taskData.dueDate || null
        };

        // 验证标题不能为空
        if (!newTask.title) {
            throw new Error('任务标题不能为空');
        }

        Storage.addTask(newTask);
        this.currentTasks.push(newTask);
        
        this.renderTasks();
        this.updateStats();
        
        return newTask;
    },

    // 更新任务
    updateTask: function(taskId, updatedData) {
        const taskIndex = this.currentTasks.findIndex(task => task.id === taskId);
        if (taskIndex === -1) return false;

        const updatedTask = {
            ...this.currentTasks[taskIndex],
            ...updatedData,
            updatedAt: new Date().toISOString()
        };

        // 验证标题不能为空
        if (!updatedTask.title.trim()) {
            throw new Error('任务标题不能为空');
        }

        if (Storage.updateTask(updatedTask)) {
            this.currentTasks[taskIndex] = updatedTask;
            this.renderTasks();
            this.updateStats();
            return true;
        }
        return false;
    },

    // 删除任务
    deleteTask: function(taskId) {
        if (Storage.deleteTask(taskId)) {
            this.currentTasks = this.currentTasks.filter(task => task.id !== taskId);
            this.renderTasks();
            this.updateStats();
            return true;
        }
        return false;
    },

    // 切换任务完成状态
    toggleTaskCompletion: function(taskId) {
        if (Storage.toggleTaskCompletion(taskId)) {
            const task = this.currentTasks.find(task => task.id === taskId);
            if (task) {
                task.completed = !task.completed;
                task.updatedAt = new Date().toISOString();
            }
            this.renderTasks();
            this.updateStats();
            return true;
        }
        return false;
    },

    // 设置筛选条件
    setFilter: function(type, value) {
        this.filters[type] = value;
        this.renderTasks();
    },

    // 设置排序方式
    setSort: function(sortBy) {
        this.sortBy = sortBy;
        this.renderTasks();
    },

    // 获取筛选后的任务
    getFilteredTasks: function() {
        let filteredTasks = [...this.currentTasks];

        // 状态筛选
        if (this.filters.status === 'active') {
            filteredTasks = filteredTasks.filter(task => !task.completed);
        } else if (this.filters.status === 'completed') {
            filteredTasks = filteredTasks.filter(task => task.completed);
        }

        // 优先级筛选
        if (this.filters.priority !== 'all') {
            filteredTasks = filteredTasks.filter(task => task.priority === this.filters.priority);
        }

        // 搜索筛选
        if (this.filters.search) {
            const searchTerm = this.filters.search.toLowerCase();
            filteredTasks = filteredTasks.filter(task => 
                task.title.toLowerCase().includes(searchTerm) ||
                task.description.toLowerCase().includes(searchTerm)
            );
        }

        // 排序
        filteredTasks.sort((a, b) => {
            switch (this.sortBy) {
                case 'dueDate':
                    if (!a.dueDate && !b.dueDate) return 0;
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;
                    return new Date(a.dueDate) - new Date(b.dueDate);
                
                case 'priority':
                    const priorityOrder = { high: 3, medium: 2, low: 1 };
                    return priorityOrder[b.priority] - priorityOrder[a.priority];
                
                case 'createdAt':
                default:
                    return new Date(b.createdAt) - new Date(a.createdAt);
            }
        });

        return filteredTasks;
    },

    // 渲染任务列表
    renderTasks: function() {
        UI.renderTasks(this.getFilteredTasks());
    },

    // 更新统计信息
    updateStats: function() {
        const totalTasks = this.currentTasks.length;
        const completedTasks = this.currentTasks.filter(task => task.completed).length;
        
        UI.updateStats(totalTasks, completedTasks);
    },

    // 搜索任务
    searchTasks: function(searchTerm) {
        this.filters.search = searchTerm;
        this.renderTasks();
    },

    // 批量删除已完成任务
    clearCompletedTasks: function() {
        const completedTasks = this.currentTasks.filter(task => task.completed);
        completedTasks.forEach(task => {
            Storage.deleteTask(task.id);
        });
        
        this.currentTasks = this.currentTasks.filter(task => !task.completed);
        this.renderTasks();
        this.updateStats();
        
        return completedTasks.length;
    },

    // 批量标记任务完成
    completeAllTasks: function() {
        const activeTasks = this.currentTasks.filter(task => !task.completed);
        activeTasks.forEach(task => {
            Storage.toggleTaskCompletion(task.id);
            task.completed = true;
            task.updatedAt = new Date().toISOString();
        });
        
        this.renderTasks();
        this.updateStats();
        return activeTasks.length;
    },

    // 获取任务统计详情
    getTaskStats: function() {
        const total = this.currentTasks.length;
        const completed = this.currentTasks.filter(task => task.completed).length;
        const active = total - completed;
        
        // 按优先级统计
        const priorityStats = {
            high: this.currentTasks.filter(task => task.priority === 'high').length,
            medium: this.currentTasks.filter(task => task.priority === 'medium').length,
            low: this.currentTasks.filter(task => task.priority === 'low').length
        };
        
        return { 
            total, 
            completed, 
            active, 
            priorityStats,
            completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
        };
    }
};