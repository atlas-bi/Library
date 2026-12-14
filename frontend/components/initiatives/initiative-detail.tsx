"use client"

import { BarChart2, Share, Star } from "lucide-react"
import Link from "next/link"
import { MarkdownContent } from "@/components/content/markdown-content"
import { ProfileAnalyticsPanelClient } from "@/components/profile/profile-analytics-panel-client"
import type { InitiativeDetailDto } from "@/lib/initiatives/types"
import { InitiativeActionRail } from "./initiative-action-rail"

interface InitiativeDetailProps {
  data: InitiativeDetailDto
  canViewOtherUser?: boolean
  canCreateInitiative?: boolean
}

export function InitiativeDetail({
  data,
  canViewOtherUser = true,
  canCreateInitiative = false,
}: InitiativeDetailProps) {
  const {
    id,
    name,
    description,
    operationOwner,
    executiveOwner,
    financialImpact,
    strategicImportance,
    lastUpdatedBy,
    lastModifiedDisplay,
    collections,
    features,
    canViewUserProfiles,
  } = data

  const canViewProfiles =
    canViewOtherUser && canViewUserProfiles !== false && features?.userProfilesEnabled !== false

  return (
    <div className="grid min-w-0 items-start gap-4 py-8 xl:grid-cols-[auto_minmax(0,1fr)] xl:gap-10">
      <InitiativeActionRail
        data={data}
        canCreateInitiative={canCreateInitiative}
        profilePanel={<ProfileAnalyticsPanelClient id={id} type="initiative" />}
      />

      <div className="min-w-0 max-w-5xl">
        <h1 className="mb-6 font-serif text-[3rem] font-bold leading-tight text-[#363636]">
          {name}
        </h1>

        <nav className="mb-8 text-[1rem] text-gray-500">
          <ul className="flex items-center gap-2">
            <li>
              <a href="#details" className="text-[#3273dc] hover:underline">
                Details
              </a>
            </li>
            {collections && collections.length > 0 && (
              <>
                <li className="mx-2 text-[#b5b5b5]">/</li>
                <li>
                  <a href="#collections" className="text-[#3273dc] hover:underline">
                    Linked Collections
                  </a>
                </li>
              </>
            )}
          </ul>
        </nav>

        {description && (
          <div className="mb-8">
            <h2 className="mb-4 font-serif text-[2.5rem] font-semibold text-[#363636]">
              Description
            </h2>
            <MarkdownContent
              content={description}
              className="text-[1rem] leading-relaxed text-[#4a4a4a]"
            />
          </div>
        )}

        <div className="mb-8">
          <h2 id="details" className="mb-4 font-serif text-[2.5rem] font-semibold text-[#363636]">
            Details
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[1rem] text-[#363636]">
              <tbody className="divide-y divide-[#dbdbdb]">
                {operationOwner && (
                  <tr className="hover:bg-[#fafafa]">
                    <td className="py-2 pr-8 font-medium">Operational Owner</td>
                    <td className="py-2">
                      {canViewProfiles ? (
                        <a
                          href={`/users?id=${operationOwner.id}`}
                          className="text-[#3273dc] hover:underline"
                        >
                          {operationOwner.fullName || operationOwner.username}
                        </a>
                      ) : (
                        <>{operationOwner.fullName || operationOwner.username}</>
                      )}
                    </td>
                  </tr>
                )}
                {executiveOwner && (
                  <tr className="hover:bg-[#fafafa]">
                    <td className="py-2 pr-8 font-medium">Executive Owner</td>
                    <td className="py-2">
                      {canViewProfiles ? (
                        <a
                          href={`/users?id=${executiveOwner.id}`}
                          className="text-[#3273dc] hover:underline"
                        >
                          {executiveOwner.fullName || executiveOwner.username}
                        </a>
                      ) : (
                        <>{executiveOwner.fullName || executiveOwner.username}</>
                      )}
                    </td>
                  </tr>
                )}
                {financialImpact && (
                  <tr className="hover:bg-[#fafafa]">
                    <td className="py-2 pr-8 font-medium">Financial Impact</td>
                    <td className="py-2">{financialImpact.name}</td>
                  </tr>
                )}
                {strategicImportance && (
                  <tr className="hover:bg-[#fafafa]">
                    <td className="py-2 pr-8 font-medium">Strategic Importance</td>
                    <td className="py-2">{strategicImportance.name}</td>
                  </tr>
                )}
                {lastUpdatedBy && (
                  <tr className="hover:bg-[#fafafa]">
                    <td className="py-2 pr-8 font-medium">Last Updated By</td>
                    <td className="py-2">
                      {canViewProfiles ? (
                        <a
                          href={`/users?id=${lastUpdatedBy.id}`}
                          className="text-[#3273dc] hover:underline"
                        >
                          {lastUpdatedBy.fullName || lastUpdatedBy.username}
                        </a>
                      ) : (
                        <>{lastUpdatedBy.fullName || lastUpdatedBy.username}</>
                      )}
                    </td>
                  </tr>
                )}
                {lastModifiedDisplay && (
                  <tr className="hover:bg-[#fafafa]">
                    <td className="py-2 pr-8 font-medium">Last Updated</td>
                    <td className="py-2">{lastModifiedDisplay}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {collections && collections.length > 0 && (
          <div>
            <h2
              id="collections"
              className="mb-4 font-serif text-[2.5rem] font-semibold text-[#363636]"
            >
              Linked Collections
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {collections.map((c) => (
                <div
                  key={c.id}
                  className="atlas-home-card flex flex-col overflow-hidden rounded-[8px] border border-[#dbdbdb] bg-white shadow-sm"
                >
                  {/* Card Header */}
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[#dbdbdb]">
                    <Link
                      href={`/collections?id=${c.id}`}
                      className="text-[1rem] font-bold text-[#363636] hover:text-[#3273dc] truncate pr-2"
                    >
                      {c.name}
                    </Link>
                    <div className="flex items-center">
                      <span className="bg-[#f5f5f5] text-[#4a4a4a] px-3 py-[0.15rem] text-[0.7rem] font-semibold tracking-wide uppercase leading-tight rounded">
                        Collection
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 flex-1">
                    <div className="flex flex-row items-stretch gap-4">
                      <div className="shrink-0 flex items-start">
                        <picture>
                          <source srcSet="/img/report_placeholder_128x128.webp" type="image/webp" />
                          <img
                            src="/img/report_placeholder_128x128.png"
                            alt={`${c.name} thumbnail`}
                            className="h-28 w-28 rounded-lg border border-[#dbdbdb] object-cover"
                            loading="lazy"
                          />
                        </picture>
                      </div>
                      <div className="flex flex-col flex-1 min-w-0">
                        <Link
                          href={`/collections?id=${c.id}`}
                          className="text-sm font-medium leading-6 text-[#4a4a4a] hover:text-[#4a4a4a]"
                        >
                          <p>
                            {c.description ? (
                              <>
                                <span className="line-clamp-3 inline">{c.description}</span>{" "}
                                <span className="text-[#3273dc] hover:underline whitespace-nowrap">
                                  read more
                                </span>
                              </>
                            ) : (
                              <span className="text-[#3273dc] hover:underline">
                                Open to view details.
                              </span>
                            )}
                          </p>
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <footer className="flex items-center border-t border-[#dbdbdb] bg-[#fafafa]">
                    <div className="flex items-center justify-center border-r border-[#dbdbdb] px-4 py-2 hover:bg-[#f5f5f5] cursor-pointer text-[#4a4a4a] transition-colors">
                      <button className="flex items-center gap-1.5 text-sm font-medium">
                        <Star
                          className={`h-[1.1rem] w-[1.1rem] ${c.isStarred ? "fill-[#dba71a] text-[#dba71a]" : "text-gray-400"}`}
                        />
                        <span>Star {c.starCount}</span>
                      </button>
                    </div>
                    <div className="flex items-center justify-center gap-4 px-4 py-2 text-[#b5b5b5]">
                      <button className="hover:text-[#4a4a4a] transition-colors">
                        <BarChart2 className="h-4 w-4" />
                      </button>
                      {features?.sharingEnabled !== false && (
                        <button className="hover:text-[#4a4a4a] transition-colors">
                          <Share className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </footer>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
