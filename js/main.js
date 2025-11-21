// 主入口文件 - 应用程序初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM 加载完成，开始初始化应用...');
    
    // 初始化所有模块
    try {
        // 先初始化 UI（包括主题）
        UI.init();
        // 然后初始化任务管理器
        TaskManager.init();
        
        console.log('TaskMaster 应用初始化成功！');
        console.log('当前主题:', Utils.ThemeManager.getCurrentTheme());
    } catch (error) {
        console.error('应用初始化失败:', error);
        UI.showMessage('应用初始化失败，请刷新页面重试', 'error');
    }
});