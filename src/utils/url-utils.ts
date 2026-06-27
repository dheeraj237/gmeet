export function extractMeetId(url: string): string | null {
  // Matches: https://meet.google.com/abc-defg-hij with optional query params, trailing slash
  const match = url.match(/https:\/\/meet\.google\.com\/([a-z]{3}-[a-z]{4}-[a-z]{3})(?:[/?]|$)/)
  return match?.[1] ?? null
}

export function isMeetUrl(url: string): boolean {
  // Check if URL is a Google Meet URL (handles query params and trailing slash)
  return /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}(?:[/?]|$)/.test(url)
}
