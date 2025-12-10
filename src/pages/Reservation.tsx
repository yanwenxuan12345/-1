import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/authContext';
import { Layout } from '@/components/Layout';
import { ReservationForm } from '@/components/ReservationForm';
import { dbServices } from '@/lib/dbService';
import { Reservation } from '@/types';
import { toast } from 'sonner';
import { mockRoomTypes } from '@/data/mockData';

export default function ReservationPage() {
  const { isAuthenticated, currentUser } = useAuth();
  const navigate = useNavigate();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [filteredReservations, setFilteredReservations] = useState<Reservation[]>([]);
  const [selectedTab, setSelectedTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);
  const [loading, setLoading] = useState(false);

  // 检查认证状态
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // 加载预订数据
  useEffect(() => {
    const loadReservations = async () => {
      try {
        setLoading(true);
        const reservationsData = await dbServices.reservation.getAllReservations();
        setReservations(reservationsData);
        setFilteredReservations(reservationsData);
      } catch (error) {
        console.error('Failed to load reservations:', error);
        toast.error('加载预订数据失败');
      } finally {
        setLoading(false);
      }
    };

    loadReservations();
  }, []);

  // 过滤预订数据
  useEffect(() => {
    let result = [...reservations];
    
    // 根据标签过滤
    if (selectedTab !== 'all') {
      result = result.filter(res => res.status === selectedTab);
    }
    
    // 根据搜索词过滤
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        res => 
          res.guestName.toLowerCase().includes(term) ||
          res.guestPhone.includes(term) ||
          res.id.toLowerCase().includes(term)
      );
    }
    
    setFilteredReservations(result);
  }, [reservations, selectedTab, searchTerm]);

  // 处理新建预订
  const handleCreateReservation = async (newReservation: Omit<Reservation, 'id' | 'createdAt' | 'status'>) => {
    try {
      setLoading(true);
      // 确保设置创建者ID
      const reservationWithCreator = {
        ...newReservation,
        createdBy: currentUser?.id
      };
      
      const createdReservation = await dbServices.reservation.createReservation({
        ...reservationWithCreator,
        status: 'pending'
      });
      
      setReservations([...reservations, createdReservation]);
      setIsFormOpen(false);
      toast.success('预订创建成功');
    } catch (error) {
      console.error('Failed to create reservation:', error);
      toast.error('创建预订失败');
    } finally {
      setLoading(false);
    }
  };

  // 处理更新预订
  const handleUpdateReservation = async (updatedReservation: Reservation) => {
    try {
      setLoading(true);
      await dbServices.reservation.updateReservation(updatedReservation);
      setReservations(reservations.map(res => 
        res.id === updatedReservation.id ? updatedReservation : res
      ));
      setIsFormOpen(false);
      setEditingReservation(null);
      toast.success('预订更新成功');
    } catch (error) {
      console.error('Failed to update reservation:', error);
      toast.error('更新预订失败');
    } finally {
      setLoading(false);
    }
  };

  // 处理取消预订
  const handleCancelReservation = async (id: string) => {
    if (window.confirm('确定要取消这个预订吗？')) {
      try {
        setLoading(true);
        await dbServices.reservation.cancelReservation(id);
        setReservations(reservations.map(res => 
          res.id === id ? { ...res, status: 'cancelled' } : res
        ));
        toast.success('预订已取消');
      } catch (error) {
        console.error('Failed to cancel reservation:', error);
        toast.error('取消预订失败');
      } finally {
        setLoading(false);
      }
    }
  };

  // 处理编辑预订
  const handleEditReservation = (reservation: Reservation) => {
    setEditingReservation(reservation);
    setIsFormOpen(true);
  };

  // 状态标签样式
  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'confirmed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'checked-in':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'checked-out':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  // 状态中文名称
  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      'pending': '待确认',
      'confirmed': '已确认',
      'cancelled': '已取消',
      'checked-in': '已入住',
      'checked-out': '已退房'
    };
    return statusMap[status];
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">预订管理</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">管理所有酒店预订</p>
          </div>
          
          <div className="mt-4 md:mt-0">
            <button
              onClick={() => {
                setEditingReservation(null);
                setIsFormOpen(true);
              }}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition-colors"
            >
              <i className="fa-solid fa-plus mr-2"></i>
              新建预订
            </button>
          </div>
        </div>

        {/* 搜索和过滤 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="w-full md:w-auto">
              <input
                type="text"
                placeholder="搜索客人姓名、电话或预订号..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div className="flex space-x-2 overflow-x-auto pb-2 md:pb-0">
              {(['all', 'pending', 'confirmed', 'cancelled', 'checked-in', 'checked-out'] as string[]).map((status) => (
                <button
                  key={status}
                  onClick={() => setSelectedTab(status)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors
                    ${selectedTab === status 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                    }`}
                >
                  {status === 'all' ? '全部' : getStatusText(status)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 预订列表 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">预订号</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">客人信息</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">房间类型</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">入住日期</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">退房日期</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">状态</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {loading ? (
                  // 加载状态显示
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                      <div className="flex flex-col items-center">
                        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500 mb-2"></div>
                        <p>加载中...</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredReservations.length > 0 ? (
                  filteredReservations.map((reservation) => {
                    const roomType = mockRoomTypes.find(type => type.id === reservation.roomTypeId);
                    
                    return (
                      <tr key={reservation.id} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                          {reservation.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          <div>{reservation.guestName}</div>
                          <div>{reservation.guestPhone}</div>
                          <div className="text-xs text-gray-400 dark:text-gray-500">{reservation.guestEmail}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          {roomType?.name || '未知'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          {new Date(reservation.checkInDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          {new Date(reservation.checkOutDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(reservation.status)}`}>
                            {getStatusText(reservation.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleEditReservation(reservation)}
                              className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                              disabled={reservation.status === 'cancelled' || reservation.status === 'checked-out'}
                            >
                              <i className="fa-solid fa-edit"></i>
                            </button>
                            <button
                              onClick={() => handleCancelReservation(reservation.id)}
                              className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                              disabled={reservation.status === 'cancelled' || reservation.status === 'checked-out'}
                            >
                              <i className="fa-solid fa-times"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                      <div className="flex flex-col items-center">
                        <i className="fa-solid fa-calendar-xmark text-4xl mb-2 text-gray-300 dark:text-gray-600"></i>
                        <p>没有找到符合条件的预订记录</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 预订表单弹窗 */}
      {isFormOpen && (
        <ReservationForm
          reservation={editingReservation}
          onSave={editingReservation ? handleUpdateReservation : handleCreateReservation}
          onCancel={() => {
            setIsFormOpen(false);
            setEditingReservation(null);
          }}
        />
      )}
    </Layout>
  );
}