import { z } from 'zod'
import type { ActionResult } from '@/lib/types'
import { FEED_MAX_PAGES, LIMITS } from '@/lib/constants'
import { MUTE_KINDS, type MuteKind } from '@/lib/mutes'
import { REPORT_NOTE_MAX, REPORT_REASON_VALUES } from '@/lib/reports'
import { isHttpUrl, isValidId } from '@/lib/url'
import { isBotUser } from '@/lib/utils'

/*
 * The JSON API the mobile and desktop apps call (`/api/app/*`). The apps sign
 * in with Appwrite themselves and send a short-lived Appwrite JWT in the
 * `X-Refetch-JWT` header; the routes verify it and then run the same server
 * code the website's server functions run, so the rules (rate limits,
 * duplicates, counters, notifications) live in one place.
 *
 * This file holds the framework-free parts so they can be unit tested.
 */

const id = z.string().refine(isValidId, 'Invalid id')

/** At most this many ids per type in one `/api/app/votes` lookup. */
export const MAX_VOTE_LOOKUP = 200

export const voteInput = z.object({
  resourceType: z.enum(['post', 'comment']),
  resourceId: id,
  direction: z.enum(['up', 'down']),
})

export const voteLookupInput = z.object({
  posts: z.array(id).max(MAX_VOTE_LOOKUP).default([]),
  comments: z.array(id).max(MAX_VOTE_LOOKUP).default([]),
})

export const commentInput = z.object({
  postId: id,
  content: z.string().trim().min(1, 'Write something first.').max(LIMITS.commentMax),
  replyId: id.optional(),
})

export const submitInput = z.object({
  title: z.string().trim().min(1, 'Add a title.').max(LIMITS.titleMax),
  url: z.string().trim().max(LIMITS.urlMax).refine(isHttpUrl, 'Enter a valid http(s) URL.'),
  comment: z.string().trim().max(LIMITS.submissionNoteMax).optional(),
})

/** A person: an account id, or the Scout bot. */
export const userIdParam = z
  .string()
  .min(1)
  .max(64)
  .refine((value) => isValidId(value) || isBotUser(value), 'Invalid user')

/** A channel id, as in `channels.json`. */
export const channelIdParam = z.string().regex(/^[a-z0-9-]{1,64}$/, 'Invalid channel')

/** `?page=` on list routes; query strings arrive as text. */
export const pageInput = z.object({
  page: z.coerce.number().int().min(1).max(FEED_MAX_PAGES).default(1),
})

export const visitorsInput = z.object({ range: z.enum(['24h', '30d', '1y']).default('24h') })

export const peopleSearchInput = z.object({ q: z.string().trim().max(64).default('') })

export const saveInput = z.object({ postId: id })

export const notificationsInput = z.object({ before: id.optional() })

export const readNotificationsInput = z.object({ ids: z.array(id).max(100).optional() })

export const muteInput = z.object({
  kind: z.enum(MUTE_KINDS as [MuteKind, ...Array<MuteKind>]),
  value: z.string().trim().min(1).max(300),
  muted: z.boolean().default(true),
})

export const reportInput = z.object({
  resourceType: z.enum(['post', 'comment']),
  resourceId: id,
  reason: z.enum(REPORT_REASON_VALUES),
  note: z.string().trim().max(REPORT_NOTE_MAX).optional(),
})

/**
 * Header the apps send their Appwrite JWT in. Not `Authorization`: on Appwrite
 * Cloud the edge executor overwrites that header with its own
 * `Basic opr:<secret>` before the request reaches the site, so a Bearer token
 * from the app never arrives.
 */
export const APP_JWT_HEADER = 'x-refetch-jwt'

/** A JWT of plausible length (Appwrite JWTs are well under 4 KB), or null. */
function plausibleJwt(token: string | null | undefined): string | null {
  const value = token?.trim()
  return value && value.length >= 16 && value.length <= 4096 && !/\s/.test(value) ? value : null
}

/** The app's JWT: `X-Refetch-JWT`, else `Authorization: Bearer` (local runs). */
export function appToken(headers: Headers): string | null {
  return plausibleJwt(headers.get(APP_JWT_HEADER)) ?? bearerToken(headers.get('authorization'))
}

/** The token from an `Authorization: Bearer <jwt>` header, or null. */
export function bearerToken(header: string | null | undefined): string | null {
  const match = /^Bearer\s+(\S+)$/i.exec(header?.trim() ?? '')
  return plausibleJwt(match?.[1])
}

/** HTTP status for a failed action, from its error code. */
export function statusForFailure(code: string | undefined): number {
  switch (code) {
    case 'unauthorized':
      return 401
    case 'rate_limited':
      return 429
    case 'duplicate':
      return 409
    case 'forbidden':
      return 403
    case 'not_found':
      return 404
    default:
      return 400
  }
}

export interface AppApiBody<T> {
  status: number
  body: { data: T } | { error: string; code?: string; existingId?: string }
}

/** Map an ActionResult onto the app API's response shape. */
export function toAppResponse<T>(result: ActionResult<T>): AppApiBody<T> {
  if (result.ok) return { status: 200, body: { data: result.data } }
  return {
    status: statusForFailure(result.code),
    body: {
      error: result.error,
      ...(result.code ? { code: result.code } : {}),
      ...(result.existingId ? { existingId: result.existingId } : {}),
    },
  }
}

/** The first validation message, worded for people. */
export function validationMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? 'Invalid request.'
}
