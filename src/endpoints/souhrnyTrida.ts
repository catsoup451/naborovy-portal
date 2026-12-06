import type { PayloadHandler } from 'payload'
import { jeTym, uciTridu } from '../access'

export const souhrnyTridaHandler: PayloadHandler = async (req) => {
    const { user, payload, routeParams } = req
    const tridaId = String(routeParams?.id || '')

    if (!user || (!jeTym(user) && !uciTridu(user, tridaId))) {
        return Response.json({ error: 'Přístup odepřen' }, { status: 403 })
    }

    const minHracu = Number(process.env.MIN_HRACU_SOUHRN || 5)

    // Dotaz běží na serveru s overrideAccess: true, ven však odejdou jen agregovaná čísla
    const hraciRes = await payload.find({
        collection: 'hraci',
        where: { trida: { equals: tridaId } },
        limit: 500,
        overrideAccess: true,
    })

    if (hraciRes.totalDocs < minHracu) {
        return Response.json({
            nedostatekDat: true,
            zprava: `Málo dat (zobrazujeme až od ${minHracu} hráčů kvůli ochraně soukromí).`,
        })
    }

    const hracIds = hraciRes.docs.map((h) => h.id)
    const vysledkyRes = await payload.find({
        collection: 'vysledky',
        where: { hrac: { in: hracIds } },
        limit: 500,
        overrideAccess: true,
    })

    const dokoncene = vysledkyRes.docs.filter((v) => v.dokonceno)
    const prumer = (arr: number[]) =>
    arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null

    return Response.json({
        nedostatekDat: false,
        pocetHracu: hraciRes.totalDocs,
        pocetDohranych: dokoncene.length,
        prumerCelkem: prumer(dokoncene.map((d) => d.celkem?.skore || 0)),
                         prumerKompetence: {
                             logicke: prumer(dokoncene.map((d) => d.kompetence?.logicke?.skore || 0)),
                         reseni: prumer(dokoncene.map((d) => d.kompetence?.reseni?.skore || 0)),
                         zodpovednost: prumer(dokoncene.map((d) => d.kompetence?.zodpovednost?.skore || 0)),
                         uceni: prumer(dokoncene.map((d) => d.kompetence?.uceni?.skore || 0)),
                         analyticke: prumer(dokoncene.map((d) => d.kompetence?.analyticke?.skore || 0)),
                         },
    })
}
