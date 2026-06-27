import { describe, it, expect } from 'vitest'
import { extractMeetId, isMeetUrl } from '@utils/url-utils'

describe('extractMeetId', () => {
  it('extracts a valid meet ID', () => {
    expect(extractMeetId('https://meet.google.com/abc-defg-hij')).toBe('abc-defg-hij')
  })

  it('returns null for non-Meet URLs', () => {
    expect(extractMeetId('https://google.com')).toBeNull()
  })

  it('returns null for Meet homepage without a room', () => {
    expect(extractMeetId('https://meet.google.com/')).toBeNull()
  })

  it('handles URL with query params', () => {
    expect(extractMeetId('https://meet.google.com/abc-defg-hij?authuser=0')).toBe('abc-defg-hij')
  })
})

describe('isMeetUrl', () => {
  it('returns true for valid Meet room URL', () => {
    expect(isMeetUrl('https://meet.google.com/abc-defg-hij')).toBe(true)
  })

  it('returns false for Meet homepage', () => {
    expect(isMeetUrl('https://meet.google.com/')).toBe(false)
  })

  it('returns false for non-Meet URL', () => {
    expect(isMeetUrl('https://zoom.us/j/123')).toBe(false)
  })
})
