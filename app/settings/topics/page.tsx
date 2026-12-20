import { getCurrentUser, getUserPreferences } from "@/lib/database/store";
import { demoTopics } from "@/data/demoData";
import { Card, CardContent } from "@/components/ui/card";
import { TopicsForm } from "./TopicsForm";

export const dynamic = "force-dynamic";

export default async function TopicsSettingsPage() {
  const user = await getCurrentUser();
  const prefs = await getUserPreferences(user.id);

  return (
    <Card>
      <CardContent className="pt-5">
        <TopicsForm prefs={prefs} allTopics={demoTopics} />
      </CardContent>
    </Card>
  );
}
