import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

/** A profile with its counts; blocks and privacy as the website applies them. */
export const Route = createFileRoute('/api/app/profiles/$id')({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const [{ handlePublicAppRequest }, { userIdParam }, { getProfile }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/lib/app-api'),
          import('@/server/profiles.server'),
        ])
        return handlePublicAppRequest(request, z.object({}), async (_input, appUser) => {
          const profile = userIdParam.safeParse(params.id).success
            ? await getProfile(params.id, appUser?.user ?? null)
            : null
          if (!profile) return { ok: false, code: 'not_found', error: 'This person doesn’t exist.' }
          return { ok: true, data: profile }
        })
      },
    },
  },
})
