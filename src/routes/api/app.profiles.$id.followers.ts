import { createFileRoute } from '@tanstack/react-router'

/** A page of the people following this person. */
export const Route = createFileRoute('/api/app/profiles/$id/followers')({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const [{ handlePublicAppRequest }, { pageInput, userIdParam }, { listFollows }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/lib/app-api'),
          import('@/server/profiles.server'),
        ])
        return handlePublicAppRequest(request, pageInput, async (input) => {
          if (!userIdParam.safeParse(params.id).success) {
            return { ok: false, code: 'not_found', error: 'This person doesn’t exist.' }
          }
          return { ok: true, data: await listFollows(params.id, 'followers', input.page) }
        })
      },
    },
  },
})
