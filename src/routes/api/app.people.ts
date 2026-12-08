import { createFileRoute } from '@tanstack/react-router'

/** People search (at least 2 characters), as in the command center. */
export const Route = createFileRoute('/api/app/people')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const [{ handleAppRequest }, { peopleSearchInput }, { searchPeople }] = await Promise.all([
          import('@/server/app-api.server'),
          import('@/lib/app-api'),
          import('@/server/profiles.server'),
        ])
        return handleAppRequest(request, peopleSearchInput, async (input, { user }) => ({
          ok: true,
          data: await searchPeople(input.q, user.id),
        }))
      },
    },
  },
})
