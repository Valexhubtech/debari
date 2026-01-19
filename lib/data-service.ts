'use client';

import { databaseService } from './database';

interface Client {
  _id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  address?: string;
  emergencyContact?: any;
  medicalRecords?: any;
  preferences?: any;
  membershipStatus: string;
  clientSince?: string;
  lastVisit?: string;
  totalBookings: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export class DataService {
  private lastKnownOnlineStatus: boolean = true;

  private async checkApiConnection(): Promise<boolean> {
    try {
      // Test if our API is actually reachable
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 second timeout
      
      const response = await fetch('/api/clients', {
        signal: controller.signal,
        headers: { 'Accept': 'application/json' }
      });
      
      clearTimeout(timeoutId);
      this.lastKnownOnlineStatus = response.ok;
      return response.ok;
    } catch (error) {
      this.lastKnownOnlineStatus = false;
      return false;
    }
  }

  // Client operations with offline/online fallback
  async getAllClients(): Promise<Client[]> {
    const isApiOnline = await this.checkApiConnection();
    
    try {
      if (isApiOnline) {
        // Try server API first when online
        const response = await fetch('/api/clients');
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            // Transform server data to frontend format
            return result.data.map((client: any) => ({
              _id: client.id,
              firstName: client.first_name,
              lastName: client.last_name,
              email: client.email,
              phone: client.phone,
              dateOfBirth: client.date_of_birth,
              address: client.address,
              emergencyContact: client.emergency_contact,
              medicalRecords: client.medical_records,
              preferences: client.preferences,
              membershipStatus: client.membership_status,
              clientSince: client.client_since,
              lastVisit: client.last_visit,
              totalBookings: client.total_bookings,
              notes: client.notes,
              createdAt: client.created_at,
              updatedAt: client.updated_at
            }));
          }
        }
      }
    } catch (error) {
      console.warn('Server API failed, falling back to local data:', error);
    }

    // Fallback to local Dexie data (works offline)
    try {
      const localClients = await databaseService.getAllClients();
      return localClients.map((client: any) => ({
        _id: client.id,
        firstName: client.first_name,
        lastName: client.last_name,
        email: client.email,
        phone: client.phone,
        dateOfBirth: client.date_of_birth,
        address: client.address,
        emergencyContact: client.emergency_contact,
        medicalRecords: client.medical_records,
        preferences: client.preferences,
        membershipStatus: client.membership_status,
        clientSince: client.client_since,
        lastVisit: client.last_visit,
        totalBookings: client.total_bookings,
        notes: client.notes,
        createdAt: client.created_at,
        updatedAt: client.updated_at
      }));
    } catch (error) {
      console.error('Failed to fetch clients from local storage:', error);
      return [];
    }
  }

  async createClient(clientData: any): Promise<{ success: boolean; data?: any; error?: string }> {
    const isApiOnline = await this.checkApiConnection();
    
    try {
      if (isApiOnline) {
        // Try server API first when online
        const response = await fetch('/api/clients', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(clientData)
        });

        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            // Also save to local Dexie for offline access
            try {
              await databaseService.createClient(clientData);
            } catch (localError) {
              console.warn('Failed to save to local storage:', localError);
            }
            return result;
          }
        }
      }
    } catch (error) {
      console.warn('Server API failed, saving locally:', error);
    }

    // Fallback to local Dexie storage (works offline)
    try {
      const result = await databaseService.createClient(clientData);
      return {
        success: true,
        data: {
          _id: result.id,
          firstName: result.first_name,
          lastName: result.last_name,
          email: result.email,
          phone: result.phone,
          dateOfBirth: result.date_of_birth,
          address: result.address,
          emergencyContact: result.emergency_contact,
          medicalRecords: result.medical_records,
          preferences: result.preferences,
          membershipStatus: result.membership_status,
          clientSince: result.client_since,
          lastVisit: result.last_visit,
          totalBookings: result.total_bookings,
          notes: result.notes,
          createdAt: result.created_at,
          updatedAt: result.updated_at
        }
      };
    } catch (error) {
      console.error('Failed to create client locally:', error);
      return {
        success: false,
        error: 'Failed to create client'
      };
    }
  }

  async updateClient(id: string, clientData: any): Promise<{ success: boolean; data?: any; error?: string }> {
    const isApiOnline = await this.checkApiConnection();
    
    try {
      if (isApiOnline) {
        // Try server API first when online
        const response = await fetch(`/api/clients/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(clientData)
        });

        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            // Also update local Dexie for offline access
            try {
              await databaseService.updateClient(id, {
                first_name: clientData.firstName,
                last_name: clientData.lastName,
                email: clientData.email,
                phone: clientData.phone,
                date_of_birth: clientData.dateOfBirth,
                address: clientData.address,
                emergency_contact: clientData.emergencyContact,
                medical_records: clientData.medicalRecords,
                preferences: clientData.preferences,
                membership_status: clientData.membershipStatus,
                notes: clientData.notes
              });
            } catch (localError) {
              console.warn('Failed to update local storage:', localError);
            }
            return result;
          }
        }
      }
    } catch (error) {
      console.warn('Server API failed, updating locally:', error);
    }

    // Fallback to local Dexie storage (works offline)
    try {
      const result = await databaseService.updateClient(id, {
        first_name: clientData.firstName,
        last_name: clientData.lastName,
        email: clientData.email,
        phone: clientData.phone,
        date_of_birth: clientData.dateOfBirth,
        address: clientData.address,
        emergency_contact: clientData.emergencyContact,
        medical_records: clientData.medicalRecords,
        preferences: clientData.preferences,
        membership_status: clientData.membershipStatus,
        notes: clientData.notes
      });

      return {
        success: true,
        data: result
      };
    } catch (error) {
      console.error('Failed to update client locally:', error);
      return {
        success: false,
        error: 'Failed to update client'
      };
    }
  }

  async deleteClient(id: string): Promise<{ success: boolean; error?: string }> {
    const isApiOnline = await this.checkApiConnection();
    
    try {
      if (isApiOnline) {
        // Try server API first when online
        const response = await fetch(`/api/clients/${id}`, {
          method: 'DELETE'
        });

        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            // Also delete from local Dexie
            try {
              await databaseService.deleteClient(id);
            } catch (localError) {
              console.warn('Failed to delete from local storage:', localError);
            }
            return result;
          }
        }
      }
    } catch (error) {
      console.warn('Server API failed, deleting locally:', error);
    }

    // Fallback to local Dexie storage (works offline)
    try {
      await databaseService.deleteClient(id);
      return {
        success: true
      };
    } catch (error) {
      console.error('Failed to delete client locally:', error);
      return {
        success: false,
        error: 'Failed to delete client'
      };
    }
  }

  // Services operations
  async getAllServices(): Promise<any[]> {
    const isApiOnline = await this.checkApiConnection();
    
    try {
      if (isApiOnline) {
        const response = await fetch('/api/services');
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            return result.data;
          }
        }
      }
    } catch (error) {
      console.warn('Server API failed, falling back to local data:', error);
    }

    // Fallback to local Dexie data
    try {
      const localServices = await databaseService.getAllServices();
      return localServices;
    } catch (error) {
      console.error('Failed to fetch services from local storage:', error);
      return [];
    }
  }

  async createService(serviceData: any): Promise<{ success: boolean; data?: any; error?: string }> {
    const isApiOnline = await this.checkApiConnection();
    
    try {
      if (isApiOnline) {
        const response = await fetch('/api/services', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(serviceData)
        });

        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            return result;
          }
        }
      }
    } catch (error) {
      console.warn('Server API failed, saving locally:', error);
    }

    // Fallback to local IndexedDB storage (works offline)
    try {
      const result = await databaseService.createService(serviceData);
      
      console.log('📱 Service created in IndexedDB:', result.id);
      return { 
        success: true, 
        data: result,
        message: 'Service saved to IndexedDB (offline mode)' 
      };
    } catch (error) {
      console.error('Failed to create service in IndexedDB:', error);
      return { success: false, error: 'Failed to create service' };
    }
  }

  async updateService(id: string, serviceData: any): Promise<{ success: boolean; data?: any; error?: string }> {
    const isApiOnline = await this.checkApiConnection();
    
    try {
      if (isApiOnline) {
        const response = await fetch(`/api/services/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(serviceData)
        });

        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            return result;
          }
        }
      }
    } catch (error) {
      console.warn('Server API failed, updating locally:', error);
    }

    // Fallback to local IndexedDB storage
    try {
      const result = await databaseService.updateService(id, serviceData);
      
      console.log('📱 Service updated in IndexedDB:', id);
      return { 
        success: true, 
        data: result,
        message: 'Service updated in IndexedDB (offline mode)' 
      };
    } catch (error) {
      console.error('Failed to update service in IndexedDB:', error);
      return { success: false, error: 'Failed to update service' };
    }
  }

  async deleteService(id: string): Promise<{ success: boolean; error?: string }> {
    const isApiOnline = await this.checkApiConnection();
    
    try {
      if (isApiOnline) {
        const response = await fetch(`/api/services/${id}`, {
          method: 'DELETE'
        });

        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            return result;
          }
        }
      }
    } catch (error) {
      console.warn('Server API failed, deleting locally:', error);
    }

    // Fallback to local IndexedDB storage
    try {
      await databaseService.deleteService(id);
      console.log('📱 Service deleted from IndexedDB:', id);
      return { 
        success: true,
        message: 'Service deleted from IndexedDB (offline mode)' 
      };
    } catch (error) {
      console.error('Failed to delete service from IndexedDB:', error);
      return { success: false, error: 'Failed to delete service' };
    }
  }

  // Staff operations
  async getAllStaff(): Promise<any[]> {
    const isApiOnline = await this.checkApiConnection();
    
    try {
      if (isApiOnline) {
        const response = await fetch('/api/staff');
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            return result.data;
          }
        }
      }
    } catch (error) {
      console.warn('Server API failed, falling back to local data:', error);
    }

    // Fallback to local Dexie data (or mock data when completely offline)
    try {
      const localStaff = await databaseService.getAllStaff();
      return localStaff;
    } catch (error) {
      console.error('Failed to fetch staff from local storage:', error);
      // Return empty array for now - staff will be added as they're created offline
      console.log('📱 Offline mode: Starting with empty staff list');
      return [];
    }
  }

  async createStaff(staffData: any): Promise<{ success: boolean; data?: any; error?: string }> {
    const isApiOnline = await this.checkApiConnection();
    
    try {
      if (isApiOnline) {
        const response = await fetch('/api/staff', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(staffData)
        });

        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            return result;
          }
        }
      }
    } catch (error) {
      console.warn('Server API failed, saving locally:', error);
    }

    // Fallback to local IndexedDB storage (works offline)
    try {
      const result = await databaseService.createStaff(staffData);
      
      console.log('📱 Staff member created in IndexedDB:', result.id);
      return { 
        success: true, 
        data: result,
        message: 'Staff member saved to IndexedDB (offline mode)' 
      };
    } catch (error) {
      console.error('Failed to create staff member in IndexedDB:', error);
      return { success: false, error: 'Failed to create staff member' };
    }
  }

  // Appointments operations
  async getAllAppointments(): Promise<any[]> {
    const isApiOnline = await this.checkApiConnection();
    
    try {
      if (isApiOnline) {
        const response = await fetch('/api/appointments');
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            return result.data;
          }
        }
      }
    } catch (error) {
      console.warn('Server API failed, falling back to local data:', error);
    }

    // Fallback to local Dexie data
    try {
      const localAppointments = await databaseService.getAllAppointments();
      return localAppointments;
    } catch (error) {
      console.error('Failed to fetch appointments from local storage:', error);
      return [];
    }
  }

  async createAppointment(appointmentData: any): Promise<{ success: boolean; data?: any; error?: string }> {
    const isApiOnline = await this.checkApiConnection();
    
    try {
      if (isApiOnline) {
        const response = await fetch('/api/appointments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(appointmentData)
        });

        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            // Also save to local Dexie for offline access
            try {
              await databaseService.createAppointment(appointmentData);
            } catch (localError) {
              console.warn('Failed to save to local storage:', localError);
            }
            return result;
          }
        }
      }
    } catch (error) {
      console.warn('Server API failed, saving locally:', error);
    }

    // Fallback to local Dexie storage
    try {
      const result = await databaseService.createAppointment(appointmentData);
      return { success: true, data: result };
    } catch (error) {
      console.error('Failed to create appointment locally:', error);
      return { success: false, error: 'Failed to create appointment' };
    }
  }

  // Get connection status
  getConnectionStatus() {
    return {
      isOnline: this.lastKnownOnlineStatus,
      source: this.lastKnownOnlineStatus ? 'server' : 'local'
    };
  }
}

export const dataService = new DataService();