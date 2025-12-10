import { useState, useEffect } from 'react';
import { Reservation, Guest, Room } from '@/types';
import { mockRoomTypes } from '@/data/mockData';
import { toast } from 'sonner';

interface CheckInFormProps {
  reservation: Reservation | null;
  isNewGuest: boolean;
  availableRooms: Room[];
  onCheckIn: (guest: Guest, roomId: string, reservationId?: string) => void;
  onCancel: () => void;
}

export const CheckInForm: React.FC<CheckInFormProps> = ({ 
  reservation, 
  isNewGuest, 
  availableRooms, 
  onCheckIn, 
  onCancel 
}) => {
  const [guestData, setGuestData] = useState<Guest>({
    id: '',
    name: '',
    idNumber: '',
    phone: '',
    email: '',
    address: '',
    nationality: '中国',
    dateOfBirth: ''
  });
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [additionalGuests, setAdditionalGuests] = useState<Guest[]>([]);

  // 初始化表单数据
  useEffect(() => {
    if (reservation) {
      // 如果有预订信息，预填客人信息
      setGuestData({
        id: '',
        name: reservation.guestName,
        idNumber: '',
        phone: reservation.guestPhone,
        email: reservation.guestEmail,
        address: '',
        nationality: '中国',
        dateOfBirth: ''
      });

      // 默认选择第一个可用房间
      if (availableRooms.length > 0) {
        // 尝试选择与预订房型匹配的房间
        const roomTypeMatch = availableRooms.find(room => room.typeId === reservation.roomTypeId);
        if (roomTypeMatch) {
          setSelectedRoomId(roomTypeMatch.id);
        } else {
          setSelectedRoomId(availableRooms[0].id);
        }
      }
    } else {
      // 新建客人
      setGuestData({
        id: '',
        name: '',
        idNumber: '',
        phone: '',
        email: '',
        address: '',
        nationality: '中国',
        dateOfBirth: ''
      });
      
      // 默认选择第一个可用房间
      if (availableRooms.length > 0) {
        setSelectedRoomId(availableRooms[0].id);
      }
    }

    // 重置额外客人
    setAdditionalGuests([]);
  }, [reservation, availableRooms]);

  // 处理客人信息变化
  const handleGuestChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setGuestData(prev => ({ ...prev, [name]: value }));
  };

  // 添加额外客人
  const handleAddAdditionalGuest = () => {
    setAdditionalGuests(prev => [
      ...prev,
      {
        id: `ADD-${Date.now()}-${prev.length}`,
        name: '',
        idNumber: '',
        phone: '',
        email: '',
        address: '',
        nationality: '中国',
        dateOfBirth: ''
      }
    ]);
  };

  // 更新额外客人信息
  const handleAdditionalGuestChange = (index: number, e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setAdditionalGuests(prev => 
      prev.map((guest, i) => 
        i === index ? { ...guest, [name]: value } : guest
      )
    );
  };

  // 删除额外客人
  const handleRemoveAdditionalGuest = (index: number) => {
    setAdditionalGuests(prev => prev.filter((_, i) => i !== index));
  };

  // 验证表单
  const validateForm = (): boolean => {
    // 验证主客人信息
    if (!guestData.name || !guestData.idNumber || !guestData.phone) {
      toast.error('请填写主客人的姓名、身份证号和联系电话');
      return false;
    }

    // 验证房间选择
    if (!selectedRoomId) {
      toast.error('请选择一个房间');
      return false;
    }

    // 验证额外客人信息
    for (const guest of additionalGuests) {
      if (!guest.name || !guest.idNumber) {
        toast.error('请填写所有额外客人的姓名和身份证号');
        return false;
      }
    }

    // 验证身份证号格式（简单验证）
    const idNumberRegex = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
    if (!idNumberRegex.test(guestData.idNumber)) {
      toast.error('请输入有效的身份证号码');
      return false;
    }

    // 验证电话号码格式
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(guestData.phone)) {
      toast.error('请输入有效的手机号码');
      return false;
    }

    return true;
  };

  // 处理提交
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    // 生成客人ID
    const guestToSubmit: Guest = {
      ...guestData,
      id: guestData.id || `GUEST-${Date.now()}`
    };
    
    // 提交入住信息
    onCheckIn(guestToSubmit, selectedRoomId, reservation?.id);
  };

  // 获取房间类型名称
  const getRoomTypeName = (typeId: string) => {
    const roomType = mockRoomTypes.find(type => type.id === typeId);
    return roomType?.name || '未知';
  };

  // 获取房间类型价格
  const getRoomTypePrice = (typeId: string) => {
    const roomType = mockRoomTypes.find(type => type.id === typeId);
    return roomType?.price || 0;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">
            {reservation ? '办理预订入住' : '散客入住登记'}
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400"
          >
            <i className="fa-solid fa-times text-xl"></i>
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="p-6">
            {/* 主客人信息 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">主客人信息</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    姓名 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={guestData.name}
                    onChange={handleGuestChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="输入客人姓名"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    身份证号 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="idNumber"
                    value={guestData.idNumber}
                    onChange={handleGuestChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="输入18位身份证号"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    联系电话 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={guestData.phone}
                    onChange={handleGuestChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="输入手机号码"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    电子邮箱
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={guestData.email}
                    onChange={handleGuestChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="输入电子邮箱"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    国籍
                  </label>
                  <select
                    name="nationality"
                    value={guestData.nationality}
                    onChange={handleGuestChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="中国">中国</option>
                    <option value="美国">美国</option>
                    <option value="英国">英国</option>
                    <option value="日本">日本</option>
                    <option value="韩国">韩国</option>
                    <option value="其他">其他</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    出生日期
                  </label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={guestData.dateOfBirth}
                    onChange={handleGuestChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    地址
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={guestData.address}
                    onChange={handleGuestChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="输入详细地址"
                  />
                </div>
              </div>
            </div>
            
            {/* 额外客人信息 */}
            {additionalGuests.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">同行人员信息</h3>
                
                {additionalGuests.map((guest, index) => (
                  <div key={guest.id} className="bg-gray-50 dark:bg-gray-750 p-4 rounded-lg mb-4">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-medium text-gray-800 dark:text-white">客人 {index + 1}</h4>
                      <button
                        type="button"
                        onClick={() => handleRemoveAdditionalGuest(index)}
                        className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                      >
                        <i className="fa-solid fa-times"></i>
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          姓名 <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={guest.name}
                          onChange={(e) => handleAdditionalGuestChange(index, e)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="输入客人姓名"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          身份证号 <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="idNumber"
                          value={guest.idNumber}
                          onChange={(e) => handleAdditionalGuestChange(index, e)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="输入18位身份证号"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          联系电话
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={guest.phone}
                          onChange={(e) => handleAdditionalGuestChange(index, e)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="输入手机号码"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          国籍
                        </label>
                        <select
                          name="nationality"
                          value={guest.nationality}
                          onChange={(e) => handleAdditionalGuestChange(index, e)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="中国">中国</option>
                          <option value="美国">美国</option>
                          <option value="英国">英国</option>
                          <option value="日本">日本</option>
                          <option value="韩国">韩国</option>
                          <option value="其他">其他</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* 添加额外客人按钮 */}
            <button
              type="button"
              onClick={handleAddAdditionalGuest}
              className="mb-6 w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <i className="fa-solid fa-plus mr-2"></i>
              添加同行人员
            </button>
            
            {/* 房间选择 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">房间分配</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  选择房间 <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedRoomId}
                  onChange={(e) => setSelectedRoomId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">选择可用房间</option>
                  {availableRooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      房间 {room.number} - {getRoomTypeName(room.typeId)} - ¥{getRoomTypePrice(room.typeId)}/晚
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            {/* 预订信息（如果有） */}
            {reservation && (
              <div className="mb-6 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">预订信息</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">预订号: </span>
                    <span className="text-gray-800 dark:text-white font-medium">{reservation.id}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">预订时间: </span>
                    <span className="text-gray-800 dark:text-white">{new Date(reservation.createdAt).toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">预计入住: </span>
                    <span className="text-gray-800 dark:text-white">{new Date(reservation.checkInDate).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">预计退房: </span>
                    <span className="text-gray-800 dark:text-white">{new Date(reservation.checkOutDate).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">预订房型: </span>
                    <span className="text-gray-800 dark:text-white">{getRoomTypeName(reservation.roomTypeId)}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">预订来源: </span>
                    <span className="text-gray-800 dark:text-white">
                      {reservation.source === 'online' ? '线上渠道' : '线下前台'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition-colors"
            >
              办理入住
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};