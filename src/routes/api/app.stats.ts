import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

/** The Stats page: community counts and traffic (either is null when it can't be read). */
export const Route = createFileRoute('/api/app/stats')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const [{ handlePublicAppRequest }, { getCommunityStats, getTrafficStats }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/server/stats.server'),
        ])
        return handlePublicAppRequest(request, z.object({}), async () => {
          const [community, traffic] = await Promise.all([getCommunityStats(), getTrafficStats()])
          return { ok: true, data: { community, traffic } }
        })
      },
    },
  },
})
