import { PageBreadcrumb } from "@/components/layout/page-breadcrumb"

export function AnalyticsPageHeader() {
  return (
    <>
      <PageBreadcrumb items={[{ label: "Analytics" }]} />
      <h1 className="atlas-home-heading mb-6">Analytics</h1>
    </>
  )
}
