import { getAuthOrg } from "@/lib/auth"
import { getSnippetInfo, getNotificationSettings } from "@/lib/dashboard"
import { redirect } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { SnippetBlock } from "@/components/settings/snippet-block"
import { NotificationForm } from "@/components/settings/notification-form"

export default async function SettingsPage() {
  const org = await getAuthOrg()
  if (!org) redirect("/sign-in")

  const snippet = await getSnippetInfo(org.id)
  const notifications = await getNotificationSettings(org.id)

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your tracking, notifications, and team</p>
      </div>

      <Tabs defaultValue="snippet">
        <TabsList>
          <TabsTrigger value="snippet">Tracking Snippet</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="team">Team & Account</TabsTrigger>
        </TabsList>

        <TabsContent value="snippet" className="mt-6">
          <Card>
            <CardContent className="pt-6">
              <SnippetBlock snippetKey={snippet.snippetKey} lastEventAt={snippet.lastEventAt} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <Card>
            <CardContent className="pt-6">
              <NotificationForm settings={notifications} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="team" className="mt-6">
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">
                Team management is handled through Clerk. Use the organization settings to invite members and manage roles.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
