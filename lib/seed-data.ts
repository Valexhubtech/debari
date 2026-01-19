import { databaseService } from './database';
import { clientSide } from './sanity-client';

export async function seedTestData() {
  try {
    // First, try to sync from Sanity
    console.log('🔄 Attempting to sync from Sanity...');
    const sanityResult = await syncFromSanity();
    
    if (sanityResult && (sanityResult.services > 0 || sanityResult.staff > 0)) {
      console.log('✅ Successfully synced from Sanity!');
      console.log(`📊 Synced: ${sanityResult.services} services, ${sanityResult.staff} staff`);
    } else {
      console.log('⚠️  No data in Sanity or sync failed, using mock data...');
      
      // Fallback to comprehensive test services data
    const testServices = [
      {
        _id: 'service-1',
        name: 'Swedish Massage',
        description: 'Relaxing full-body massage with gentle, flowing strokes',
        shortDescription: 'Relaxing massage',
        pricing: { basePrice: 120 },
        sessionOptions: { duration: 60 },
        category: { name: 'Massage' },
        status: 'active'
      },
      {
        _id: 'service-2', 
        name: 'Deep Tissue Massage',
        description: 'Therapeutic deep tissue massage for chronic pain relief',
        shortDescription: 'Deep tissue therapy',
        pricing: { basePrice: 140 },
        sessionOptions: { duration: 60 },
        category: { name: 'Massage' },
        status: 'active'
      },
      {
        _id: 'service-3',
        name: 'European Facial',
        description: 'Rejuvenating facial treatment with premium European techniques',
        shortDescription: 'Facial treatment', 
        pricing: { basePrice: 95 },
        sessionOptions: { duration: 60 },
        category: { name: 'Skincare' },
        status: 'active'
      },
      {
        _id: 'service-4',
        name: 'Hot Stone Massage',
        description: 'Therapeutic massage using heated volcanic stones',
        shortDescription: 'Hot stone therapy',
        pricing: { basePrice: 160 },
        sessionOptions: { duration: 75 },
        category: { name: 'Massage' },
        status: 'active'
      },
      {
        _id: 'service-5',
        name: 'Anti-Aging Facial',
        description: 'Advanced facial treatment targeting signs of aging',
        shortDescription: 'Anti-aging treatment',
        pricing: { basePrice: 125 },
        sessionOptions: { duration: 75 },
        category: { name: 'Skincare' },
        status: 'active'
      },
      {
        _id: 'service-6',
        name: 'Couples Massage',
        description: 'Relaxing massage experience for two people',
        shortDescription: 'Couples therapy',
        pricing: { basePrice: 280 },
        sessionOptions: { duration: 60 },
        category: { name: 'Massage' },
        status: 'active'
      },
      {
        _id: 'service-7',
        name: 'Body Wrap Treatment',
        description: 'Detoxifying and hydrating full-body wrap',
        shortDescription: 'Body wrap',
        pricing: { basePrice: 150 },
        sessionOptions: { duration: 90 },
        category: { name: 'Body Care' },
        status: 'active'
      },
      {
        _id: 'service-8',
        name: 'Aromatherapy Massage',
        description: 'Therapeutic massage with essential oils',
        shortDescription: 'Aromatherapy',
        pricing: { basePrice: 135 },
        sessionOptions: { duration: 60 },
        category: { name: 'Wellness' },
        status: 'active'
      }
    ];

    await databaseService.syncServices(testServices);

    // Comprehensive test staff data
    const testStaff = [
      {
        _id: 'staff-1',
        name: 'Sarah Johnson',
        title: 'Licensed Massage Therapist',
        email: 'sarah@debari.spa',
        phone: '(555) 123-4567',
        specialties: ['Swedish Massage', 'Deep Tissue', 'Hot Stone'],
        schedule: {
          monday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
          tuesday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
          wednesday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
          thursday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
          friday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
          saturday: { isWorking: false },
          sunday: { isWorking: false }
        },
        status: 'active'
      },
      {
        _id: 'staff-2',
        name: 'Maria Gonzalez', 
        title: 'Senior Esthetician',
        email: 'maria@debari.spa',
        phone: '(555) 234-5678',
        specialties: ['European Facial', 'Anti-Aging', 'Acne Treatment'],
        schedule: {
          monday: { isWorking: true, startTime: '10:00', endTime: '18:00' },
          tuesday: { isWorking: true, startTime: '10:00', endTime: '18:00' },
          wednesday: { isWorking: false },
          thursday: { isWorking: true, startTime: '10:00', endTime: '18:00' },
          friday: { isWorking: true, startTime: '10:00', endTime: '18:00' },
          saturday: { isWorking: true, startTime: '09:00', endTime: '15:00' },
          sunday: { isWorking: false }
        },
        status: 'active'
      },
      {
        _id: 'staff-3',
        name: 'Michael Chen',
        title: 'Wellness Therapist',
        email: 'michael@debari.spa',
        phone: '(555) 345-6789',
        specialties: ['Aromatherapy', 'Body Wraps', 'Couples Massage'],
        schedule: {
          monday: { isWorking: false },
          tuesday: { isWorking: true, startTime: '11:00', endTime: '19:00' },
          wednesday: { isWorking: true, startTime: '11:00', endTime: '19:00' },
          thursday: { isWorking: true, startTime: '11:00', endTime: '19:00' },
          friday: { isWorking: true, startTime: '11:00', endTime: '19:00' },
          saturday: { isWorking: true, startTime: '08:00', endTime: '16:00' },
          sunday: { isWorking: true, startTime: '10:00', endTime: '18:00' }
        },
        status: 'active'
      },
      {
        _id: 'staff-4',
        name: 'Emma Williams',
        title: 'Licensed Massage Therapist',
        email: 'emma@debari.spa',
        phone: '(555) 456-7890',
        specialties: ['Swedish Massage', 'Aromatherapy', 'Hot Stone'],
        schedule: {
          monday: { isWorking: true, startTime: '08:00', endTime: '16:00' },
          tuesday: { isWorking: true, startTime: '08:00', endTime: '16:00' },
          wednesday: { isWorking: true, startTime: '08:00', endTime: '16:00' },
          thursday: { isWorking: false },
          friday: { isWorking: true, startTime: '08:00', endTime: '16:00' },
          saturday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
          sunday: { isWorking: false }
        },
        status: 'active'
      },
      {
        _id: 'staff-5',
        name: 'David Rodriguez',
        title: 'Spa Director',
        email: 'david@debari.spa',
        phone: '(555) 567-8901',
        specialties: ['Deep Tissue', 'Couples Massage', 'Management'],
        schedule: {
          monday: { isWorking: true, startTime: '07:00', endTime: '15:00' },
          tuesday: { isWorking: true, startTime: '07:00', endTime: '15:00' },
          wednesday: { isWorking: true, startTime: '07:00', endTime: '15:00' },
          thursday: { isWorking: true, startTime: '07:00', endTime: '15:00' },
          friday: { isWorking: true, startTime: '07:00', endTime: '15:00' },
          saturday: { isWorking: false },
          sunday: { isWorking: false }
        },
        status: 'active'
      }
    ];

    await databaseService.syncStaff(testStaff);

    // Comprehensive test clients data
    const testClients = [
      {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phone: '(555) 987-6543',
        membershipStatus: 'REGULAR'
      },
      {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@example.com',
        phone: '(555) 876-5432',
        membershipStatus: 'VIP'
      },
      {
        firstName: 'Robert',
        lastName: 'Brown',
        email: 'robert.brown@example.com',
        phone: '(555) 765-4321',
        membershipStatus: 'REGULAR'
      },
      {
        firstName: 'Lisa',
        lastName: 'Davis',
        email: 'lisa.davis@example.com',
        phone: '(555) 654-3210',
        membershipStatus: 'PREMIUM'
      },
      {
        firstName: 'Mike',
        lastName: 'Wilson',
        email: 'mike.wilson@example.com',
        phone: '(555) 543-2109',
        membershipStatus: 'REGULAR'
      },
      {
        firstName: 'Amanda',
        lastName: 'Taylor',
        email: 'amanda.taylor@example.com',
        phone: '(555) 432-1098',
        membershipStatus: 'VIP'
      },
      {
        firstName: 'Kevin',
        lastName: 'Anderson',
        email: 'kevin.anderson@example.com',
        phone: '(555) 321-0987',
        membershipStatus: 'REGULAR'
      },
      {
        firstName: 'Michelle',
        lastName: 'Thomas',
        email: 'michelle.thomas@example.com',
        phone: '(555) 210-9876',
        membershipStatus: 'PREMIUM'
      }
    ];

    // Create all test clients and store their IDs
    const clientIds = [];
    for (const client of testClients) {
      const createdClient = await databaseService.createClient(client);
      if (createdClient?.id) {
        clientIds.push({ id: createdClient.id, name: `${client.firstName} ${client.lastName}` });
      }
    }

    // Get service and staff IDs for appointments
    const services = await databaseService.getServices();
    const staff = await databaseService.getStaff();

    // Create comprehensive test appointments
    const today = new Date();
    const testAppointments = [];

    if (clientIds.length > 0 && services.length > 0 && staff.length > 0) {
      // Past appointments (last 30 days)
      for (let i = 0; i < 15; i++) {
        const appointmentDate = new Date(today);
        appointmentDate.setDate(today.getDate() - Math.floor(Math.random() * 30));
        appointmentDate.setHours(9 + Math.floor(Math.random() * 8), Math.random() > 0.5 ? 0 : 30, 0, 0);

        const randomClient = clientIds[Math.floor(Math.random() * clientIds.length)];
        const randomService = services[Math.floor(Math.random() * services.length)];
        const randomStaff = staff[Math.floor(Math.random() * staff.length)];
        const statuses = ['COMPLETED', 'COMPLETED', 'COMPLETED', 'CANCELLED']; // Mostly completed

        testAppointments.push({
          clientId: randomClient.id,
          staffId: randomStaff.id,
          serviceId: randomService.id,
          appointmentDate: appointmentDate.toISOString(),
          status: statuses[Math.floor(Math.random() * statuses.length)],
          paymentStatus: 'PAID',
          paymentAmount: randomService.price,
          clientNotes: Math.random() > 0.7 ? 'First time client, please be gentle' : '',
          staffNotes: Math.random() > 0.8 ? 'Client preferred medium pressure' : ''
        });
      }

      // Future appointments (next 14 days)
      for (let i = 0; i < 12; i++) {
        const appointmentDate = new Date(today);
        appointmentDate.setDate(today.getDate() + Math.floor(Math.random() * 14) + 1);
        appointmentDate.setHours(9 + Math.floor(Math.random() * 8), Math.random() > 0.5 ? 0 : 30, 0, 0);

        const randomClient = clientIds[Math.floor(Math.random() * clientIds.length)];
        const randomService = services[Math.floor(Math.random() * services.length)];
        const randomStaff = staff[Math.floor(Math.random() * staff.length)];
        const statuses = ['PENDING', 'CONFIRMED', 'CONFIRMED']; // Mostly confirmed

        testAppointments.push({
          clientId: randomClient.id,
          staffId: randomStaff.id,
          serviceId: randomService.id,
          appointmentDate: appointmentDate.toISOString(),
          status: statuses[Math.floor(Math.random() * statuses.length)],
          paymentStatus: Math.random() > 0.3 ? 'UNPAID' : 'PAID',
          paymentAmount: randomService.price,
          clientNotes: Math.random() > 0.8 ? 'Anniversary celebration' : '',
          staffNotes: ''
        });
      }

      // Today's appointments
      for (let i = 0; i < 5; i++) {
        const appointmentDate = new Date(today);
        appointmentDate.setHours(10 + i * 2, 0, 0, 0); // Spread throughout the day

        const randomClient = clientIds[Math.floor(Math.random() * clientIds.length)];
        const randomService = services[Math.floor(Math.random() * services.length)];
        const randomStaff = staff[Math.floor(Math.random() * staff.length)];

        testAppointments.push({
          clientId: randomClient.id,
          staffId: randomStaff.id,
          serviceId: randomService.id,
          appointmentDate: appointmentDate.toISOString(),
          status: i < 2 ? 'COMPLETED' : 'CONFIRMED',
          paymentStatus: 'PAID',
          paymentAmount: randomService.price,
          clientNotes: '',
          staffNotes: i < 2 ? 'Session completed successfully' : ''
        });
      }

      // Create all appointments
      for (const appointment of testAppointments) {
        await databaseService.createAppointment(appointment);
      }
    }

    console.log('✅ Comprehensive test data seeded successfully!');
    console.log(`📊 Created: ${testServices.length} services, ${testStaff.length} staff, ${testClients.length} clients, ${testAppointments.length} appointments`);
    return true;
  } catch (error) {
    console.error('❌ Error seeding test data:', error);
    return false;
  }
}

// Function to clear all test data
export async function clearTestData() {
  try {
    await databaseService.clearAllData();
    console.log('✅ All test data cleared successfully!');
    return true;
  } catch (error) {
    console.error('❌ Error clearing test data:', error);
    return false;
  }
}

// Function to sync data from Sanity to IndexedDB
export async function syncFromSanity() {
  try {
    console.log('🔄 Syncing data from Sanity...');
    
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

    console.log(`💾 Fetched ${sanityServices.length} services from Sanity`);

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
        schedule,
        status
      }
    `);

    console.log(`👥 Fetched ${sanityStaff.length} staff members from Sanity`);

    // Transform and sync services
    if (sanityServices.length > 0) {
      const transformedServices = sanityServices.map((service: any) => ({
        _id: service._id,
        name: service.name,
        description: service.description || '',
        shortDescription: service.shortDescription || '',
        pricing: {
          basePrice: service.pricing?.[0]?.price || 0
        },
        sessionOptions: {
          duration: service.pricing?.[0]?.duration || 60
        },
        category: {
          name: service.category?.name || 'General'
        },
        status: service.status
      }));
      
      await databaseService.syncServices(transformedServices);
      console.log(`✅ Synced ${transformedServices.length} services to IndexedDB`);
    }

    // Transform and sync staff
    if (sanityStaff.length > 0) {
      const transformedStaff = sanityStaff.map((staff: any) => ({
        _id: staff._id,
        name: staff.name,
        title: staff.title,
        email: staff.email,
        phone: staff.phone,
        specialties: staff.specialties?.map((s: any) => s.name) || [],
        schedule: {
          // Default schedule - in production, this would be more sophisticated
          monday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
          tuesday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
          wednesday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
          thursday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
          friday: { isWorking: true, startTime: '09:00', endTime: '17:00' },
          saturday: { isWorking: false },
          sunday: { isWorking: false }
        },
        status: staff.status
      }));
      
      await databaseService.syncStaff(transformedStaff);
      console.log(`✅ Synced ${transformedStaff.length} staff to IndexedDB`);
    }

    return { services: sanityServices.length, staff: sanityStaff.length };
  } catch (error) {
    console.error('❌ Error syncing from Sanity:', error);
    return null;
  }
}

// Function to seed Sanity with services and staff data
export async function seedSanityData() {
  try {
    console.log('🌱 Creating sample data in Sanity...');
    
    // Create sample service categories
    const massageCategory = await clientSide.create({
      _type: 'serviceCategory',
      name: 'Massage Therapy',
      description: 'Therapeutic and relaxation massage services'
    });

    const skincareCategory = await clientSide.create({
      _type: 'serviceCategory', 
      name: 'Skincare',
      description: 'Facial treatments and skincare services'
    });

    // Create sample services
    const sampleServices = [
      {
        _type: 'service',
        name: 'Swedish Massage',
        description: 'Relaxing full-body massage with gentle, flowing strokes',
        shortDescription: 'Relaxing massage',
        category: { _type: 'reference', _ref: massageCategory._id },
        pricing: [{
          price: 120,
          duration: 60,
          label: '60 min session',
          isPopular: true
        }],
        status: 'active'
      },
      {
        _type: 'service',
        name: 'Deep Tissue Massage',
        description: 'Therapeutic deep tissue massage for chronic pain relief',
        shortDescription: 'Deep tissue therapy',
        category: { _type: 'reference', _ref: massageCategory._id },
        pricing: [{
          price: 140,
          duration: 60,
          label: '60 min session',
          isPopular: true
        }],
        status: 'active'
      },
      {
        _type: 'service',
        name: 'European Facial',
        description: 'Rejuvenating facial treatment with premium European techniques',
        shortDescription: 'Facial treatment',
        category: { _type: 'reference', _ref: skincareCategory._id },
        pricing: [{
          price: 95,
          duration: 60,
          label: '60 min session',
          isPopular: true
        }],
        status: 'active'
      }
    ];

    for (const service of sampleServices) {
      await clientSide.create(service);
    }

    // Create sample staff
    const sampleStaff = [
      {
        _type: 'staff',
        name: 'Sarah Johnson',
        title: 'Licensed Massage Therapist',
        email: 'sarah@debari.spa',
        phone: '(555) 123-4567',
        schedule: 'Mon-Fri 9AM-5PM',
        status: 'active'
      },
      {
        _type: 'staff',
        name: 'Maria Gonzalez',
        title: 'Senior Esthetician',
        email: 'maria@debari.spa',
        phone: '(555) 234-5678',
        schedule: 'Tue-Sat 10AM-6PM',
        status: 'active'
      }
    ];

    for (const staff of sampleStaff) {
      await clientSide.create(staff);
    }

    console.log('✅ Sample data created in Sanity!');
    console.log('📊 Created: 2 categories, 3 services, 2 staff members');
    return true;
  } catch (error) {
    console.error('❌ Error seeding Sanity data:', error);
    return false;
  }
}