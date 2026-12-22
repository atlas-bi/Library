import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { createTermAction, updateTermAction } from "@/app/terms/actions"
import { TermForm } from "./term-form"

vi.mock("@/app/terms/actions", () => ({
  createTermAction: vi.fn(),
  updateTermAction: vi.fn(),
}))

vi.mock("@/components/content/markdown-field", () => ({
  MarkdownField: ({
    id,
    label,
    value,
    onChange,
  }: {
    id: string
    label: string
    value: string
    onChange: (value: string) => void
  }) => (
    <label htmlFor={id}>
      {label}
      <textarea id={id} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  ),
}))

describe("TermForm", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("requires a name before creating a term", async () => {
    const user = userEvent.setup()
    render(<TermForm mode="create" cancelHref="/terms" canApproveTerm={false} />)

    await user.click(screen.getByRole("button", { name: /Save/i }))

    expect(await screen.findByText("Name is required.")).toBeInTheDocument()
    expect(createTermAction).not.toHaveBeenCalled()
  })

  it("submits a named term", async () => {
    const user = userEvent.setup()
    vi.mocked(createTermAction).mockResolvedValue(undefined)
    render(<TermForm mode="create" cancelHref="/terms" canApproveTerm />)

    await user.type(screen.getByLabelText("Name"), "Care Gap")
    await user.click(screen.getByRole("button", { name: /Save/i }))

    expect(createTermAction).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Care Gap", approvedYn: "N" }),
    )
    expect(updateTermAction).not.toHaveBeenCalled()
  })
})
