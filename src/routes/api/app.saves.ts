import { createFileRoute } from '@tanstack/react-router'

/** Saved stories: a page of them, or save one. */
export const Route = createFileRoute('/api/app/saves')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const [{ handleAppRequest }, { pageInput }, { listSavedPosts }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/lib/app-api'),
          import('@/server/saves.server'),
        ])
        return handleAppRequest(request, pageInput, async (input, { user }) => ({
          ok: true,
          data: await listSavedPosts(user.id, input.page),
        }))
      },
      POST: async ({ request }) => {
        const [{ handleAppRequest }, { saveInput }, { setSaved }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/lib/app-api'),
          import('@/server/saves.server'),
        ])
        return handleAppRequest(request, saveInput, (input, { user }) => setSaved(user, input.postId, true))
      },
    },
  },
})
