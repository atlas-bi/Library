import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { HomeNavbarClient } from "@/components/home/home-navbar-client"

describe("HomeNavbarClient", () => {
  it("points profile and stars links at the signed-in user id", () => {
    render(
      <HomeNavbarClient
        displayName="Chris"
        isSignedIn
        isAdministrator={false}
        adminEnabled={false}
        currentUserId="42"
      />,
    )

    fireEvent.click(screen.getByRole("button", { name: /user menu/i }))

    expect(screen.getByRole("link", { name: "Your profile" }).getAttribute("href")).toBe(
      "/users?id=42",
    )
    expect(screen.getByRole("link", { name: "Your stars" }).getAttribute("href")).toBe(
      "/users?id=42#stars",
    )
  })

  it("opens and closes the user menu", () => {
    render(<HomeNavbarClient displayName="Chris" isSignedIn isAdministrator adminEnabled />)

    const userButton = screen.getByRole("button", { name: /user menu/i })
    expect(userButton.classList.contains("cursor-pointer")).toBe(true)

    fireEvent.click(userButton)
    expect(screen.queryByRole("link", { name: "Site settings" })).toBeNull()
    expect(screen.queryByRole("link", { name: "Analytics", exact: true })).toBeNull()
    expect(screen.getByRole("link", { name: "Settings" }).getAttribute("href")).toBe(
      "/users/settings",
    )
    expect(screen.getByRole("link", { name: "About Analytics" }).getAttribute("href")).toBe(
      "/about_analytics",
    )
    expect(screen.getByRole("link", { name: "Tasks" }).getAttribute("href")).toBe("/tasks")
    expect(screen.getByRole("link", { name: "Report Activity" }).getAttribute("href")).toBe(
      "/profile",
    )
    const signOut = screen.getByRole("button", { name: "Sign out" })
    expect(signOut.closest("form")?.getAttribute("action")).toBe("/auth/logout")
    expect(signOut.closest("form")?.getAttribute("method")).toBe("post")
    expect(
      screen.getByRole("button", { name: "Admin" }).closest("form")?.getAttribute("action"),
    ).toBe("/auth/admin-mode")

    fireEvent.click(userButton)
    expect(screen.queryByRole("button", { name: "Sign out" })).toBeNull()
  })

  it("shows site settings and analytics only when those flags are set", () => {
    render(
      <HomeNavbarClient
        displayName="Chris"
        isSignedIn
        isAdministrator={false}
        adminEnabled={false}
        showSiteSettings
        showAnalytics
      />,
    )

    fireEvent.click(screen.getByRole("button", { name: /user menu/i }))
    expect(screen.getByRole("link", { name: "Site settings" }).getAttribute("href")).toBe(
      "/settings",
    )
    expect(screen.getByRole("link", { name: "Analytics", exact: true }).getAttribute("href")).toBe(
      "/analytics",
    )
  })

  it("hides tasks when the user is signed out", () => {
    render(
      <HomeNavbarClient
        displayName="Guest"
        isSignedIn={false}
        isAdministrator={false}
        adminEnabled={false}
        showTasks={false}
      />,
    )

    fireEvent.click(screen.getByRole("button", { name: /user menu/i }))
    expect(screen.queryByRole("link", { name: "Tasks" })).toBeNull()
  })

  it("opens the consolidated site menu on small viewports", () => {
    render(<HomeNavbarClient displayName="Chris" isSignedIn isAdministrator adminEnabled={false} />)

    fireEvent.click(screen.getByRole("button", { name: /site menu/i }))
    expect(screen.getByRole("link", { name: "Tasks" }).getAttribute("href")).toBe("/tasks")
    expect(screen.getByRole("link", { name: "Terms" }).getAttribute("href")).toBe("/terms")
    expect(screen.getByRole("link", { name: "Reports" }).getAttribute("href")).toBe("/reports")
    expect(screen.getByRole("link", { name: "Your profile" }).getAttribute("href")).toBe("/users")
    expect(
      screen.getByRole("button", { name: "Sign out" }).closest("form")?.getAttribute("method"),
    ).toBe("post")
    expect(
      screen
        .getByRole("button", { name: "Admin mode: Off" })
        .closest("form")
        ?.getAttribute("action"),
    ).toBe("/auth/admin-mode")
  })
})
