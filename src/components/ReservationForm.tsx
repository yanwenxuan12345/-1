import { useState, useEffect } from 'react';
import { Reservation } from '@/types';
import { mockRoomTypes } from '@/data/mockData';
import { toast } from 'sonner';

interface ReservationFormProps {
  reservation: Reservation | null;
  onSave: (reservation: Reservation | Omit<Reservation, 'id' | 'createdAt' | 'status'>) => void;
  onCancel: () => void;
}

export const ReservationForm: React.FC<ReservationFormProps> = ({ 
  reservation, 
  onSave, 
  onCancel 
}) => {
  const [formData, setFormData] = useState({
    guestName: '',
    guestPhone: '',
    guestEmail: '',
    roomTypeId: '',
    checkInDate: '',
    checkOutDate: '',
    numberOfGuests: 2,
    totalPrice: 0,
    deposit: 0,
    source: 'offline' as 'online' | 'offline',
    notes: ''
  });

  // 初始化表单数据
  useEffect(() => {
    if (reservation) {
      setFormData({
        guestName: reservation.guestName,
        guestPhone: reservation.guestPhone,
        guestEmail: reservation.guestEmail,
        roomTypeId: reservation.roomTypeId,
        checkInDate: reservation.checkInDate,
        checkOutDate: reservation.checkOutDate,
        numberOfGuests: reservation.numberOfGuests,
        totalPrice: reservation.totalPrice,
        deposit: reservation.deposit,
        source: reservation.source,
        notes: reservation.notes
      });
    } else {
      // 设置默认日期
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      setFormData({
        guestName: '',
        guestPhone: '',
        guestEmail: '',
        roomTypeId: '',
        checkInDate: today.toISOString().split('T')[0],
        checkOutDate: tomorrow.toISOString().split('T')[0],
        numberOfGuests: 2,
        totalPrice: 0,
        deposit: 0,
        source: 'offline',
        notes: ''
      });
    }
  }, [reservation]);

  // 处理表单变化
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    if (name === 'roomTypeId' || name === 'checkInDate' || name === 'checkOutDate') {
      setFormData(prev => {
        const newData = { ...prev, [name]: value };
        calculatePrice(newData);
        return newData;
      });
    } else if (name === 'numberOfGuests') {
      setFormData(prev => ({ ...prev, [name]: parseInt(value) || 1 }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  // 计算价格
  const calculatePrice = (data: typeof formData) => {
    const roomType = mockRoomTypes.find(type => type.id === data.roomTypeId);
    if (!roomType || !data.checkInDate || !data.checkOutDate) return;

    const checkIn = new Date(data.checkInDate);
    const checkOut = new Date(data.checkOutDate);
    
    // 计算天数
    const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    // 计算总价和押金
    const totalPrice = roomType.price * diffDays;
    const deposit = Math.floor(totalPrice * 0.3); // 押金为总价的30%
    
    setFormData(prev => ({ ...prev, totalPrice, deposit }));
  };

  // 验证表单
  const validateForm = (): boolean => {
    if (!formData.guestName || !formData.guestPhone || !formData.roomTypeId) {
      toast.error('请填写必填字段');
      return false;
    }

    if (!formData.checkInDate || !formData.checkOutDate) {
      toast.error('请选择入住和退房日期');
      return false;
    }

    const checkIn = new Date(formData.checkInDate);
    const checkOut = new Date(formData.checkOutDate);
    
    if (checkOut <= checkIn) {
      toast.error('退房日期必须晚于入住日期');
      return false;
    }

    // 检查是否至少入住一晚
    const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 1) {
      toast.error('预订至少需要一晚');
      return false;
    }

    // 检查房间容量
    const roomType = mockRoomTypes.find(type => type.id === formData.roomTypeId);
    if (roomType && formData.numberOfGuests > roomType.capacity) {
      toast.error(`该房型最多容纳${roomType.capacity}人`);
      return false;
    }

    return true;
  };

  // 处理提交
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    if (reservation) {
      // 更新现有预订
      onSave({
        ...reservation,
        ...formData
      });
    } else {
      // 创建新预订
      onSave(formData);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">
            {reservation ? '编辑预订' : '创建新预订'}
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 客人信息 */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    客人姓名 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="guestName"
                    value={formData.guestName}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="输入客人姓名"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    联系电话 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="guestPhone"
                    value={formData.guestPhone}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="输入联系电话"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    电子邮箱
                  </label>
                  <input
                    type="email"
                    name="guestEmail"
                    value={formData.guestEmail}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="输入电子邮箱"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    客人数量
                  </label>
                  <input
                    type="number"
                    name="numberOfGuests"
                    value={formData.numberOfGuests}
                    onChange={handleChange}
                    min="1"
                    max="10"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              
              {/* 预订信息 */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    房间类型 <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="roomTypeId"
                    value={formData.roomTypeId}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">选择房间类型</option>
                    {mockRoomTypes.map((roomType) => (
                      <option key={roomType.id} value={roomType.id}>
                        {roomType.name} - ¥{roomType.price}/晚 (最多{roomType.capacity}人)
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    入住日期 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="checkInDate"
                    value={formData.checkInDate}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    退房日期 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="checkOutDate"
                    value={formData.checkOutDate}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min={formData.checkInDate ? new Date(formData.checkInDate).toISOString().split('T')[0] : undefined}
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    预订来源
                  </label>
                  <select
                    name="source"
                    value={formData.source}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="offline">线下前台</option>
                    <option value="online">线上渠道</option>
                  </select>
                </div>
              </div>
              
              {/* 价格和备注 */}<div className="md:col-span-2 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      总金额
                    </label>
                    <input
                      type="number"
                      name="totalPrice"
                      value={formData.totalPrice}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-500 dark:text-gray-400"
                      disabled
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      押金
                    </label>
                    <input
                      type="number"
                      name="deposit"
                      value={formData.deposit}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    备注信息
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="输入备注信息（如特殊要求等）"
                  />
                </div>
              </div>
            </div>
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
              {reservation ? '更新预订' : '创建预订'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};