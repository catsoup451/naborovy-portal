import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { Skoly } from './collections/Skoly'
import { Tridy } from './collections/Tridy'
import { Hraci } from './collections/Hraci'
import { Vysledky } from './collections/Vysledky'
import { Kompetence } from './collections/Kompetence'
import { Uzivatele } from './collections/Uzivatele'
import { souhrnyTridaHandler } from './endpoints/souhrnyTrida'
import { studentVysledekHandler } from './endpoints/studentVysledek'

export default buildConfig({
  admin: {
    user: Uzivatele.slug,
  },
  collections: [Skoly, Tridy, Hraci, Vysledky, Kompetence, Uzivatele],
  graphQL: {
    disable: true, // Nepoužívaný GraphQL vypnut dle zadání
  },
  endpoints: [
    {
      path: '/souhrny/trida/:id',
      method: 'get',
      handler: souhrnyTridaHandler,
    },
    {
      path: '/student/:token',
      method: 'get',
      handler: studentVysledekHandler,
    },
  ],
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL,
    },
  }),
  secret: process.env.PAYLOAD_SECRET || '',
})
