import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/authContext';
import { Layout } from '@/components/Layout';
import { mockRooms, mockRoomTypes } from '@/data/mockData';
import { Room, RoomStatus } from '@/types';
import { toast } from 'sonner';

export default function RoomManagement() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomTypes, setRoomTypes] = useState(mockRoomTypes);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 检查认证状态
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // 加载房间数据
  useEffect(() => {
    // 在实际应用中，这里应该从API获取数据
    setRooms(mockRooms);
  }, []);

  // 处理搜索和过滤
  const filteredRooms = rooms.filter(room => {
    const matchesSearch = 
      room.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      roomTypes.find(type => type.id === room.typeId)?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.floor.toString().includes(searchTerm);
    
    const matchesStatus = filterStatus === 'all' || room.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  // 获取房间类型名称
  const getRoomTypeName = (typeId: string) => {
    const roomType = roomTypes.find(type => type.id === typeId);
    return roomType?.name || '未知';
  };

  // 获取房间类型价格
  const getRoomTypePrice = (typeId: string) => {
    const roomType = roomTypes.find(type => type.id === typeId);
    return roomType?.price || 0;
  };

  // 状态标签样式
  const getStatusBadgeClass = (status: RoomStatus) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'reserved':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'occupied':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'cleaning':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'maintenance':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  // 状态中文名称
  const getStatusText = (status: RoomStatus) => {
    const statusMap: Record<RoomStatus, string> = {
      'available': '可用',
      'reserved': '已预订',
      'occupied': '已入住',
      'cleaning': '清洁中',
      'maintenance': '维修中'
    };
    return statusMap[status];
  };

  // 处理更新房间状态
  const handleUpdateRoomStatus = (roomId: string, newStatus: RoomStatus) => {
    setRooms(rooms.map(room => 
      room.id === roomId ? { ...room, status: newStatus } : room
    ));
    toast.success('房间状态已更新');
  };

  // 处理编辑房间信息
  const handleEditRoom = (room: Room) => {
    setEditingRoom(room);
    setIsModalOpen(true);
  };

  // 处理保存房间信息
  const handleSaveRoom = (updatedRoom: Room) => {
    setRooms(rooms.map(room => 
      room.id === updatedRoom.id ? updatedRoom : room
    ));
    setIsModalOpen(false);
    setEditingRoom(null);
    toast.success('房间信息已更新');
  };

  // 处理标记为清洁完成
  const handleMarkAsClean = (roomId: string) => {
    const room = rooms.find(r => r.id === roomId);
    if (room) {
      setRooms(rooms.map(r => 
        r.id === roomId 
          ? { ...r, status: 'available', lastCleaned: new Date().toISOString() } 
          : r
      ));
      toast.success('已标记为清洁完成');
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">客房管理</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">管理酒店所有客房的状态和信息</p>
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
                  placeholder="搜索房间号、类型或楼层..."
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
              {(['available', 'reserved', 'occupied', 'cleaning', 'maintenance'] as RoomStatus[]).map((status) => (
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

        {/* 房间列表 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredRooms.length > 0 ? (
            filteredRooms.map((room) => {
              const roomType = roomTypes.find(type => type.id === room.typeId);
              
              return (
                <div 
                  key={room.id} 
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg"
                >
                  <div className="h-40 bg-gray-100 dark:bg-gray-700 relative">
                    {/* 房间图片占位 */}
                    {roomType?.imageUrl ? (
                      <img 
                        src={roomType.imageUrl} 
                        alt={roomType.name} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <i className="fa-solid fa-bed text-4xl text-gray-400 dark:text-gray-500"></i>
                      </div>
                    )}
                    
                    {/* 房间状态标签 */}
                    <div className="absolute top-3 right-3">
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusBadgeClass(room.status)}`}>
                        {getStatusText(room.status)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                        房间 {room.number}
                      </h3>
                      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                        {room.floor}楼
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                      {roomType?.name || '未知类型'}
                    </p>
                    
                    {roomType && (
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-blue-600 dark:text-blue-400 font-medium">
                          ¥{roomType.price}/晚
                        </span>
                        <span className={`text-xs px-2 py-1 rounded-full ${room.isSmoking ? 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200' : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'}`}>
                          {room.isSmoking ? '吸烟' : '无烟'}
                        </span>
                      </div>
                    )}
                    
                    {room.notes && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                        <i className="fa-solid fa-circle-info mr-1"></i> {room.notes}
                      </p>
                    )}
                    
                    {room.lastCleaned && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                        <i className="fa-solid fa-calendar-check mr-1"></i> 最后清洁: {new Date(room.lastCleaned).toLocaleDateString()}
                      </p>
                    )}
                    
                    <div className="flex flex-wrap gap-2">
                      {/* 状态相关操作按钮 */}
                      {(room.status === 'cleaning' || room.status === 'maintenance') && (
                        <button
                          onClick={() => handleMarkAsClean(room.id)}
                          className="flex-1 px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg shadow hover:bg-green-700 transition-colors"
                        >
                          <i className="fa-solid fa-check mr-1"></i> 完成
                        </button>
                      )}
                      
                      {(room.status === 'available' || room.status === 'reserved') && (
                        <button
                          onClick={() => handleUpdateRoomStatus(room.id, 'maintenance')}
                          className="flex-1 px-3 py-1.5 bg-red-600 text-white text-sm rounded-lg shadow hover:bg-red-700 transition-colors"
                        >
                          <i className="fa-solid fa-wrench mr-1"></i> 维修
                        </button>
                      )}
                      
                      {room.status === 'occupied' && (
                        <button
                          onClick={() => handleUpdateRoomStatus(room.id, 'cleaning')}
                          className="flex-1 px-3 py-1.5 bg-purple-600 text-white text-sm rounded-lg shadow hover:bg-purple-700 transition-colors"
                        >
                          <i className="fa-solid fa-mop mr-1"></i> 待清洁
                        </button>
                      )}
                      
                      {/* 编辑按钮 */}
                      <button
                        onClick={() => handleEditRoom(room)}
                        className="flex-1 px-3 py-1.5 bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200 text-sm rounded-lg shadow hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                      >
                        <i className="fa-solid fa-edit mr-1"></i> 编辑
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full bg-white dark:bg-gray-800 rounded-xl shadow-md p-10 text-center">
              <div className="flex flex-col items-center">
                <i className="fa-solid fa-bed-slip text-4xl mb-3 text-gray-300 dark:text-gray-600"></i>
                <p className="text-gray-500 dark:text-gray-400">没有找到符合条件的房间</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 房间编辑弹窗 */}
      {isModalOpen && editingRoom && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">编辑房间 {editingRoom.number}</h2>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">房间号</label>
                  <input
                    type="text"
                    value={editingRoom.number}
                    onChange={(e) => setEditingRoom({ ...editingRoom, number: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">楼层</label>
                  <input
                    type="number"
                    value={editingRoom.floor}
                    onChange={(e) => setEditingRoom({ ...editingRoom, floor: parseInt(e.target.value) || 1 })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">房间类型</label>
                  <select
                    value={editingRoom.typeId}
                    onChange={(e) => setEditingRoom({ ...editingRoom, typeId: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {roomTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">房间状态</label>
                  <select
                    value={editingRoom.status}
                    onChange={(e) => setEditingRoom({ ...editingRoom, status: e.target.value as RoomStatus })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {(['available', 'reserved', 'occupied', 'cleaning', 'maintenance'] as RoomStatus[]).map((status) => (
                      <option key={status} value={status}>
                        {getStatusText(status)}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={editingRoom.isSmoking}
                      onChange={(e) => setEditingRoom({ ...editingRoom, isSmoking: e.target.checked })}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">允许吸烟</span>
                  </label>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">备注</label>
                  <textarea
                    value={editingRoom.notes}
                    onChange={(e) => setEditingRoom({ ...editingRoom, notes: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[80px]"
                    placeholder="输入房间备注信息..."
                  />
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-4">
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingRoom(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => handleSaveRoom(editingRoom)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}