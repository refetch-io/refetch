import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

/** Ids of the channels the signed-in person joined. */
export const Route = createFileRoute('/api/app/channels/joined')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const [{ handleAppRequest }, { getJoinedChannelIds }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/server/channels.server'),
        ])
        return handleAppRequest(request, z.object({}), async (_input, { user }) => ({
          ok: true,
          data: await getJoinedChannelIds(user.id),
        }))
      },
    },
  },
})
