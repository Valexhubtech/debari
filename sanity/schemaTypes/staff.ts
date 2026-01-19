import { defineField, defineType } from 'sanity'

export const staff = defineType({
  name: 'staff',
  title: 'Staff Members',
  type: 'document',
  icon: () => '👨‍💼',
  fields: [
    defineField({
      name: 'name',
      title: 'Full Name',
      type: 'string',
      validation: (rule) => rule.required().min(2).max(100),
    }),
    defineField({
      name: 'title',
      title: 'Job Title',
      type: 'string',
      description: 'e.g., Senior Massage Therapist, Esthetician, Spa Manager',
      validation: (rule) => rule.required().min(2).max(100),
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
      name: 'avatar',
      title: 'Profile Photo',
      type: 'image',
      description: 'Optional profile photo for future system upgrades',
      options: {
        hotspot: true,
      },
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Alternative text',
          description: 'Describe the photo for accessibility',
        },
      ],
    }),
    defineField({
      name: 'specialties',
      title: 'Specialties',
      type: 'array',
      description: 'Services this staff member can perform',
      of: [
        {
          type: 'reference',
          to: [{ type: 'service' }],
        },
      ],
    }),
    defineField({
      name: 'schedule',
      title: 'Working Schedule',
      type: 'string',
      description: 'e.g., Mon-Fri 9AM-5PM, Tue-Sat 10AM-6PM',
    }),
    defineField({
      name: 'status',
      title: 'Employment Status',
      type: 'string',
      options: {
        list: [
          { title: 'Active', value: 'active' },
          { title: 'Inactive', value: 'inactive' },
          { title: 'On Leave', value: 'on_leave' },
        ],
        layout: 'radio',
      },
      initialValue: 'active',
    }),
    defineField({
      name: 'hireDate',
      title: 'Hire Date',
      type: 'date',
    }),
    defineField({
      name: 'userId',
      title: 'User ID',
      type: 'string',
      description: 'For future login system integration',
      hidden: true,
    }),
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'title',
      media: 'avatar',
    },
  },
  orderings: [
    {
      title: 'Name A-Z',
      name: 'nameAsc',
      by: [{ field: 'name', direction: 'asc' }],
    },
    {
      title: 'Hire Date (Newest)',
      name: 'hireDateDesc',
      by: [{ field: 'hireDate', direction: 'desc' }],
    },
  ],
})