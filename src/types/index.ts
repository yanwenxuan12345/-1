// 定义系统中使用的类型

// 用户角色
export type UserRole = 'admin' | 'receptionist' | 'housekeeping' | 'manager';

// 用户信息
export interface User {
  id: string;
  username: string;
  password: string; // 实际项目中应该存储加密后的密码
  role: UserRole;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  lastLogin: string;
}

// 客房类型
export interface RoomType {
  id: string;
  name: string;
  description: string;
  price: number;
  capacity: number; // 容纳人数
  size: number; // 房间大小（平方米）
  amenities: string[]; // 设施列表
  imageUrl: string;
}

// 客房状态
export type RoomStatus = 'available' | 'reserved' | 'occupied' | 'cleaning' | 'maintenance';

// 客房信息
export interface Room {
  id: string;
  number: string;
  typeId: string;
  status: RoomStatus;
  floor: number;
  isSmoking: boolean;
  notes: string;
  lastCleaned?: string;
}

// 预订状态
export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled' | 'checked-in' | 'checked-out';

// 预订信息
export interface Reservation {
  id: string;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  roomTypeId: string;
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  status: ReservationStatus;
  totalPrice: number;
  deposit: number;
  source: 'online' | 'offline';
  createdAt: string;
  createdBy?: string; // 操作员ID
  notes: string;
}

// 客户信息
export interface Guest {
  id: string;
  name: string;
  idNumber: string;
  phone: string;
  email: string;
  address: string;
  nationality: string;
  dateOfBirth: string;
}

// 订单状态
export type OrderStatus = 'active' | 'checked-out' | 'cancelled';

// 订单信息
export interface Order {
  id: string;
  reservationId?: string;
  guestId: string;
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  status: OrderStatus;
  totalAmount: number;
  paidAmount: number;
  createdAt: string;
  createdBy: string;
}

// 额外消费类型
export type ChargeType = 'food' | 'laundry' | 'spa' | 'other';

// 额外消费记录
export interface ExtraCharge {
  id: string;
  orderId: string;
  type: ChargeType;
  description: string;
  amount: number;
  createdAt: string;
  createdBy: string;
}

// 支付方式
export type PaymentMethod = 'cash' | 'credit-card' | 'debit-card' | 'mobile-payment';

// 支付记录
export interface Payment {
  id: string;
  orderId: string;
  amount: number;
  method: PaymentMethod;
  transactionId: string;
  status: 'completed' | 'failed' | 'pending';
  createdAt: string;
  processedBy: string;
}

// 清洁记录
export interface CleaningRecord {
  id: string;
  roomId: string;
  cleanedBy: string;
  cleanedAt: string;
  notes: string;
  status: 'clean' | 'dirty' | 'needs-inspection';
}

// 系统统计数据
export interface SystemStats {
  totalRooms: number;
  availableRooms: number;
  occupiedRooms: number;
  totalReservations: number;
  pendingReservations: number;
  checkedInGuests: number;
  todayRevenue: number;
  monthlyRevenue: number;
}