// 工具函数模块
const Utils = {
    // 生成唯一ID
    generateId: function() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    // 格式化日期
    formatDate: function(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('zh-CN');
    },

    // 防抖函数
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // 获取优先级显示文本
    getPriorityText: function(priority) {
        const priorityMap = {
            'high': '高',
            'medium': '中', 
            'low': '低'
        };
        return priorityMap[priority] || priority;
    },

    // 获取优先级对应的颜色
    getPriorityColor: function(priority) {
        const colorMap = {
            'high': '#e74c3c',
            'medium': '#f39c12',
            'low': '#27ae60'
        };
        return colorMap[priority] || '#95a5a6';
    },

    // 主题管理功能
    ThemeManager: {
        // 获取当前主题
        getCurrentTheme: function() {
            return localStorage.getItem('taskmaster_theme') || 'light';
        },

        // 设置主题
        setTheme: function(theme) {
            document.documentElement.setAttribute('data-theme', theme);
            localStorage.setItem('taskmaster_theme', theme);
        },

        // 切换主题
        toggleTheme: function() {
            const currentTheme = this.getCurrentTheme();
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            this.setTheme(newTheme);
            return newTheme;
        },

        // 初始化主题
        initTheme: function() {
            const savedTheme = this.getCurrentTheme();
            this.setTheme(savedTheme);
            return savedTheme;
        },

        // 获取主题显示文本
        getThemeText: function(theme) {
            return theme === 'light' ? '🌙 深色模式' : '☀️ 浅色模式';
        }
    }
};