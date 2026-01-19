import { gql } from 'graphql-tag';

export const typeDefs = gql`
  scalar DateTime

  # Enums
  enum AppointmentStatus {
    PENDING
    CONFIRMED
    IN_PROGRESS
    COMPLETED
    CANCELLED
  }

  enum PaymentStatus {
    UNPAID
    PAID
    PARTIAL
    REFUNDED
  }

  enum MembershipStatus {
    REGULAR
    VIP
    PREMIUM
  }

  enum StaffStatus {
    ACTIVE
    INACTIVE
    ON_LEAVE
  }

  enum ServiceStatus {
    ACTIVE
    INACTIVE
    COMING_SOON
  }

  enum SyncDirection {
    FROM_SANITY
    TO_POSTGRES
    BIDIRECTIONAL
  }

  # Types
  type Client {
    id: ID!
    firstName: String!
    lastName: String!
    fullName: String
    email: String
    phone: String
    dateOfBirth: String
    address: String
    emergencyContact: EmergencyContact
    medicalRecords: MedicalRecord
    preferences: ClientPreferences
    membershipStatus: MembershipStatus!
    clientSince: String
    lastVisit: String
    totalBookings: Int!
    notes: String
    appointments: [Appointment!]!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type EmergencyContact {
    name: String
    relationship: String
    phone: String
    email: String
  }

  type MedicalRecord {
    allergies: [String!]
    medications: [String!]
    conditions: [String!]
    notes: String
  }

  type ClientPreferences {
    preferredStaff: [String!]
    preferredServices: [String!]
    communicationMethod: String
    appointmentReminders: Boolean
    marketingEmails: Boolean
  }

  type Staff {
    id: ID!
    sanityId: String
    name: String!
    title: String
    email: String
    phone: String
    specialties: [String!]!
    schedule: StaffSchedule
    status: StaffStatus!
    appointments: [Appointment!]!
    createdAt: DateTime!
    updatedAt: DateTime!
    syncedAt: DateTime
  }

  type StaffSchedule {
    monday: DaySchedule
    tuesday: DaySchedule
    wednesday: DaySchedule
    thursday: DaySchedule
    friday: DaySchedule
    saturday: DaySchedule
    sunday: DaySchedule
  }

  type DaySchedule {
    isWorking: Boolean!
    startTime: String
    endTime: String
    breakStart: String
    breakEnd: String
  }

  type Service {
    id: ID!
    sanityId: String
    name: String!
    description: String
    shortDescription: String
    price: Float!
    duration: Int! # in minutes
    category: String
    status: ServiceStatus!
    appointments: [Appointment!]!
    createdAt: DateTime!
    updatedAt: DateTime!
    syncedAt: DateTime
  }

  type Appointment {
    id: ID!
    bookingNumber: String!
    client: Client!
    staff: Staff!
    service: Service!
    appointmentDate: DateTime!
    endDateTime: DateTime
    status: AppointmentStatus!
    paymentStatus: PaymentStatus!
    paymentAmount: Float
    clientNotes: String
    staffNotes: String
    treatmentNotes: String
    room: String
    createdAt: DateTime!
    updatedAt: DateTime!
    syncedToPostgres: Boolean!
    postgresyncAt: DateTime
  }

  type SyncStatus {
    id: Int!
    tableName: String!
    lastSyncAt: DateTime
    syncDirection: SyncDirection!
    lastError: String
    totalSynced: Int!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type SyncResponse {
    success: Boolean!
    message: String!
    errors: [String!]
  }

  type DashboardStats {
    todayAppointments: Int!
    todayRevenue: Float!
    pendingBookings: Int!
    totalClients: Int!
    activeStaff: Int!
    popularServices: [ServiceStats!]!
  }

  type ServiceStats {
    service: Service!
    bookingCount: Int!
    revenue: Float!
  }

  # Input Types
  input CreateStaffInput {
    name: String!
    title: String!
    email: String!
    phone: String!
    specialties: [String!]!
    status: StaffStatus!
  }

  input UpdateStaffInput {
    name: String
    title: String
    email: String
    phone: String
    specialties: [String!]
    status: StaffStatus
  }

  input CreateClientInput {
    firstName: String!
    lastName: String!
    email: String
    phone: String
    dateOfBirth: String
    address: String
    emergencyContact: EmergencyContactInput
    medicalRecords: MedicalRecordInput
    preferences: ClientPreferencesInput
    notes: String
  }

  input EmergencyContactInput {
    name: String
    relationship: String
    phone: String
    email: String
  }

  input MedicalRecordInput {
    allergies: [String!]
    medications: [String!]
    conditions: [String!]
    notes: String
  }

  input ClientPreferencesInput {
    preferredStaff: [String!]
    preferredServices: [String!]
    communicationMethod: String
    appointmentReminders: Boolean
    marketingEmails: Boolean
  }

  input CreateAppointmentInput {
    clientId: ID!
    staffId: ID!
    serviceId: ID!
    appointmentDate: DateTime!
    endDateTime: DateTime
    paymentAmount: Float
    clientNotes: String
    room: String
  }

  input UpdateAppointmentInput {
    status: AppointmentStatus
    paymentStatus: PaymentStatus
    paymentAmount: Float
    staffNotes: String
    treatmentNotes: String
    room: String
  }

  # Queries
  type Query {
    # Appointments
    appointments: [Appointment!]!
    appointment(id: ID!): Appointment
    todaysAppointments: [Appointment!]!
    appointmentsByClient(clientId: ID!): [Appointment!]!
    appointmentsByStaff(staffId: ID!, date: String): [Appointment!]!
    appointmentsByDateRange(startDate: DateTime!, endDate: DateTime!): [Appointment!]!

    # Clients
    clients: [Client!]!
    client(id: ID!): Client
    searchClients(query: String!): [Client!]!

    # Staff
    staff: [Staff!]!
    staffMember(id: ID!): Staff
    availableStaff(date: String!, serviceId: ID): [Staff!]!

    # Services
    services: [Service!]!
    service(id: ID!): Service
    servicesByCategory(category: String!): [Service!]!

    # Dashboard & Analytics
    dashboardStats: DashboardStats!
    
    # Sync & System
    syncStatus: [SyncStatus!]!
    isOnline: Boolean!
  }

  # Mutations
  type Mutation {
    # Appointments
    createAppointment(input: CreateAppointmentInput!): Appointment!
    updateAppointment(id: ID!, input: UpdateAppointmentInput!): Appointment!
    cancelAppointment(id: ID!, reason: String): Appointment!
    completeAppointment(id: ID!, treatmentNotes: String): Appointment!

    # Staff
    createStaff(input: CreateStaffInput!): Staff!
    updateStaff(id: ID!, input: UpdateStaffInput!): Staff!
    deleteStaff(id: ID!): Staff!

    # Clients
    createClient(input: CreateClientInput!): Client!
    updateClient(id: ID!, input: CreateClientInput!): Client!
    deleteClient(id: ID!): Boolean!

    # Sync
    triggerSync: SyncResponse!
    setOfflineMode(offline: Boolean!): Boolean!
  }

  # Subscriptions (for real-time features)
  type Subscription {
    appointmentUpdated: Appointment!
    newAppointment: Appointment!
    syncStatusChanged: SyncStatus!
  }
`;