import { createFileRoute } from '@tanstack/react-router'

/** Mark the given notifications read, or all of them when `ids` is left out. */
export const Route = createFileRoute('/api/app/notifications/read')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const [{ handleAppRequest }, { readNotificationsInput }, { markNotificationsRead }] =
          await Promise.all([
            import('@/server/app-api.server'),
            import('@/lib/app-api'),
            import('@/server/notifications.server'),
          ])
        return handleAppRequest(request, readNotificationsInput, async (input, { user }) => {
          await markNotificationsRead(user.id, input.ids)
          return { ok: true, data: undefined }
        })
      },
    },
  },
})
