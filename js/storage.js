// 数据存储模块 - 使用 LocalStorage
const Storage = {
    STORAGE_KEY: 'taskmaster_tasks',

    // 获取所有任务
    getTasks: function() {
        const tasks = localStorage.getItem(this.STORAGE_KEY);
        return tasks ? JSON.parse(tasks) : [];
    },

    // 保存所有任务
    saveTasks: function(tasks) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(tasks));
    },

    // 添加新任务
    addTask: function(task) {
        const tasks = this.getTasks();
        tasks.push(task);
        this.saveTasks(tasks);
        return task;
    },

    // 更新任务
    updateTask: function(updatedTask) {
        const tasks = this.getTasks();
        const index = tasks.findIndex(task => task.id === updatedTask.id);
        if (index !== -1) {
            tasks[index] = updatedTask;
            this.saveTasks(tasks);
            return true;
        }
        return false;
    },

    // 删除任务
    deleteTask: function(taskId) {
        const tasks = this.getTasks();
        const filteredTasks = tasks.filter(task => task.id !== taskId);
        this.saveTasks(filteredTasks);
        return filteredTasks.length !== tasks.length;
    },

    // 切换任务完成状态
    toggleTaskCompletion: function(taskId) {
        const tasks = this.getTasks();
        const task = tasks.find(task => task.id === taskId);
        if (task) {
            task.completed = !task.completed;
            task.updatedAt = new Date().toISOString();
            this.saveTasks(tasks);
            return true;
        }
        return false;
    },

    // 导出任务数据为JSON文件
    exportTasks: function() {
        const tasks = this.getTasks();
        const dataStr = JSON.stringify(tasks, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `taskmaster-backup-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(link.href);
        return tasks.length;
    },

    // 从JSON文件导入任务数据
    importTasks: function(file, merge = true) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const importedTasks = JSON.parse(e.target.result);
                    
                    if (!Array.isArray(importedTasks)) {
                        throw new Error('无效的文件格式');
                    }

                    let currentTasks = this.getTasks();
                    
                    if (merge) {
                        // 合并任务，避免ID冲突
                        const existingIds = new Set(currentTasks.map(task => task.id));
                        const newTasks = importedTasks.filter(task => !existingIds.has(task.id));
                        currentTasks = [...currentTasks, ...newTasks];
                    } else {
                        // 替换所有任务
                        currentTasks = importedTasks;
                    }

                    this.saveTasks(currentTasks);
                    resolve({
                        imported: importedTasks.length,
                        total: currentTasks.length
                    });
                    
                } catch (error) {
                    reject(new Error('文件解析失败: ' + error.message));
                }
            };
            
            reader.onerror = () => reject(new Error('文件读取失败'));
            reader.readAsText(file);
        });
    }
};