import { postAnalyticsTraces } from "../forward"

export function POST(request: Request) {
  return postAnalyticsTraces(request)
}
