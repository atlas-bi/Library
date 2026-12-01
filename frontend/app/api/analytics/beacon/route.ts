import { postAnalyticsBeacon } from "../forward"

export function POST(request: Request) {
  return postAnalyticsBeacon(request)
}
