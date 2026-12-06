import type { Payload } from 'payload'
import type { Hraci } from '../../payload-types'

export interface ImportZaznam {
    hracId: string
    prezdivka: string
    skolaKod?: string
    tridaOznaceni?: string
    verejnost: boolean
    datumRegistrace: string
    datumDohrani?: string
    casHraniMin: number
    celkem: { skore: number; percentil: number }
    kompetence: Record<string, { skore: number; percentil: number }>
    ukoly: Record<string, number | undefined>
}

export async function importujVysledky(payload: Payload, zaznamy: ImportZaznam[]) {
    for (const z of zaznamy) {
        let skolaId: number | undefined
        let tridaId: number | undefined

        if (z.skolaKod) {
            const skolaRes = await payload.find({
                collection: 'skoly',
                where: { kod: { equals: z.skolaKod } },
                limit: 1,
                overrideAccess: true,
            })
            skolaId = skolaRes.docs[0]?.id

            if (skolaId && z.tridaOznaceni) {
                const tridaRes = await payload.find({
                    collection: 'tridy',
                    where: {
                        and: [
                            { skola: { equals: skolaId } },
                            { oznaceni: { equals: z.tridaOznaceni } },
                        ],
                    },
                    limit: 1,
                    overrideAccess: true,
                })
                tridaId = tridaRes.docs[0]?.id
            }
        }

        const existujici = await payload.find({
            collection: 'hraci',
            where: { hracId: { equals: z.hracId } },
            limit: 1,
            overrideAccess: true,
        })

        let hracDoc = existujici.docs[0]
        if (!hracDoc) {
            hracDoc = await payload.create({
                collection: 'hraci',
                data: {
                    hracId: z.hracId,
                    prezdivka: z.prezdivka,
                    skola: skolaId,
                    trida: tridaId,
                    verejnost: z.verejnost,
                } as Omit<Hraci, 'id' | 'token' | 'updatedAt' | 'createdAt'> as Hraci, // token doplní hook
                overrideAccess: true,
            })
        }

        const dokonceno = Boolean(z.datumDohrani)
        const existujiciVysledek = await payload.find({
            collection: 'vysledky',
            where: { hrac: { equals: hracDoc.id } },
            limit: 1,
            overrideAccess: true,
        })

        const dataVysledku = {
            hrac: hracDoc.id,
            datumRegistrace: z.datumRegistrace,
            datumDohrani: z.datumDohrani || null,
            dokonceno,
            casHraniMin: z.casHraniMin,
            celkem: z.celkem,
            kompetence: z.kompetence,
            ukoly: z.ukoly,
        }

        if (existujiciVysledek.docs[0]) {
            await payload.update({
                collection: 'vysledky',
                id: existujiciVysledek.docs[0].id,
                data: dataVysledku,
                overrideAccess: true,
            })
        } else {
            await payload.create({
                collection: 'vysledky',
                data: dataVysledku,
                overrideAccess: true,
            })
        }
    }
}
