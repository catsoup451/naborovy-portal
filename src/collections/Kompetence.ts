import type { CollectionConfig } from 'payload'
import { pouzeTym } from '../access' //

export const Kompetence: CollectionConfig = {
    slug: 'kompetence',
    admin: { useAsTitle: 'nazev' },
    access: { read: () => true, create: pouzeTym, update: pouzeTym, delete: pouzeTym },
    fields: [
        { name: 'klic', type: 'text', required: true, unique: true }, // logicke, reseni...
        { name: 'nazev', type: 'text', required: true },
        { name: 'popis', type: 'textarea', required: true },
        { name: 'tipyKRozvoji', type: 'textarea', required: true },
        { name: 'prahDobra', type: 'number', defaultValue: 50 },
        { name: 'prahSilna', type: 'number', defaultValue: 70 },
    ],
}
