import { createFileRoute } from '@tanstack/react-router'

/** Stories from the channels and people the signed-in person follows. */
export const Route = createFileRoute('/api/app/feed/following')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const [{ handleAppRequest }, { pageInput }, { listFollowingFeed }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/lib/app-api'),
          import('@/server/channels.server'),
        ])
        return handleAppRequest(request, pageInput, async (input, { user }) => ({
          ok: true,
          data: await listFollowingFeed(user, input.page),
        }))
      },
    },
  },
})
