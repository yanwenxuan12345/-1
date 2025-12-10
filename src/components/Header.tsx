import { useState } from 'react';
import { useAuth } from '@/contexts/authContext';

interface HeaderProps {
  onToggleSidebar: () => void;
  onLogout: () => void;
  onToggleTheme: () => void;
  isDark: boolean;
}

export const Header: React.FC<HeaderProps> = ({ 
  onToggleSidebar, 
  onLogout, 
  onToggleTheme, 
  isDark 
}) => {
  const { currentUser } = useAuth();
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // 模拟通知数据
  const notifications = [
    {
      id: '1',
      title: '新的预订请求',
      message: '张三预订了豪华间，入住日期：2025-12-01',
      time: '10分钟前',
      read: false
    },
    {
      id: '2',
      title: '客房清洁完成',
      message: '房间 202 已清洁完成',
      time: '30分钟前',
      read: true
    },
    {
      id: '3',
      title: '客人要求',
      message: '301房间客人需要额外的枕头',
      time: '2小时前',
      read: false
    }
  ];

  // 获取未读通知数量
  const unreadCount = notifications.filter(n => !n.read).length;

  // 切换通知面板
  const toggleNotifications = () => {
    setNotificationsOpen(!notificationsOpen);
  };

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm z-20">
      <div className="flex items-center justify-between px-4 py-3">
        {/* 左侧按钮组 */}
        <div className="flex items-center">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-md text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 md:hidden"
          >
            <i className="fa-solid fa-bars"></i>
          </button>
          
          <h2 className="ml-4 text-lg font-semibold text-gray-800 dark:text-white hidden sm:block">
            {currentUser?.role === 'admin' || currentUser?.role === 'manager' 
              ? '管理控制台' 
              : currentUser?.role === 'receptionist' 
                ? '前台工作台' 
                : '客房服务台'
            }
          </h2>
        </div>

        {/* 右侧按钮组 */}
        <div className="flex items-center space-x-3">
          {/* 主题切换按钮 */}
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
            aria-label="切换主题"
          >
            {isDark ? (
              <i className="fa-solid fa-sun"></i>
            ) : (
              <i className="fa-solid fa-moon"></i>
            )}
          </button>

          {/* 通知按钮 */}
          <div className="relative">
            <button
              onClick={toggleNotifications}
              className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 relative"
              aria-label="通知"
            >
              <i className="fa-solid fa-bell"></i>
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 inline-flex items-center justify-center w-4 h-4 text-xs font-bold text-white bg-red-500 rounded-full">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* 通知面板 */}
            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-md shadow-lg bg-white dark:bg-gray-800 ring-1 ring-black ring-opacity-5 py-1 z-50">
                <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                  <h3 className="font-medium text-gray-800 dark:text-white">通知</h3>
                  <button className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
                    全部标为已读
                  </button>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.map((notification) => (
                    <a
                      key={notification.id}
                      href="#"
                      className={`flex px-4 py-3 text-sm ${
                        notification.read 
                          ? 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700' 
                          : 'bg-blue-50 dark:bg-blue-900/20 text-gray-800 dark:text-white'
                      }`}
                    >
                      <div className="mr-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          notification.read 
                            ? 'bg-gray-100 dark:bg-gray-700' 
                            : 'bg-blue-100 dark:bg-blue-900'
                        }`}>
                          {notification.title.includes('预订') && (
                            <i className={`fa-solid fa-calendar-plus ${
                              notification.read 
                                ? 'text-gray-500 dark:text-gray-400' 
                                : 'text-blue-600 dark:text-blue-400'
                            }`}></i>
                          )}
                          {notification.title.includes('清洁') && (
                            <i className={`fa-solid fa-mop ${
                              notification.read 
                                ? 'text-gray-500 dark:text-gray-400' 
                                : 'text-blue-600 dark:text-blue-400'
                            }`}></i>
                          )}
                          {notification.title.includes('客人') && (
                            <i className={`fa-solid fa-user ${
                              notification.read 
                                ? 'text-gray-500 dark:text-gray-400' 
                                : 'text-blue-600 dark:text-blue-400'
                            }`}></i>
                          )}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{notification.title}</p>
                        <p className="text-gray-500 dark:text-gray-400 truncate">{notification.message}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{notification.time}</p>
                      </div>
                    </a>
                  ))}
                </div>
                <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-700">
                  <button className="w-full text-center text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
                    查看全部通知
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 用户菜单 */}
          {currentUser && (
            <div className="relative">
              <div>
                <button
                  className="flex items-center max-w-xs rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  id="user-menu-button"
                >
                  <div className="flex-shrink-0 h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                    <i className="fa-solid fa-user text-blue-600 dark:text-blue-300"></i>
                  </div>
                  <span className="ml-2 hidden md:block text-sm font-medium text-gray-800 dark:text-white">
                    {currentUser.name}
                  </span>
                  <i className="fa-solid fa-chevron-down ml-1 text-xs text-gray-500 dark:text-gray-400 hidden md:block"></i>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};