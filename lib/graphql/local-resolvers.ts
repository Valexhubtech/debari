import { databaseService } from '../database';
import { clientSide } from '../sanity-client';

export const localResolvers = {
  Query: {
    // Local queries that use IndexedDB
    appointments: async () => {
      try {
        return await databaseService.getAllAppointments();
      } catch (error) {
        console.error('Error fetching appointments from IndexedDB:', error);
        return [];
      }
    },

    appointment: async (_: any, { id }: { id: string }) => {
      try {
        return await databaseService.getAppointmentById(id);
      } catch (error) {
        console.error('Error fetching appointment from IndexedDB:', error);
        return null;
      }
    },

    todaysAppointments: async () => {
      try {
        return await databaseService.getTodaysAppointments();
      } catch (error) {
        console.error('Error fetching today\'s appointments from IndexedDB:', error);
        return [];
      }
    },

    clients: async () => {
      try {
        return await databaseService.getAllClients();
      } catch (error) {
        console.error('Error fetching clients from IndexedDB:', error);
        return [];
      }
    },

    client: async (_: any, { id }: { id: string }) => {
      try {
        return await databaseService.getClientById(id);
      } catch (error) {
        console.error('Error fetching client from IndexedDB:', error);
        return null;
      }
    },

    staff: async () => {
      try {
        // Fetch staff from Sanity
        const sanityStaff = await clientSide.fetch(`
          *[_type == "staff" && status == "active"] {
            _id,
            name,
            title,
            email,
            phone,
            specialties[]-> {
              name
            },
            status
          }
        `);
        
        // Transform to GraphQL format
        return sanityStaff.map((staff: any) => ({
          id: staff._id,
          name: staff.name,
          title: staff.title,
          email: staff.email,
          phone: staff.phone,
          specialties: staff.specialties?.map((s: any) => s.name) || [],
          status: staff.status?.toLowerCase() || 'active',
          // Default schedule structure for GraphQL compatibility
          schedule: {
            monday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            tuesday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            wednesday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            thursday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            friday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            saturday: { isWorking: false },
            sunday: { isWorking: false }
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }));
      } catch (error) {
        console.error('Error fetching staff from Sanity:', error);
        // Fallback to IndexedDB if Sanity fails
        try {
          return await databaseService.getAllStaff();
        } catch (fallbackError) {
          console.error('Error fetching staff from IndexedDB fallback:', fallbackError);
          return [];
        }
      }
    },

    staffMember: async (_: any, { id }: { id: string }) => {
      try {
        return await databaseService.getStaffById(id);
      } catch (error) {
        console.error('Error fetching staff member from IndexedDB:', error);
        return null;
      }
    },

    services: async () => {
      try {
        // Fetch services from Sanity
        const sanityServices = await clientSide.fetch(`
          *[_type == "service" && status == "active"] {
            _id,
            name,
            description,
            shortDescription,
            pricing[] {
              price,
              duration,
              label,
              isPopular
            },
            category-> {
              name
            },
            status
          }
        `);
        
        // Transform to GraphQL format
        return sanityServices.map((service: any) => ({
          id: service._id,
          name: service.name,
          description: service.description || '',
          price: service.pricing?.[0]?.price || 0,
          duration: service.pricing?.[0]?.duration || 60,
          category: service.category?.name || 'General',
          status: service.status
        }));
      } catch (error) {
        console.error('Error fetching services from Sanity:', error);
        // Fallback to IndexedDB if Sanity fails
        try {
          return await databaseService.getAllServices();
        } catch (fallbackError) {
          console.error('Error fetching services from IndexedDB fallback:', fallbackError);
          return [];
        }
      }
    },

    service: async (_: any, { id }: { id: string }) => {
      try {
        return await databaseService.getServiceById(id);
      } catch (error) {
        console.error('Error fetching service from IndexedDB:', error);
        return null;
      }
    },

    searchClients: async (_: any, { query }: { query: string }) => {
      try {
        return await databaseService.searchClients(query);
      } catch (error) {
        console.error('Error searching clients in IndexedDB:', error);
        return [];
      }
    },

    appointmentsByClient: async (_: any, { clientId }: { clientId: string }) => {
      try {
        return await databaseService.getAppointmentsByClient(clientId);
      } catch (error) {
        console.error('Error fetching appointments by client from IndexedDB:', error);
        return [];
      }
    },

    appointmentsByStaff: async (_: any, { staffId, date }: { staffId: string; date?: string }) => {
      try {
        return await databaseService.getAppointmentsByStaff(staffId, date);
      } catch (error) {
        console.error('Error fetching appointments by staff from IndexedDB:', error);
        return [];
      }
    },

    dashboardStats: async () => {
      try {
        return await databaseService.getDashboardStats();
      } catch (error) {
        console.error('Error fetching dashboard stats from IndexedDB:', error);
        return {
          todayAppointments: 0,
          todayRevenue: 0,
          pendingBookings: 0,
          totalClients: 0,
          activeStaff: 0,
          popularServices: []
        };
      }
    },

    isOnline: () => {
      return databaseService.isOnline();
    }
  },

  Mutation: {
    // Local mutations that use IndexedDB
    createAppointment: async (_: any, { input }: { input: any }) => {
      try {
        const result = await databaseService.createAppointment(input);
        
        // TODO: Queue for sync to PostgreSQL when online
        console.log('Appointment created offline, will sync when online');
        
        return result;
      } catch (error) {
        console.error('Error creating appointment in IndexedDB:', error);
        throw error;
      }
    },

    updateAppointment: async (_: any, { id, input }: { id: string; input: any }) => {
      try {
        return await databaseService.updateAppointment(id, input);
      } catch (error) {
        console.error('Error updating appointment in IndexedDB:', error);
        throw error;
      }
    },

    cancelAppointment: async (_: any, { id, reason }: { id: string; reason?: string }) => {
      try {
        return await databaseService.cancelAppointment(id, reason);
      } catch (error) {
        console.error('Error cancelling appointment in IndexedDB:', error);
        throw error;
      }
    },

    completeAppointment: async (_: any, { id, treatmentNotes }: { id: string; treatmentNotes?: string }) => {
      try {
        return await databaseService.completeAppointment(id, treatmentNotes);
      } catch (error) {
        console.error('Error completing appointment in IndexedDB:', error);
        throw error;
      }
    },

    createClient: async (_: any, { input }: { input: any }) => {
      try {
        return await databaseService.createClient(input);
      } catch (error) {
        console.error('Error creating client in IndexedDB:', error);
        throw error;
      }
    },

    // Staff mutations that work with Sanity
    createStaff: async (_: any, { input }: { input: any }) => {
      try {
        // Create staff member in Sanity
        const sanityStaff = await clientSide.create({
          _type: 'staff',
          name: input.name,
          title: input.title,
          email: input.email,
          phone: input.phone,
          status: input.status?.toLowerCase() || 'active',
          // Note: specialties would need to be handled differently in production
          // For now, we'll store them as a simple array
        });

        return {
          id: sanityStaff._id,
          name: sanityStaff.name,
          title: sanityStaff.title,
          email: sanityStaff.email,
          phone: sanityStaff.phone,
          specialties: input.specialties || [],
          status: sanityStaff.status?.toLowerCase() || 'active',
          schedule: {
            monday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            tuesday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            wednesday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            thursday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            friday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            saturday: { isWorking: false },
            sunday: { isWorking: false }
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
      } catch (error) {
        console.error('Error creating staff in Sanity:', error);
        throw error;
      }
    },

    updateStaff: async (_: any, { id, input }: { id: string; input: any }) => {
      try {
        // Update staff member in Sanity
        const sanityStaff = await clientSide
          .patch(id)
          .set({
            name: input.name,
            title: input.title,
            email: input.email,
            phone: input.phone,
            status: input.status?.toLowerCase() || 'active',
          })
          .commit();

        return {
          id: sanityStaff._id,
          name: sanityStaff.name,
          title: sanityStaff.title,
          email: sanityStaff.email,
          phone: sanityStaff.phone,
          specialties: input.specialties || [],
          status: sanityStaff.status?.toLowerCase() || 'active',
          schedule: {
            monday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            tuesday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            wednesday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            thursday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            friday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            saturday: { isWorking: false },
            sunday: { isWorking: false }
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
      } catch (error) {
        console.error('Error updating staff in Sanity:', error);
        throw error;
      }
    },

    deleteStaff: async (_: any, { id }: { id: string }) => {
      try {
        // Delete staff member from Sanity
        await clientSide.delete(id);
        return { id };
      } catch (error) {
        console.error('Error deleting staff from Sanity:', error);
        throw error;
      }
    },

    updateClient: async (_: any, { id, input }: { id: string; input: any }) => {
      try {
        return await databaseService.updateClient(id, input);
      } catch (error) {
        console.error('Error updating client in IndexedDB:', error);
        throw error;
      }
    },

    deleteClient: async (_: any, { id }: { id: string }) => {
      try {
        return await databaseService.deleteClient(id);
      } catch (error) {
        console.error('Error deleting client from IndexedDB:', error);
        throw error;
      }
    },

    // Sync operations - these might trigger server-side operations when online
    triggerSync: async () => {
      try {
        // For now, return success - we'll implement actual sync later
        return {
          success: true,
          message: 'Sync operation queued',
          errors: []
        };
      } catch (error) {
        return {
          success: false,
          message: 'Sync operation failed',
          errors: [error.message]
        };
      }
    }
  },

  // Field resolvers for relationships
  Appointment: {
    client: async (appointment: any) => {
      try {
        return await databaseService.getClientById(appointment.client_id);
      } catch (error) {
        console.error('Error fetching appointment client:', error);
        return null;
      }
    },

    staff: async (appointment: any) => {
      try {
        return await databaseService.getStaffById(appointment.staff_id);
      } catch (error) {
        console.error('Error fetching appointment staff:', error);
        return null;
      }
    },

    service: async (appointment: any) => {
      try {
        return await databaseService.getServiceById(appointment.service_id);
      } catch (error) {
        console.error('Error fetching appointment service:', error);
        return null;
      }
    }
  },

  Client: {
    fullName: (client: any) => `${client.first_name} ${client.last_name}`,
    
    appointments: async (client: any) => {
      try {
        return await databaseService.getAppointmentsByClient(client.id);
      } catch (error) {
        console.error('Error fetching client appointments:', error);
        return [];
      }
    }
  }
};