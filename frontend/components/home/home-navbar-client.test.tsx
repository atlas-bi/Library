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
    expect(screen.getByRole("link", { name: "Site settings" }).getAttribute("href")).toBe(
      "/settings",
    )
    expect(screen.getByRole("link", { name: "Settings" }).getAttribute("href")).toBe(
      "/users/settings",
    )
    expect(screen.getByRole("link", { name: "About Analytics" }).getAttribute("href")).toBe(
      "/about_analytics",
    )
    expect(screen.getByRole("link", { name: "Tasks" }).getAttribute("href")).toBe("/tasks")
    expect(screen.getByRole("link", { name: "Sign out" }).getAttribute("href")).toBe(
      "/auth/logout",
    )
    expect(screen.getByRole("button", { name: "Admin" })).toBeTruthy()

    fireEvent.click(userButton)
    expect(screen.queryByRole("link", { name: "Sign out" })).toBeNull()
  })

  it("opens the consolidated site menu on small viewports", () => {
    render(<HomeNavbarClient displayName="Chris" isSignedIn isAdministrator adminEnabled={false} />)

    fireEvent.click(screen.getByRole("button", { name: /site menu/i }))
    expect(screen.getByRole("link", { name: "Tasks" }).getAttribute("href")).toBe("/tasks")
    expect(screen.getByRole("link", { name: "Terms" }).getAttribute("href")).toBe("/terms")
    expect(screen.getByRole("link", { name: "Reports" }).getAttribute("href")).toBe("/reports")
    expect(screen.getByRole("link", { name: "Your profile" }).getAttribute("href")).toBe(
      "/users",
    )
  })
})
