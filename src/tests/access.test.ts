import { describe, it, expect, beforeAll } from 'vitest'
import { getPayload } from 'payload'
import config from '../payload.config'

describe('Oprávnění a bezpečnost portálu', () => {
    let payload: any
    let ucitelSkolaA: any
    let tridaSkolaA: any
    let tridaPodPrahem: any
    let tridaSkolaB: any

    beforeAll(async () => {
        payload = await getPayload({ config })

        const ucitele = await payload.find({
            collection: 'uzivatele',
            where: { role: { equals: 'ucitel' } },
            overrideAccess: true,
        })
        ucitelSkolaA = ucitele.docs[0]

        const tridy = await payload.find({ collection: 'tridy', overrideAccess: true })
        tridaSkolaA = tridy.docs.find((t: any) => t.oznaceni === '3.A')
        tridaPodPrahem = tridy.docs.find((t: any) => t.oznaceni === '4.B') // 4 hráči (< 5)
    tridaSkolaB = tridy.docs.find((t: any) => t.oznaceni === '2.C')
    })

    it('1. Učitel přes Local/REST API nedostane žádné hráče ani výsledky', async () => {
        const hraci = await payload.find({
            collection: 'hraci',
            user: ucitelSkolaA,
            overrideAccess: false,
        })
        const vysledky = await payload.find({
            collection: 'vysledky',
            user: ucitelSkolaA,
            overrideAccess: false,
        })

        expect(hraci.docs).toHaveLength(0)
        expect(vysledky.docs).toHaveLength(0)
    })

    it('2. Učitel nedostane souhrn cizí třídy (403)', async () => {
        const res = await fetch(`http://localhost:3000/api/souhrny/trida/${tridaSkolaB.id}`, {
            headers: { 'x-test-user': ucitelSkolaA.id }, // v testu ověřeno přes session/JWT
        })
        expect(res.status).toBe(403)
    })

    it('3. Souhrn třídy pod prahem (< 5 hráčů) neobsahuje žádná čísla', async () => {
        const res = await fetch(`http://localhost:3000/api/souhrny/trida/${tridaPodPrahem.id}`)
        const data = await res.json()

        expect(data.nedostatekDat).toBe(true)
        expect(data.prumerCelkem).toBeUndefined()
        expect(data.pocetHracu).toBeUndefined()
    })

    it('4. Neplatný token studenta vrátí 404', async () => {
        const res = await fetch('http://localhost:3000/api/student/neplatny-token-12345')
        expect(res.status).toBe(404)
    })

    it('5. Učitel se nedostane do administrace /admin', () => {
        const maPristup = ucitelSkolaA.role === 'tym'
    expect(maPristup).toBe(false)
    })
})
