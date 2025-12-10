import { useAuth } from '@/contexts/authContext';
import { UserRole } from '@/types';

interface SidebarProps {
  isOpen: boolean;
  onNavClick: (route: string) => void;
  currentPath: string;
  closeSidebar: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, 
  onNavClick, 
  currentPath, 
  closeSidebar 
}) => {
  const { currentUser } = useAuth();

  // 根据用户角色获取可访问的菜单项
  const getMenuItems = () => {
    if (!currentUser) return [];

    const allMenuItems = [
      {
        id: 'dashboard',
        label: '仪表盘',
        icon: 'fa-tachometer-alt',
        route: '/dashboard',
        roles: ['admin', 'receptionist', 'housekeeping', 'manager']
      },
      {
        id: 'reservation',
        label: '预订管理',
        icon: 'fa-calendar-alt',
        route: '/reservation',
        roles: ['admin', 'receptionist', 'manager']
      },
      {
        id: 'check-in',
        label: '入住办理',
        icon: 'fa-sign-in-alt',
        route: '/check-in',
        roles: ['admin', 'receptionist', 'manager']
      },
      {
        id: 'room-management',
        label: '客房管理',
        icon: 'fa-bed',
        route: '/room-management',
        roles: ['admin', 'housekeeping', 'manager']
      },
      {
        id: 'order-management',
        label: '订单管理',
        icon: 'fa-file-invoice-dollar',
        route: '/order-management',
        roles: ['admin', 'receptionist', 'manager']
      },
      {
        id: 'user-management',
        label: '用户管理',
        icon: 'fa-users-cog',
        route: '/user-management',
        roles: ['admin', 'manager']
      },
      {
        id: 'profile',
        label: '个人资料',
        icon: 'fa-user-cog',
        route: '/profile',
        roles: ['admin', 'receptionist', 'housekeeping', 'manager']
      }
    ];

    return allMenuItems.filter(item => 
      item.roles.includes(currentUser.role)
    );
  };

  const menuItems = getMenuItems();

  // 角色中文名称
  const getRoleText = (role: UserRole) => {
    const roleMap: Record<UserRole, string> = {
      'admin': '管理员',
      'receptionist': '前台接待',
      'housekeeping': '客房服务',
      'manager': '经理'
    };
    return roleMap[role];
  };

  return (
    <div className="flex flex-col w-64 bg-white dark:bg-gray-800 shadow-lg h-full">
      {/* 侧边栏头部 */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-blue-600 text-white rounded-lg flex items-center justify-center mr-3">
            <i className="fa-solid fa-hotel text-xl"></i>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-white">酒店管理系统</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">客服管理平台</p>
          </div>
        </div>
      </div>

      {/* 侧边栏用户信息 */}
      {currentUser && (
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mr-3">
              <i className="fa-solid fa-user text-blue-600 dark:text-blue-300 text-xl"></i>
            </div>
            <div>
              <h2 className="text-sm font-medium text-gray-800 dark:text-white">{currentUser.name}</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">{getRoleText(currentUser.role)}</p>
            </div>
          </div>
        </div>
      )}

      {/* 侧边栏菜单 */}
      <nav className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => onNavClick(item.route)}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors duration-200 text-left ${
                  currentPath === item.route
                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <i className={`fa-solid ${item.icon} mr-3 text-lg`}></i>
                <span>{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* 侧边栏底部 */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
          <p>© 2025 酒店客服管理系统</p>
          <p className="mt-1">版本 1.0.0</p>
        </div>
      </div>
    </div>
  );
};