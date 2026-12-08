import { createFileRoute } from '@tanstack/react-router'

/** Visitors over the last 24 hours, 30 days or year. */
export const Route = createFileRoute('/api/app/insights/visitors')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const [{ handlePublicAppRequest }, { visitorsInput }, { getVisitorSeries }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/lib/app-api'),
          import('@/server/insights.server'),
        ])
        return handlePublicAppRequest(request, visitorsInput, async (input) => ({
          ok: true,
          data: await getVisitorSeries(input.range),
        }))
      },
    },
  },
})
