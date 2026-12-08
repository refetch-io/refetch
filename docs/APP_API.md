# App API (`/api/app/*`)

The JSON API the Refetch mobile and desktop apps
([refetch_flutter](https://github.com/refetch-io/refetch_flutter)) call for
everything that writes, needs the signed-in person's private data, or reads
tables and analytics only the server can see.

The apps **read public data straight from Appwrite** (posts, comments, channels
and topics are readable by anyone). Writes can't go there directly: a vote also
moves the story's score counters, and comments and submissions run rate limits,
duplicate checks, mentions and notifications. Those rules live in
`src/server/*.server.ts`, so these routes call the same functions the website's
server functions call — nothing is duplicated.

## Auth

Routes marked **public** in the tables below serve what the website shows
signed-out visitors: the JWT is optional there, and a missing or expired one
reads as signed out. Every other route needs the app's Appwrite JWT (minted with `account.createJWT()`) in
the **`X-Refetch-JWT`** header. `Authorization: Bearer <jwt>` is accepted too,
but only works without a proxy in front: on Appwrite Cloud the edge executor
overwrites `Authorization` with its own `Basic opr:<secret>` credential before
the request reaches the site, so the apps must use `X-Refetch-JWT`.

The route verifies the JWT with Appwrite (`account.get` as that user), the
same check `establishSession` does for the website. A missing, expired or
forged token gets `401 { "error": "Please sign in to continue.", "code": "unauthorized" }`.

## Responses

- Success: `200 { "data": … }`
- Failure: `{ "error": "<message for people>", "code"?, "existingId"? }` with
  `400` (validation or a rule), `401` (`unauthorized`), `403` (`forbidden`),
  `404` (`not_found`), `409` (`duplicate`) or `429` (`rate_limited`); `500` for
  an unexpected error.
- GET and DELETE routes take their options as query parameters
  (`?page=2`); the others take a JSON body.

## Routes

| Method | Path | Body | `data` |
| --- | --- | --- | --- |
| POST | `/api/app/session` | `{}` | `{ user }`. Call after signing in; creates or renames the profile. |
| POST | `/api/app/vote` | `{ resourceType: 'post' \| 'comment', resourceId, direction: 'up' \| 'down' }` | `{ vote: 'up' \| 'down' \| null, count }`. Same direction again removes the vote. |
| POST | `/api/app/votes` | `{ posts?: string[], comments?: string[] }` (≤ 200 each) | `{ posts: { [id]: 'up' \| 'down' }, comments: { … } }` |
| POST | `/api/app/comments` | `{ postId, content, replyId? }` | the new comment |
| DELETE | `/api/app/comments/:id` | — | — (your own comments only) |
| POST | `/api/app/submit` | `{ title, url, comment? }` | `{ id }`; `409` with `existingId` when the link was already shared |

### Insights and stats (public)

| Method | Path | Query | `data` |
| --- | --- | --- | --- |
| GET | `/api/app/insights/today` | — | `TodayStats \| null`: `{ stories, yesterday, hours: number[24], hour, comments, votes, channels }` (UTC day, cached 2 min) |
| GET | `/api/app/insights/live` | — | `{ online: number \| null }`, people on Refetch in the last 5 minutes |
| GET | `/api/app/insights/visitors` | `range=24h\|30d\|1y` (default `24h`) | `{ points: [{ label, visitors }], total }` |
| GET | `/api/app/stats` | — | `{ community: CommunityStats \| null, traffic: TrafficStats \| null }`, the Stats page |
| GET | `/api/app/verified` | — | `VerifiedPeople`, for verified badges |

### People

| Method | Path | Auth | Query / body | `data` |
| --- | --- | --- | --- | --- |
| GET | `/api/app/profiles/:id` | public | — | `Profile` (counts, and follow/block state for a signed-in viewer); `404` when missing |
| GET | `/api/app/profiles/:id/followers` | public | `page` | `PeoplePage` |
| GET | `/api/app/profiles/:id/following` | public | `page` | `PeoplePage` |
| GET | `/api/app/people` | JWT | `q` (2+ characters) | `PersonSummary[]` |
| POST | `/api/app/follows/:userId` | JWT | — | — (follow) |
| DELETE | `/api/app/follows/:userId` | JWT | — | — (unfollow) |

### Your stories, channels and settings (JWT)

| Method | Path | Query / body | `data` |
| --- | --- | --- | --- |
| GET | `/api/app/feed/following` | `page` | `FeedPage & { joined }`, stories from your channels and people |
| GET | `/api/app/channels/joined` | — | `string[]`, ids of the channels you joined |
| POST | `/api/app/channels/:id/join` | — | — (join) |
| DELETE | `/api/app/channels/:id/join` | — | — (leave) |
| GET | `/api/app/saves` | `page` | `FeedPage`, your saved stories |
| GET | `/api/app/saves/ids` | — | `string[]`, ids of your saved stories |
| POST | `/api/app/saves` | `{ postId }` | — (save) |
| DELETE | `/api/app/saves/:postId` | — | — (unsave) |
| GET | `/api/app/notifications` | `before` (a notification id) | `NotificationPage`: `{ notifications, nextCursor }` |
| GET | `/api/app/notifications/count` | — | `{ count }`, unread |
| POST | `/api/app/notifications/read` | `{ ids? }` (≤ 100; all when left out) | — |
| GET | `/api/app/mutes` | — | `Mute[]` |
| POST | `/api/app/mutes` | `{ kind: 'channel' \| 'topic' \| 'domain' \| 'keyword', value, muted? }` (`muted` defaults to `true`) | `Mute` |
| POST | `/api/app/reports` | `{ resourceType: 'post' \| 'comment', resourceId, reason, note? }` | — |

Types are in `src/lib/types.ts`, `src/lib/mutes.ts` and `src/lib/reports.ts`.
Every route calls the same `src/server/*.server.ts` function as the website's
server function for that feature, with its caching, block and privacy checks.

Validation lives in `src/lib/app-api.ts` (unit tested); the request handling in
`src/server/app-api.server.ts`.
