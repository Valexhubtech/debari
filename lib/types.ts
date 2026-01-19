// Sanity document types for the spa management system

export interface SanityDocument {
  _id: string
  _rev: string
  _type: string
  _createdAt?: string
  _updatedAt?: string
}

export interface Staff extends SanityDocument {
  _type: 'staff'
  name: string
  title: string
  email: string
  phone: string
  avatar?: {
    asset: {
      _ref: string
    }
    alt?: string
  }
  specialties?: Service[]
  schedule?: string
  status: 'active' | 'inactive' | 'on_leave'
  hireDate?: string
  userId?: string
}

export interface Client extends SanityDocument {
  _type: 'client'
  firstName: string
  lastName: string
  email: string
  phone: string
  dateOfBirth?: string
  address?: {
    street?: string
    city?: string
    state?: string
    zipCode?: string
    country?: string
  }
  emergencyContact?: {
    name?: string
    relationship?: string
    phone?: string
  }
  medicalRecords?: {
    allergies?: string[]
    medications?: Array<{
      medication: string
      dosage?: string
      frequency?: string
    }>
    medicalConditions?: string[]
    injuries?: Array<{
      injury: string
      date?: string
      notes?: string
    }>
    pregnancyStatus?: 'na' | 'not_pregnant' | 'pregnant' | 'postpartum'
    medicalNotes?: string
    lastPhysicalExam?: string
  }
  preferences?: {
    preferredServices?: Service[]
    preferredStaff?: Staff[]
    pressurePreference?: 'light' | 'medium' | 'firm' | 'deep'
    temperaturePreference?: 'cool' | 'normal' | 'warm'
    musicPreference?: string
    scentPreference?: string
  }
  membershipStatus: 'regular' | 'vip' | 'premium' | 'inactive'
  clientSince?: string
  lastVisit?: string
  totalBookings: number
  notes?: string
  consentForms?: Array<{
    formType: string
    signedDate?: string
    document?: {
      asset: {
        _ref: string
      }
    }
  }>
}

export interface ServiceCategory extends SanityDocument {
  _type: 'serviceCategory'
  name: string
  description?: string
  icon?: string
  color?: string
  displayOrder: number
}

export interface Service extends SanityDocument {
  _type: 'service'
  name: string
  description?: string
  shortDescription?: string
  category: ServiceCategory
  pricing: Array<{
    duration: number
    price: number
    label?: string
    isPopular?: boolean
  }>
  sessionOptions?: {
    allowMultipleSessions?: boolean
    sessionPackages?: Array<{
      numberOfSessions: number
      packagePrice: number
      discountPercentage?: number
      validityPeriod?: number
      packageName?: string
    }>
  }
  requirements?: {
    assignedStaff?: Staff[]
    requiredEquipment?: string[]
    roomRequirements?: string
    preparationTime?: number
    cleanupTime?: number
  }
  contraindications?: string[]
  benefits?: string[]
  aftercareInstructions?: string
  images?: Array<{
    asset: {
      _ref: string
    }
    alt?: string
    caption?: string
  }>
  status: 'active' | 'inactive' | 'seasonal' | 'coming_soon'
  bookingSettings?: {
    advanceBookingDays?: number
    cancellationPolicy?: number
    requiresConsent?: boolean
    onlineBooking?: boolean
  }
  displayOrder: number
}

export interface InventoryCategory extends SanityDocument {
  _type: 'inventoryCategory'
  name: string
  description?: string
  type: 'medical' | 'non_medical'
  injectionType: 'injectable' | 'non_injectable'
  parentCategory?: InventoryCategory
  color?: string
  itemCount?: number
}

export interface InventoryItem extends SanityDocument {
  _type: 'inventory'
  name: string
  description?: string
  category: InventoryCategory
  sku?: string
  quantity: number
  minQuantity: number
  maxQuantity?: number
  unitOfMeasure: string
  unitsPerPack: number
  costPerUnit?: number
  supplier?: {
    name?: string
    contact?: string
    email?: string
  }
  expiryDate?: string
  batchNumber?: string
  location?: string
  status: 'in_stock' | 'low_stock' | 'out_of_stock' | 'expired' | 'discontinued'
  notes?: string
  image?: {
    asset: {
      _ref: string
    }
    alt?: string
  }
}

export interface Booking extends SanityDocument {
  _type: 'booking'
  bookingNumber: string
  client: Client
  service: Service
  serviceDetails: {
    duration: number
    price: number
    isPackageSession?: boolean
    packageInfo?: {
      packageId?: string
      sessionNumber?: number
      totalSessions?: number
    }
  }
  assignedStaff: Staff
  dateTime: string
  endDateTime?: string
  room?: string
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'no_show' | 'cancelled' | 'rescheduled'
  paymentStatus: 'unpaid' | 'partial' | 'paid' | 'refunded'
  paymentDetails?: {
    totalAmount?: number
    paidAmount?: number
    paymentMethod?: string
    transactionId?: string
    tip?: number
  }
  clientNotes?: string
  staffNotes?: string
  treatmentNotes?: string
  inventoryUsed?: Array<{
    item: InventoryItem
    quantity: number
    notes?: string
  }>
  cancellation?: {
    cancelledAt?: string
    cancelledBy?: 'client' | 'staff' | 'system'
    reason?: string
    refundAmount?: number
  }
  reschedule?: {
    originalDateTime?: string
    rescheduledAt?: string
    reason?: string
    newBooking?: Booking
  }
  feedback?: {
    rating?: number
    comments?: string
    wouldRecommend?: boolean
    submittedAt?: string
  }
  remindersSent?: Array<{
    type: string
    sentAt: string
    method: string
  }>
  createdAt: string
  updatedAt?: string
}

// Additional utility types
export type DocumentType = 'staff' | 'client' | 'service' | 'serviceCategory' | 'inventory' | 'inventoryCategory' | 'booking'

export interface SanityImageAsset {
  _type: 'image'
  asset: {
    _ref: string
    _type: 'reference'
  }
  hotspot?: {
    x: number
    y: number
    height: number
    width: number
  }
  crop?: {
    top: number
    bottom: number
    left: number
    right: number
  }
}