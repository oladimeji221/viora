import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { cloudinarySchemaPlugin, cloudinaryAssetSourcePlugin } from 'sanity-plugin-cloudinary'
import { CogIcon, DiamondIcon, TagIcon } from '@sanity/icons'
import category from './schemas/category'
import product from './schemas/product'
import siteSettings from './schemas/siteSettings'

// Project id and dataset are public (they're also in the website bundle).
const projectId = process.env.SANITY_STUDIO_PROJECT_ID || '6egp4zqy'
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'
// The /admin path is set in sanity.cli.js (project.basePath), not here, so it isn't applied twice.

export default defineConfig({
  name: 'viora',
  title: 'Viora Luxury',
  projectId,
  dataset,

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Viora Luxury')
          .items([
            S.listItem()
              .title('Products')
              .icon(DiamondIcon)
              .child(S.documentTypeList('product').title('Products').defaultOrdering([{ field: 'name', direction: 'asc' }])),
            S.listItem()
              .title('Products by category')
              .icon(TagIcon)
              .child(
                S.documentTypeList('category')
                  .title('Pick a category')
                  .defaultOrdering([{ field: 'order', direction: 'asc' }])
                  .child((catId) =>
                    S.documentList()
                      .title('Products')
                      .apiVersion('2024-10-01')
                      .filter('_type == "product" && $catId in categories[]._ref')
                      .params({ catId }),
                  ),
              ),
            S.divider(),
            S.listItem()
              .title('Categories (display cases)')
              .icon(TagIcon)
              .child(S.documentTypeList('category').title('Categories').defaultOrdering([{ field: 'order', direction: 'asc' }])),
            S.divider(),
            S.listItem()
              .title('Shop details')
              .icon(CogIcon)
              .child(S.document().schemaType('siteSettings').documentId('siteSettings').title('Shop details')),
          ]),
    }),
    cloudinarySchemaPlugin(),
    cloudinaryAssetSourcePlugin(),
  ],

  schema: {
    types: [product, category, siteSettings],
    // Shop details is a single document: hide it from "create new"
    templates: (prev) => prev.filter((t) => t.schemaType !== 'siteSettings'),
  },
  document: {
    actions: (prev, { schemaType }) =>
      schemaType === 'siteSettings' ? prev.filter(({ action }) => !['delete', 'duplicate', 'unpublish'].includes(action)) : prev,
  },
})
