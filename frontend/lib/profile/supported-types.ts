/** Profile analytics API scopes supported by ProfileApiService.BuildSubqueriesAsync. */
export const PROFILE_ANALYTICS_TYPES = [
  "report",
  "term",
  "collection",
  "user",
  "group",
] as const

export type ProfileAnalyticsType = (typeof PROFILE_ANALYTICS_TYPES)[number]

export function isProfileAnalyticsTypeSupported(type: string): type is ProfileAnalyticsType {
  return PROFILE_ANALYTICS_TYPES.includes(type.toLowerCase() as ProfileAnalyticsType)
}
