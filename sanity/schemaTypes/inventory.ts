import { defineField, defineType } from 'sanity'

export const inventory = defineType({
  name: 'inventory',
  title: 'Inventory Items',
  type: 'document',
  icon: () => '📋',
  fields: [
    defineField({
      name: 'name',
      title: 'Item Name',
      type: 'string',
      validation: (rule) => rule.required().min(2).max(200),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 4,
      description: 'Detailed description of the inventory item',
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'reference',
      to: [{ type: 'inventoryCategory' }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'sku',
      title: 'SKU',
      type: 'string',
      description: 'Stock Keeping Unit - unique identifier',
    }),
    defineField({
      name: 'quantity',
      title: 'Current Quantity',
      type: 'number',
      validation: (rule) => rule.required().min(0),
      initialValue: 0,
    }),
    defineField({
      name: 'minQuantity',
      title: 'Minimum Quantity',
      type: 'number',
      description: 'Alert when stock falls below this level',
      validation: (rule) => rule.required().min(0),
      initialValue: 5,
    }),
    defineField({
      name: 'maxQuantity',
      title: 'Maximum Quantity',
      type: 'number',
      description: 'Maximum storage capacity',
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: 'unitOfMeasure',
      title: 'Unit of Measure',
      type: 'string',
      options: {
        list: [
          { title: 'Bottles', value: 'bottles' },
          { title: 'Packs', value: 'packs' },
          { title: 'Boxes', value: 'boxes' },
          { title: 'Pieces', value: 'pieces' },
          { title: 'Liters', value: 'liters' },
          { title: 'Milliliters', value: 'milliliters' },
          { title: 'Grams', value: 'grams' },
          { title: 'Kilograms', value: 'kilograms' },
          { title: 'Sets', value: 'sets' },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'unitsPerPack',
      title: 'Units Per Pack',
      type: 'number',
      description: 'How many individual units are in one pack/box',
      validation: (rule) => rule.min(1),
      initialValue: 1,
    }),
    defineField({
      name: 'costPerUnit',
      title: 'Cost Per Unit',
      type: 'number',
      description: 'Cost price per individual unit',
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: 'supplier',
      title: 'Supplier',
      type: 'object',
      fields: [
        defineField({
          name: 'name',
          title: 'Supplier Name',
          type: 'string',
        }),
        defineField({
          name: 'contact',
          title: 'Contact Info',
          type: 'string',
        }),
        defineField({
          name: 'email',
          title: 'Email',
          type: 'email',
        }),
      ],
    }),
    defineField({
      name: 'expiryDate',
      title: 'Expiry Date',
      type: 'date',
      description: 'When this batch expires',
    }),
    defineField({
      name: 'batchNumber',
      title: 'Batch Number',
      type: 'string',
      description: 'Batch or lot number for tracking',
    }),
    defineField({
      name: 'location',
      title: 'Storage Location',
      type: 'string',
      description: 'Where this item is stored (e.g., Cabinet A, Shelf 2)',
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          { title: 'In Stock', value: 'in_stock' },
          { title: 'Low Stock', value: 'low_stock' },
          { title: 'Out of Stock', value: 'out_of_stock' },
          { title: 'Expired', value: 'expired' },
          { title: 'Discontinued', value: 'discontinued' },
        ],
        layout: 'dropdown',
      },
      initialValue: 'in_stock',
    }),
    defineField({
      name: 'notes',
      title: 'Notes',
      type: 'text',
      rows: 3,
      description: 'Additional notes about this inventory item',
    }),
    defineField({
      name: 'image',
      title: 'Product Image',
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
      ],
    }),
  ],
  preview: {
    select: {
      title: 'name',
      quantity: 'quantity',
      unit: 'unitOfMeasure',
      status: 'status',
      media: 'image',
      category: 'category.name',
    },
    prepare({ title, quantity, unit, status, media, category }) {
      const statusEmoji = {
        in_stock: '✅',
        low_stock: '⚠️',
        out_of_stock: '❌',
        expired: '💀',
        discontinued: '🚫',
      }[status] || '❓'
      
      return {
        title,
        subtitle: `${statusEmoji} ${quantity} ${unit} | ${category}`,
        media,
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
      title: 'Low Stock First',
      name: 'lowStockFirst',
      by: [{ field: 'quantity', direction: 'asc' }],
    },
    {
      title: 'Expiry Date',
      name: 'expiryDateAsc',
      by: [{ field: 'expiryDate', direction: 'asc' }],
    },
  ],
})