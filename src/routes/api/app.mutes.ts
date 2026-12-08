import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

/** The signed-in person's mutes, or mute and unmute a channel, topic, domain or keyword. */
export const Route = createFileRoute('/api/app/mutes')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const [{ handleAppRequest }, { listMutes }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/server/mutes.server'),
        ])
        return handleAppRequest(request, z.object({}), async (_input, { user }) => ({
          ok: true,
          data: await listMutes(user.id),
        }))
      },
      POST: async ({ request }) => {
        const [{ handleAppRequest }, { muteInput }, { setMuted }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/lib/app-api'),
          import('@/server/mutes.server'),
        ])
        return handleAppRequest(request, muteInput, (input, { user }) =>
          setMuted(user, input.kind, input.value, input.muted),
        )
      },
    },
  },
})
