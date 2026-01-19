import { staff } from './staff'
import { client } from './client'
import { inventoryCategory } from './inventoryCategory'
import { inventory } from './inventory'
import { serviceCategory } from './serviceCategory'
import { service } from './service'
import { booking } from './booking'
import { siteSettings } from './siteSettings'
import { blogCategory } from './blogCategory'
import { blog } from './blog'

export const schemaTypes = [
  // Site settings
  siteSettings,
  
  // Staff management
  staff,
  
  // Client management
  client,
  
  // Inventory management
  inventoryCategory,
  inventory,
  
  // Service management
  serviceCategory,
  service,
  
  // Booking management
  booking,
  
  // Blog management
  blogCategory,
  blog,
]