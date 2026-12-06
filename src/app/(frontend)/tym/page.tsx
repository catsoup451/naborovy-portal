import React from 'react'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { headers } from 'next/headers'

export default async function TymDashboardPage({
    searchParams,
}: {
    searchParams: Promise<{ simulace?: string }>
}) {
    const { simulace } = await searchParams
    const payload = await getPayload({ config })

    // Získání uživatele z request headers
    const heads = await headers()
    const { user } = await payload.auth({ headers: heads })

    const isDemo = process.env.DEMO_MODE === 'true' || simulace === 'true'

    if (!user && !isDemo) {
        return (
            <main style={{ maxWidth: '600px', margin: '60px auto', fontFamily: 'sans-serif', padding: '24px', textAlign: 'center', background: '#ffebee', color: '#333', borderRadius: '8px' }}>
            <h2>Přístup odepřen</h2>
            <p>Do sekce IT týmu mají přístup pouze ověření administrátoři s rolí <code>tym</code>.</p>
            <p style={{ marginTop: '16px' }}>
            <a href="/admin" style={{ color: '#1565c0', fontWeight: 'bold' }}>Přihlásit se do administrace</a> |{' '}
            <a href="/tym?simulace=true" style={{ color: '#2e7d32', fontWeight: 'bold' }}>Spustit v demo režimu</a>
            </p>
            </main>
        )
    }

    // Načtení globálních statistik
    const [skolyRes, tridyRes, hraciRes, vysledkyRes] = await Promise.all([
        payload.find({ collection: 'skoly', limit: 100, overrideAccess: true }),
                                                                          payload.find({ collection: 'tridy', limit: 100, overrideAccess: true }),
                                                                          payload.find({ collection: 'hraci', limit: 500, overrideAccess: true }),
                                                                          payload.find({ collection: 'vysledky', limit: 500, overrideAccess: true }),
    ])

    const celkemHracu = hraciRes.totalDocs
    const dokonceneHry = vysledkyRes.docs.filter((v: any) => v.dokonceno).length

    return (
        <main style={{ maxWidth: '1000px', margin: '40px auto', fontFamily: 'sans-serif', padding: '0 20px', color: '#222', background: '#fff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #eee', paddingBottom: '16px' }}>
        <div>
        <h1 style={{ margin: '0 0 8px 0', color: '#111' }}>IT Tým – Hlavní přehled náboru</h1>
        <p style={{ margin: 0, color: '#555' }}>
        {isDemo ? '🟢 Demo / Simulace aktivní' : `Přihlášen uživatel: ${user?.email} (Role: ${user?.role})`}
        </p>
        </div>
        <div>
        <a
        href="/admin"
        style={{ background: '#333', color: '#fff', padding: '8px 16px', borderRadius: '4px', textDecoration: 'none', fontSize: '14px' }}
        >
        Payload Admin
        </a>
        </div>
        </div>

        {/* Rychlé statistiky */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', margin: '24px 0' }}>
        <div style={{ background: '#f9f9f9', color: '#222', padding: '20px', borderRadius: '8px', borderLeft: '4px solid #333' }}>
        <h3 style={{ margin: '0 0 8px 0', color: '#333' }}>Registrované školy</h3>
        <p style={{ fontSize: '28px', fontWeight: 'bold', margin: '0', color: '#111' }}>{skolyRes.totalDocs}</p>
        </div>
        <div style={{ background: '#f9f9f9', color: '#222', padding: '20px', borderRadius: '8px', borderLeft: '4px solid #1565c0' }}>
        <h3 style={{ margin: '0 0 8px 0', color: '#333' }}>Aktivní třídy</h3>
        <p style={{ fontSize: '28px', fontWeight: 'bold', margin: '0', color: '#111' }}>{tridyRes.totalDocs}</p>
        </div>
        <div style={{ background: '#f9f9f9', color: '#222', padding: '20px', borderRadius: '8px', borderLeft: '4px solid #2e7d32' }}>
        <h3 style={{ margin: '0 0 8px 0', color: '#333' }}>Celkem hráčů</h3>
        <p style={{ fontSize: '28px', fontWeight: 'bold', margin: '0', color: '#111' }}>{celkemHracu}</p>
        </div>
        <div style={{ background: '#f9f9f9', color: '#222', padding: '20px', borderRadius: '8px', borderLeft: '4px solid #f57c00' }}>
        <h3 style={{ margin: '0 0 8px 0', color: '#333' }}>Dokončené hry</h3>
        <p style={{ fontSize: '28px', fontWeight: 'bold', margin: '0', color: '#111' }}>{dokonceneHry} ({celkemHracu ? Math.round((dokonceneHry / celkemHracu) * 100) : 0}%)</p>
        </div>
        </div>

        {/* Seznam škol a tříd */}
        <h2 style={{ marginTop: '32px', color: '#111' }}>Správa škol a tříd (Rychlé odkazy)</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
        {skolyRes.docs.map((skola: any) => {
            const tridySkoly = tridyRes.docs.filter((t: any) => {
                const sId = typeof t.skola === 'object' ? t.skola?.id : t.skola
                return sId === skola.id
            })

            return (
                <div key={skola.id} style={{ background: '#fafafa', color: '#222', padding: '16px', borderRadius: '8px', border: '1px solid #ddd' }}>
                <h3 style={{ margin: '0 0 8px 0', color: '#1565c0' }}>{skola.nazev} ({skola.mesto})</h3>
                <p style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#555' }}>Kód školy: {skola.kod}</p>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {tridySkoly.map((trida: any) => {
                    const pocetHracu = hraciRes.docs.filter((h: any) => {
                        const tId = typeof h.trida === 'object' ? h.trida?.id : h.trida
                        return tId === trida.id
                    }).length

                    return (
                        <a
                        key={trida.id}
                        href={`/ucitel/${skola.id}/${trida.id}`}
                        style={{
                            background: pocetHracu < 5 ? '#fff3cd' : '#e8f5e9',
                            border: `1px solid ${pocetHracu < 5 ? '#ffeeba' : '#c8e6c9'}`,
                            padding: '6px 12px',
                            borderRadius: '4px',
                            textDecoration: 'none',
                            color: '#222',
                            fontSize: '14px',
                        }}
                        >
                        Třída <strong>{trida.oznaceni}</strong> ({pocetHracu} hráčů {pocetHracu < 5 ? '⚠️ pod prahem' : ''})
                        </a>
                    )
                })}
                </div>
                </div>
            )
        })}
        </div>
        </main>
    )
}
