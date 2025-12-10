import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/authContext';
import { mockSystemStats } from '@/data/mockData';
import { Layout } from '@/components/Layout';
import { StatsCard } from '@/components/StatsCard';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';

// 模拟收入数据
const revenueData = [
  { name: '1月', revenue: 28000 },
  { name: '2月', revenue: 32000 },
  { name: '3月', revenue: 45000 },
  { name: '4月', revenue: 38000 },
  { name: '5月', revenue: 52000 },
  { name: '6月', revenue: 58000 },
  { name: '7月', revenue: 65000 },
  { name: '8月', revenue: 72000 },
  { name: '9月', revenue: 60000 },
  { name: '10月', revenue: 48000 },
  { name: '11月', revenue: 55000 },
  { name: '12月', revenue: 68000 }
];

// 模拟房间状态数据
const roomStatusData = [
  { name: '可用', value: mockSystemStats.availableRooms, color: '#10B981' },
  { name: '已入住', value: mockSystemStats.occupiedRooms, color: '#3B82F6' },
  { name: '已预订', value: 2, color: '#F59E0B' },
  { name: '清洁中', value: 1, color: '#8B5CF6' },
  { name: '维修中', value: 1, color: '#EF4444' }
];

export default function Dashboard() {
  const { isAuthenticated, currentUser } = useAuth();
  const navigate = useNavigate();

  // 检查认证状态
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // 统计卡片数据
  const statsCards = [
    {
      title: '总房间数',
      value: mockSystemStats.totalRooms,
      icon: 'fa-bed',
      color: 'blue',
      description: '酒店总客房数量'
    },
    {
      title: '可用房间',
      value: mockSystemStats.availableRooms,
      icon: 'fa-key',
      color: 'green',
      description: '当前可预订的房间'
    },
    {
      title: '入住客人',
      value: mockSystemStats.checkedInGuests,
      icon: 'fa-users',
      color: 'purple',
      description: '当前在住客人数量'
    },
    {
      title: '今日收入',
      value: `¥${mockSystemStats.todayRevenue.toLocaleString()}`,
      icon: 'fa-yuan-sign',
      color: 'amber',
      description: '今日营业总收入'
    }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
            欢迎回来，{currentUser?.name || '管理员'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            这是您的系统仪表盘，展示酒店运营的关键数据
          </p>
        </div>

        {/* 统计卡片区域 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statsCards.map((card, index) => (
            <StatsCard
              key={index}
              title={card.title}
              value={card.value}
              icon={card.icon}
              color={card.color}
              description={card.description}
            />
          ))}
        </div>

        {/* 图表区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 月度收入图表 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">月度收入趋势</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="name" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      border: 'none'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#3B82F6"
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 房间状态分布图表 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">房间状态分布</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={roomStatusData} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="name" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      border: 'none'
                    }}
                  />
                  <Bar
                    dataKey="value"
                    name="数量"
                    radius={[4, 4, 0, 0]}
                  >
                    {roomStatusData.map((entry, index) => (
                      <cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                  <Legend />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* 快速操作区域 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">快速操作</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {[
              { name: '新建预订', icon: 'fa-calendar-plus', color: 'blue', route: '/reservation' },
              { name: '办理入住', icon: 'fa-sign-in', color: 'green', route: '/check-in' },
              { name: '客房管理', icon: 'fa-bed', color: 'amber', route: '/room-management' },
              { name: '订单管理', icon: 'fa-file-invoice', color: 'purple', route: '/order-management' },
              { name: '用户管理', icon: 'fa-users-cog', color: 'red', route: '/user-management' },
              { name: '个人资料', icon: 'fa-user-cog', color: 'indigo', route: '/profile' },
            ].map((action, index) => (
              <button
                key={index}
                onClick={() => navigate(action.route)}
                className={`flex flex-col items-center justify-center p-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg
                  ${action.color === 'blue' ? 'bg-blue-50 hover:bg-blue-100 text-blue-600' : ''}
                  ${action.color === 'green' ? 'bg-green-50 hover:bg-green-100 text-green-600' : ''}
                  ${action.color === 'amber' ? 'bg-amber-50 hover:bg-amber-100 text-amber-600' : ''}
                  ${action.color === 'purple' ? 'bg-purple-50 hover:bg-purple-100 text-purple-600' : ''}
                  ${action.color === 'red' ? 'bg-red-50 hover:bg-red-100 text-red-600' : ''}
                  ${action.color === 'indigo' ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-600' : ''}
                `}
              >
                <i className={`fa-solid ${action.icon} text-2xl mb-2`}></i>
                <span className="text-sm font-medium">{action.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}