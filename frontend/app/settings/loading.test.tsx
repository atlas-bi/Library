import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import SettingsLoading from "./loading"

describe("SettingsLoading", () => {
  it("renders a settings loading skeleton", () => {
    render(<SettingsLoading />)
    expect(screen.getByLabelText("Loading settings")).toBeInTheDocument()
  })
})
