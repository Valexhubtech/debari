import { defineConfig } from 'sanity'
import { deskTool } from 'sanity/desk'
import { visionTool } from '@sanity/vision'
import { schemaTypes } from './sanity/schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'Debari Spa',

  projectId: 'mbyp7ich',
  dataset: 'dev',

  plugins: [
    deskTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            // Site Settings section
            S.listItem()
              .title('Site Settings')
              .child(
                S.document()
                  .schemaType('siteSettings')
                  .documentId('siteSettings')
              ),

            // Blog section
            S.listItem()
              .title('Blog')
              .child(
                S.list()
                  .title('Blog Management')
                  .items([
                    S.documentTypeListItem('blog')
                      .title('All Posts'),
                    S.listItem()
                      .title('Published Posts')
                      .child(
                        S.documentList()
                          .title('Published Posts')
                          .filter('_type == "blog" && status == "published"')
                      ),
                    S.listItem()
                      .title('Draft Posts')
                      .child(
                        S.documentList()
                          .title('Draft Posts')
                          .filter('_type == "blog" && status == "draft"')
                      ),
                    S.listItem()
                      .title('Featured Posts')
                      .child(
                        S.documentList()
                          .title('Featured Posts')
                          .filter('_type == "blog" && featured == true')
                      ),
                    S.documentTypeListItem('blogCategory')
                      .title('Categories'),
                  ])
              ),

            // Bookings section
            S.listItem()
              .title('Bookings')
              .child(
                S.list()
                  .title('Booking Management')
                  .items([
                    S.documentTypeListItem('booking')
                      .title('All Bookings'),
                    S.listItem()
                      .title('Today\'s Appointments')
                      .child(
                        S.documentList()
                          .title('Today\'s Appointments')
                          .filter('_type == "booking" && dateTime >= $todayStart && dateTime <= $todayEnd')
                          .params({
                            todayStart: new Date().toISOString().split('T')[0] + 'T00:00:00.000Z',
                            todayEnd: new Date().toISOString().split('T')[0] + 'T23:59:59.999Z'
                          })
                      ),
                    S.listItem()
                      .title('Pending Bookings')
                      .child(
                        S.documentList()
                          .title('Pending Bookings')
                          .filter('_type == "booking" && status == "pending"')
                      ),
                  ])
              ),

            // Clients section
            S.listItem()
              .title('Client Management')
              .child(
                S.list()
                  .title('Clients')
                  .items([
                    S.documentTypeListItem('client')
                      .title('All Clients'),
                    S.listItem()
                      .title('VIP Clients')
                      .child(
                        S.documentList()
                          .title('VIP Clients')
                          .filter('_type == "client" && membershipStatus in ["vip", "premium"]')
                      ),
                  ])
              ),

            // Services section
            S.listItem()
              .title('Services')
              .child(
                S.list()
                  .title('Service Management')
                  .items([
                    S.documentTypeListItem('serviceCategory')
                      .title('Service Categories'),
                    S.documentTypeListItem('service')
                      .title('Services'),
                  ])
              ),

            // Staff section
            S.documentTypeListItem('staff')
              .title('Staff Management'),

            // Inventory section
            S.listItem()
              .title('Inventory')
              .child(
                S.list()
                  .title('Inventory Management')
                  .items([
                    S.documentTypeListItem('inventoryCategory')
                      .title('Inventory Categories'),
                    S.documentTypeListItem('inventory')
                      .title('Inventory Items'),
                    S.listItem()
                      .title('Low Stock Items')
                      .child(
                        S.documentList()
                          .title('Low Stock Items')
                          .filter('_type == "inventory" && quantity <= minQuantity')
                      ),
                    S.listItem()
                      .title('Expired Items')
                      .child(
                        S.documentList()
                          .title('Expired Items')
                          .filter('_type == "inventory" && expiryDate < now()')
                      ),
                  ])
              ),
          ])
    }),
    visionTool()
  ],

  schema: {
    types: schemaTypes,
  },
})