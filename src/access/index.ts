import type { Access, FieldAccess } from 'payload'

export const jeTym = (user: any): boolean => {
    return Boolean(user && user.role === 'tym')
}

export const jeUcitel = (user: any): boolean => {
    return Boolean(user && user.role === 'ucitel')
}

export const uciTridu = (user: any, tridaId: string): boolean => {
    if (!user || !jeUcitel(user) || !Array.isArray(user.tridy)) return false
        return user.tridy.some((t: any) => (typeof t === 'object' ? t.id : t) === tridaId)
}

export const pouzeTym: Access = ({ req: { user } }) => jeTym(user)

export const tymNeboVlastniSkola: Access = ({ req: { user } }) => {
    if (jeTym(user)) return true
        if (user && jeUcitel(user) && user.skola) {
            const skolaId = typeof user.skola === 'object' ? user.skola.id : user.skola
            return { id: { equals: skolaId } }
        }
        return false
}

export const tymNeboPrirazeneTridy: Access = ({ req: { user } }) => {
    if (jeTym(user)) return true
        if (user && jeUcitel(user) && Array.isArray(user.tridy) && user.tridy.length > 0) {
            const tridaIds = user.tridy.map((t: any) => (typeof t === 'object' ? t.id : t))
            return { id: { in: tridaIds } }
        }
        return false
}

export const adminPouzeTym = ({ req: { user } }: { req: { user: any } }): boolean => {
    return jeTym(user)
}
