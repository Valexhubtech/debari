import { defineField, defineType } from 'sanity'

export const client = defineType({
  name: 'client',
  title: 'Clients',
  type: 'document',
  icon: () => '👥',
  fields: [
    defineField({
      name: 'firstName',
      title: 'First Name',
      type: 'string',
      validation: (rule) => rule.required().min(1).max(50),
    }),
    defineField({
      name: 'lastName',
      title: 'Last Name',
      type: 'string',
      validation: (rule) => rule.required().min(1).max(50),
    }),
    defineField({
      name: 'email',
      title: 'Email Address',
      type: 'email',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'phone',
      title: 'Phone Number',
      type: 'string',
      validation: (rule) => rule.required().min(10).max(20),
    }),
    defineField({
      name: 'dateOfBirth',
      title: 'Date of Birth',
      type: 'date',
    }),
    defineField({
      name: 'address',
      title: 'Address',
      type: 'object',
      fields: [
        defineField({
          name: 'street',
          title: 'Street Address',
          type: 'string',
        }),
        defineField({
          name: 'city',
          title: 'City',
          type: 'string',
        }),
        defineField({
          name: 'state',
          title: 'State/Province',
          type: 'string',
        }),
        defineField({
          name: 'zipCode',
          title: 'ZIP/Postal Code',
          type: 'string',
        }),
        defineField({
          name: 'country',
          title: 'Country',
          type: 'string',
          initialValue: 'United States',
        }),
      ],
    }),
    defineField({
      name: 'emergencyContact',
      title: 'Emergency Contact',
      type: 'object',
      fields: [
        defineField({
          name: 'name',
          title: 'Contact Name',
          type: 'string',
        }),
        defineField({
          name: 'relationship',
          title: 'Relationship',
          type: 'string',
          description: 'e.g., Spouse, Parent, Sibling',
        }),
        defineField({
          name: 'phone',
          title: 'Phone Number',
          type: 'string',
        }),
      ],
    }),
    defineField({
      name: 'medicalRecords',
      title: 'Medical Records',
      type: 'object',
      fields: [
        defineField({
          name: 'allergies',
          title: 'Allergies',
          type: 'array',
          of: [{ type: 'string' }],
          description: 'List any known allergies',
        }),
        defineField({
          name: 'medications',
          title: 'Current Medications',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                {
                  name: 'medication',
                  title: 'Medication Name',
                  type: 'string',
                },
                {
                  name: 'dosage',
                  title: 'Dosage',
                  type: 'string',
                },
                {
                  name: 'frequency',
                  title: 'Frequency',
                  type: 'string',
                },
              ],
            },
          ],
        }),
        defineField({
          name: 'medicalConditions',
          title: 'Medical Conditions',
          type: 'array',
          of: [{ type: 'string' }],
          description: 'Any relevant medical conditions or health issues',
        }),
        defineField({
          name: 'injuries',
          title: 'Past Injuries',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                {
                  name: 'injury',
                  title: 'Injury Description',
                  type: 'string',
                },
                {
                  name: 'date',
                  title: 'Date of Injury',
                  type: 'date',
                },
                {
                  name: 'notes',
                  title: 'Additional Notes',
                  type: 'text',
                },
              ],
            },
          ],
        }),
        defineField({
          name: 'pregnancyStatus',
          title: 'Pregnancy Status',
          type: 'string',
          options: {
            list: [
              { title: 'Not Applicable', value: 'na' },
              { title: 'Not Pregnant', value: 'not_pregnant' },
              { title: 'Pregnant', value: 'pregnant' },
              { title: 'Recently Gave Birth', value: 'postpartum' },
            ],
            layout: 'radio',
          },
          initialValue: 'na',
        }),
        defineField({
          name: 'medicalNotes',
          title: 'Medical Notes',
          type: 'text',
          rows: 4,
          description: 'Any additional medical information or special considerations',
        }),
        defineField({
          name: 'lastPhysicalExam',
          title: 'Last Physical Exam',
          type: 'date',
          description: 'Date of last medical checkup',
        }),
      ],
    }),
    defineField({
      name: 'preferences',
      title: 'Client Preferences',
      type: 'object',
      fields: [
        defineField({
          name: 'preferredServices',
          title: 'Preferred Services',
          type: 'array',
          of: [
            {
              type: 'reference',
              to: [{ type: 'service' }],
            },
          ],
        }),
        defineField({
          name: 'preferredStaff',
          title: 'Preferred Staff',
          type: 'array',
          of: [
            {
              type: 'reference',
              to: [{ type: 'staff' }],
            },
          ],
        }),
        defineField({
          name: 'pressurePreference',
          title: 'Massage Pressure Preference',
          type: 'string',
          options: {
            list: [
              { title: 'Light', value: 'light' },
              { title: 'Medium', value: 'medium' },
              { title: 'Firm', value: 'firm' },
              { title: 'Deep', value: 'deep' },
            ],
          },
        }),
        defineField({
          name: 'temperaturePreference',
          title: 'Room Temperature Preference',
          type: 'string',
          options: {
            list: [
              { title: 'Cool', value: 'cool' },
              { title: 'Normal', value: 'normal' },
              { title: 'Warm', value: 'warm' },
            ],
          },
          initialValue: 'normal',
        }),
        defineField({
          name: 'musicPreference',
          title: 'Music Preference',
          type: 'string',
          description: 'Type of music or ambiance preferred',
        }),
        defineField({
          name: 'scentPreference',
          title: 'Scent/Aromatherapy Preference',
          type: 'string',
          description: 'Preferred essential oils or fragrances',
        }),
      ],
    }),
    defineField({
      name: 'membershipStatus',
      title: 'Membership Status',
      type: 'string',
      options: {
        list: [
          { title: 'Regular Client', value: 'regular' },
          { title: 'VIP Member', value: 'vip' },
          { title: 'Premium Member', value: 'premium' },
          { title: 'Inactive', value: 'inactive' },
        ],
        layout: 'radio',
      },
      initialValue: 'regular',
    }),
    defineField({
      name: 'clientSince',
      title: 'Client Since',
      type: 'date',
      description: 'Date when client first joined',
    }),
    defineField({
      name: 'lastVisit',
      title: 'Last Visit',
      type: 'datetime',
      description: 'Date and time of last appointment',
    }),
    defineField({
      name: 'totalBookings',
      title: 'Total Bookings',
      type: 'number',
      description: 'Total number of appointments booked',
      initialValue: 0,
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: 'notes',
      title: 'General Notes',
      type: 'text',
      rows: 4,
      description: 'Any additional notes about the client',
    }),
    defineField({
      name: 'consentForms',
      title: 'Consent Forms',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'formType',
              title: 'Form Type',
              type: 'string',
              options: {
                list: [
                  { title: 'General Treatment Consent', value: 'general_consent' },
                  { title: 'Medical History Form', value: 'medical_history' },
                  { title: 'Liability Waiver', value: 'liability_waiver' },
                  { title: 'Photography Consent', value: 'photo_consent' },
                  { title: 'Marketing Consent', value: 'marketing_consent' },
                ],
              },
            },
            {
              name: 'signedDate',
              title: 'Date Signed',
              type: 'date',
            },
            {
              name: 'document',
              title: 'Signed Document',
              type: 'file',
              description: 'PDF of signed consent form',
            },
          ],
        },
      ],
    }),
  ],
  preview: {
    select: {
      firstName: 'firstName',
      lastName: 'lastName',
      email: 'email',
      membershipStatus: 'membershipStatus',
      totalBookings: 'totalBookings',
    },
    prepare({ firstName, lastName, email, membershipStatus, totalBookings }) {
      const statusEmoji = {
        regular: '👤',
        vip: '⭐',
        premium: '💎',
        inactive: '😴',
      }[membershipStatus] || '👤'
      
      return {
        title: `${firstName} ${lastName}`,
        subtitle: `${statusEmoji} ${membershipStatus} | ${totalBookings} bookings | ${email}`,
      }
    },
  },
  orderings: [
    {
      title: 'Name A-Z',
      name: 'nameAsc',
      by: [
        { field: 'lastName', direction: 'asc' },
        { field: 'firstName', direction: 'asc' },
      ],
    },
    {
      title: 'Most Recent Visit',
      name: 'lastVisitDesc',
      by: [{ field: 'lastVisit', direction: 'desc' }],
    },
    {
      title: 'Most Bookings',
      name: 'totalBookingsDesc',
      by: [{ field: 'totalBookings', direction: 'desc' }],
    },
  ],
})