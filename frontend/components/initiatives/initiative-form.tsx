"use client"

import {
  ArrowLeft,
  ArrowRight,
  Bold,
  Code,
  Eye,
  Heading,
  Italic,
  Link as LinkIcon,
  List,
  Quote,
  X,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useId, useRef, useState, useTransition } from "react"
import {
  createInitiativeAction,
  searchInitiativeUsersAction,
  updateInitiativeAction,
} from "@/lib/initiatives/actions"
import type {
  InitiativeDetailDto,
  InitiativeLookupItemDto,
  InitiativeWriteBody,
} from "@/lib/initiatives/types"
import {
  SettingsTypeahead,
  type SettingsTypeaheadItem,
} from "@/components/settings/settings-typeahead"
import { LinkedCollectionPicker } from "./linked-collection-picker"

type OwnerSelection = { id: number; name: string }

function ToolbarBtn({
  title,
  onClick,
  active,
  children,
}: {
  title: string
  onClick: () => void
  active?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className={`flex h-7 w-7 items-center justify-center rounded-[4px] hover:bg-[#dbdbdb] hover:text-[#363636] ${
        active ? "bg-[#dbdbdb] text-[#363636]" : ""
      }`}
    >
      {children}
    </button>
  )
}

export function InitiativeForm({
  mode,
  initial,
  cancelHref,
  financialImpacts = [],
  strategicImportances = [],
}: {
  mode: "create" | "edit"
  initial?: InitiativeDetailDto | null
  cancelHref: string
  financialImpacts?: InitiativeLookupItemDto[]
  strategicImportances?: InitiativeLookupItemDto[]
}) {
  const router = useRouter()
  const nameId = useId()
  const descriptionId = useId()
  const financialId = useId()
  const strategicId = useId()
  const hiddenId = useId()
  const collectionsLabelId = useId()
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const [name, setName] = useState(initial?.name ?? "")
  const [description, setDescription] = useState(initial?.description ?? "")
  const [preview, setPreview] = useState(false)

  const [operationOwnerQuery, setOperationOwnerQuery] = useState(
    initial?.operationOwner
      ? initial.operationOwner.fullName || initial.operationOwner.username || ""
      : "",
  )
  const [operationOwner, setOperationOwner] = useState<OwnerSelection | null>(
    initial?.operationOwner?.id
      ? {
          id: initial.operationOwner.id,
          name: initial.operationOwner.fullName || initial.operationOwner.username || "",
        }
      : null,
  )

  const [executiveOwnerQuery, setExecutiveOwnerQuery] = useState(
    initial?.executiveOwner
      ? initial.executiveOwner.fullName || initial.executiveOwner.username || ""
      : "",
  )
  const [executiveOwner, setExecutiveOwner] = useState<OwnerSelection | null>(
    initial?.executiveOwner?.id
      ? {
          id: initial.executiveOwner.id,
          name: initial.executiveOwner.fullName || initial.executiveOwner.username || "",
        }
      : null,
  )

  const [financialImpactId, setFinancialImpactId] = useState<number | "">(
    initial?.financialImpact?.id ?? "",
  )
  const [strategicImportanceId, setStrategicImportanceId] = useState<number | "">(
    initial?.strategicImportance?.id ?? "",
  )
  const [hidden, setHidden] = useState(initial?.hidden === "Y")
  const [selectedCollections, setSelectedCollections] = useState(initial?.collections ?? [])

  const [formError, setFormError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const fetchUsers = useCallback((query: string) => searchInitiativeUsersAction(query), [])

  const wrapSelection = (before: string, after: string = before) => {
    const el = textareaRef.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = description.slice(start, end)
    const next =
      description.slice(0, start) + before + selected + after + description.slice(end)
    setDescription(next)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start + before.length, start + before.length + selected.length)
    })
  }

  const insertAtLineStart = (prefix: string) => {
    const el = textareaRef.current
    if (!el) return
    const start = el.selectionStart
    const lineStart = description.lastIndexOf("\n", start - 1) + 1
    const next = description.slice(0, lineStart) + prefix + description.slice(lineStart)
    setDescription(next)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start + prefix.length, start + prefix.length)
    })
  }

  const submit = () => {
    setFormError(null)
    const trimmedName = name.trim()
    if (!trimmedName) {
      setFormError("Name is required.")
      return
    }

    // Do not send purpose — initiatives API/DB have no purpose field; omit so we never wipe data.
    const body: InitiativeWriteBody = {
      name: trimmedName,
      description: description.trim() ? description.trim() : null,
      collectionIds: selectedCollections.map((collection) => collection.id),
      operationOwnerId: operationOwner?.id ?? null,
      executiveOwnerId: executiveOwner?.id ?? null,
      financialImpact: financialImpactId === "" ? null : Number(financialImpactId),
      strategicImportance: strategicImportanceId === "" ? null : Number(strategicImportanceId),
      hidden: hidden ? "Y" : "N",
    }

    startTransition(() => {
      void (async () => {
        if (mode === "create") {
          const result = await createInitiativeAction(body)
          if (result?.error) {
            setFormError(result.error)
          } else if (result?.data?.id) {
            router.push(`/initiatives?id=${result.data.id}`)
          }
          return
        }

        if (initial?.id) {
          const result = await updateInitiativeAction(initial.id, body)
          if (result?.error) {
            setFormError(result.error)
          } else if (result?.data?.id) {
            router.push(`/initiatives?id=${result.data.id}`)
          }
        }
      })()
    })
  }

  const onSelectOperationOwner = (item: SettingsTypeaheadItem) => {
    setOperationOwner({ id: item.id, name: item.name })
    setOperationOwnerQuery(item.name)
  }

  const onSelectExecutiveOwner = (item: SettingsTypeaheadItem) => {
    setExecutiveOwner({ id: item.id, name: item.name })
    setExecutiveOwnerQuery(item.name)
  }

  return (
    <div className="mx-auto max-w-7xl py-8">
      <h1 className="mb-6 font-serif text-[3rem] font-bold leading-tight text-[#363636]">
        {mode === "create" ? "New Initiative" : "Edit Initiative"}
      </h1>

      <div className="mb-8 flex items-center justify-between">
        <Link
          href={cancelHref}
          className="inline-flex flex-col items-center justify-center rounded-[4px] border border-[#dbdbdb] bg-white px-5 py-2 text-center text-[#363636] hover:border-[#b5b5b5]"
        >
          <div className="flex items-center gap-2">
            <ArrowLeft className="h-5 w-5" />
            <span className="text-[1rem]">
              <strong>Cancel</strong>
              <br />
              Go Back
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={submit}
          disabled={isPending}
          className="inline-flex flex-col items-center justify-center rounded-[4px] border border-[#dbdbdb] bg-white px-5 py-2 text-center text-[#363636] hover:border-[#b5b5b5]"
        >
          <div className="flex items-center gap-2">
            <span className="text-[1rem] text-right">
              <strong>Save</strong>
              <br />
              and Continue
            </span>
            <ArrowRight className="h-5 w-5" />
          </div>
        </button>
      </div>

      {formError && (
        <div className="mb-6 rounded-[4px] bg-red-100 p-4 text-red-700">{formError}</div>
      )}

      <div className="mb-4">
        <label htmlFor={nameId} className="mb-2 block text-[1rem] font-bold text-[#363636]">
          Name
        </label>
        <div className="control">
          <input
            id={nameId}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isPending}
            className="w-full rounded-[4px] border border-[#dbdbdb] px-3 py-2 text-[1rem] text-[#363636] shadow-[inset_0_0.0625em_0.125em_rgba(10,10,10,0.05)] focus:border-[#3273dc] focus:outline-none"
            placeholder="e.g Data Sorting"
          />
        </div>
      </div>

      <div className="mb-4">
        <label
          htmlFor={descriptionId}
          className="mb-2 block text-[1rem] font-bold text-[#363636]"
        >
          Description
        </label>
        <div className="overflow-hidden rounded-[4px] border border-[#dbdbdb] bg-white shadow-[inset_0_0.0625em_0.125em_rgba(10,10,10,0.05)] focus-within:border-[#3273dc]">
          <div className="flex items-center gap-1 border-b border-[#dbdbdb] bg-[#fafafa] p-1 text-[#7a7a7a]">
            <ToolbarBtn title="Bold" onClick={() => wrapSelection("**")}>
              <Bold className="h-[14px] w-[14px]" />
            </ToolbarBtn>
            <ToolbarBtn title="Italic" onClick={() => wrapSelection("_")}>
              <Italic className="h-[14px] w-[14px]" />
            </ToolbarBtn>
            <ToolbarBtn title="Heading" onClick={() => insertAtLineStart("## ")}>
              <Heading className="h-[14px] w-[14px]" />
            </ToolbarBtn>
            <ToolbarBtn title="Quote" onClick={() => insertAtLineStart("> ")}>
              <Quote className="h-[14px] w-[14px]" />
            </ToolbarBtn>
            <ToolbarBtn title="Code" onClick={() => wrapSelection("`")}>
              <Code className="h-[14px] w-[14px]" />
            </ToolbarBtn>
            <ToolbarBtn title="List" onClick={() => insertAtLineStart("- ")}>
              <List className="h-[14px] w-[14px]" />
            </ToolbarBtn>
            <ToolbarBtn title="Link" onClick={() => wrapSelection("[", "](url)")}>
              <LinkIcon className="h-[14px] w-[14px]" />
            </ToolbarBtn>
            <div className="flex-1" />
            <ToolbarBtn
              title={preview ? "Edit" : "Preview"}
              active={preview}
              onClick={() => setPreview((value) => !value)}
            >
              <Eye className="h-[14px] w-[14px]" />
            </ToolbarBtn>
          </div>
          {preview ? (
            <div className="min-h-[120px] whitespace-pre-wrap p-3 text-[1rem] text-[#363636]">
              {description || <span className="text-[#7a7a7a]">Nothing to preview.</span>}
            </div>
          ) : (
            <textarea
              id={descriptionId}
              ref={textareaRef}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isPending}
              className="min-h-[120px] w-full resize-none border-0 p-3 text-[1rem] text-[#363636] focus:outline-none"
            />
          )}
        </div>
      </div>

      <div className="mb-4">
        <SettingsTypeahead
          label="Operations Owner"
          placeholder="type to search.."
          value={operationOwnerQuery}
          selectedId={operationOwner?.id ?? null}
          onQueryChange={setOperationOwnerQuery}
          onSelect={onSelectOperationOwner}
          onClear={() => setOperationOwner(null)}
          fetchResults={fetchUsers}
        />
      </div>

      <div className="mb-4">
        <SettingsTypeahead
          label="Executive Owner"
          placeholder="type to search.."
          value={executiveOwnerQuery}
          selectedId={executiveOwner?.id ?? null}
          onQueryChange={setExecutiveOwnerQuery}
          onSelect={onSelectExecutiveOwner}
          onClear={() => setExecutiveOwner(null)}
          fetchResults={fetchUsers}
        />
      </div>

      <div className="mb-4">
        <label htmlFor={financialId} className="mb-2 block text-[1rem] font-bold text-[#363636]">
          Financial Impact
        </label>
        <div className="flex">
          <select
            id={financialId}
            value={financialImpactId}
            onChange={(e) =>
              setFinancialImpactId(e.target.value ? Number(e.target.value) : "")
            }
            disabled={isPending}
            className="w-full rounded-l-[4px] border border-[#dbdbdb] bg-white px-3 py-2 text-[1rem] text-[#363636] shadow-[inset_0_0.0625em_0.125em_rgba(10,10,10,0.05)] focus:border-[#3273dc] focus:outline-none focus:relative focus:z-10"
          >
            <option value="">click to select..</option>
            {financialImpacts.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setFinancialImpactId("")}
            aria-label="Clear financial impact"
            className="flex items-center justify-center rounded-r-[4px] border border-l-0 border-[#dbdbdb] bg-white px-4 text-[#363636] hover:bg-[#f5f5f5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mb-4">
        <label htmlFor={strategicId} className="mb-2 block text-[1rem] font-bold text-[#363636]">
          Strategic Importance
        </label>
        <div className="flex">
          <select
            id={strategicId}
            value={strategicImportanceId}
            onChange={(e) =>
              setStrategicImportanceId(e.target.value ? Number(e.target.value) : "")
            }
            disabled={isPending}
            className="w-full rounded-l-[4px] border border-[#dbdbdb] bg-white px-3 py-2 text-[1rem] text-[#363636] shadow-[inset_0_0.0625em_0.125em_rgba(10,10,10,0.05)] focus:border-[#3273dc] focus:outline-none focus:relative focus:z-10"
          >
            <option value="">click to select..</option>
            {strategicImportances.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setStrategicImportanceId("")}
            aria-label="Clear strategic importance"
            className="flex items-center justify-center rounded-r-[4px] border border-l-0 border-[#dbdbdb] bg-white px-4 text-[#363636] hover:bg-[#f5f5f5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mb-4 flex items-center gap-3">
        <input
          id={hiddenId}
          type="checkbox"
          checked={hidden}
          onChange={(e) => setHidden(e.target.checked)}
          disabled={isPending}
          className="h-4 w-4 rounded border-[#dbdbdb] text-[#3273dc] focus:ring-[#3273dc]"
        />
        <label htmlFor={hiddenId} className="text-[1rem] font-bold text-[#363636]">
          Hide Initiative?
        </label>
      </div>

      <div className="mb-4">
        <p
          id={collectionsLabelId}
          className="mb-2 block text-[1rem] font-bold text-[#363636]"
        >
          Linked Collections
        </p>
        <div className="space-y-3" aria-labelledby={collectionsLabelId}>
          {selectedCollections.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {selectedCollections.map((collection) => (
                <li key={collection.id} className="rounded-md border bg-muted px-2 py-1 text-sm">
                  {collection.name}
                  <button
                    type="button"
                    className="ml-2 text-muted-foreground hover:text-foreground"
                    onClick={() =>
                      setSelectedCollections((current) =>
                        current.filter((item) => item.id !== collection.id),
                      )
                    }
                    aria-label={`Remove ${collection.name}`}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
          <LinkedCollectionPicker
            onSelectAction={(item) => {
              setSelectedCollections((current) =>
                current.some((collection) => collection.id === item.id)
                  ? current
                  : [...current, item],
              )
            }}
          />
        </div>
      </div>
    </div>
  )
}
