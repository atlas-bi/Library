import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { HomeSearchClient } from "@/components/home/home-search-client"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}))

describe("HomeSearchClient", () => {
  it("submits search to /search and focuses from the shortcut", () => {
    render(<HomeSearchClient />)

    const input = screen.getByRole("textbox")
    const form = input.closest("form")
    expect(form?.getAttribute("action")).toBe("/search")
    expect(form?.getAttribute("method")).toBe("get")

    fireEvent.keyDown(window, { key: "k", ctrlKey: true })
    expect(document.activeElement).toBe(input)
  })
})
