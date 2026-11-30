import { render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { AuthUser, Permission } from "@/lib/auth"
import type { ReportDetail } from "@/lib/reports/types"

const { getTokenMock, getCurrentUserMock, getReportDetailByIdMock, getReportLookupsMock, redirectMock } =
  vi.hoisted(() => ({
    getTokenMock: vi.fn<() => Promise<string | null>>(),
    getCurrentUserMock: vi.fn<() => Promise<AuthUser | null>>(),
    getReportDetailByIdMock: vi.fn(),
    getReportLookupsMock: vi.fn(() => Promise.resolve({ data: [] })),
    redirectMock: vi.fn((path: string) => {
      throw new Error(`NEXT_REDIRECT:${path}`)
    }),
  }))

vi.mock("@/lib/auth", () => ({
  getToken: getTokenMock,
  getCurrentUser: getCurrentUserMock,
  hasPermission: (user: AuthUser | null, permission: Permission) =>
    Boolean(user?.permissions.includes(permission)),
}))

vi.mock("@/lib/reports/api", () => ({
  getReportDetailById: getReportDetailByIdMock,
  getReportLookups: getReportLookupsMock,
}))

vi.mock("@/lib/api-base", () => ({
  getPublicApiBase: () => "http://localhost:5000",
}))

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}))

vi.mock("next/image", () => ({
  default: (props: { alt?: string }) => <img alt={props.alt ?? ""} />,
}))

vi.mock("@/components/layout/library-shell", () => ({
  LibraryShell: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="library-shell">{children}</div>
  ),
}))

vi.mock("@/components/reports/report-edit-wizard", () => ({
  ReportEditWizard: () => <div data-testid="report-edit-wizard">wizard</div>,
}))

import EditReportPage from "./page"

const editorUser: AuthUser = {
  username: "editor",
  fullname: "Report Editor",
  userId: "5",
  roles: ["Report Writer"],
  permissions: ["Edit Report Documentation"],
  adminEnabled: false,
}

const baseReport: ReportDetail = {
  id: 16,
  name: "daily_census",
  displayTitle: "Daily Census",
  canEditDocumentation: true,
}

describe("EditReportPage", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getTokenMock.mockResolvedValue("token")
    getCurrentUserMock.mockResolvedValue(editorUser)
  })

  it("wraps the editor in LibraryShell when the report can be edited", async () => {
    getReportDetailByIdMock.mockResolvedValueOnce({ data: baseReport, error: null })

    render(await EditReportPage({ searchParams: Promise.resolve({ id: "16" }) }))

    expect(screen.getByTestId("library-shell")).toBeInTheDocument()
    expect(screen.getByTestId("report-edit-wizard")).toBeInTheDocument()
  })

  it("wraps the permission message in LibraryShell", async () => {
    getCurrentUserMock.mockResolvedValueOnce({
      ...editorUser,
      permissions: [],
    })

    render(await EditReportPage({ searchParams: Promise.resolve({ id: "16" }) }))

    expect(screen.getByTestId("library-shell")).toBeInTheDocument()
    expect(screen.getByText("Permission required")).toBeInTheDocument()
  })
})