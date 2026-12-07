import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

/** How many notifications are unread. */
export const Route = createFileRoute('/api/app/notifications/count')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const [{ handleAppRequest }, { countUnreadNotifications }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/server/notifications.server'),
        ])
        return handleAppRequest(request, z.object({}), async (_input, { user }) => ({
          ok: true,
          data: { count: await countUnreadNotifications(user.id) },
        }))
      },
    },
  },
})
