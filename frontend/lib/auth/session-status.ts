import { getServerApiBase } from "@/lib/api-base"

export type TokenSessionStatus = "missing" | "valid" | "invalid" | "unavailable"

export async function getTokenSessionStatus(
  token: string | null | undefined,
): Promise<TokenSessionStatus> {
  if (!token) return "missing"

  const apiUrl = getServerApiBase()
  if (!apiUrl) return "unavailable"

  try {
    const response = await fetch(`${apiUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    })
    if (response.ok) return "valid"
    if (response.status === 401) return "invalid"
    return "unavailable"
  } catch {
    return "unavailable"
  }
}
