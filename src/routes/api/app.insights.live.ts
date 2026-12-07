import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

/** How many people are on Refetch right now (null when analytics is unavailable). */
export const Route = createFileRoute('/api/app/insights/live')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const [{ handlePublicAppRequest }, { getLiveVisitors }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/server/insights.server'),
        ])
        return handlePublicAppRequest(request, z.object({}), async () => ({
          ok: true,
          data: { online: await getLiveVisitors() },
        }))
      },
    },
  },
})
