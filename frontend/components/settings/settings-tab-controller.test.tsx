import { act, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { SettingsTabController } from "./settings-tab-controller"

function renderTabs(defaultTab = "roles") {
  return render(
    <SettingsTabController defaultTab={defaultTab}>
      <div id="roles" className="panel-tab-data hidden" data-testid="roles-panel">
        Roles
      </div>
      <div id="user-roles" className="panel-tab-data hidden" data-testid="user-roles-panel">
        User Roles
      </div>
    </SettingsTabController>,
  )
}

describe("SettingsTabController", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/settings")
  })

  afterEach(() => {
    window.history.replaceState(null, "", "/")
  })

  it("activates the default tab when the hash is empty", () => {
    renderTabs("roles")

    expect(screen.getByTestId("roles-panel")).toHaveClass("block")
    expect(screen.getByTestId("roles-panel")).not.toHaveClass("hidden")
    expect(screen.getByTestId("user-roles-panel")).toHaveClass("hidden")
  })

  it("activates a known hash tab", () => {
    window.history.replaceState(null, "", "/settings#user-roles")
    renderTabs("roles")

    expect(screen.getByTestId("user-roles-panel")).toHaveClass("block")
    expect(screen.getByTestId("roles-panel")).toHaveClass("hidden")
  })

  it("falls back to the default tab for an unknown hash", () => {
    window.history.replaceState(null, "", "/settings#does-not-exist")
    renderTabs("roles")

    expect(screen.getByTestId("roles-panel")).toHaveClass("block")
    expect(screen.getByTestId("user-roles-panel")).toHaveClass("hidden")
  })

  it("does not crash on invalid CSS selector characters in the hash", () => {
    window.history.replaceState(null, "", "/settings#:not(valid)")

    expect(() => renderTabs("roles")).not.toThrow()
    expect(screen.getByTestId("roles-panel")).toHaveClass("block")
  })

  it("switches tabs on hashchange", () => {
    renderTabs("roles")

    act(() => {
      window.history.pushState(null, "", "/settings#user-roles")
      window.dispatchEvent(new HashChangeEvent("hashchange"))
    })

    expect(screen.getByTestId("user-roles-panel")).toHaveClass("block")
    expect(screen.getByTestId("roles-panel")).toHaveClass("hidden")
  })
})
