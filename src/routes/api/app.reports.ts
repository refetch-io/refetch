import { createFileRoute } from '@tanstack/react-router'

/** Report a story or comment to the moderators. */
export const Route = createFileRoute('/api/app/reports')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const [{ handleAppRequest }, { reportInput }, { createReport }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/lib/app-api'),
          import('@/server/reports.server'),
        ])
        return handleAppRequest(request, reportInput, (input, { user }) => createReport(user, input))
      },
    },
  },
})
