import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/authContext';
import { Layout } from '@/components/Layout';
import { UserRole } from '@/types';
import { toast } from 'sonner';

export default function Profile() {
  const { isAuthenticated, currentUser, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [userInfo, setUserInfo] = useState({
    name: '',
    email: '',
    phone: ''
  });
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  // 检查认证状态
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    } else if (currentUser) {
      setUserInfo({
        name: currentUser.name,
        email: currentUser.email,
        phone: currentUser.phone
      });
    }
  }, [isAuthenticated, currentUser, navigate]);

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

  // 处理更新个人信息
  const handleUpdateProfile = () => {
    if (!currentUser) return;

    const updatedUser = {
      ...currentUser,
      name: userInfo.name,
      email: userInfo.email,
      phone: userInfo.phone
    };

    updateUser(updatedUser);
    setIsEditing(false);
    toast.success('个人信息已更新');
  };

  // 处理修改密码
  const handleChangePassword = () => {
    // 实际应用中应该有密码验证逻辑
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('请填写完整的密码信息');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('两次输入的新密码不一致');
      return;
    }

    if (currentPassword !== currentUser?.password) {
      toast.error('当前密码不正确');
      return;
    }

    if (newPassword === currentPassword) {
      toast.error('新密码不能与当前密码相同');
      return;
    }

    // 在实际应用中，这里应该调用API修改密码
    if (currentUser) {
      const updatedUser = {
        ...currentUser,
        password: newPassword
      };
      updateUser(updatedUser);
    }

    // 重置表单
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setIsPasswordModalOpen(false);
    toast.success('密码修改成功');
  };

  // 处理登出
  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('已成功登出');
  };

  if (!currentUser) {
    return null;
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">个人资料</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">查看和编辑您的个人信息</p>
          </div>
          
          <div className="mt-4 md:mt-0 flex space-x-3">
            <button
              onClick={() => setIsPasswordModalOpen(true)}
              className="flex items-center px-4 py-2 bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300 rounded-lg shadow hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              <i className="fa-solid fa-lock mr-2"></i>
              修改密码
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg shadow hover:bg-red-700 transition-colors"
            >
              <i className="fa-solid fa-sign-out-alt mr-2"></i>
              退出登录
            </button>
          </div>
        </div>

        {/* 个人信息卡片 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
          <div className="p-6">
            <div className="flex flex-col md:flex-row items-start md:items-center mb-6">
              <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mb-4 md:mb-0 md:mr-6">
                <i className="fa-solid fa-user text-3xl text-blue-600 dark:text-blue-300"></i>
              </div>
              
              <div className="flex-grow">
                <div className="flex flex-col md:flex-row md:items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white">{currentUser.name}</h2>
                    <p className="text-gray-500 dark:text-gray-400">{getRoleText(currentUser.role)}</p>
                  </div>
                  
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="mt-3 md:mt-0 flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition-colors"
                  >
                    {isEditing ? (
                      <>
                        <i className="fa-solid fa-check mr-2"></i>
                        保存
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-edit mr-2"></i>
                        编辑
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">用户名</label>
                  <input
                    type="text"
                    value={currentUser.username}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-500 dark:text-gray-400"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">姓名</label>
                  <input
                    type="text"
                    value={userInfo.name}
                    onChange={(e) => setUserInfo({ ...userInfo, name: e.target.value })}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      isEditing 
                        ? 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500' 
                        : 'border-gray-300 bg-gray-50 dark:bg-gray-750 text-gray-500 dark:text-gray-400'
                    }`}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">邮箱</label>
                  <input
                    type="email"
                    value={userInfo.email}
                    onChange={(e) => setUserInfo({ ...userInfo, email: e.target.value })}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      isEditing 
                        ? 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500' 
                        : 'border-gray-300 bg-gray-50 dark:bg-gray-750 text-gray-500 dark:text-gray-400'
                    }`}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">电话</label>
                  <input
                    type="tel"
                    value={userInfo.phone}
                    onChange={(e) => setUserInfo({ ...userInfo, phone: e.target.value })}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      isEditing 
                        ? 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500' 
                        : 'border-gray-300 bg-gray-50 dark:bg-gray-750 text-gray-500 dark:text-gray-400'
                    }`}
                  />
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">用户角色</label>
                  <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-500 dark:text-gray-400">
                    {getRoleText(currentUser.role)}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">创建时间</label>
                  <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-500 dark:text-gray-400">
                    {new Date(currentUser.createdAt).toLocaleString()}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">最后登录</label>
                  <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-500 dark:text-gray-400">
                    {new Date(currentUser.lastLogin).toLocaleString()}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">用户ID</label>
                  <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-500 dark:text-gray-400 font-mono text-sm">
                    {currentUser.id}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 账户安全信息 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
          <div className="p-6">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">账户安全</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mr-4">
                    <i className="fa-solid fa-shield-alt text-blue-600 dark:text-blue-300"></i>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-800 dark:text-white">密码修改</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">定期修改密码以保证账户安全</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsPasswordModalOpen(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition-colors"
                >
                  修改
                </button>
              </div>
              
              <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mr-4">
                    <i className="fa-solid fa-mobile-alt text-green-600 dark:text-green-300"></i>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-800 dark:text-white">手机验证</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">验证手机以提升账户安全性</p>
                  </div>
                </div>
                <span className="px-3 py-1 text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full">
                  已验证
                </span>
              </div>
              
              <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mr-4">
                    <i className="fa-solid fa-envelope text-purple-600 dark:text-purple-300"></i>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-800 dark:text-white">邮箱验证</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">验证邮箱以接收系统通知</p>
                  </div>
                </div>
                <span className="px-3 py-1 text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full">
                  已验证
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 修改密码弹窗 */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">修改密码</h2>
              <button
                onClick={() => {
                  setIsPasswordModalOpen(false);
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                }}
                className="text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400"
              >
                <i className="fa-solid fa-times text-xl"></i>
              </button>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">当前密码</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="输入当前密码"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">新密码</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="输入新密码"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    密码长度至少8位，包含字母和数字
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">确认新密码</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="再次输入新密码"
                  />
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-4">
              <button
                onClick={() => {
                  setIsPasswordModalOpen(false);
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleChangePassword}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                确认修改
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}