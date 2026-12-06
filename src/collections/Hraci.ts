import type { CollectionConfig } from 'payload'
import crypto from 'crypto'
import { pouzeTym } from '../access'

export const Hraci: CollectionConfig = {
    slug: 'hraci',
    admin: { useAsTitle: 'prezdivka' },
    access: {
        read: pouzeTym,
        create: pouzeTym,
        update: pouzeTym,
        delete: pouzeTym,
    },
    hooks: {
        beforeValidate: [
            ({ data, operation }) => {
                if (operation === 'create' && data && !data.token) {
                    // Minimálně 128-bitový náhodný token (32 hex znaků)
                    data.token = crypto.randomBytes(16).toString('hex')
                }
                return data
            },
        ],
    },
    fields: [
        { name: 'hracId', type: 'text', required: true, unique: true },
        { name: 'prezdivka', type: 'text', required: true },
        { name: 'token', type: 'text', required: true, unique: true, index: true },
        { name: 'skola', type: 'relationship', relationTo: 'skoly' },
        { name: 'trida', type: 'relationship', relationTo: 'tridy' },
        { name: 'verejnost', type: 'checkbox', defaultValue: false },
    ],
}
