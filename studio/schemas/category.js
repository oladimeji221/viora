import { defineField, defineType } from 'sanity'
import { TagIcon } from '@sanity/icons'

// Wall colours for each display case. Keys must match WALLS in the website (src/data/walls.js).
export const WALL_OPTIONS = [
  { title: 'Onyx black', value: 'onyx' },
  { title: 'Forest green', value: 'forest' },
  { title: 'Plum', value: 'plum' },
  { title: 'Espresso brown', value: 'espresso' },
  { title: 'Linen (light)', value: 'linen' },
  { title: 'Wine red', value: 'wine' },
  { title: 'Blush pink (light)', value: 'blush' },
  { title: 'Royal navy', value: 'navy' },
  { title: 'Champagne (light)', value: 'champagne' },
  { title: 'Emerald', value: 'emerald' },
]

export default defineType({
  name: 'category',
  title: 'Category (display case)',
  type: 'document',
  icon: TagIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Category name',
      type: 'string',
      description: 'Shown as the heading of the display case, e.g. "Bracelets & Bangles".',
      validation: (r) => r.required().max(60),
    }),
    defineField({
      name: 'slug',
      title: 'Web address name',
      type: 'slug',
      description: 'Click "Generate". Used for links to this case.',
      options: { source: 'title', maxLength: 40 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'short',
      title: 'Short name',
      type: 'string',
      description: 'One or two words for the side menu, e.g. "Bracelets".',
      validation: (r) => r.max(20),
    }),
    defineField({
      name: 'intro',
      title: 'Introduction',
      type: 'text',
      rows: 3,
      description: 'One or two sentences under the heading.',
      validation: (r) => r.max(260),
    }),
    defineField({
      name: 'wall',
      title: 'Wall colour',
      type: 'string',
      options: { list: WALL_OPTIONS, layout: 'radio' },
      initialValue: 'onyx',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'useCloseups',
      title: 'Show close-up photos in this case',
      type: 'boolean',
      description: 'Turn on for cases like Earrings, so each piece shows its close-up photo (if it has one).',
      initialValue: false,
    }),
    defineField({
      name: 'order',
      title: 'Position in the store',
      type: 'number',
      description: '1 = first case after the directory. Lower numbers come first.',
      validation: (r) => r.required().integer().min(1),
    }),
    defineField({
      name: 'hidden',
      title: 'Hide this case',
      type: 'boolean',
      description: 'Temporarily remove the case from the website without deleting it.',
      initialValue: false,
    }),
  ],
  orderings: [{ title: 'Store order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'title', order: 'order', hidden: 'hidden' },
    prepare: ({ title, order, hidden }) => ({
      title,
      subtitle: `Case ${order ?? '?'}${hidden ? ' · hidden' : ''}`,
    }),
  },
})
