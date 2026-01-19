import { defineField, defineType } from 'sanity'

export const inventoryCategory = defineType({
  name: 'inventoryCategory',
  title: 'Inventory Categories',
  type: 'document',
  icon: () => '📦',
  fields: [
    defineField({
      name: 'name',
      title: 'Category Name',
      type: 'string',
      validation: (rule) => rule.required().min(2).max(100),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'type',
      title: 'Category Type',
      type: 'string',
      options: {
        list: [
          { title: 'Medical', value: 'medical' },
          { title: 'Non-Medical', value: 'non_medical' },
        ],
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'injectionType',
      title: 'Injection Type',
      type: 'string',
      options: {
        list: [
          { title: 'Injectable', value: 'injectable' },
          { title: 'Non-Injectable', value: 'non_injectable' },
        ],
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'parentCategory',
      title: 'Parent Category',
      type: 'reference',
      to: [{ type: 'inventoryCategory' }],
      description: 'Select a parent category to create subcategories',
    }),
    defineField({
      name: 'color',
      title: 'Category Color',
      type: 'string',
      description: 'Hex color for category identification (e.g., #ff6b6b)',
      validation: (rule) => 
        rule.regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, {
          name: 'hex color',
          invert: false,
        }),
    }),
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'type',
      parentCategory: 'parentCategory.name',
    },
    prepare({ title, subtitle, parentCategory }) {
      return {
        title,
        subtitle: parentCategory ? `${subtitle} (under ${parentCategory})` : subtitle,
      }
    },
  },
  orderings: [
    {
      title: 'Name A-Z',
      name: 'nameAsc',
      by: [{ field: 'name', direction: 'asc' }],
    },
    {
      title: 'Type',
      name: 'typeAsc',
      by: [{ field: 'type', direction: 'asc' }],
    },
  ],
})