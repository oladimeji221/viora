import { defineField, defineType } from 'sanity'
import { DiamondIcon } from '@sanity/icons'

export default defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  icon: DiamondIcon,
  groups: [
    { name: 'main', title: 'Details', default: true },
    { name: 'photos', title: 'Photos' },
    { name: 'more', title: 'More' },
  ],
  fields: [
    defineField({
      name: 'name',
      title: 'Product name',
      type: 'string',
      group: 'main',
      validation: (r) => r.required().max(70),
    }),
    defineField({
      name: 'code',
      title: 'Product code',
      type: 'string',
      group: 'main',
      description: 'Customers quote this on WhatsApp, e.g. VL-SET-010. Must be unique.',
      validation: (r) =>
        r.required().custom(async (code, ctx) => {
          if (!code) return true
          const id = ctx.document._id.replace(/^drafts\./, '')
          const clash = await ctx
            .getClient({ apiVersion: '2024-10-01' })
            .fetch('count(*[_type == "product" && code == $code && !(_id in [$id, "drafts." + $id])])', { code, id })
          return clash ? 'Another product already uses this code' : true
        }),
    }),
    defineField({
      name: 'price',
      title: 'Price (₦)',
      type: 'number',
      group: 'main',
      description: 'Numbers only, e.g. 45000. Leave empty to show "Price on request".',
      validation: (r) => r.min(0),
    }),
    defineField({
      name: 'categories',
      title: 'Display cases',
      type: 'array',
      group: 'main',
      description: 'Which cases this piece appears in. The first one is its main case.',
      of: [{ type: 'reference', to: [{ type: 'category' }] }],
      validation: (r) => r.required().min(1).unique(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      group: 'main',
      validation: (r) => r.max(400),
    }),
    defineField({
      name: 'includes',
      title: 'What’s in the set',
      type: 'array',
      group: 'main',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
      description: 'Type each item and press Enter, e.g. Necklace, Earrings, Bangle.',
    }),
    defineField({
      name: 'images',
      title: 'Photos',
      type: 'array',
      group: 'photos',
      description: 'Upload or pick from Cloudinary. The first photo is the cover. Drag to reorder.',
      of: [{ type: 'cloudinary.asset' }],
      validation: (r) => r.required().min(1),
    }),
    defineField({
      name: 'closeup',
      title: 'Close-up photo (optional)',
      type: 'cloudinary.asset',
      group: 'photos',
      description: 'A detail shot, used in cases with close-ups turned on (e.g. Earrings).',
    }),
    defineField({
      name: 'sold',
      title: 'Sold out',
      type: 'boolean',
      group: 'more',
      description: 'Shows a "Sold" label but keeps the piece visible.',
      initialValue: false,
    }),
    defineField({
      name: 'hidden',
      title: 'Hide from website',
      type: 'boolean',
      group: 'more',
      initialValue: false,
    }),
    defineField({
      name: 'order',
      title: 'Position inside its cases',
      type: 'number',
      group: 'more',
      description: 'Lower numbers show first. Leave empty to show after numbered pieces.',
    }),
  ],
  orderings: [
    { title: 'Name', name: 'name', by: [{ field: 'name', direction: 'asc' }] },
    { title: 'Code', name: 'code', by: [{ field: 'code', direction: 'asc' }] },
  ],
  preview: {
    select: { title: 'name', code: 'code', price: 'price', image: 'images.0', sold: 'sold', hidden: 'hidden' },
    prepare: ({ title, code, price, image, sold, hidden }) => ({
      title,
      subtitle: [code, price != null ? '₦' + Number(price).toLocaleString('en-NG') : 'Price on request', sold && 'SOLD', hidden && 'hidden']
        .filter(Boolean)
        .join(' · '),
      imageUrl: image?.secure_url?.replace('/upload/', '/upload/c_fill,w_120,h_120,g_auto,f_auto,q_auto/'),
    }),
  },
})
