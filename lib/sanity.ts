import { createClient } from '@sanity/client'
import { createImageUrlBuilder } from '@sanity/image-url'
import type { SanityImageSource } from '@sanity/image-url'

// Single client configuration following tempusevoke pattern
export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'mbyp7ich',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'dev',
  useCdn: false, // Set to false for development to get fresh data
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2023-05-03',
  token: process.env.SANITY_API_TOKEN || process.env.NEXT_PUBLIC_SANITY_API_TOKEN,
})

// Image URL builder using the new createImageUrlBuilder function
const builder = createImageUrlBuilder(client)
export function urlFor(source: SanityImageSource) {
  return builder.image(source)
}

// Legacy exports for backward compatibility
export const sanityClient = client
export const sanityWriteClient = client

// Common GROQ queries
export const queries = {
  // Staff queries
  getAllStaff: `*[_type == "staff"] | order(name asc) {
    _id,
    _rev,
    name,
    title,
    email,
    phone,
    avatar,
    specialties[]->{_id, name},
    schedule,
    status,
    hireDate,
    userId
  }`,

  // Client queries
  getAllClients: `*[_type == "client"] | order(lastName asc, firstName asc) {
    _id,
    _rev,
    firstName,
    lastName,
    email,
    phone,
    dateOfBirth,
    address,
    emergencyContact,
    medicalRecords,
    preferences,
    membershipStatus,
    clientSince,
    lastVisit,
    totalBookings,
    notes,
    consentForms
  }`,

  getClientById: `*[_type == "client" && _id == $id][0] {
    _id,
    _rev,
    firstName,
    lastName,
    email,
    phone,
    dateOfBirth,
    address,
    emergencyContact,
    medicalRecords,
    preferences,
    membershipStatus,
    clientSince,
    lastVisit,
    totalBookings,
    notes,
    consentForms
  }`,

  // Service queries
  getAllServices: `*[_type == "service"] | order(displayOrder asc, name asc) {
    _id,
    _rev,
    name,
    description,
    shortDescription,
    category->{_id, name, icon, color},
    pricing,
    sessionOptions,
    requirements,
    contraindications,
    benefits,
    aftercareInstructions,
    images,
    status,
    bookingSettings,
    displayOrder
  }`,

  getAllServiceCategories: `*[_type == "serviceCategory"] | order(displayOrder asc, name asc) {
    _id,
    _rev,
    name,
    description,
    icon,
    color,
    displayOrder
  }`,

  // Inventory queries
  getAllInventory: `*[_type == "inventory"] | order(name asc) {
    _id,
    _rev,
    name,
    description,
    category->{_id, name, type, injectionType, color},
    sku,
    quantity,
    minQuantity,
    maxQuantity,
    unitOfMeasure,
    unitsPerPack,
    costPerUnit,
    supplier,
    expiryDate,
    batchNumber,
    location,
    status,
    notes,
    image
  }`,

  getAllInventoryCategories: `*[_type == "inventoryCategory"] | order(name asc) {
    _id,
    _rev,
    name,
    description,
    type,
    injectionType,
    parentCategory->{_id, name},
    color,
    "itemCount": count(*[_type == "inventory" && references(^._id)])
  }`,

  getLowStockItems: `*[_type == "inventory" && quantity <= minQuantity] | order(name asc) {
    _id,
    name,
    quantity,
    minQuantity,
    unitOfMeasure,
    category->{name}
  }`,

  getExpiredItems: `*[_type == "inventory" && expiryDate < now()] | order(expiryDate asc) {
    _id,
    name,
    expiryDate,
    quantity,
    unitOfMeasure,
    category->{name}
  }`,

  // Booking queries
  getAllBookings: `*[_type == "booking"] | order(dateTime desc) {
    _id,
    _rev,
    bookingNumber,
    client->{_id, firstName, lastName, email, phone},
    service->{_id, name, category->{name}},
    serviceDetails,
    assignedStaff->{_id, name, title},
    dateTime,
    endDateTime,
    room,
    status,
    paymentStatus,
    paymentDetails,
    clientNotes,
    staffNotes,
    treatmentNotes,
    inventoryUsed,
    cancellation,
    reschedule,
    feedback,
    remindersSent,
    createdAt,
    updatedAt
  }`,

  getTodaysBookings: `*[_type == "booking" && dateTime >= $todayStart && dateTime <= $todayEnd] | order(dateTime asc) {
    _id,
    bookingNumber,
    client->{firstName, lastName},
    service->{name},
    assignedStaff->{name},
    dateTime,
    status,
    room
  }`,

  getPendingBookings: `*[_type == "booking" && status == "pending"] | order(dateTime asc) {
    _id,
    bookingNumber,
    client->{firstName, lastName, email, phone},
    service->{name},
    dateTime,
    paymentStatus
  }`,

  // Site settings queries
  getSiteSettings: `*[_type == "siteSettings"][0] {
    _id,
    _rev,
    title,
    description,
    logo,
    bannerImage,
    bannerVideo,
    about,
    vision,
    mission,
    seo,
    contact,
    socialMedia
  }`,

  // Blog queries
  getAllBlogPosts: `*[_type == "blog"] | order(publishedAt desc) {
    _id,
    _rev,
    title,
    slug,
    excerpt,
    featuredImage,
    category->{_id, title, color},
    tags,
    author->{_id, name},
    publishedAt,
    featured,
    status,
    readingTime
  }`,

  getAllBlogCategories: `*[_type == "blogCategory"] | order(title asc) {
    _id,
    _rev,
    title,
    slug,
    description,
    color
  }`,

  getBlogPostById: `*[_type == "blog" && _id == $id][0] {
    _id,
    _rev,
    title,
    slug,
    excerpt,
    featuredImage,
    content,
    category,
    tags,
    author,
    publishedAt,
    featured,
    status,
    seo,
    readingTime
  }`,
}

// Helper functions for common operations
export const sanityHelpers = {
  // Create document
  create: async (doc: any) => {
    return await client.create(doc)
  },

  // Update document
  update: async (id: string, updates: any) => {
    return await client.patch(id).set(updates).commit()
  },

  // Delete document
  delete: async (id: string) => {
    return await client.delete(id)
  },

  // Simple fetch with basic error handling
  fetch: async (query: string, params = {}) => {
    try {
      const result = await client.fetch(query, params)
      return result
    } catch (error) {
      console.error('Sanity fetch error:', error)
      
      // Return empty object instead of null for site settings
      if (query.includes('siteSettings')) {
        return {}
      }
      
      return null
    }
  },

  // Generate today's date range for queries
  getTodayRange: () => {
    const today = new Date()
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString()
    const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999).toISOString()
    return { todayStart, todayEnd }
  },
}