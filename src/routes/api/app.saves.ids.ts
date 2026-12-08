import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

/** Ids of every story the signed-in person saved, for the bookmark buttons. */
export const Route = createFileRoute('/api/app/saves/ids')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const [{ handleAppRequest }, { getSavedIds }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/server/saves.server'),
        ])
        return handleAppRequest(request, z.object({}), async (_input, { user }) => ({
          ok: true,
          data: await getSavedIds(user.id),
        }))
      },
    },
  },
})
