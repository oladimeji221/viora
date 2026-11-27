import { defineField, defineType } from 'sanity'
import { CogIcon } from '@sanity/icons'

export default defineType({
  name: 'siteSettings',
  title: 'Shop details',
  type: 'document',
  icon: CogIcon,
  groups: [
    { name: 'contact', title: 'Contact', default: true },
    { name: 'photos', title: 'Shop photos' },
  ],
  fields: [
    defineField({
      name: 'whatsapp',
      title: 'WhatsApp number',
      type: 'string',
      group: 'contact',
      description: 'International format, digits only. 0803 123 4567 → 2348031234567',
      validation: (r) => r.required().regex(/^\d{10,15}$/, { name: 'digits only' }),
    }),
    defineField({ name: 'instagram', title: 'Instagram handle', type: 'string', group: 'contact', description: 'Without @. Leave empty to hide.' }),
    defineField({ name: 'tiktok', title: 'TikTok handle', type: 'string', group: 'contact', description: 'Without @. Leave empty to hide.' }),
    defineField({ name: 'email', title: 'Email', type: 'string', group: 'contact', validation: (r) => r.email() }),
    defineField({ name: 'phone', title: 'Phone for calls', type: 'string', group: 'contact', description: 'e.g. +234 803 123 4567' }),
    defineField({
      name: 'windowLeft',
      title: 'Shop window – left',
      type: 'cloudinary.asset',
      group: 'photos',
      description: 'Photo in the left window of the shop front.',
    }),
    defineField({
      name: 'windowRight',
      title: 'Shop window – right',
      type: 'cloudinary.asset',
      group: 'photos',
    }),
    defineField({
      name: 'welcomePhoto',
      title: 'Welcome page feature photo',
      type: 'cloudinary.asset',
      group: 'photos',
    }),
    defineField({
      name: 'closingPhoto',
      title: 'Closing page background',
      type: 'cloudinary.asset',
      group: 'photos',
    }),
  ],
  preview: { prepare: () => ({ title: 'Shop details' }) },
})
