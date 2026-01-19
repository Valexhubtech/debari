import { defineField, defineType } from 'sanity'

export const booking = defineType({
  name: 'booking',
  title: 'Bookings',
  type: 'document',
  icon: () => '📅',
  fields: [
    defineField({
      name: 'bookingNumber',
      title: 'Booking Number',
      type: 'string',
      description: 'Unique booking identifier',
      validation: (rule) => rule.required(),
      readOnly: true,
    }),
    defineField({
      name: 'client',
      title: 'Client',
      type: 'reference',
      to: [{ type: 'client' }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'service',
      title: 'Service',
      type: 'reference',
      to: [{ type: 'service' }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'serviceDetails',
      title: 'Service Details',
      type: 'object',
      fields: [
        defineField({
          name: 'duration',
          title: 'Duration (minutes)',
          type: 'number',
          validation: (rule) => rule.required().min(15),
        }),
        defineField({
          name: 'price',
          title: 'Service Price',
          type: 'number',
          validation: (rule) => rule.required().min(0),
        }),
        defineField({
          name: 'isPackageSession',
          title: 'Part of Package',
          type: 'boolean',
          description: 'Is this booking part of a session package?',
          initialValue: false,
        }),
        defineField({
          name: 'packageInfo',
          title: 'Package Information',
          type: 'object',
          hidden: ({ parent }) => !parent?.isPackageSession,
          fields: [
            defineField({
              name: 'packageId',
              title: 'Package ID',
              type: 'string',
            }),
            defineField({
              name: 'sessionNumber',
              title: 'Session Number',
              type: 'number',
              description: 'Which session in the package (e.g., 2 of 5)',
            }),
            defineField({
              name: 'totalSessions',
              title: 'Total Sessions in Package',
              type: 'number',
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'assignedStaff',
      title: 'Assigned Staff',
      type: 'reference',
      to: [{ type: 'staff' }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'dateTime',
      title: 'Appointment Date & Time',
      type: 'datetime',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'endDateTime',
      title: 'Appointment End Time',
      type: 'datetime',
      description: 'Calculated based on service duration',
      readOnly: true,
    }),
    defineField({
      name: 'room',
      title: 'Room/Location',
      type: 'string',
      description: 'Treatment room or location',
    }),
    defineField({
      name: 'status',
      title: 'Booking Status',
      type: 'string',
      options: {
        list: [
          { title: 'Pending', value: 'pending' },
          { title: 'Confirmed', value: 'confirmed' },
          { title: 'In Progress', value: 'in_progress' },
          { title: 'Completed', value: 'completed' },
          { title: 'No Show', value: 'no_show' },
          { title: 'Cancelled', value: 'cancelled' },
          { title: 'Rescheduled', value: 'rescheduled' },
        ],
        layout: 'dropdown',
      },
      initialValue: 'pending',
    }),
    defineField({
      name: 'paymentStatus',
      title: 'Payment Status',
      type: 'string',
      options: {
        list: [
          { title: 'Unpaid', value: 'unpaid' },
          { title: 'Partial', value: 'partial' },
          { title: 'Paid', value: 'paid' },
          { title: 'Refunded', value: 'refunded' },
        ],
        layout: 'radio',
      },
      initialValue: 'unpaid',
    }),
    defineField({
      name: 'paymentDetails',
      title: 'Payment Details',
      type: 'object',
      fields: [
        defineField({
          name: 'totalAmount',
          title: 'Total Amount',
          type: 'number',
          validation: (rule) => rule.min(0),
        }),
        defineField({
          name: 'paidAmount',
          title: 'Paid Amount',
          type: 'number',
          validation: (rule) => rule.min(0),
          initialValue: 0,
        }),
        defineField({
          name: 'paymentMethod',
          title: 'Payment Method',
          type: 'string',
          options: {
            list: [
              { title: 'Cash', value: 'cash' },
              { title: 'Credit Card', value: 'credit_card' },
              { title: 'Debit Card', value: 'debit_card' },
              { title: 'Online Payment', value: 'online' },
              { title: 'Gift Card', value: 'gift_card' },
              { title: 'Package Credit', value: 'package_credit' },
            ],
          },
        }),
        defineField({
          name: 'transactionId',
          title: 'Transaction ID',
          type: 'string',
        }),
        defineField({
          name: 'tip',
          title: 'Tip Amount',
          type: 'number',
          validation: (rule) => rule.min(0),
          initialValue: 0,
        }),
      ],
    }),
    defineField({
      name: 'clientNotes',
      title: 'Client Notes',
      type: 'text',
      rows: 3,
      description: 'Special requests or notes from the client',
    }),
    defineField({
      name: 'staffNotes',
      title: 'Staff Notes',
      type: 'text',
      rows: 3,
      description: 'Internal notes for staff (not visible to client)',
    }),
    defineField({
      name: 'treatmentNotes',
      title: 'Treatment Notes',
      type: 'text',
      rows: 4,
      description: 'Notes about the actual treatment performed',
    }),
    defineField({
      name: 'inventoryUsed',
      title: 'Inventory Used',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'item',
              title: 'Inventory Item',
              type: 'reference',
              to: [{ type: 'inventory' }],
            }),
            defineField({
              name: 'quantity',
              title: 'Quantity Used',
              type: 'number',
              validation: (rule) => rule.required().min(0),
            }),
            defineField({
              name: 'notes',
              title: 'Usage Notes',
              type: 'string',
            }),
          ],
        },
      ],
    }),
    defineField({
      name: 'cancellation',
      title: 'Cancellation Details',
      type: 'object',
      hidden: ({ parent }) => parent?.status !== 'cancelled',
      fields: [
        defineField({
          name: 'cancelledAt',
          title: 'Cancelled At',
          type: 'datetime',
        }),
        defineField({
          name: 'cancelledBy',
          title: 'Cancelled By',
          type: 'string',
          options: {
            list: [
              { title: 'Client', value: 'client' },
              { title: 'Staff', value: 'staff' },
              { title: 'System', value: 'system' },
            ],
          },
        }),
        defineField({
          name: 'reason',
          title: 'Cancellation Reason',
          type: 'string',
        }),
        defineField({
          name: 'refundAmount',
          title: 'Refund Amount',
          type: 'number',
          validation: (rule) => rule.min(0),
        }),
      ],
    }),
    defineField({
      name: 'reschedule',
      title: 'Reschedule Details',
      type: 'object',
      hidden: ({ parent }) => parent?.status !== 'rescheduled',
      fields: [
        defineField({
          name: 'originalDateTime',
          title: 'Original Date & Time',
          type: 'datetime',
        }),
        defineField({
          name: 'rescheduledAt',
          title: 'Rescheduled At',
          type: 'datetime',
        }),
        defineField({
          name: 'reason',
          title: 'Reschedule Reason',
          type: 'string',
        }),
        defineField({
          name: 'newBooking',
          title: 'New Booking',
          type: 'reference',
          to: [{ type: 'booking' }],
        }),
      ],
    }),
    defineField({
      name: 'feedback',
      title: 'Client Feedback',
      type: 'object',
      fields: [
        defineField({
          name: 'rating',
          title: 'Overall Rating',
          type: 'number',
          validation: (rule) => rule.min(1).max(5),
          description: 'Rating from 1-5 stars',
        }),
        defineField({
          name: 'comments',
          title: 'Comments',
          type: 'text',
          rows: 3,
        }),
        defineField({
          name: 'wouldRecommend',
          title: 'Would Recommend',
          type: 'boolean',
        }),
        defineField({
          name: 'submittedAt',
          title: 'Feedback Submitted At',
          type: 'datetime',
        }),
      ],
    }),
    defineField({
      name: 'remindersSent',
      title: 'Reminders Sent',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'type',
              title: 'Reminder Type',
              type: 'string',
              options: {
                list: [
                  { title: 'Booking Confirmation', value: 'confirmation' },
                  { title: '24 Hour Reminder', value: '24h_reminder' },
                  { title: '2 Hour Reminder', value: '2h_reminder' },
                  { title: 'Thank You', value: 'thank_you' },
                ],
              },
            }),
            defineField({
              name: 'sentAt',
              title: 'Sent At',
              type: 'datetime',
            }),
            defineField({
              name: 'method',
              title: 'Method',
              type: 'string',
              options: {
                list: [
                  { title: 'Email', value: 'email' },
                  { title: 'SMS', value: 'sms' },
                  { title: 'Phone Call', value: 'phone' },
                ],
              },
            }),
          ],
        },
      ],
    }),
    defineField({
      name: 'createdAt',
      title: 'Created At',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      readOnly: true,
    }),
    defineField({
      name: 'updatedAt',
      title: 'Updated At',
      type: 'datetime',
      readOnly: true,
    }),
  ],
  preview: {
    select: {
      bookingNumber: 'bookingNumber',
      clientName: 'client.firstName',
      clientLastName: 'client.lastName',
      serviceName: 'service.name',
      dateTime: 'dateTime',
      status: 'status',
      staffName: 'assignedStaff.name',
    },
    prepare({ bookingNumber, clientName, clientLastName, serviceName, dateTime, status, staffName }) {
      const statusEmoji = {
        pending: '⏳',
        confirmed: '✅',
        in_progress: '🔄',
        completed: '✨',
        no_show: '❌',
        cancelled: '🚫',
        rescheduled: '📅',
      }[status] || '❓'
      
      const date = new Date(dateTime)
      const formattedDate = date.toLocaleDateString()
      const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      
      return {
        title: `${bookingNumber} - ${clientName} ${clientLastName}`,
        subtitle: `${statusEmoji} ${serviceName} | ${formattedDate} ${formattedTime} | ${staffName}`,
      }
    },
  },
  orderings: [
    {
      title: 'Upcoming First',
      name: 'dateTimeAsc',
      by: [{ field: 'dateTime', direction: 'asc' }],
    },
    {
      title: 'Most Recent',
      name: 'dateTimeDesc',
      by: [{ field: 'dateTime', direction: 'desc' }],
    },
    {
      title: 'Status',
      name: 'statusAsc',
      by: [{ field: 'status', direction: 'asc' }],
    },
    {
      title: 'Created Date',
      name: 'createdAtDesc',
      by: [{ field: 'createdAt', direction: 'desc' }],
    },
  ],
})