import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

/** Today's numbers: stories with yesterday's pace, hourly bars, comments, votes and active channels. */
export const Route = createFileRoute('/api/app/insights/today')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const [{ handlePublicAppRequest }, { getTodayStats }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/server/insights.server'),
        ])
        return handlePublicAppRequest(request, z.object({}), async () => ({
          ok: true,
          data: await getTodayStats(),
        }))
      },
    },
  },
})
