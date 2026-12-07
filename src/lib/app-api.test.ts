import { describe, expect, it } from 'vitest'
import {
  APP_JWT_HEADER,
  MAX_VOTE_LOOKUP,
  appToken,
  bearerToken,
  channelIdParam,
  commentInput,
  muteInput,
  pageInput,
  readNotificationsInput,
  reportInput,
  statusForFailure,
  submitInput,
  toAppResponse,
  userIdParam,
  visitorsInput,
  voteInput,
  voteLookupInput,
} from './app-api'

const JWT = 'eyJhbGciOiJIUzI1NiJ9.payload.signature'

describe('bearerToken', () => {
  it('reads a bearer token', () => {
    expect(bearerToken(`Bearer ${JWT}`)).toBe(JWT)
    expect(bearerToken(`bearer ${JWT}`)).toBe(JWT)
  })

  it('rejects missing, malformed and implausible tokens', () => {
    expect(bearerToken(null)).toBeNull()
    expect(bearerToken('')).toBeNull()
    expect(bearerToken(JWT)).toBeNull()
    expect(bearerToken('Basic abc')).toBeNull()
    expect(bearerToken('Bearer short')).toBeNull()
    expect(bearerToken(`Bearer ${'x'.repeat(5000)}`)).toBeNull()
  })
})

describe('appToken', () => {
  const headers = (init: Record<string, string>) => new Headers(init)

  it('reads the JWT from X-Refetch-JWT', () => {
    expect(appToken(headers({ [APP_JWT_HEADER]: JWT }))).toBe(JWT)
  })

  // On Appwrite Cloud the edge executor overwrites Authorization with its own
  // `Basic opr:<secret>` before the request reaches the site, so a Bearer
  // token sent by the app never arrives. The custom header has to win.
  it('ignores the executor-supplied Authorization when X-Refetch-JWT is set', () => {
    expect(appToken(headers({ authorization: 'Basic b3ByOnNlY3JldA==', [APP_JWT_HEADER]: JWT }))).toBe(JWT)
  })

  it('falls back to a Bearer token (local runs without the proxy)', () => {
    expect(appToken(headers({ authorization: `Bearer ${JWT}` }))).toBe(JWT)
  })

  it('rejects an executor Basic credential on its own', () => {
    expect(appToken(headers({ authorization: 'Basic b3ByOnNlY3JldA==' }))).toBeNull()
  })

  it('rejects implausible tokens in the custom header', () => {
    expect(appToken(headers({ [APP_JWT_HEADER]: 'short' }))).toBeNull()
  })
})

describe('toAppResponse', () => {
  it('wraps success in data', () => {
    expect(toAppResponse({ ok: true, data: { vote: 'up', count: 3 } })).toEqual({
      status: 200,
      body: { data: { vote: 'up', count: 3 } },
    })
  })

  it('maps failure codes onto statuses and keeps existingId', () => {
    expect(
      toAppResponse({ ok: false, code: 'duplicate', error: 'Already shared.', existingId: 'abc' }),
    ).toEqual({ status: 409, body: { error: 'Already shared.', code: 'duplicate', existingId: 'abc' } })
    expect(toAppResponse({ ok: false, error: 'Nope.' })).toEqual({ status: 400, body: { error: 'Nope.' } })
  })

  it('uses 401 and 429 for auth and rate limits', () => {
    expect(statusForFailure('unauthorized')).toBe(401)
    expect(statusForFailure('rate_limited')).toBe(429)
  })

  it('uses 403 and 404 for forbidden and missing', () => {
    expect(statusForFailure('forbidden')).toBe(403)
    expect(statusForFailure('not_found')).toBe(404)
  })
})

describe('inputs', () => {
  it('validates votes', () => {
    expect(voteInput.safeParse({ resourceType: 'post', resourceId: 'abc', direction: 'up' }).success).toBe(
      true,
    )
    expect(voteInput.safeParse({ resourceType: 'user', resourceId: 'abc', direction: 'up' }).success).toBe(
      false,
    )
    expect(voteInput.safeParse({ resourceType: 'post', resourceId: '../x', direction: 'up' }).success).toBe(
      false,
    )
  })

  it('defaults and caps vote lookups', () => {
    expect(voteLookupInput.parse({})).toEqual({ posts: [], comments: [] })
    const tooMany = Array.from({ length: MAX_VOTE_LOOKUP + 1 }, (_, i) => `p${i}`)
    expect(voteLookupInput.safeParse({ posts: tooMany }).success).toBe(false)
  })

  it('trims comments and rejects empty ones', () => {
    expect(commentInput.parse({ postId: 'abc', content: '  hi  ' }).content).toBe('hi')
    expect(commentInput.safeParse({ postId: 'abc', content: '   ' }).success).toBe(false)
  })

  it('requires an http(s) url to submit', () => {
    expect(submitInput.safeParse({ title: 'T', url: 'https://example.com' }).success).toBe(true)
    expect(submitInput.safeParse({ title: 'T', url: 'javascript:alert(1)' }).success).toBe(false)
    expect(submitInput.safeParse({ title: ' ', url: 'https://example.com' }).success).toBe(false)
  })
})

describe('query and path inputs', () => {
  it('reads the page from a query string and defaults to 1', () => {
    expect(pageInput.parse({ page: '3' })).toEqual({ page: 3 })
    expect(pageInput.parse({})).toEqual({ page: 1 })
    expect(pageInput.safeParse({ page: '0' }).success).toBe(false)
    expect(pageInput.safeParse({ page: '99' }).success).toBe(false)
    expect(pageInput.safeParse({ page: 'two' }).success).toBe(false)
  })

  it('accepts only known visitor ranges', () => {
    expect(visitorsInput.parse({})).toEqual({ range: '24h' })
    expect(visitorsInput.parse({ range: '1y' })).toEqual({ range: '1y' })
    expect(visitorsInput.safeParse({ range: '7d' }).success).toBe(false)
  })

  it('accepts account ids and the Scout bot as people', () => {
    expect(userIdParam.safeParse('68993e6c003af0fe657f').success).toBe(true)
    expect(userIdParam.safeParse('0').success).toBe(true)
    expect(userIdParam.safeParse('').success).toBe(false)
    expect(userIdParam.safeParse('../etc').success).toBe(false)
  })

  it('accepts channel ids as written in channels.json', () => {
    expect(channelIdParam.safeParse('open-source').success).toBe(true)
    expect(channelIdParam.safeParse('Open Source').success).toBe(false)
  })
})

describe('action inputs', () => {
  it('mutes by default and rejects unknown kinds', () => {
    expect(muteInput.parse({ kind: 'domain', value: ' example.com ' })).toEqual({
      kind: 'domain',
      value: 'example.com',
      muted: true,
    })
    expect(muteInput.safeParse({ kind: 'person', value: 'x' }).success).toBe(false)
    expect(muteInput.safeParse({ kind: 'topic', value: ' ' }).success).toBe(false)
  })

  it('caps notification ids', () => {
    expect(readNotificationsInput.parse({})).toEqual({})
    expect(readNotificationsInput.safeParse({ ids: Array(101).fill('68993e6c003af0fe657f') }).success).toBe(
      false,
    )
  })

  it('needs a known report reason', () => {
    const report = { resourceType: 'post', resourceId: '68993e6c003af0fe657f' }
    expect(reportInput.safeParse({ ...report, reason: 'spam' }).success).toBe(true)
    expect(reportInput.safeParse({ ...report, reason: 'boring' }).success).toBe(false)
  })
})
