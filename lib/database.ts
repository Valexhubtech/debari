import Dexie, { Table } from 'dexie';
import { v4 as uuidv4 } from 'uuid';

interface EmergencyContact {
  name?: string;
  relationship?: string;
  phone?: string;
  email?: string;
}

interface MedicalRecord {
  allergies?: string[];
  medications?: string[];
  conditions?: string[];
  notes?: string;
}

interface ClientPreferences {
  preferredStaff?: string[];
  preferredServices?: string[];
  communicationMethod?: string;
  appointmentReminders?: boolean;
  marketingEmails?: boolean;
}

interface StaffSchedule {
  monday?: DaySchedule;
  tuesday?: DaySchedule;
  wednesday?: DaySchedule;
  thursday?: DaySchedule;
  friday?: DaySchedule;
  saturday?: DaySchedule;
  sunday?: DaySchedule;
}

interface DaySchedule {
  isWorking: boolean;
  startTime?: string;
  endTime?: string;
  breakStart?: string;
  breakEnd?: string;
}

interface Client {
  id: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  date_of_birth?: string;
  address?: string;
  emergency_contact?: EmergencyContact;
  medical_records?: MedicalRecord;
  preferences?: ClientPreferences;
  membership_status: 'REGULAR' | 'VIP' | 'PREMIUM';
  client_since?: string;
  last_visit?: string;
  total_bookings: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

interface Staff {
  id: string;
  sanity_id?: string;
  name: string;
  title?: string;
  email?: string;
  phone?: string;
  specialties: string[];
  schedule?: StaffSchedule;
  status: 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE';
  created_at: string;
  updated_at: string;
  synced_at?: string;
}

interface Service {
  id: string;
  sanity_id?: string;
  name: string;
  description?: string;
  short_description?: string;
  price: number;
  duration: number; // in minutes
  category?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'COMING_SOON';
  created_at: string;
  updated_at: string;
  synced_at?: string;
}

interface Appointment {
  id: string;
  booking_number: string;
  client_id: string;
  staff_id: string;
  service_id: string;
  appointment_date: string;
  end_date_time?: string;
  status: 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  payment_status: 'UNPAID' | 'PAID' | 'PARTIAL' | 'REFUNDED';
  payment_amount?: number;
  client_notes?: string;
  staff_notes?: string;
  treatment_notes?: string;
  room?: string;
  created_at: string;
  updated_at: string;
  synced_to_postgres: boolean;
  postgres_sync_at?: string;
}

interface SyncStatus {
  id?: number;
  table_name: string;
  last_sync_at?: string;
  sync_direction: 'FROM_SANITY' | 'TO_POSTGRES' | 'BIDIRECTIONAL';
  last_error?: string;
  total_synced: number;
  created_at: string;
  updated_at: string;
}

class BookingDatabase extends Dexie {
  clients!: Table<Client>;
  staff!: Table<Staff>;
  services!: Table<Service>;
  appointments!: Table<Appointment>;
  syncStatus!: Table<SyncStatus>;

  constructor() {
    super('BookingDatabase');
    this.version(1).stores({
      clients: 'id, first_name, last_name, email, phone, membership_status, created_at',
      staff: 'id, sanity_id, name, status, created_at, synced_at',
      services: 'id, sanity_id, name, category, status, price, created_at, synced_at',
      appointments: 'id, booking_number, client_id, staff_id, service_id, appointment_date, status, payment_status, created_at',
      syncStatus: '++id, table_name, sync_direction, created_at'
    });

    // Initialize sync status on database creation
    this.on('ready', () => {
      return this.initializeSyncStatus();
    });
  }

  private async initializeSyncStatus() {
    const existingEntries = await this.syncStatus.count();
    if (existingEntries === 0) {
      await this.syncStatus.bulkAdd([
        {
          table_name: 'services',
          sync_direction: 'FROM_SANITY',
          total_synced: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          table_name: 'staff',
          sync_direction: 'FROM_SANITY',
          total_synced: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          table_name: 'appointments',
          sync_direction: 'TO_POSTGRES',
          total_synced: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          table_name: 'clients',
          sync_direction: 'TO_POSTGRES',
          total_synced: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ]);
    }
  }
}

const db = new BookingDatabase();

export function initDatabase() {
  // Database is automatically initialized when accessed
  console.log('IndexedDB database initialized');
  return db;
}

// Database service functions
export class DatabaseService {
  private db: BookingDatabase;

  constructor() {
    this.db = db;
  }

  // Client operations
  async createClient(clientData: any) {
    const id = uuidv4();
    const now = new Date().toISOString();
    
    const client: Client = {
      id,
      first_name: clientData.firstName,
      last_name: clientData.lastName,
      email: clientData.email,
      phone: clientData.phone,
      date_of_birth: clientData.dateOfBirth,
      address: clientData.address,
      emergency_contact: clientData.emergencyContact || {},
      medical_records: clientData.medicalRecords || {},
      preferences: clientData.preferences || {},
      membership_status: clientData.membershipStatus || 'REGULAR',
      client_since: now,
      total_bookings: 0,
      notes: clientData.notes,
      created_at: now,
      updated_at: now
    };

    await this.db.clients.add(client);
    return { id, ...client };
  }

  async getAllClients() {
    return await this.db.clients.orderBy('last_name').toArray();
  }

  async getClientById(id: string) {
    return await this.db.clients.get(id);
  }

  async updateClient(id: string, clientData: any) {
    const now = new Date().toISOString();
    await this.db.clients.update(id, {
      ...clientData,
      updated_at: now
    });
    return await this.getClientById(id);
  }

  async deleteClient(id: string) {
    await this.db.clients.delete(id);
    return true;
  }

  // Service operations
  async syncServices(services: any[]) {
    const now = new Date().toISOString();
    const serviceRecords: Service[] = services.map(service => ({
      id: service._id,
      sanity_id: service._id,
      name: service.name,
      description: service.description,
      short_description: service.shortDescription,
      price: service.pricing?.basePrice || 0,
      duration: service.sessionOptions?.duration || 60,
      category: service.category?.name || 'General',
      status: (service.status || 'active').toUpperCase() as 'ACTIVE' | 'INACTIVE' | 'COMING_SOON',
      created_at: now,
      updated_at: now,
      synced_at: now
    }));

    // Preserve locally created services that haven't been synced yet
    const localServices = await this.db.services.where('sanity_id').equals('').toArray();
    
    await this.db.services.clear();
    await this.db.services.bulkAdd([...serviceRecords, ...localServices]);
    await this.updateSyncStatus('services', 'FROM_SANITY', services.length);
  }

  async createService(serviceData: any) {
    const id = uuidv4();
    const now = new Date().toISOString();
    
    const service: Service = {
      id,
      sanity_id: '', // Will be updated when synced
      name: serviceData.name,
      description: serviceData.description,
      short_description: serviceData.shortDescription,
      price: serviceData.price || 0,
      duration: serviceData.duration || 60,
      category: serviceData.category || 'General',
      status: serviceData.status || 'ACTIVE',
      created_at: now,
      updated_at: now,
      synced_at: ''
    };

    await this.db.services.add(service);
    return { id, ...service };
  }

  async updateService(id: string, serviceData: any) {
    const now = new Date().toISOString();
    await this.db.services.update(id, {
      ...serviceData,
      updated_at: now
    });
    return await this.getServiceById(id);
  }

  async deleteService(id: string) {
    await this.db.services.delete(id);
    return true;
  }

  async getAllServices() {
    return await this.db.services.where('status').equals('ACTIVE').toArray();
  }

  async getServiceById(id: string) {
    return await this.db.services.get(id);
  }

  // Staff operations
  async syncStaff(staffMembers: any[]) {
    const now = new Date().toISOString();
    const staffRecords: Staff[] = staffMembers.map(staff => ({
      id: staff._id,
      sanity_id: staff._id,
      name: staff.name,
      title: staff.title,
      email: staff.email,
      phone: staff.phone,
      specialties: staff.specialties || [],
      schedule: staff.schedule || {},
      status: (staff.status || 'active').toUpperCase() as 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE',
      created_at: now,
      updated_at: now,
      synced_at: now
    }));

    // Preserve locally created staff that haven't been synced yet
    const localStaff = await this.db.staff.where('sanity_id').equals('').toArray();
    
    await this.db.staff.clear();
    await this.db.staff.bulkAdd([...staffRecords, ...localStaff]);
    await this.updateSyncStatus('staff', 'FROM_SANITY', staffMembers.length);
  }

  async createStaff(staffData: any) {
    const id = uuidv4();
    const now = new Date().toISOString();
    
    const staff: Staff = {
      id,
      sanity_id: '', // Will be updated when synced
      name: staffData.name,
      title: staffData.title,
      email: staffData.email,
      phone: staffData.phone,
      specialties: staffData.specialties || [],
      schedule: staffData.schedule || {},
      status: staffData.status || 'ACTIVE',
      created_at: now,
      updated_at: now,
      synced_at: ''
    };

    await this.db.staff.add(staff);
    return { id, ...staff };
  }

  async updateStaff(id: string, staffData: any) {
    const now = new Date().toISOString();
    await this.db.staff.update(id, {
      ...staffData,
      updated_at: now
    });
    return await this.getStaffById(id);
  }

  async deleteStaff(id: string) {
    await this.db.staff.delete(id);
    return true;
  }

  async getAllStaff() {
    return await this.db.staff.where('status').equals('ACTIVE').toArray();
  }

  async getStaffById(id: string) {
    return await this.db.staff.get(id);
  }

  // Appointment operations
  async createAppointment(appointmentData: any) {
    const id = uuidv4();
    const bookingNumber = this.generateBookingNumber();
    const now = new Date().toISOString();

    const appointment: Appointment = {
      id,
      booking_number: bookingNumber,
      client_id: appointmentData.clientId,
      staff_id: appointmentData.staffId,
      service_id: appointmentData.serviceId,
      appointment_date: appointmentData.appointmentDate,
      end_date_time: appointmentData.endDateTime,
      status: appointmentData.status || 'PENDING',
      payment_status: appointmentData.paymentStatus || 'UNPAID',
      payment_amount: appointmentData.paymentAmount || 0,
      client_notes: appointmentData.clientNotes || '',
      staff_notes: appointmentData.staffNotes || '',
      treatment_notes: appointmentData.treatmentNotes || '',
      room: appointmentData.room || '',
      created_at: now,
      updated_at: now,
      synced_to_postgres: false
    };

    await this.db.appointments.add(appointment);
    
    // Update client's total bookings
    const client = await this.getClientById(appointmentData.clientId);
    if (client) {
      await this.db.clients.update(appointmentData.clientId, {
        total_bookings: (client.total_bookings || 0) + 1,
        last_visit: now,
        updated_at: now
      });
    }

    return { id, ...appointment };
  }

  async getAllAppointments() {
    const appointments = await this.db.appointments.orderBy('appointment_date').reverse().toArray();
    
    // Enrich with related data
    const enrichedAppointments = await Promise.all(
      appointments.map(async (appointment) => {
        const [client, staff, service] = await Promise.all([
          this.getClientById(appointment.client_id),
          this.getStaffById(appointment.staff_id),
          this.getServiceById(appointment.service_id)
        ]);

        return {
          ...appointment,
          client_name: client ? `${client.first_name} ${client.last_name}` : 'Unknown Client',
          staff_name: staff?.name || 'Unknown Staff',
          service_name: service?.name || 'Unknown Service'
        };
      })
    );

    return enrichedAppointments;
  }

  async getAppointmentById(id: string) {
    return await this.db.appointments.get(id);
  }

  async getTodaysAppointments() {
    const today = new Date().toISOString().split('T')[0];
    const appointments = await this.db.appointments
      .where('appointment_date')
      .between(today + 'T00:00:00.000Z', today + 'T23:59:59.999Z')
      .sortBy('appointment_date');

    // Enrich with related data
    const enrichedAppointments = await Promise.all(
      appointments.map(async (appointment) => {
        const [client, staff, service] = await Promise.all([
          this.getClientById(appointment.client_id),
          this.getStaffById(appointment.staff_id),
          this.getServiceById(appointment.service_id)
        ]);

        return {
          ...appointment,
          client_name: client ? `${client.first_name} ${client.last_name}` : 'Unknown Client',
          staff_name: staff?.name || 'Unknown Staff',
          service_name: service?.name || 'Unknown Service'
        };
      })
    );

    return enrichedAppointments;
  }

  async updateAppointment(id: string, appointmentData: any) {
    const now = new Date().toISOString();
    await this.db.appointments.update(id, {
      ...appointmentData,
      updated_at: now
    });
    return await this.getAppointmentById(id);
  }

  async cancelAppointment(id: string, reason?: string) {
    const now = new Date().toISOString();
    await this.db.appointments.update(id, {
      status: 'CANCELLED',
      staff_notes: reason || 'Cancelled',
      updated_at: now
    });
    return await this.getAppointmentById(id);
  }

  async completeAppointment(id: string, treatmentNotes?: string) {
    const now = new Date().toISOString();
    await this.db.appointments.update(id, {
      status: 'COMPLETED',
      treatment_notes: treatmentNotes || '',
      updated_at: now
    });
    return await this.getAppointmentById(id);
  }

  // Utility functions
  private generateBookingNumber(): string {
    const prefix = 'DBR';
    const date = new Date().toISOString().slice(2, 10).replace(/-/g, '');
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    return `${prefix}${date}${random}`;
  }

  private async updateSyncStatus(tableName: string, direction: 'FROM_SANITY' | 'TO_POSTGRES' | 'BIDIRECTIONAL', count: number) {
    const now = new Date().toISOString();
    const existing = await this.db.syncStatus.where({table_name: tableName, sync_direction: direction}).first();
    
    if (existing && existing.id) {
      await this.db.syncStatus.update(existing.id, {
        last_sync_at: now,
        total_synced: count,
        last_error: undefined,
        updated_at: now
      });
    } else {
      await this.db.syncStatus.add({
        table_name: tableName,
        sync_direction: direction,
        last_sync_at: now,
        total_synced: count,
        created_at: now,
        updated_at: now
      });
    }
  }

  async getSyncStatus() {
    return await this.db.syncStatus.orderBy('table_name').toArray();
  }

  // Dashboard stats
  async getDashboardStats() {
    const [todayAppointments, totalClients, activeStaff, allServices] = await Promise.all([
      this.getTodaysAppointments(),
      this.getAllClients(),
      this.getAllStaff(),
      this.getAllServices()
    ]);

    const todayRevenue = todayAppointments.reduce((total, apt) => {
      return total + (apt.payment_amount || 0);
    }, 0);

    const pendingBookings = todayAppointments.filter(apt => apt.status === 'PENDING').length;

    return {
      todayAppointments: todayAppointments.length,
      todayRevenue,
      pendingBookings,
      totalClients: totalClients.length,
      activeStaff: activeStaff.length,
      popularServices: [] // TODO: Implement service popularity tracking
    };
  }

  async searchClients(query: string) {
    const lowerQuery = query.toLowerCase();
    return await this.db.clients
      .filter(client => 
        client.first_name.toLowerCase().includes(lowerQuery) ||
        client.last_name.toLowerCase().includes(lowerQuery) ||
        (client.email && client.email.toLowerCase().includes(lowerQuery)) ||
        (client.phone && client.phone.includes(query))
      )
      .toArray();
  }

  async getAppointmentsByClient(clientId: string) {
    return await this.db.appointments.where('client_id').equals(clientId).toArray();
  }

  async getAppointmentsByStaff(staffId: string, date?: string) {
    let appointments = this.db.appointments.where('staff_id').equals(staffId);
    
    if (date) {
      appointments = appointments.and(apt => apt.appointment_date.startsWith(date));
    }
    
    return await appointments.toArray();
  }

  async getAppointmentsByDateRange(startDate: string, endDate: string) {
    return await this.db.appointments
      .where('appointment_date')
      .between(startDate, endDate, true, true)
      .toArray();
  }

  async getServicesByCategory(category: string) {
    return await this.db.services.where('category').equals(category).toArray();
  }

  async getAvailableStaff(date: string, serviceId?: string) {
    // For now, return all active staff
    // TODO: Implement schedule checking logic
    return await this.getAllStaff();
  }

  // Check if we're online (simple implementation)
  isOnline(): boolean {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  }

  // Clear all data (useful for testing)
  async clearAllData() {
    await this.db.transaction('rw', this.db.clients, this.db.staff, this.db.services, this.db.appointments, this.db.syncStatus, () => {
      this.db.clients.clear();
      this.db.staff.clear();
      this.db.services.clear();
      this.db.appointments.clear();
      this.db.syncStatus.clear();
    });
  }
}

// Export singleton instance
export const databaseService = new DatabaseService();

export { initDatabase };