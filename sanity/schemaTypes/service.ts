import { defineField, defineType } from 'sanity'

export const service = defineType({
  name: 'service',
  title: 'Services',
  type: 'document',
  icon: () => '✨',
  fields: [
    defineField({
      name: 'name',
      title: 'Service Name',
      type: 'string',
      validation: (rule) => rule.required().min(2).max(200),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 4,
      description: 'Detailed description of the service',
    }),
    defineField({
      name: 'shortDescription',
      title: 'Short Description',
      type: 'string',
      description: 'Brief one-line description for listings',
      validation: (rule) => rule.max(150),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'reference',
      to: [{ type: 'serviceCategory' }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'pricing',
      title: 'Pricing Options',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'pricingOption',
          title: 'Pricing Option',
          fields: [
            defineField({
              name: 'duration',
              title: 'Duration (minutes)',
              type: 'number',
              validation: (rule) => rule.required().min(15).max(480),
            }),
            defineField({
              name: 'price',
              title: 'Price',
              type: 'number',
              validation: (rule) => rule.required().min(0),
            }),
            defineField({
              name: 'label',
              title: 'Option Label',
              type: 'string',
              description: 'e.g., "60 min session", "Express treatment"',
            }),
            defineField({
              name: 'isPopular',
              title: 'Popular Option',
              type: 'boolean',
              description: 'Mark as the most popular duration',
              initialValue: false,
            }),
          ],
          preview: {
            select: {
              duration: 'duration',
              price: 'price',
              label: 'label',
              isPopular: 'isPopular',
            },
            prepare({ duration, price, label, isPopular }) {
              return {
                title: label || `${duration} minutes`,
                subtitle: `$${price}${isPopular ? ' (Popular)' : ''}`,
              }
            },
          },
        },
      ],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'sessionOptions',
      title: 'Session Options',
      type: 'object',
      fields: [
        defineField({
          name: 'allowMultipleSessions',
          title: 'Allow Multiple Sessions',
          type: 'boolean',
          description: 'Can clients book multiple sessions of this service?',
          initialValue: false,
        }),
        defineField({
          name: 'sessionPackages',
          title: 'Session Packages',
          type: 'array',
          of: [
            {
              type: 'object',
              name: 'sessionPackage',
              title: 'Session Package',
              fields: [
                defineField({
                  name: 'numberOfSessions',
                  title: 'Number of Sessions',
                  type: 'number',
                  validation: (rule) => rule.required().min(2).max(20),
                }),
                defineField({
                  name: 'packagePrice',
                  title: 'Package Price',
                  type: 'number',
                  validation: (rule) => rule.required().min(0),
                }),
                defineField({
                  name: 'discountPercentage',
                  title: 'Discount Percentage',
                  type: 'number',
                  description: 'Discount compared to individual sessions',
                  validation: (rule) => rule.min(0).max(50),
                }),
                defineField({
                  name: 'validityPeriod',
                  title: 'Validity Period (days)',
                  type: 'number',
                  description: 'How many days the package is valid for',
                  validation: (rule) => rule.min(30),
                  initialValue: 365,
                }),
                defineField({
                  name: 'packageName',
                  title: 'Package Name',
                  type: 'string',
                  description: 'e.g., "5-Session Wellness Package"',
                }),
              ],
              preview: {
                select: {
                  sessions: 'numberOfSessions',
                  price: 'packagePrice',
                  name: 'packageName',
                  discount: 'discountPercentage',
                },
                prepare({ sessions, price, name, discount }) {
                  return {
                    title: name || `${sessions} Sessions`,
                    subtitle: `$${price}${discount ? ` (${discount}% off)` : ''}`,
                  }
                },
              },
            },
          ],
        }),
      ],
    }),
    defineField({
      name: 'requirements',
      title: 'Service Requirements',
      type: 'object',
      fields: [
        defineField({
          name: 'assignedStaff',
          title: 'Assigned Staff',
          type: 'array',
          description: 'Staff members qualified to perform this service',
          of: [
            {
              type: 'reference',
              to: [{ type: 'staff' }],
            },
          ],
        }),
        defineField({
          name: 'requiredEquipment',
          title: 'Required Equipment',
          type: 'array',
          of: [{ type: 'string' }],
          description: 'Equipment needed for this service',
        }),
        defineField({
          name: 'roomRequirements',
          title: 'Room Requirements',
          type: 'string',
          description: 'Specific room or space requirements',
        }),
        defineField({
          name: 'preparationTime',
          title: 'Preparation Time (minutes)',
          type: 'number',
          description: 'Time needed to prepare room/equipment before service',
          initialValue: 15,
        }),
        defineField({
          name: 'cleanupTime',
          title: 'Cleanup Time (minutes)',
          type: 'number',
          description: 'Time needed to clean up after service',
          initialValue: 15,
        }),
      ],
    }),
    defineField({
      name: 'contraindications',
      title: 'Contraindications',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'Medical conditions or situations where this service should not be performed',
    }),
    defineField({
      name: 'benefits',
      title: 'Service Benefits',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'List of benefits this service provides',
    }),
    defineField({
      name: 'aftercareInstructions',
      title: 'Aftercare Instructions',
      type: 'text',
      rows: 4,
      description: 'Instructions for client care after the service',
    }),
    defineField({
      name: 'images',
      title: 'Service Images',
      type: 'array',
      of: [
        {
          type: 'image',
          options: {
            hotspot: true,
          },
          fields: [
            {
              name: 'alt',
              type: 'string',
              title: 'Alternative text',
            },
            {
              name: 'caption',
              type: 'string',
              title: 'Caption',
            },
          ],
        },
      ],
    }),
    defineField({
      name: 'status',
      title: 'Service Status',
      type: 'string',
      options: {
        list: [
          { title: 'Active', value: 'active' },
          { title: 'Inactive', value: 'inactive' },
          { title: 'Seasonal', value: 'seasonal' },
          { title: 'Coming Soon', value: 'coming_soon' },
        ],
        layout: 'radio',
      },
      initialValue: 'active',
    }),
    defineField({
      name: 'bookingSettings',
      title: 'Booking Settings',
      type: 'object',
      fields: [
        defineField({
          name: 'advanceBookingDays',
          title: 'Advance Booking (days)',
          type: 'number',
          description: 'How many days in advance can this service be booked',
          initialValue: 30,
        }),
        defineField({
          name: 'cancellationPolicy',
          title: 'Cancellation Policy (hours)',
          type: 'number',
          description: 'Minimum hours notice required for cancellation',
          initialValue: 24,
        }),
        defineField({
          name: 'requiresConsent',
          title: 'Requires Special Consent',
          type: 'boolean',
          description: 'Does this service require special consent forms?',
          initialValue: false,
        }),
        defineField({
          name: 'onlineBooking',
          title: 'Allow Online Booking',
          type: 'boolean',
          description: 'Can clients book this service online?',
          initialValue: true,
        }),
      ],
    }),
    defineField({
      name: 'displayOrder',
      title: 'Display Order',
      type: 'number',
      description: 'Order in which this service appears (lower numbers first)',
      validation: (rule) => rule.min(0),
      initialValue: 0,
    }),
  ],
  preview: {
    select: {
      title: 'name',
      category: 'category.name',
      status: 'status',
      media: 'images.0',
      pricing: 'pricing',
    },
    prepare({ title, category, status, media, pricing }) {
      const priceRange = pricing?.length > 0 
        ? pricing.length === 1 
          ? `$${pricing[0].price}`
          : `$${Math.min(...pricing.map((p: any) => p.price))} - $${Math.max(...pricing.map((p: any) => p.price))}`
        : 'No pricing set'
      
      const statusEmoji = {
        active: '✅',
        inactive: '❌',
        seasonal: '🌸',
        coming_soon: '🔜',
      }[status] || '❓'
      
      return {
        title,
        subtitle: `${statusEmoji} ${category} | ${priceRange}`,
        media,
      }
    },
  },
  orderings: [
    {
      title: 'Display Order',
      name: 'displayOrderAsc',
      by: [{ field: 'displayOrder', direction: 'asc' }],
    },
    {
      title: 'Name A-Z',
      name: 'nameAsc',
      by: [{ field: 'name', direction: 'asc' }],
    },
    {
      title: 'Category',
      name: 'categoryAsc',
      by: [{ field: 'category.name', direction: 'asc' }],
    },
  ],
})