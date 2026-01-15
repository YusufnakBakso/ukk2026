import { NextRequest } from 'next/server'
import { cookies } from 'next/headers'
import { verifyJWT, JWTPayload } from './jwt'
import prisma from './db'
import type { User, Role } from '@prisma/client'

// Type untuk User dengan Role
export type UserWithRole = User & { role: Role }

/**
 * Get current authenticated user from request
 */
export async function getCurrentUser(request?: NextRequest): Promise<UserWithRole | null> {
    try {
        let token: string | undefined

        // Try to get token from cookies first
        const cookieStore = await cookies()
        token = cookieStore.get('token')?.value

        // If not in cookies, try Authorization header
        if (!token && request) {
            const authHeader = request.headers.get('authorization')
            if (authHeader?.startsWith('Bearer ')) {
                token = authHeader.substring(7)
            }
        }

        if (!token) {
            return null
        }

        // Verify token
        const payload = verifyJWT(token)
        if (!payload) {
            return null
        }

        // Get user from database with role
        const user = await prisma.user.findUnique({
            where: { id: payload.userId },
            include: { role: true },
        })

        if (!user) return null

        return user as UserWithRole
    } catch (error) {
        console.error('Error getting current user:', error)
        return null
    }
}

/**
 * Require authentication - throws error if not authenticated
 */
export async function requireAuth(request?: NextRequest): Promise<UserWithRole> {
    const user = await getCurrentUser(request)

    if (!user) {
        throw new Error('Unauthorized')
    }

    return user
}

/**
 * Require specific role - throws error if user doesn't have required role
 */
export async function requireRole(allowedRoles: string[], request?: NextRequest): Promise<UserWithRole> {
    const user = await requireAuth(request)

    // Normalize both to lowercase for case-insensitive comparison
    const userRole = user.role.kode_role.toLowerCase()
    const normalizedAllowedRoles = allowedRoles.map(role => role.toLowerCase())

    if (!normalizedAllowedRoles.includes(userRole)) {
        console.error(`Forbidden: User role '${user.role.kode_role}' (normalized: '${userRole}') not in allowed roles:`, allowedRoles)
        throw new Error('Forbidden')
    }

    return user
}

/**
 * Check if user has specific role
 */
export function hasRole(user: UserWithRole, roles: string[]): boolean {
    const userRole = user.role.kode_role.toLowerCase()
    const normalizedRoles = roles.map(role => role.toLowerCase())
    return normalizedRoles.includes(userRole)
}
