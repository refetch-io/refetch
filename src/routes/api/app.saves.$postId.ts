import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

/** Unsave a story. */
export const Route = createFileRoute('/api/app/saves/$postId')({
  server: {
    handlers: {
      DELETE: async ({ request, params }) => {
        const [{ handleAppRequest }, { isValidId }, { setSaved }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/lib/url'),
          import('@/server/saves.server'),
        ])
        return handleAppRequest(request, z.object({}), async (_input, { user }) => {
          if (!isValidId(params.postId))
            return { ok: false, code: 'not_found', error: 'This story no longer exists.' }
          return setSaved(user, params.postId, false)
        })
      },
    },
  },
})
