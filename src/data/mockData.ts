import { User, RoomType, Room, Reservation, Guest, Order, ExtraCharge, Payment, CleaningRecord, SystemStats } from '@/types';
import { format } from 'date-fns';

// 模拟数据生成函数

// 生成用户数据
export const mockUsers: User[] = [
  {
    id: '1',
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    name: '管理员',
    email: 'admin@hotel.com',
    phone: '13800138000',
    createdAt: '2025-01-01T00:00:00Z',
    lastLogin: '2025-11-30T16:00:00Z'
  },
  {
    id: '2',
    username: 'reception',
    password: 'reception123',
    role: 'receptionist',
    name: '前台接待',
    email: 'reception@hotel.com',
    phone: '13800138001',
    createdAt: '2025-01-02T00:00:00Z',
    lastLogin: '2025-11-30T15:30:00Z'
  },
  {
    id: '3',
    username: 'housekeep',
    password: 'housekeep123',
    role: 'housekeeping',
    name: '客房服务',
    email: 'housekeeping@hotel.com',
    phone: '13800138002',
    createdAt: '2025-01-03T00:00:00Z',
    lastLogin: '2025-11-30T14:00:00Z'
  },
  {
    id: '4',
    username: 'manager',
    password: 'manager123',
    role: 'manager',
    name: '经理',
    email: 'manager@hotel.com',
    phone: '13800138003',
    createdAt: '2025-01-04T00:00:00Z',
    lastLogin: '2025-11-30T13:00:00Z'
  }
];

// 生成客房类型数据
export const mockRoomTypes: RoomType[] = [
  {
    id: '1',
    name: '标准间',
    description: '舒适的标准客房，配备一张大床或两张单人床',
    price: 380,
    capacity: 2,
    size: 25,
    amenities: ['免费WiFi', '空调', '电视', '独立卫浴', '早餐'],
    imageUrl: 'https://space.coze.cn/api/coze_space/gen_image?image_size=landscape_16_9&prompt=hotel%20standard%20room%2C%20clean%2C%20modern%2C%20comfortable&sign=91ecfd686baaafdfd3a9872e450fe090'
  },
  {
    id: '2',
    name: '豪华间',
    description: '宽敞的豪华客房，配备豪华大床和高级设施',
    price: 580,
    capacity: 2,
    size: 35,
    amenities: ['免费WiFi', '空调', '电视', '独立卫浴', '早餐', '迷你吧', '保险箱'],
    imageUrl: 'https://space.coze.cn/api/coze_space/gen_image?image_size=landscape_16_9&prompt=hotel%20deluxe%20room%2C%20luxury%2C%20spacious%2C%20elegant&sign=687e00240c65d8f5963f8fb8b117bfb7'
  },
  {
    id: '3',
    name: '套房',
    description: '豪华套房，独立客厅和卧室，尊享贵宾服务',
    price: 880,
    capacity: 3,
    size: 55,
    amenities: ['免费WiFi', '空调', '电视', '独立卫浴', '早餐', '迷你吧', '保险箱', '行政礼遇'],
    imageUrl: 'https://space.coze.cn/api/coze_space/gen_image?image_size=landscape_16_9&prompt=hotel%20suite%2C%20executive%2C%20luxurious%2C%20living%20room&sign=d520532579b02483e0a1ceedef6e884d'
  },
  {
    id: '4',
    name: '家庭房',
    description: '适合家庭入住的房间，配备多张床和儿童设施',
    price: 680,
    capacity: 4,
    size: 45,
    amenities: ['免费WiFi', '空调', '电视', '独立卫浴', '早餐', '儿童床', '儿童玩具'],
    imageUrl: 'https://space.coze.cn/api/coze_space/gen_image?image_size=landscape_16_9&prompt=hotel%20family%20room%2C%20spacious%2C%20kid-friendly%2C%20multiple%20beds&sign=2f78faca322ed82be61e8bb3f34b25ac'
  }
];

// 生成客房数据
export const mockRooms: Room[] = [
  // 标准间
  { id: '1', number: '101', typeId: '1', status: 'available', floor: 1, isSmoking: false, notes: '靠近电梯', lastCleaned: '2025-11-30T10:00:00Z' },
  { id: '2', number: '102', typeId: '1', status: 'occupied', floor: 1, isSmoking: false, notes: '', lastCleaned: '2025-11-30T09:00:00Z' },
  { id: '3', number: '103', typeId: '1', status: 'reserved', floor: 1, isSmoking: true, notes: '吸烟房', lastCleaned: '2025-11-30T08:30:00Z' },
  
  // 豪华间
  { id: '4', number: '201', typeId: '2', status: 'available', floor: 2, isSmoking: false, notes: '风景好', lastCleaned: '2025-11-30T11:00:00Z' },
  { id: '5', number: '202', typeId: '2', status: 'occupied', floor: 2, isSmoking: false, notes: '', lastCleaned: '2025-11-30T09:30:00Z' },
  
  // 套房
  { id: '6', number: '301', typeId: '3', status: 'available', floor: 3, isSmoking: false, notes: '豪华套房', lastCleaned: '2025-11-30T10:30:00Z' },
  { id: '7', number: '302', typeId: '3', status: 'reserved', floor: 3, isSmoking: false, notes: '', lastCleaned: '2025-11-30T08:00:00Z' },
  
  // 家庭房
  { id: '8', number: '401', typeId: '4', status: 'available', floor: 4, isSmoking: false, notes: '适合家庭', lastCleaned: '2025-11-30T11:30:00Z' },
  { id: '9', number: '402', typeId: '4', status: 'cleaning', floor: 4, isSmoking: false, notes: '', lastCleaned: '2025-11-30T09:45:00Z' },
  { id: '10', number: '403', typeId: '4', status: 'maintenance', floor: 4, isSmoking: false, notes: '需要维修', lastCleaned: '2025-11-29T16:00:00Z' }
];

// 生成客户数据
export const mockGuests: Guest[] = [
  {
    id: '1',
    name: '张三',
    idNumber: '110101199001011234',
    phone: '13900139001',
    email: 'zhangsan@example.com',
    address: '北京市朝阳区',
    nationality: '中国',
    dateOfBirth: '1990-01-01'
  },
  {
    id: '2',
    name: '李四',
    idNumber: '310101199202022345',
    phone: '13900139002',
    email: 'lisi@example.com',
    address: '上海市浦东新区',
    nationality: '中国',
    dateOfBirth: '1992-02-02'
  },
  {
    id: '3',
    name: '王五',
    idNumber: '440101199503033456',
    phone: '13900139003',
    email: 'wangwu@example.com',
    address: '广州市天河区',
    nationality: '中国',
    dateOfBirth: '1995-03-03'
  }
];

// 生成预订数据
export const mockReservations: Reservation[] = [
  {
    id: '1',
    guestName: '张三',
    guestPhone: '13900139001',
    guestEmail: 'zhangsan@example.com',
    roomTypeId: '1',
    checkInDate: '2025-11-30',
    checkOutDate: '2025-12-02',
    numberOfGuests: 2,
    status: 'confirmed',
    totalPrice: 760,
    deposit: 200,
    source: 'online',
    createdAt: '2025-11-28T10:00:00Z',
    notes: '无特殊要求'
  },
  {
    id: '2',
    guestName: '李四',
    guestPhone: '13900139002',
    guestEmail: 'lisi@example.com',
    roomTypeId: '2',
    checkInDate: '2025-12-01',
    checkOutDate: '2025-12-03',
    numberOfGuests: 2,
    status: 'pending',
    totalPrice: 1160,
    deposit: 300,
    source: 'offline',
    createdAt: '2025-11-29T14:30:00Z',
    createdBy: '2',
    notes: '需要安静的房间'
  },
  {
    id: '3',
    guestName: '王五',
    guestPhone: '13900139003',
    guestEmail: 'wangwu@example.com',
    roomTypeId: '4',
    checkInDate: '2025-12-02',
    checkOutDate: '2025-12-05',
    numberOfGuests: 4,
    status: 'checked-in',
    totalPrice: 2040,
    deposit: 500,
    source: 'online',
    createdAt: '2025-11-27T09:15:00Z',
    notes: '家庭入住，需要儿童设施'
  }
];

// 生成订单数据
export const mockOrders: Order[] = [
  {
    id: '1',
    reservationId: '3',
    guestId: '3',
    roomId: '5',
    checkInDate: '2025-11-30',
    checkOutDate: '2025-12-03',
    status: 'active',
    totalAmount: 1740,
    paidAmount: 500,
    createdAt: '2025-11-30T10:30:00Z',
    createdBy: '2'
  },
  {
    id: '2',
    guestId: '1',
    roomId: '2',
    checkInDate: '2025-11-29',
    checkOutDate: '2025-12-01',
    status: 'checked-out',
    totalAmount: 760,
    paidAmount: 760,
    createdAt: '2025-11-29T15:00:00Z',
    createdBy: '2'
  }
];

// 生成额外消费数据
export const mockExtraCharges: ExtraCharge[] = [
  {
    id: '1',
    orderId: '1',
    type: 'food',
    description: '晚餐消费',
    amount: 280,
    createdAt: '2025-11-30T19:30:00Z',
    createdBy: '2'
  },
  {
    id: '2',
    orderId: '1',
    type: 'laundry',
    description: '洗衣服务',
    amount: 120,
    createdAt: '2025-11-30T16:45:00Z',
    createdBy: '2'
  }
];

// 生成支付数据
export const mockPayments: Payment[] = [
  {
    id: '1',
    orderId: '1',
    amount: 500,
    method: 'credit-card',
    transactionId: 'CC20251130001',
    status: 'completed',
    createdAt: '2025-11-30T10:35:00Z',
    processedBy: '2'
  },
  {
    id: '2',
    orderId: '2',
    amount: 760,
    method: 'cash',
    transactionId: 'CS20251201001',
    status: 'completed',
    createdAt: '2025-12-01T11:00:00Z',
    processedBy: '2'
  }
];

// 生成清洁记录数据
export const mockCleaningRecords: CleaningRecord[] = [
  {
    id: '1',
    roomId: '1',
    cleanedBy: '3',
    cleanedAt: '2025-11-30T10:00:00Z',
    notes: '常规清洁',
    status: 'clean'
  },
  {
    id: '2',
    roomId: '2',
    cleanedBy: '3',
    cleanedAt: '2025-11-30T09:00:00Z',
    notes: '入住清洁',
    status: 'clean'
  },
  {
    id: '3',
    roomId: '9',
    cleanedBy: '3',
    cleanedAt: '2025-11-30T09:45:00Z',
    notes: '正在清洁中',
    status: 'dirty'
  }
];

// 生成系统统计数据
export const mockSystemStats: SystemStats = {
  totalRooms: 10,
  availableRooms: 5,
  occupiedRooms: 2,
  totalReservations: 3,
  pendingReservations: 1,
  checkedInGuests: 3,
  todayRevenue: 1260,
  monthlyRevenue: 35000
};

// 获取当前日期的格式化字符串
export const getCurrentDate = () => {
  return format(new Date(), 'yyyy-MM-dd');
};

// 获取当前日期时间的格式化字符串
export const getCurrentDateTime = () => {
  return format(new Date(), 'yyyy-MM-ddTHH:mm:ssZ');
};

// 计算两个日期之间的天数
export const getDaysBetweenDates = (startDate: string, endDate: string) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};