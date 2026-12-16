"use client"

import { MarkdownContent } from "@/components/content/markdown-content"
import { EntityCardFooter } from "@/components/interactions/entity-card-footer"
import { ProfileAnalyticsPanelClient } from "@/components/profile/profile-analytics-panel-client"
import { SnippetMediaCard } from "@/components/snippets/snippet-media-card"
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
                <SnippetMediaCard
                  key={c.id}
                  title={c.name}
                  href={`/collections?id=${c.id}`}
                  tags={["collection"]}
                  imageSrc="/img/report_placeholder_128x128.png"
                  imageAlt={`${c.name} thumbnail`}
                  excerpt={
                    c.description ? (
                      <>
                        <span className="line-clamp-3 inline">{c.description}</span>{" "}
                        <span className="text-[var(--atlas-home-link)]">read more</span>
                      </>
                    ) : (
                      <span className="text-[var(--atlas-home-link)]">Open to view details.</span>
                    )
                  }
                  footer={
                    <EntityCardFooter
                      entityType="collection"
                      id={c.id}
                      title={c.name}
                      href={`/collections?id=${c.id}`}
                      isStarred={c.isStarred}
                      starCount={c.starCount}
                      features={{ sharingEnabled: features?.sharingEnabled }}
                      profilePanel={
                        <ProfileAnalyticsPanelClient id={c.id} type="collection" />
                      }
                    />
                  }
                />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
