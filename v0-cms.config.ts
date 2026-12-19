import { z } from 'zod'
import { defaultSchema, defineCollection, defineConfig, fields } from 'v0-cms/config'

export default defineConfig({
  collections: {
    products: defineCollection({
      label: 'Veracylon Products',
      schema: defaultSchema.extend({
        productImage: z.string().min(1),
        weight: z.string().min(1),
        price: z.number().int().positive(),
        order: z.number().int().positive(),
        note: z.string().min(1),
        category: z.enum(['brine', 'achcharu', 'juice', 'kombucha', 'wine']),
        priceIsDraft: z.boolean().default(false),
      }),
    }),
    site: defineCollection({
      label: 'Website Information',
      schema: defaultSchema.extend({
        heroDescription: fields.textarea(),
        storyHeading: z.string().min(1),
        storyCopy: fields.textarea(),
        philosophyHeading: z.string().min(1),
        philosophyCopy: fields.textarea(),
        fruitDescription: fields.textarea(),
        goodnessCopy: fields.textarea(),
        visionHeading: z.string().min(1),
        visionCopy: fields.textarea(),
        contactCompany: z.string().min(1),
        contactAddress: fields.textarea(),
        contactPhone: z.string().min(1),
        countryOfOrigin: z.string().min(1),
      }),
    }),
  },
})
