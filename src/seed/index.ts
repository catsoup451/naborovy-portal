import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'
import crypto from 'crypto'

async function seed() {
  const payload = await getPayload({ config })

  console.log('🌱 Spouštím seedování databáze...')

  // 1. Globální kompetence (texty a tipy k rozvoji)
  const kompetenceData = [
    { klic: 'logicke', nazev: 'Logické myšlení', popis: 'Schopnost vyvozovat závěry a pracovat s pravidly.', tipyKRozvoji: 'Trénuj sudoku, šachy nebo logické úlohy.' },
    { klic: 'reseni', nazev: 'Řešení problémů', popis: 'Schopnost nalézat efektivní cesty k cíli.', tipyKRozvoji: 'Zkoušej si rozdělovat velké problémy na menší kousky.' },
    { klic: 'zodpovednost', nazev: 'Zodpovědnost', popis: 'Spolehlivost a dokončování úkolů.', tipyKRozvoji: 'Plánuj si čas a dodržuj termíny.' },
    { klic: 'uceni', nazev: 'Učení za běhu', popis: 'Rychlost adaptace na nové informace.', tipyKRozvoji: 'Neboj se dělat chyby a zkoušet nové postupy.' },
    { klic: 'analyticke', nazev: 'Analytické myšlení', popis: 'Schopnost zkoumat detaily a souvislosti.', tipyKRozvoji: 'Pracuj s daty a ověřuj si zdroje.' },
  ]

  for (const k of kompetenceData) {
    const exists = await payload.find({ collection: 'kompetence', where: { klic: { equals: k.klic } }, overrideAccess: true })
    if (exists.docs.length === 0) {
      await payload.create({ collection: 'kompetence', data: k, overrideAccess: true })
    }
  }

  // 2. Vytvoření škol
  let skola1Res = await payload.find({ collection: 'skoly', where: { kod: { equals: 'GYMLIB' } }, overrideAccess: true })
  let skola1 = skola1Res.docs[0]
  if (!skola1) {
    skola1 = await payload.create({
      collection: 'skoly',
      data: { kod: 'GYMLIB', nazev: 'Gymnázium Liberec', mesto: 'Liberec' },
      overrideAccess: true,
    })
  }

  let skola2Res = await payload.find({ collection: 'skoly', where: { kod: { equals: 'SOSBRNO' } }, overrideAccess: true })
  let skola2 = skola2Res.docs[0]
  if (!skola2) {
    skola2 = await payload.create({
      collection: 'skoly',
      data: { kod: 'SOSBRNO', nazev: 'Střední odborná škola Brno', mesto: 'Brno' },
      overrideAccess: true,
    })
  }

  // 3. Vytvoření tříd
  const getOrCreateTrida = async (skolaId: string, oznaceni: string, rocnik: number) => {
    const res = await payload.find({
      collection: 'tridy',
      where: { and: [{ skola: { equals: skolaId } }, { oznaceni: { equals: oznaceni } }] },
      overrideAccess: true,
    })
    if (res.docs[0]) return res.docs[0]
      return await payload.create({
        collection: 'tridy',
        data: { skola: skolaId, oznaceni, rocnik },
        overrideAccess: true,
      })
  }

  const trida3A = await getOrCreateTrida(skola1.id, '3.A', 3)
  const trida4B = await getOrCreateTrida(skola1.id, '4.B', 4) // < 5 hráčů pro test prahu
  const trida2C = await getOrCreateTrida(skola2.id, '2.C', 2)
  const trida3C = await getOrCreateTrida(skola2.id, '3.C', 3)

  // 4. Demo účty
  const getOrCreateUser = async (email: string, data: any) => {
    const res = await payload.find({ collection: 'uzivatele', where: { email: { equals: email } }, overrideAccess: true })
    if (!res.docs[0]) {
      await payload.create({ collection: 'uzivatele', data, overrideAccess: true })
    }
  }

  await getOrCreateUser('tym@neskola.cz', { email: 'tym@neskola.cz', password: 'password123', role: 'tym' })
  await getOrCreateUser('ucitel1@gymlib.cz', { email: 'ucitel1@gymlib.cz', password: 'password123', role: 'ucitel', skola: skola1.id, tridy: [trida3A.id, trida4B.id] })
  await getOrCreateUser('ucitel2@sosbrno.cz', { email: 'ucitel2@sosbrno.cz', password: 'password123', role: 'ucitel', skola: skola2.id, tridy: [trida2C.id, trida3C.id] })

  // 5. Generování hráčů a výsledků (celkem 42)
  const jmena = [
    'BleskovýRytíř', 'KódovýMág', 'LogikX', 'ByteBojovník', 'CyberKočka',
    'PixelPoutník', 'Algoritmus', 'DataDémon', 'HvězdnýSkaut', 'QueryKrálovna',
    'BugHunters', 'ScriptKiddie', 'MatrixMaster', 'NullPointer', 'StackOverflow',
    'GitGuru', 'LinuxLegend', 'CloudNinja', 'DockerDev', 'ReactRookie',
    'NodeNovic', 'PythonPirát', 'JavaJedi', 'CSSČaroděj', 'HTMLHero',
    'SQLŠaman', 'ApiAgent', 'TokenTmavý', 'CacheKain', 'BufferBoss',
    'SessionSamuraj', 'SchemaŠéf', 'RouterRychlý', 'FetchFantom', 'AsyncAdept',
    'PromisePán', 'StateStín', 'HookHrdina', 'BuildBlesk', 'DeployDrak',
    'TestTigří', 'ReleaseRachot'
  ]

  for (let i = 0; i < 42; i++) {
    const hracId = `1234${String(i + 1).padStart(2, '0')}`

    // Pokud hráč už existuje, přeskočíme ho
    const existingHrac = await payload.find({ collection: 'hraci', where: { hracId: { equals: hracId } }, overrideAccess: true })
    if (existingHrac.docs.length > 0) continue

      const prezdivka = jmena[i] || `Hráč${i + 1}`
      const token = crypto.randomBytes(16).toString('hex')

      let tridaId = null
      let skolaId = null
      let verejnost = false

      if (i < 12) {
        tridaId = trida3A.id
        skolaId = skola1.id
      } else if (i < 16) {
        tridaId = trida4B.id // Třída 4.B má přesně 4 hráče (< 5, test prahu)
        skolaId = skola1.id
      } else if (i < 28) {
        tridaId = trida2C.id
        skolaId = skola2.id
      } else if (i < 34) {
        tridaId = trida3C.id
        skolaId = skola2.id
      } else {
        verejnost = true // Veřejnost mimo školu
      }

      const hrac = await payload.create({
        collection: 'hraci',
        data: { hracId, prezdivka, token, skola: skolaId, trida: tridaId, verejnost },
        overrideAccess: true,
      })

      const nedohrano = i >= 34 // 8 hráčů hru nedokončilo
      const skoreCelkem = Math.floor(Math.random() * 50) + 45
      const percentilCelkem = Math.floor(Math.random() * 95) + 3

      await payload.create({
        collection: 'vysledky',
        data: {
          hrac: hrac.id,
          datumRegistrace: new Date(Date.now() - (50 - i) * 86400000).toISOString(),
                           datumDohrani: nedohrano ? null : new Date(Date.now() - (45 - i) * 86400000).toISOString(),
                           dokonceno: !nedohrano,
                           casHraniMin: nedohrano ? Math.floor(Math.random() * 10) + 2 : Math.floor(Math.random() * 30) + 15,
                           celkem: {
                             skore: skoreCelkem,
                             percentil: percentilCelkem,
                           },
                           kompetence: {
                             logicke: { skore: Math.floor(Math.random() * 50) + 45, percentil: Math.floor(Math.random() * 90) + 5 },
                           reseni: { skore: Math.floor(Math.random() * 50) + 45, percentil: Math.floor(Math.random() * 90) + 5 },
                           zodpovednost: { skore: Math.floor(Math.random() * 50) + 45, percentil: Math.floor(Math.random() * 90) + 5 },
                           uceni: { skore: Math.floor(Math.random() * 50) + 45, percentil: Math.floor(Math.random() * 90) + 5 },
                           analyticke: { skore: Math.floor(Math.random() * 50) + 45, percentil: Math.floor(Math.random() * 90) + 5 },
                           },
                           ukoly: {
                             vitriny: 80, nahrobky: 90, bludiste: 70, sochy: 85,
                             okna: 75, svicky: 90, krypta: 60,
                             pismena: 95, rytir: 80, parkour: 70, klenoty: 85,
                           },
        },
        overrideAccess: true,
      })
  }

  console.log('✅ Seed proběhl úspěšně!')
  process.exit(0)
}

seed().catch((err) => {
  console.error('❌ Chyba při seedování:', err)
  process.exit(1)
})
