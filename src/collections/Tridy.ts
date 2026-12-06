import type { CollectionConfig } from 'payload'
import { tymNeboPrirazeneTridy, pouzeTym } from '../access'

export const Tridy: CollectionConfig = {
    slug: 'tridy',
    admin: { useAsTitle: 'oznaceni' },
    access: { read: tymNeboPrirazeneTridy, create: pouzeTym, update: pouzeTym, delete: pouzeTym },
    fields: [
        { name: 'skola', type: 'relationship', relationTo: 'skoly', required: true },
        { name: 'oznaceni', type: 'text', required: true }, // např. "3.A"
        { name: 'rocnik', type: 'number' },
    ],
}
