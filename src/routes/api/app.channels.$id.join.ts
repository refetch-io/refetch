import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

/** Join (POST) or leave (DELETE) a channel. */
export const Route = createFileRoute('/api/app/channels/$id/join')({
  server: {
    handlers: {
      POST: async ({ request, params }) => {
        const [{ handleAppRequest }, { channelIdParam }, { joinChannel }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/lib/app-api'),
          import('@/server/channels.server'),
        ])
        return handleAppRequest(request, z.object({}), async (_input, { user }) => {
          if (!channelIdParam.safeParse(params.id).success) {
            return { ok: false, code: 'not_found', error: 'This channel doesn’t exist.' }
          }
          return joinChannel(user, params.id)
        })
      },
      DELETE: async ({ request, params }) => {
        const [{ handleAppRequest }, { channelIdParam }, { leaveChannel }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/lib/app-api'),
          import('@/server/channels.server'),
        ])
        return handleAppRequest(request, z.object({}), async (_input, { user }) => {
          if (!channelIdParam.safeParse(params.id).success) {
            return { ok: false, code: 'not_found', error: 'This channel doesn’t exist.' }
          }
          return leaveChannel(user, params.id)
        })
      },
    },
  },
})
