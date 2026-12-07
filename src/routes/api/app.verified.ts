import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

/** Verified people, for the badges next to names. */
export const Route = createFileRoute('/api/app/verified')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const [{ handlePublicAppRequest }, { listVerifiedPeople }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/server/profiles.server'),
        ])
        return handlePublicAppRequest(request, z.object({}), async () => ({
          ok: true,
          data: await listVerifiedPeople(),
        }))
      },
    },
  },
})
