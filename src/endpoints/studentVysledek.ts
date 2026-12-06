import type { PayloadHandler } from 'payload'

export const studentVysledekHandler: PayloadHandler = async (req) => {
    const token = String(req.routeParams?.token || '')
    if (token.length < 32) {
        return Response.json({ error: 'Výsledek nenalezen' }, { status: 404 })
    }

    const hraci = await req.payload.find({
        collection: 'hraci',
        where: { token: { equals: token } },
        limit: 1,
        overrideAccess: true,
    })

    const hrac = hraci.docs[0]
    if (!hrac) {
        // Obecná chyba, nic neprozradí
        return Response.json({ error: 'Výsledek nenalezen' }, { status: 404 })
    }

    const vysledky = await req.payload.find({
        collection: 'vysledky',
        where: { hrac: { equals: hrac.id } },
        limit: 1,
        overrideAccess: true,
    })

    const vysledek = vysledky.docs[0]
    if (!vysledek) {
        return Response.json({ error: 'Výsledek nenalezen' }, { status: 404 })
    }

    // Vrátí pouze data konkrétního studenta (bez interních ID školy/třídy ostatních)
    return Response.json({
        prezdivka: hrac.prezdivka,
        dokonceno: vysledek.dokonceno,
        datumRegistrace: vysledek.datumRegistrace,
        datumDohrani: vysledek.datumDohrani,
        casHraniMin: vysledek.casHraniMin,
        celkem: vysledek.celkem,
        kompetence: vysledek.kompetence,
        ukoly: vysledek.ukoly,
    })
}
