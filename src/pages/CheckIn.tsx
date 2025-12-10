import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/authContext';
import { Layout } from '@/components/Layout';
import { CheckInForm } from '@/components/CheckInForm';
import { dbServices } from '@/lib/dbService';
import { Reservation, Guest, Room, Order } from '@/types';
import { toast } from 'sonner';

export default function CheckIn() {
  const { isAuthenticated, currentUser } = useAuth();
  const navigate = useNavigate();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [roomTypes, setRoomTypes] = useState([]);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isNewGuest, setIsNewGuest] = useState(false);
  const [loading, setLoading] = useState(false);

  // 检查认证状态
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // 加载数据
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        // 加载预订数据（仅加载已确认状态的预订）
        const reservationData = await dbServices.reservation.getAllReservations();
        setReservations(reservationData.filter(res => res.status === 'confirmed'));
        
      // 加载房间数据
      const roomData = await dbServices.room.getAllRooms();
      setRooms(roomData);
      
      // 加载客人数据
      const guestData = await dbServices.guest.getAllGuests();
      setGuests(guestData);
      
      // 加载房间类型数据
        const roomTypeData = await dbServices.roomType.getAllRoomTypes();
        setRoomTypes(roomTypeData);
      } catch (error) {
        console.error('Failed to load data:', error);
        toast.error('加载数据失败');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // 处理搜索
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  // 获取可预订的房间
  const getAvailableRooms = () => {
    return rooms.filter(room => room.status === 'available');
  };

  // 处理办理入住
  const handleCheckIn = async (guestData: Guest, roomId: string, reservationId?: string) => {
    try {
      setLoading(true);
      
      // 检查房间是否可用
      const room = rooms.find(r => r.id === roomId);
      if (!room || room.status !== 'available') {
        toast.error('所选房间不可用');
        return;
      }

      // 创建或更新客人信息
      let guest: Guest;
      const existingGuest = guests.find(g => g.idNumber === guestData.idNumber);
      
      if (existingGuest) {
        // 更新现有客人信息
        guest = { ...existingGuest, ...guestData };
        await dbServices.guest.updateGuest(guest);
        setGuests(guests.map(g => g.id === guest.id ? guest : g));
      } else {
        // 创建新客人
        guest = {
          ...guestData,
          id: `GUEST-${Date.now()}`
        };
        const createdGuest = await dbServices.guest.createGuest(guest);
        setGuests([...guests, createdGuest]);
        guest = createdGuest;
      }

      // 更新房间状态为已入住
      await dbServices.room.updateRoomStatus(roomId, 'occupied');
      setRooms(rooms.map(r => 
        r.id === roomId ? { ...r, status: 'occupied' } : r
      ));

      // 如果有预订，更新预订状态
      if (reservationId) {
        await dbServices.reservation.updateReservation({
          ...reservations.find(res => res.id === reservationId)!,
          status: 'checked-in'
        });
        setReservations(reservations.map(res => 
          res.id === reservationId ? { ...res, status: 'checked-in' } : res
        ));
      }

      // 创建入住订单
      const newOrder: Order = {
        id: `ORDER-${Date.now()}`,
        reservationId: reservationId,
        guestId: guest.id,
        roomId: roomId,
        checkInDate: new Date().toISOString().split('T')[0],
        checkOutDate: '', // 退房日期待填写
        status: 'active',
        totalAmount: 0, // 金额待计算
        paidAmount: 0, // 已支付金额待填写
        createdAt: new Date().toISOString(),
        createdBy: currentUser?.id || ''
      };

      // 保存订单到数据库
      await dbServices.order.createOrder(newOrder);
      
      toast.success('入住办理成功');
      setIsFormOpen(false);
      setSelectedReservation(null);
      setIsNewGuest(false);
    } catch (error) {
      console.error('Failed to check in:', error);
      toast.error('办理入住失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取房间类型名称
  const getRoomTypeName = (typeId: string) => {
    const roomType = roomTypes.find((type: any) => type.id === typeId);
    return roomType?.name || '未知';
  };

  // 获取房间价格
  const getRoomTypePrice = (typeId: string) => {
    const roomType = roomTypes.find((type: any) => type.id === typeId);
    return roomType?.price || 0;
  };

  return (
    <Layout><div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">入住办理</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">为客人办理入住手续</p>
          </div>
          
          <div className="mt-4 md:mt-0">
            <button
              onClick={() => {
                setSelectedReservation(null);
                setIsNewGuest(true);
                setIsFormOpen(true);
              }}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition-colors"
            >
              <i className="fa-solid fa-user-plus mr-2"></i>
              散客入住
            </button>
          </div>
        </div>

        {/* 搜索框 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="w-full">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i className="fa-solid fa-search text-gray-400"></i>
                </div>
                <input
                  type="text"
                  placeholder="搜索客人姓名、电话或预订号..."
                  value={searchTerm}
                  onChange={handleSearch}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">预计入住</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">预计退房</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {loading ? (
                  // 加载状态显示
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                      <div className="flex flex-col items-center">
                        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500 mb-2"></div>
                        <p>加载中...</p>
                      </div>
                    </td>
                  </tr>
                ) : reservations.filter(res => 
                  res.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  res.guestPhone.includes(searchTerm) ||
                  res.id.toLowerCase().includes(searchTerm.toLowerCase())
                ).length > 0 ? (
                  reservations.filter(res => 
                    res.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    res.guestPhone.includes(searchTerm) ||
                    res.id.toLowerCase().includes(searchTerm.toLowerCase())
                  ).map((reservation) => (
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
                        {getRoomTypeName(reservation.roomTypeId)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                        {new Date(reservation.checkInDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                        {new Date(reservation.checkOutDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                        <button
                          onClick={() => {
                            setSelectedReservation(reservation);
                            setIsNewGuest(false);
                            setIsFormOpen(true);
                          }}
                          className="px-4 py-1 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 transition-colors text-sm"
                        >
                          <i className="fa-solid fa-sign-in mr-1"></i> 办理入住
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                      <div className="flex flex-col items-center">
                        <i className="fa-solid fa-search text-4xl mb-2 text-gray-300 dark:text-gray-600"></i>
                        <p>没有找到符合条件的预订记录</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 可用房间统计 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">可用房间统计</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {roomTypes.map((roomType: any) => {
              const availableCount = getAvailableRooms().filter(room => room.typeId === roomType.id).length;
              return (
                <div key={roomType.id} className="bg-gray-50 dark:bg-gray-750 p-3 rounded-lg">
                  <div className="text-sm font-medium text-gray-500 dark:text-gray-400">{roomType.name}</div>
                  <div className="text-xl font-bold text-gray-800 dark:text-white">{availableCount}</div>
                  <div className="text-xs text-gray-400 dark:text-gray-500">可用房间</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 入住表单弹窗 */}
      {isFormOpen && (
        <CheckInForm
          reservation={selectedReservation}
          isNewGuest={isNewGuest}
          availableRooms={getAvailableRooms()}
          onCheckIn={handleCheckIn}
          onCancel={() => {
            setIsFormOpen(false);
            setSelectedReservation(null);
            setIsNewGuest(false);
          }}
        />
      )}
    </Layout>
  );
}