"use client"

import { ProfileFullView } from "@/components/profile/profile-full-view"
import { isProfileAnalyticsTypeSupported } from "@/lib/profile/supported-types"

export function ProfileAnalyticsPanelClient({
  id,
  type,
  userProfilesEnabled = true,
}: {
  id: number
  type: string
  userProfilesEnabled?: boolean
}) {
  if (!isProfileAnalyticsTypeSupported(type)) {
    return (
      <p className="text-sm text-muted-foreground">
        Profile analytics are not available for this {type}.
      </p>
    )
  }

  return <ProfileFullView id={id} type={type} userProfilesEnabled={userProfilesEnabled} />
}
