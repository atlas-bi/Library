import { describe, expect, it, vi } from "vitest"

const { redirectMock } = vi.hoisted(() => ({
  redirectMock: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`)
  }),
}))

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}))

import UsersStarsLegacyPage from "./page"

describe("UsersStarsLegacyPage", () => {
  it("redirects the legacy stars route to /users#stars", () => {
    expect(() => UsersStarsLegacyPage()).toThrow("NEXT_REDIRECT:/users#stars")
    expect(redirectMock).toHaveBeenCalledWith("/users#stars")
  })
})
