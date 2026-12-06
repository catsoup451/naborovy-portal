import type { CollectionConfig } from 'payload'
import { pouzeTym } from '../access'

const kompetenceSkupina = (name: string, label: string) => ({
    name,
    label,
    type: 'group' as const,
    fields: [
        { name: 'skore', type: 'number' as const, min: 0, max: 100 },
        { name: 'percentil', type: 'number' as const, min: 1, max: 99 },
    ],
})

export const Vysledky: CollectionConfig = {
    slug: 'vysledky',
    access: {
        read: pouzeTym,
        create: pouzeTym,
        update: pouzeTym,
        delete: pouzeTym,
    },
    fields: [
        { name: 'hrac', type: 'relationship', relationTo: 'hraci', required: true, unique: true },
        { name: 'datumRegistrace', type: 'date', required: true },
        { name: 'datumDohrani', type: 'date' },
        { name: 'dokonceno', type: 'checkbox', defaultValue: false },
        { name: 'casHraniMin', type: 'number', min: 0 },
        {
            name: 'celkem',
            type: 'group',
            fields: [
                { name: 'skore', type: 'number', min: 0, max: 100 },
                { name: 'percentil', type: 'number', min: 1, max: 99 },
            ],
        },
        {
            name: 'kompetence',
            type: 'group',
            fields: [
                kompetenceSkupina('logicke', 'Logické myšlení'),
                kompetenceSkupina('reseni', 'Řešení problémů'),
                kompetenceSkupina('zodpovednost', 'Zodpovědnost'),
                kompetenceSkupina('uceni', 'Učení za běhu'),
                kompetenceSkupina('analyticke', 'Analytické myšlení'),
            ],
        },
        {
            name: 'ukoly',
            type: 'group',
            fields: [
                // Akt I
                { name: 'vitriny', type: 'number' },
                { name: 'nahrobky', type: 'number' },
                { name: 'bludiste', type: 'number' },
                { name: 'sochy', type: 'number' },
                // Akt II
                { name: 'okna', type: 'number' },
                { name: 'svicky', type: 'number' },
                { name: 'krypta', type: 'number' },
                // Akt III
                { name: 'pismena', type: 'number' },
                { name: 'rytir', type: 'number' },
                { name: 'parkour', type: 'number' },
                { name: 'klenoty', type: 'number' },
            ],
        },
    ],
}
