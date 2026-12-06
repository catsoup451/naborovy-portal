import type { CollectionConfig } from 'payload'
import { pouzeTym, tymNeboVlastniSkola } from '../access'

export const Skoly: CollectionConfig = {
    slug: 'skoly',
    admin: { useAsTitle: 'nazev' },
    access: { read: tymNeboVlastniSkola, create: pouzeTym, update: pouzeTym, delete: pouzeTym },
    fields: [
        { name: 'kod', type: 'text', required: true, unique: true },
        { name: 'nazev', type: 'text', required: true },
        { name: 'mesto', type: 'text', required: true },
    ],
}
