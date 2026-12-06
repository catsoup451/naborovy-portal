import React from 'react'
import { headers } from 'next/headers'

// Pomocná funkce pro slovní hodnocení podle skóre
function slovniHodnoceni(skore: number) {
    if (skore >= 70) return { text: 'Silná stránka', barva: '#1b5e20', pozadi: '#e8f5e9' }
    if (skore >= 50) return { text: 'Dobrý základ', barva: '#e65100', pozadi: '#fff3e0' }
    return { text: 'Prostor k rozvoji', barva: '#b71c1c', pozadi: '#ffebee' }
}

export default async function UcitelTridaPage({
    params,
}: {
    params: Promise<{ skola: string; trida: string }>
}) {
    const { skola, trida } = await params

    // Získání absolutní URL pro interní fetch na API
    const heads = await headers()
    const host = heads.get('host') || 'localhost:3000'
    const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http'

    const res = await fetch(`${protocol}://${host}/api/souhrny/trida/${trida}`, {
        headers: Object.fromEntries(heads.entries()),
                            cache: 'no-store',
    })

    const data = await res.json()

    if (!res.ok || data.nedostatekDat) {
        return (
            <main style={{ maxWidth: '700px', margin: '40px auto', fontFamily: 'sans-serif', padding: '24px', background: '#fff3cd', color: '#333', borderRadius: '8px', border: '1px solid #ffeeba' }}>
            <h2 style={{ color: '#856404', marginTop: 0 }}>Ochrana soukromí a limit dat</h2>
            <p style={{ color: '#333', fontSize: '16px' }}>{data.zprava || data.error || 'Souhrn není k dispozici.'}</p>
            <p style={{ fontSize: '14px', color: '#555', marginTop: '16px' }}>
            Jména žáků a jednotlivé výsledky se nezobrazují vůbec. Učitel vidí pouze anonymní souhrny od stanoveného počtu žáků.
            </p>
            </main>
        )
    }

    const stats = data.statistiky

    return (
        <main style={{ maxWidth: '900px', margin: '40px auto', fontFamily: 'sans-serif', padding: '0 20px', color: '#222', background: '#fff' }}>
        <h1 style={{ color: '#111' }}>Přehled výsledků třídy</h1>
        <p style={{ color: '#555' }}>Škola ID: {skola} | Třída ID: {trida}</p>

        {/* Karty se souhrnnými čísly */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', margin: '24px 0' }}>
        <div style={{ background: '#f5f5f5', color: '#222', padding: '16px', borderRadius: '8px', border: '1px solid #ddd' }}>
        <h3 style={{ margin: '0 0 8px 0', color: '#333' }}>Celkem hráčů</h3>
        <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, color: '#111' }}>{stats.celkemHracu}</p>
        </div>
        <div style={{ background: '#e8f5e9', color: '#222', padding: '16px', borderRadius: '8px', border: '1px solid #c8e6c9' }}>
        <h3 style={{ margin: '0 0 8px 0', color: '#2e7d32' }}>Dokončilo hru</h3>
        <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, color: '#1b5e20' }}>{stats.dohraloHry}</p>
        </div>
        <div style={{ background: '#ffebee', color: '#222', padding: '16px', borderRadius: '8px', border: '1px solid #ffcdd2' }}>
        <h3 style={{ margin: '0 0 8px 0', color: '#c62828' }}>Nedokončilo</h3>
        <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, color: '#b71c1c' }}>{stats.nedohraloHry}</p>
        </div>
        <div style={{ background: '#e3f2fd', color: '#222', padding: '16px', borderRadius: '8px', border: '1px solid #bbdefb' }}>
        <h3 style={{ margin: '0 0 8px 0', color: '#1565c0' }}>Průměrný čas</h3>
        <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, color: '#0d47a1' }}>{stats.prumernaDobaHraniMin} min</p>
        </div>
        </div>

        {/* Kompetence */}
        <h2 style={{ color: '#111', marginTop: '32px' }}>Profil kompetencí třídy</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
        {Object.entries(stats.kompetence || {}).map(([klic, skore]: [string, any]) => {
            const hodnoceni = slovniHodnoceni(skore)
            return (
                <div key={klic} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fafafa', color: '#222', padding: '12px 16px', borderRadius: '6px', border: '1px solid #eee' }}>
                <div>
                <strong style={{ textTransform: 'capitalize', color: '#111' }}>{klic}</strong>
                <span style={{ marginLeft: '12px', padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', background: hodnoceni.pozadi, color: hodnoceni.barva, border: `1px solid ${hodnoceni.barva}` }}>
                {hodnoceni.text} ({skore}%)
                </span>
                </div>
                <div style={{ width: '150px', background: '#e0e0e0', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${skore}%`, background: hodnoceni.barva, height: '100%' }} />
                </div>
                </div>
            )
        })}
        </div>
        </main>
    )
}
