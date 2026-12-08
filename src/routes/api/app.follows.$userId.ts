import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

/** Follow (POST) or unfollow (DELETE) a person. */
export const Route = createFileRoute('/api/app/follows/$userId')({
  server: {
    handlers: {
      POST: async ({ request, params }) => {
        const [{ handleAppRequest }, { userIdParam }, { setFollowing }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/lib/app-api'),
          import('@/server/profiles.server'),
        ])
        return handleAppRequest(request, z.object({}), async (_input, { user }) => {
          if (!userIdParam.safeParse(params.userId).success) {
            return { ok: false, code: 'not_found', error: 'This person doesn’t exist.' }
          }
          return setFollowing(user, params.userId, true)
        })
      },
      DELETE: async ({ request, params }) => {
        const [{ handleAppRequest }, { userIdParam }, { setFollowing }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/lib/app-api'),
          import('@/server/profiles.server'),
        ])
        return handleAppRequest(request, z.object({}), async (_input, { user }) => {
          if (!userIdParam.safeParse(params.userId).success) {
            return { ok: false, code: 'not_found', error: 'This person doesn’t exist.' }
          }
          return setFollowing(user, params.userId, false)
        })
      },
    },
  },
})
