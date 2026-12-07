import { createFileRoute } from '@tanstack/react-router'

/** The signed-in person's notifications, newest first; `before` pages back. */
export const Route = createFileRoute('/api/app/notifications')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const [{ handleAppRequest }, { notificationsInput }, { listNotifications }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/lib/app-api'),
          import('@/server/notifications.server'),
        ])
        return handleAppRequest(request, notificationsInput, async (input, { user }) => ({
          ok: true,
          data: await listNotifications(user.id, input.before),
        }))
      },
    },
  },
})
