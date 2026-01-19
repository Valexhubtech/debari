// Server-side resolvers handle staff/services from Sanity and sync operations
// Client-side local resolvers handle appointments/clients from IndexedDB

import { GraphQLScalarType } from 'graphql';
import { Kind } from 'graphql/language';
import { client } from '../sanity';

// Custom DateTime scalar
const dateTimeScalar = new GraphQLScalarType({
  name: 'DateTime',
  serialize: (value: any) => {
    if (value instanceof Date) {
      return value.toISOString();
    }
    return value;
  },
  parseValue: (value: any) => {
    if (typeof value === 'string') {
      return new Date(value);
    }
    return value;
  },
  parseLiteral: (ast) => {
    if (ast.kind === Kind.STRING) {
      return new Date(ast.value);
    }
    return null;
  }
});

export const resolvers = {
  DateTime: dateTimeScalar,

  Query: {
    // Server-side only handles sync status and connectivity
    syncStatus: () => {
      // TODO: Return actual sync status from server
      return [];
    },
    
    isOnline: () => {
      return true; // Server is always online
    },

    // These will return empty arrays - client handles actual data
    appointments: () => [],
    appointment: () => null,
    todaysAppointments: () => [],
    appointmentsByClient: () => [],
    appointmentsByStaff: () => [],
    appointmentsByDateRange: () => [],
    
    clients: () => [],
    client: () => null,
    searchClients: () => [],
    
    // Staff queries - fetch from Sanity
    staff: async () => {
      try {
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
        
        return sanityStaff.map((staff: any) => ({
          id: staff._id,
          name: staff.name,
          title: staff.title,
          email: staff.email,
          phone: staff.phone,
          specialties: staff.specialties?.map((s: any) => s.name) || [],
          status: staff.status?.toLowerCase() || 'active',
          schedule: {
            monday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            tuesday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            wednesday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            thursday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            friday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
            saturday: { isWorking: false },
            sunday: { isWorking: false }
          },
          appointments: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }));
      } catch (error) {
        console.error('Error fetching staff from Sanity:', error);
        return [];
      }
    },
    
    staffMember: async (_: any, { id }: { id: string }) => {
      try {
        const sanityStaff = await clientSide.fetch(`
          *[_type == "staff" && _id == $id][0] {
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
        `, { id });
        
        if (!sanityStaff) return null;
        
        return {
          id: sanityStaff._id,
          name: sanityStaff.name,
          title: sanityStaff.title,
          email: sanityStaff.email,
          phone: sanityStaff.phone,
          specialties: sanityStaff.specialties?.map((s: any) => s.name) || [],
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
          appointments: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
      } catch (error) {
        console.error('Error fetching staff member from Sanity:', error);
        return null;
      }
    },
    
    availableStaff: async () => {
      // TODO: Implement availability logic
      try {
        const sanityStaff = await clientSide.fetch(`
          *[_type == "staff" && status == "active"] {
            _id,
            name,
            title
          }
        `);
        
        return sanityStaff.map((staff: any) => ({
          id: staff._id,
          name: staff.name,
          title: staff.title,
          email: '',
          phone: '',
          specialties: [],
          status: 'active',
          schedule: {},
          appointments: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }));
      } catch (error) {
        console.error('Error fetching available staff from Sanity:', error);
        return [];
      }
    },
    
    // Services queries - fetch from Sanity
    services: async () => {
      try {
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
        
        return sanityServices.map((service: any) => ({
          id: service._id,
          name: service.name,
          description: service.description || '',
          shortDescription: service.shortDescription || '',
          price: service.pricing?.[0]?.price || 0,
          duration: service.pricing?.[0]?.duration || 60,
          category: service.category?.name || 'General',
          status: service.status?.toLowerCase() || 'active',
          appointments: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }));
      } catch (error) {
        console.error('Error fetching services from Sanity:', error);
        return [];
      }
    },
    
    service: async (_: any, { id }: { id: string }) => {
      try {
        const sanityService = await clientSide.fetch(`
          *[_type == "service" && _id == $id][0] {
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
        `, { id });
        
        if (!sanityService) return null;
        
        return {
          id: sanityService._id,
          name: sanityService.name,
          description: sanityService.description || '',
          shortDescription: sanityService.shortDescription || '',
          price: sanityService.pricing?.[0]?.price || 0,
          duration: sanityService.pricing?.[0]?.duration || 60,
          category: sanityService.category?.name || 'General',
          status: sanityService.status?.toLowerCase() || 'active',
          appointments: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
      } catch (error) {
        console.error('Error fetching service from Sanity:', error);
        return null;
      }
    },
    
    servicesByCategory: async (_: any, { category }: { category: string }) => {
      try {
        const sanityServices = await clientSide.fetch(`
          *[_type == "service" && status == "active" && category->name == $category] {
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
        `, { category });
        
        return sanityServices.map((service: any) => ({
          id: service._id,
          name: service.name,
          description: service.description || '',
          shortDescription: service.shortDescription || '',
          price: service.pricing?.[0]?.price || 0,
          duration: service.pricing?.[0]?.duration || 60,
          category: service.category?.name || 'General',
          status: service.status?.toLowerCase() || 'active',
          appointments: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }));
      } catch (error) {
        console.error('Error fetching services by category from Sanity:', error);
        return [];
      }
    },
    
    dashboardStats: () => ({
      todayAppointments: 0,
      todayRevenue: 0,
      pendingBookings: 0,
      totalClients: 0,
      activeStaff: 0,
      popularServices: []
    })
  },

  Mutation: {
    // Server-side sync operations only
    triggerSync: async () => {
      try {
        // TODO: Implement actual sync logic
        // 1. Sync services and staff from Sanity
        // 2. Sync appointments and clients to PostgreSQL
        
        return {
          success: true,
          message: 'Sync triggered successfully',
          errors: []
        };
      } catch (error) {
        return {
          success: false,
          message: 'Sync failed',
          errors: [error.message]
        };
      }
    },

    // Staff mutations - work with Sanity
    createStaff: async (_: any, { input }: { input: any }) => {
      try {
        const sanityStaff = await clientSide.create({
          _type: 'staff',
          name: input.name,
          title: input.title,
          email: input.email,
          phone: input.phone,
          status: input.status?.toLowerCase() || 'active',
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
          appointments: [],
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
          appointments: [],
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
        await clientSide.delete(id);
        return { id, name: '', title: '', email: '', phone: '', specialties: [], status: 'inactive', schedule: {}, appointments: [], createdAt: '', updatedAt: '' };
      } catch (error) {
        console.error('Error deleting staff from Sanity:', error);
        throw error;
      }
    },

    // These mutations should not be used server-side
    // Client handles these via local resolvers
    createAppointment: () => {
      throw new Error('Use client-side mutation for creating appointments');
    },
    
    updateAppointment: () => {
      throw new Error('Use client-side mutation for updating appointments');
    },
    
    cancelAppointment: () => {
      throw new Error('Use client-side mutation for cancelling appointments');
    },
    
    completeAppointment: () => {
      throw new Error('Use client-side mutation for completing appointments');
    },
    
    createClient: () => {
      throw new Error('Use client-side mutation for creating clients');
    },
    
    updateClient: () => {
      throw new Error('Use client-side mutation for updating clients');
    },
    
    deleteClient: () => {
      throw new Error('Use client-side mutation for deleting clients');
    }
  }
};