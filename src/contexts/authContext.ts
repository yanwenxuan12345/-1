import React, { createContext, useState, useContext, useEffect } from "react";
import { User } from "@/types";
import { dbServices } from "@/lib/dbService";

interface AuthContextType {
  isAuthenticated: boolean;
  currentUser: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (user: User) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  currentUser: null,
  login: async () => false,
  logout: () => {},
  updateUser: async () => {},
});

// 自定义 Hook 用于使用认证上下文
export const useAuth = () => useContext(AuthContext);

// 认证上下文提供者组件
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 从 localStorage 加载认证状态
  useEffect(() => {
    const loadUserFromStorage = async () => {
      try {
        const savedUser = localStorage.getItem('hotel-management-current-user');
        if (savedUser) {
          const userData = JSON.parse(savedUser);
          // 验证用户数据是否有效
          const user = await dbServices.user.getUserById(userData.id);
          if (user) {
            setIsAuthenticated(true);
            setCurrentUser(user);
          } else {
            // 用户数据无效，清除本地存储
            localStorage.removeItem('hotel-management-current-user');
          }
        }
      } catch (error) {
        console.error('Failed to load user from storage:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadUserFromStorage();
  }, []);

  // 登录函数
  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      // 从数据库验证用户
      const user = await dbServices.user.getUserByUsername(username);
      
      if (user && user.password === password) {
        // 更新用户最后登录时间
        const updatedUser = {
          ...user,
          lastLogin: new Date().toISOString()
        };
        
        await dbServices.user.updateUser(updatedUser);
        
        setIsAuthenticated(true);
        setCurrentUser(updatedUser);
        
        // 保存用户信息到 localStorage
        localStorage.setItem('hotel-management-current-user', JSON.stringify(updatedUser));
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  };

  // 登出函数
  const logout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    localStorage.removeItem('hotel-management-current-user');
  };

  // 更新用户信息
  const updateUser = async (updatedUser: User) => {
    try {
      await dbServices.user.updateUser(updatedUser);
      setCurrentUser(updatedUser);
      localStorage.setItem('hotel-management-current-user', JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Failed to update user:', error);
    }
  };

  const value = {
    isAuthenticated,
    currentUser,
    login,
    logout,
    updateUser,
  };

  // 显示加载状态
  if (isLoading) {
    return React.createElement(
      "div",
      { className: "flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900" },
      React.createElement(
        "div",
        { className: "animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500" }
      )
    );
  }

  return React.createElement(
    AuthContext.Provider,
    { value },
    children
  );
}