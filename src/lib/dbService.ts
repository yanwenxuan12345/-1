// 数据库服务模块（用于Oracle数据库连接）
import { User, Room, Reservation, Guest, Order, ExtraCharge, Payment, CleaningRecord, RoomType } from '../types';
import { mockUsers, mockRooms, mockReservations, mockGuests, mockOrders, mockExtraCharges, mockPayments, mockCleaningRecords, mockRoomTypes } from '../data/mockData';
import { getConnection, releaseConnection } from './oracleConfig';

// 数据库服务基类
class BaseDbService {
  protected async executeQuery<T>(query: string, params: any[] = []): Promise<T[]> {
    try {
      // 模拟数据库查询延迟
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // 返回模拟数据 - 实际应用中应连接Oracle数据库
      return [];
    } catch (error) {
      console.error('数据库查询错误:', error);
      // 在实际环境中应该抛出错误或返回有意义的错误信息
      throw error;
    }
  }

  protected async executeUpdate(query: string, params: any[] = []): Promise<number> {
    try {
      // 模拟数据库更新延迟
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // 模拟成功更新了一行 - 实际应用中应连接Oracle数据库
      return 1;
    } catch (error) {
      console.error('数据库更新错误:', error);
      // 在实际环境中应该抛出错误或返回有意义的错误信息
      throw error;
    }
  }
}

// 用户数据服务
export class UserDbService extends BaseDbService {
  async getAllUsers(): Promise<User[]> {
    try {
      // 在实际应用中，这里应该查询Oracle数据库
      // const connection = await getConnection();
      // const query = 'SELECT * FROM users';
      // const result = await connection.execute(query);
      // await releaseConnection(connection);
      // return result.rows as User[];
      
      return mockUsers;
    } catch (error) {
      console.error('获取用户列表失败:', error);
      throw error;
    }
  }

  async getUserById(id: string): Promise<User | null> {
    try {
      // 在实际应用中，这里应该查询Oracle数据库
      // const connection = await getConnection();
      // const query = 'SELECT * FROM users WHERE id = :id';
      // const result = await connection.execute(query, [id]);
      // await releaseConnection(connection);
      // return result.rows.length > 0 ? (result.rows[0] as User) : null;
      
      return mockUsers.find(user => user.id === id) || null;
    } catch (error) {
      console.error('获取用户信息失败:', error);
      throw error;
    }
  }

  async getUserByUsername(username: string): Promise<User | null> {
    try {
      // 在实际应用中，这里应该查询Oracle数据库
      // const connection = await getConnection();
      // const query = 'SELECT * FROM users WHERE username = :username';
      // const result = await connection.execute(query, [username]);
      // await releaseConnection(connection);
      // return result.rows.length > 0 ? (result.rows[0] as User) : null;
      
      return mockUsers.find(user => user.username === username) || null;
    } catch (error) {
      console.error('获取用户信息失败:', error);
      throw error;
    }
  }

  async createUser(user: Omit<User, 'id' | 'createdAt' | 'lastLogin'>): Promise<User> {
    try {
      // 在实际应用中，这里应该插入数据到Oracle数据库
      // const connection = await getConnection();
      // const query = `INSERT INTO users (username, password, role, name, email, phone, created_at, last_login) 
      //                VALUES (:username, :password, :role, :name, :email, :phone, SYSDATE, SYSDATE) 
      //                RETURNING id, created_at, last_login INTO :id, :createdAt, :lastLogin`;
      
      // const result = await connection.execute(
      //   query,
      //   {
      //     username: user.username,
      //     password: user.password,
      //     role: user.role,
      //     name: user.name,
      //     email: user.email,
      //     phone: user.phone,
      //     id: { type: 2001, dir: 3 }, // VARCHAR2, OUT
      //     createdAt: { type: 12, dir: 3 }, // DATE, OUT
      //     lastLogin: { type: 12, dir: 3 } // DATE, OUT
      //   },
      //   { autoCommit: true }
      // );
      
      // await releaseConnection(connection);
      
      // return {
      //   ...user,
      //   id: result.outBinds.id[0],
      //   createdAt: result.outBinds.createdAt[0].toISOString(),
      //   lastLogin: result.outBinds.lastLogin[0].toISOString()
      // };
      
      const newUser: User = {
        ...user,
        id: `USER-${Date.now()}`,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString()
      };
      
      return newUser;
    } catch (error) {
      console.error('创建用户失败:', error);
      throw error;
    }
  }

  async updateUser(user: User): Promise<number> {
    try {
      // 在实际应用中，这里应该更新Oracle数据库中的数据
      // const connection = await getConnection();
      // const query = `UPDATE users 
      //                SET username = :username, role = :role, name = :name, email = :email, phone = :phone, last_login = :lastLogin 
      //                WHERE id = :id`;
      
      // const result = await connection.execute(
      //   query,
      //   [user.username, user.role, user.name, user.email, user.phone, new Date(user.lastLogin), user.id],
      //   { autoCommit: true }
      // );
      
      // await releaseConnection(connection);
      // return result.rowsAffected || 0;
      
      return 1;
    } catch (error) {
      console.error('更新用户失败:', error);
      throw error;
    }
  }

  async deleteUser(id: string): Promise<number> {
    try {
      // 在实际应用中，这里应该从Oracle数据库中删除数据
      // const connection = await getConnection();
      // const query = 'DELETE FROM users WHERE id = :id';
      // const result = await connection.execute(query, [id], { autoCommit: true });
      // await releaseConnection(connection);
      // return result.rowsAffected || 0;
      
      return 1;
    } catch (error) {
      console.error('删除用户失败:', error);
      throw error;
    }
  }
}

// 房间数据服务
export class RoomDbService extends BaseDbService {
  async getAllRooms(): Promise<Room[]> {
    // 在实际应用中，这里应该查询Oracle数据库
    return mockRooms;
  }

  async getRoomById(id: string): Promise<Room | null> {
    // 在实际应用中，这里应该查询Oracle数据库
    return mockRooms.find(room => room.id === id) || null;
  }

  async getRoomsByStatus(status: string): Promise<Room[]> {
    // 在实际应用中，这里应该查询Oracle数据库
    return mockRooms.filter(room => room.status === status);
  }

  async updateRoomStatus(id: string, status: string): Promise<number> {
    // 在实际应用中，这里应该更新Oracle数据库中的数据
    return 1;
  }

  async updateRoom(room: Room): Promise<number> {
    // 在实际应用中，这里应该更新Oracle数据库中的数据
    return 1;
  }
}

// 预订数据服务
export class ReservationDbService extends BaseDbService {
  async getAllReservations(): Promise<Reservation[]> {
    // 在实际应用中，这里应该查询Oracle数据库
    return mockReservations;
  }

  async getReservationsByStatus(status: string): Promise<Reservation[]> {
    // 在实际应用中，这里应该查询Oracle数据库
    return mockReservations.filter(reservation => reservation.status === status);
  }

  async getReservationById(id: string): Promise<Reservation | null> {
    // 在实际应用中，这里应该查询Oracle数据库
    return mockReservations.find(reservation => reservation.id === id) || null;
  }

  async createReservation(reservation: Omit<Reservation, 'id' | 'createdAt'>): Promise<Reservation> {
    // 在实际应用中，这里应该插入数据到Oracle数据库
    const newReservation: Reservation = {
      ...reservation,
      id: `RES-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    
    return newReservation;
  }

  async updateReservation(reservation: Reservation): Promise<number> {
    // 在实际应用中，这里应该更新Oracle数据库中的数据
    return 1;
  }

  async cancelReservation(id: string): Promise<number> {
    // 在实际应用中，这里应该更新Oracle数据库中的数据
    return 1;
  }
}

// 订单数据服务
export class OrderDbService extends BaseDbService {
  async getAllOrders(): Promise<Order[]> {
    // 在实际应用中，这里应该查询Oracle数据库
    return mockOrders;
  }

  async getOrderById(id: string): Promise<Order | null> {
    // 在实际应用中，这里应该查询Oracle数据库
    return mockOrders.find(order => order.id === id) || null;
  }

  async createOrder(order: Omit<Order, 'id' | 'createdAt'>): Promise<Order> {
    // 在实际应用中，这里应该插入数据到Oracle数据库
    const newOrder: Order = {
      ...order,
      id: `ORDER-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    
    return newOrder;
  }

  async updateOrder(order: Order): Promise<number> {
    // 在实际应用中，这里应该更新Oracle数据库中的数据
    return 1;
  }

  async checkOutOrder(id: string, checkOutDate: string, totalAmount: number): Promise<number> {
    // 在实际应用中，这里应该更新Oracle数据库中的数据
    return 1;
  }
}

// 客户数据服务
export class GuestDbService extends BaseDbService {
  async getAllGuests(): Promise<Guest[]> {
    // 在实际应用中，这里应该查询Oracle数据库
    return mockGuests;
  }

  async getGuestById(id: string): Promise<Guest | null> {
    // 在实际应用中，这里应该查询Oracle数据库
    return mockGuests.find(guest => guest.id === id) || null;
  }

  async getGuestByIdNumber(idNumber: string): Promise<Guest | null> {
    // 在实际应用中，这里应该查询Oracle数据库
    return mockGuests.find(guest => guest.idNumber === idNumber) || null;
  }

  async createGuest(guest: Omit<Guest, 'id'>): Promise<Guest> {
    // 在实际应用中，这里应该插入数据到Oracle数据库
    const newGuest: Guest = {
      ...guest,
      id: `GUEST-${Date.now()}`
    };
    
    return newGuest;
  }

  async updateGuest(guest: Guest): Promise<number> {
    // 在实际应用中，这里应该更新Oracle数据库中的数据
    return 1;
  }
}

// 额外消费数据服务
export class ExtraChargeDbService extends BaseDbService {
  async getChargesByOrderId(orderId: string): Promise<ExtraCharge[]> {
    // 在实际应用中，这里应该查询Oracle数据库
    return mockExtraCharges.filter(charge => charge.orderId === orderId);
  }

  async createCharge(charge: Omit<ExtraCharge, 'id' | 'createdAt'>): Promise<ExtraCharge> {
    // 在实际应用中，这里应该插入数据到Oracle数据库
    const newCharge: ExtraCharge = {
      ...charge,
      id: `CHARGE-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    
    return newCharge;
  }
}

// 支付数据服务
export class PaymentDbService extends BaseDbService {
  async getPaymentsByOrderId(orderId: string): Promise<Payment[]> {
    // 在实际应用中，这里应该查询Oracle数据库
    return mockPayments.filter(payment => payment.orderId === orderId);
  }

  async createPayment(payment: Omit<Payment, 'id' | 'createdAt'>): Promise<Payment> {
    // 在实际应用中，这里应该插入数据到Oracle数据库
    const newPayment: Payment = {
      ...payment,
      id: `PAY-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    
    return newPayment;
  }
}

// 清洁记录数据服务
export class CleaningRecordDbService extends BaseDbService {
  async getRecordsByRoomId(roomId: string): Promise<CleaningRecord[]> {
    // 在实际应用中，这里应该查询Oracle数据库
    return mockCleaningRecords.filter(record => record.roomId === roomId);
  }

  async createRecord(record: Omit<CleaningRecord, 'id' | 'cleanedAt'>): Promise<CleaningRecord> {
    // 在实际应用中，这里应该插入数据到Oracle数据库
    const newRecord: CleaningRecord = {
      ...record,
      id: `CLEAN-${Date.now()}`,
      cleanedAt: new Date().toISOString()
    };
    
    return newRecord;
  }
}

// 房间类型数据服务
export class RoomTypeDbService extends BaseDbService {
  async getAllRoomTypes(): Promise<RoomType[]> {
    // 在实际应用中，这里应该查询Oracle数据库
    return mockRoomTypes;
  }

  async getRoomTypeById(id: string): Promise<RoomType | null> {
    // 在实际应用中，这里应该查询Oracle数据库
    return mockRoomTypes.find(roomType => roomType.id === id) || null;
  }
}

// 系统统计数据服务
export class StatsDbService extends BaseDbService {
  async getSystemStats(): Promise<any> {
    // 在实际应用中，这里应该查询Oracle数据库
    return {
      total_rooms: mockRooms.length,
      available_rooms: mockRooms.filter(room => room.status === 'available').length,
      occupied_rooms: mockRooms.filter(room => room.status === 'occupied').length,
      total_reservations: mockReservations.length,
      pending_reservations: mockReservations.filter(res => res.status === 'pending').length,
      checked_in_guests: mockOrders.filter(order => order.status === 'active').length,
      today_revenue: 1260,
      monthly_revenue: 35000
    };
  }
}

// 导出所有服务实例
export const dbServices = {
  user: new UserDbService(),
  room: new RoomDbService(),
  reservation: new ReservationDbService(),
  order: new OrderDbService(),
  guest: new GuestDbService(),
  extraCharge: new ExtraChargeDbService(),
  payment: new PaymentDbService(),
  cleaningRecord: new CleaningRecordDbService(),
  roomType: new RoomTypeDbService(),
  stats: new StatsDbService()
};