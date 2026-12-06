import type { CollectionConfig } from 'payload'
import { adminPouzeTym, pouzeTym } from '../access'

export const Uzivatele: CollectionConfig = {
    slug: 'uzivatele',
    auth: true,
    admin: {
        useAsTitle: 'email',
    },
    access: {
        admin: adminPouzeTym,
        read: ({ req: { user } }) => {
            if (!user) return false
                if (user.role === 'tym') return true
                    return { id: { equals: user.id } }
        },
        create: pouzeTym,
        update: pouzeTym,
        delete: pouzeTym,
    },
    fields: [
        {
            name: 'role',
            type: 'select',
            required: true,
            defaultValue: 'ucitel',
                options: [
                    { label: 'IT NeŠkola (Tým)', value: 'tym' },
                    { label: 'Učitel', value: 'ucitel' },
                ],
        },
        {
            name: 'skola',
            type: 'relationship',
            relationTo: 'skoly',
            admin: { condition: (data) => data?.role === 'ucitel' },
        },
        {
            name: 'tridy',
            type: 'relationship',
            relationTo: 'tridy',
            hasMany: true,
            admin: { condition: (data) => data?.role === 'ucitel' },
        },
    ],
}
