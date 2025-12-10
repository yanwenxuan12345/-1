import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/authContext';
import { Layout } from '@/components/Layout';
import { mockOrders, mockRooms, mockRoomTypes, mockGuests, mockExtraCharges, mockPayments } from '@/data/mockData';
import { Order, ExtraCharge, Payment, OrderStatus } from '@/types';
import { toast } from 'sonner';

export default function OrderManagement() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [rooms, setRooms] = useState(mockRooms);
  const [roomTypes, setRoomTypes] = useState(mockRoomTypes);
  const [guests, setGuests] = useState(mockGuests);
  const [extraCharges, setExtraCharges] = useState<ExtraCharge[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [addingCharge, setAddingCharge] = useState<boolean>(false);
  const [newCharge, setNewCharge] = useState<Partial<ExtraCharge>>({
    type: 'food',
    amount: 0,
    description: ''
  });

  // 检查认证状态
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // 加载数据
  useEffect(() => {
    // 在实际应用中，这里应该从API获取数据
    setOrders(mockOrders);
    setExtraCharges(mockExtraCharges);
    setPayments(mockPayments);
  }, []);

  // 处理搜索和过滤
  const filteredOrders = orders.filter(order => {
    const guest = guests.find(g => g.id === order.guestId);
    const room = rooms.find(r => r.id === order.roomId);
    
    const matchesSearch = 
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      guest?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      guest?.phone.includes(searchTerm) ||
      room?.number.includes(searchTerm);
    
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  // 获取客人信息
  const getGuestInfo = (guestId: string) => {
    return guests.find(guest => guest.id === guestId);
  };

  // 获取房间信息
  const getRoomInfo = (roomId: string) => {
    return rooms.find(room => room.id === roomId);
  };

  // 获取房间类型名称
  const getRoomTypeName = (typeId: string) => {
    const roomType = roomTypes.find(type => type.id === typeId);
    return roomType?.name || '未知';
  };

  // 获取订单的额外消费
  const getOrderExtraCharges = (orderId: string) => {
    return extraCharges.filter(charge => charge.orderId === orderId);
  };

  // 获取订单的支付记录
  const getOrderPayments = (orderId: string) => {
    return payments.filter(payment => payment.orderId === orderId);
  };

  // 计算订单的额外消费总额
  const calculateExtraChargesTotal = (orderId: string) => {
    const orderCharges = getOrderExtraCharges(orderId);
    return orderCharges.reduce((total, charge) => total + charge.amount, 0);
  };

  // 计算订单的已支付总额
  const calculateTotalPaid = (orderId: string) => {
    const orderPayments = getOrderPayments(orderId);
    return orderPayments.reduce((total, payment) => total + payment.amount, 0);
  };

  // 状态标签样式
  const getStatusBadgeClass = (status: OrderStatus) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'checked-out':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  // 状态中文名称
  const getStatusText = (status: OrderStatus) => {
    const statusMap: Record<OrderStatus, string> = {
      'active': '进行中',
      'checked-out': '已退房',
      'cancelled': '已取消'
    };
    return statusMap[status];
  };

  // 处理退房
  const handleCheckOut = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    // 计算总金额（房费 + 额外消费）
    const room = getRoomInfo(order.roomId);
    if (!room) return;

    // 计算入住天数
    const checkInDate = new Date(order.checkInDate);
    const checkOutDate = new Date();
    const days = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
    
    // 获取房间类型价格
    const roomType = roomTypes.find(type => type.id === room.typeId);
    const roomPrice = roomType?.price || 0;
    const roomTotal = roomPrice * days;
    
    // 计算额外消费
    const extraTotal = calculateExtraChargesTotal(orderId);
    
    // 计算总计
    const totalAmount = roomTotal + extraTotal;
    
    // 更新订单信息
    const updatedOrder = {
      ...order,
      status: 'checked-out' as OrderStatus,
      checkOutDate: checkOutDate.toISOString().split('T')[0],
      totalAmount
    };
    
    setOrders(orders.map(o => o.id === orderId ? updatedOrder : o));
    
    // 更新房间状态为待清洁
    setRooms(rooms.map(r => 
      r.id === order.roomId ? { ...r, status: 'cleaning' } : r
    ));
    
    toast.success('退房办理成功');
  };

  // 处理添加额外消费
  const handleAddExtraCharge = (orderId: string) => {
    if (!newCharge.type || !newCharge.amount || !newCharge.description) {
      toast.error('请填写完整的消费信息');
      return;
    }

    const charge: ExtraCharge = {
      id: `CHARGE-${Date.now()}`,
      orderId,
      type: newCharge.type as 'food' | 'laundry' | 'spa' | 'other',
      amount: Number(newCharge.amount),
      description: newCharge.description,
      createdAt: new Date().toISOString(),
      createdBy: '' // 实际应用中应该是当前用户ID
    };

    setExtraCharges([...extraCharges, charge]);
    setAddingCharge(false);
    setNewCharge({
      type: 'food',
      amount: 0,
      description: ''
    });
    toast.success('额外消费已添加');
  };

  // 获取消费类型中文名称
  const getChargeTypeText = (type: string) => {
    const typeMap: Record<string, string> = {
      'food': '餐饮',
      'laundry': '洗衣',
      'spa': 'SPA',
      'other': '其他'
    };
    return typeMap[type] || type;
  };

  // 获取支付方式中文名称
  const getPaymentMethodText = (method: string) => {
    const methodMap: Record<string, string> = {
      'cash': '现金',
      'credit-card': '信用卡',
      'debit-card': '借记卡',
      'mobile-payment': '移动支付'
    };
    return methodMap[method] || method;
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">订单管理</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">管理所有入住订单和消费记录</p>
          </div>
        </div>

        {/* 搜索和过滤 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="w-full md:w-auto">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i className="fa-solid fa-search text-gray-400"></i>
                </div>
                <input
                  type="text"
                  placeholder="搜索订单号、客人姓名、电话或房间号..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full md:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="flex space-x-2 overflow-x-auto pb-2 md:pb-0">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors
                  ${filterStatus === 'all' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                  }`}
              >
                全部
              </button>
              {(['active', 'checked-out', 'cancelled'] as OrderStatus[]).map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors
                    ${filterStatus === status 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                    }`}
                >
                  {getStatusText(status)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 订单列表 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">订单号</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">客人信息</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">房间信息</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">入住日期</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">退房日期</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">房费</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">额外消费</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">已支付</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">状态</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => {
                    const guest = getGuestInfo(order.guestId);
                    const room = getRoomInfo(order.roomId);
                    const roomType = room ? roomTypes.find(type => type.id === room.typeId) : null;
                    const extraTotal = calculateExtraChargesTotal(order.id);
                    const totalPaid = calculateTotalPaid(order.id);
                    const roomPrice = roomType?.price || 0;
                    
                    // 计算入住天数和房费
                    let days = 1;
                    if (order.checkOutDate) {
                      const checkIn = new Date(order.checkInDate);
                      const checkOut = new Date(order.checkOutDate);
                      days = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
                    }
                    const roomTotal = roomPrice * days;
                    const grandTotal = roomTotal + extraTotal;
                    const balance = grandTotal - totalPaid;
                    
                    return (
                      <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                          {order.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          {guest ? (
                            <>
                              <div>{guest.name}</div>
                              <div>{guest.phone}</div>
                              <div className="text-xs text-gray-400 dark:text-gray-500">{guest.idNumber}</div>
                            </>
                          ) : (
                            '未知客人'
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          {room ? (
                            <>
                              <div>房间 {room.number}</div>
                              <div>{getRoomTypeName(room.typeId)}</div>
                            </>
                          ) : (
                            '未知房间'
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          {new Date(order.checkInDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          {order.checkOutDate 
                            ? new Date(order.checkOutDate).toLocaleDateString() 
                            : '未退房'
                          }
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          ¥{roomTotal.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          ¥{extraTotal.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          ¥{totalPaid.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(order.status)}`}>
                            {getStatusText(order.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          <div className="flex space-x-2">
                            {/* 查看详情按钮 */}
                            <button
                              onClick={() => setEditingOrder(order)}
                              className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                            >
                              <i className="fa-solid fa-eye"></i>
                            </button>
                            
                            {/* 添加消费按钮 */}
                            {order.status === 'active' && (
                              <button
                                onClick={() => {
                                  setEditingOrder(order);
                                  setAddingCharge(true);
                                }}
                                className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                              >
                                <i className="fa-solid fa-plus-circle"></i>
                              </button>
                            )}
                            
                            {/* 退房按钮 */}
                            {order.status === 'active' && (
                              <button
                                onClick={() => handleCheckOut(order.id)}
                                className="text-amber-600 hover:text-amber-900 dark:text-amber-400 dark:hover:text-amber-300"
                              >
                                <i className="fa-solid fa-sign-out"></i>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={10} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                      <div className="flex flex-col items-center">
                        <i className="fa-solid fa-file-invoice text-4xl mb-2 text-gray-300 dark:text-gray-600"></i>
                        <p>没有找到符合条件的订单记录</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 订单详情弹窗 */}
      {editingOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">订单详情 - {editingOrder.id}</h2>
              <button
                onClick={() => {
                  setEditingOrder(null);
                  setAddingCharge(false);
                }}
                className="text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400"
              >
                <i className="fa-solid fa-times text-xl"></i>
              </button>
            </div>
            
            <div className="p-6">
              {addingCharge ? (
                // 添加额外消费表单
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white">添加额外消费</h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">消费类型</label>
                    <select
                      value={newCharge.type}
                      onChange={(e) => setNewCharge({ ...newCharge, type: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="food">餐饮</option>
                      <option value="laundry">洗衣</option>
                      <option value="spa">SPA</option>
                      <option value="other">其他</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">金额</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={newCharge.amount}
                      onChange={(e) => setNewCharge({ ...newCharge, amount: Number(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="0.00"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">描述</label>
                    <input
                      type="text"
                      value={newCharge.description}
                      onChange={(e) => setNewCharge({ ...newCharge, description: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="输入消费描述..."
                    />
                  </div>
                  
                  <div className="flex justify-end space-x-4 pt-4">
                    <button
                      onClick={() => {
                        setAddingCharge(false);
                        setNewCharge({
                          type: 'food',
                          amount: 0,
                          description: ''
                        });
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      取消
                    </button>
                    <button
                      onClick={() => handleAddExtraCharge(editingOrder.id)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      添加
                    </button>
                  </div>
                </div>
              ) : (
                // 订单详情
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* 客人信息 */}
                    <div className="bg-gray-50 dark:bg-gray-750 p-4 rounded-lg">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">客人信息</h3>
                      {getGuestInfo(editingOrder.guestId) ? (
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="text-gray-500 dark:text-gray-400">姓名: </span>
                            <span className="text-gray-800 dark:text-white">{getGuestInfo(editingOrder.guestId)?.name}</span>
                          </div>
                          <div>
                            <span className="text-gray-500 dark:text-gray-400">电话: </span>
                            <span className="text-gray-800 dark:text-white">{getGuestInfo(editingOrder.guestId)?.phone}</span>
                          </div>
                          <div>
                            <span className="text-gray-500 dark:text-gray-400">身份证: </span>
                            <span className="text-gray-800 dark:text-white">{getGuestInfo(editingOrder.guestId)?.idNumber}</span>
                          </div>
                          <div>
                            <span className="text-gray-500 dark:text-gray-400">邮箱: </span>
                            <span className="text-gray-800 dark:text-white">{getGuestInfo(editingOrder.guestId)?.email}</span>
                          </div>
                          <div>
                            <span className="text-gray-500 dark:text-gray-400">地址: </span>
                            <span className="text-gray-800 dark:text-white">{getGuestInfo(editingOrder.guestId)?.address}</span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400">客人信息不可用</p>
                      )}
                    </div>
                    
                    {/* 房间信息 */}
                    <div className="bg-gray-50 dark:bg-gray-750 p-4 rounded-lg">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">房间信息</h3>
                      {getRoomInfo(editingOrder.roomId) ? (
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="text-gray-500 dark:text-gray-400">房间号: </span>
                            <span className="text-gray-800 dark:text-white">{getRoomInfo(editingOrder.roomId)?.number}</span>
                          </div>
                          <div>
                            <span className="text-gray-500 dark:text-gray-400">房间类型: </span>
                            <span className="text-gray-800 dark:text-white">
                              {getRoomTypeName(getRoomInfo(editingOrder.roomId)?.typeId || '')}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500 dark:text-gray-400">楼层: </span>
                            <span className="text-gray-800 dark:text-white">{getRoomInfo(editingOrder.roomId)?.floor}楼</span>
                          </div>
                          <div>
                            <span className="text-gray-500 dark:text-gray-400">吸烟政策: </span>
                            <span className="text-gray-800 dark:text-white">
                              {getRoomInfo(editingOrder.roomId)?.isSmoking ? '允许吸烟' : '无烟房间'}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400">房间信息不可用</p>
                      )}
                    </div>
                  </div>
                  
                  {/* 入住信息 */}
                  <div className="bg-gray-50 dark:bg-gray-750 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">入住信息</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">入住日期: </span>
                        <span className="text-gray-800 dark:text-white">
                          {new Date(editingOrder.checkInDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">退房日期: </span>
                        <span className="text-gray-800 dark:text-white">
                          {editingOrder.checkOutDate 
                            ? new Date(editingOrder.checkOutDate).toLocaleDateString() 
                            : '未退房'
                          }
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">预订号: </span>
                        <span className="text-gray-800 dark:text-white">
                          {editingOrder.reservationId || '无'}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">订单状态: </span>
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(editingOrder.status)}`}>
                          {getStatusText(editingOrder.status)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* 额外消费 */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">额外消费</h3>
                    {getOrderExtraCharges(editingOrder.id).length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-gray-100 dark:bg-gray-700">
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">类型</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">描述</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">金额</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">时间</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {getOrderExtraCharges(editingOrder.id).map((charge) => (
                              <tr key={charge.id}>
                                <td className="px-4 py-2 text-gray-500 dark:text-gray-300">{getChargeTypeText(charge.type)}</td>
                                <td className="px-4 py-2 text-gray-800 dark:text-white">{charge.description}</td>
                                <td className="px-4 py-2 text-gray-800 dark:text-white">¥{charge.amount.toLocaleString()}</td>
                                <td className="px-4 py-2 text-gray-500 dark:text-gray-400">
                                  {new Date(charge.createdAt).toLocaleString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 dark:text-gray-400">暂无额外消费记录</p>
                    )}
                  </div>
                  
                  {/* 支付记录 */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">支付记录</h3>
                    {getOrderPayments(editingOrder.id).length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-gray-100 dark:bg-gray-700">
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">金额</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">支付方式</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">交易号</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">时间</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {getOrderPayments(editingOrder.id).map((payment) => (
                              <tr key={payment.id}>
                                <td className="px-4 py-2 text-gray-800 dark:text-white">¥{payment.amount.toLocaleString()}</td>
                                <td className="px-4 py-2 text-gray-500 dark:text-gray-300">{getPaymentMethodText(payment.method)}</td>
                                <td className="px-4 py-2 text-gray-500 dark:text-gray-400">{payment.transactionId}</td>
                                <td className="px-4 py-2 text-gray-500 dark:text-gray-400">
                                  {new Date(payment.createdAt).toLocaleString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 dark:text-gray-400">暂无支付记录</p>
                    )}
                  </div>
                  
                  {/* 费用汇总 */}
                  <div className="bg-gray-50 dark:bg-gray-750 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">费用汇总</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">房费: </span>
                        <span className="text-gray-800 dark:text-white">¥{editingOrder.totalAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">额外消费: </span>
                        <span className="text-gray-800 dark:text-white">¥{calculateExtraChargesTotal(editingOrder.id).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">已支付: </span>
                        <span className="text-gray-800 dark:text-white">¥{calculateTotalPaid(editingOrder.id).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between font-semibold pt-2 border-t border-gray-200 dark:border-gray-700">
                        <span className="text-gray-800 dark:text-white">总计: </span>
                        <span className="text-blue-600 dark:text-blue-400">
                          ¥{(editingOrder.totalAmount + calculateExtraChargesTotal(editingOrder.id)).toLocaleString()}
                        </span>
                      </div>
                      {editingOrder.status === 'active' && (
                        <div className="flex justify-between font-semibold text-red-600 dark:text-red-400 pt-2">
                          <span>待支付: </span>
                          <span>
                            ¥{(editingOrder.totalAmount + calculateExtraChargesTotal(editingOrder.id) - calculateTotalPaid(editingOrder.id)).toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* 操作按钮 */}
                  {editingOrder.status === 'active' && (
                    <div className="flex justify-end pt-4">
                      <button
                        onClick={() => setAddingCharge(true)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 transition-colors"
                      >
                        <i className="fa-solid fa-plus-circle mr-1"></i> 添加消费
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}