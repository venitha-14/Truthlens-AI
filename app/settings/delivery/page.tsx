import { getCurrentUser, getUserPreferences } from "@/lib/database/store";
import { Card, CardContent } from "@/components/ui/card";
import { DeliveryForm } from "./DeliveryForm";

export const dynamic = "force-dynamic";

export default async function DeliverySettingsPage() {
  const user = await getCurrentUser();
  const prefs = await getUserPreferences(user.id);

  return (
    <Card>
      <CardContent className="pt-5">
        <DeliveryForm prefs={prefs} />
      </CardContent>
    </Card>
  );
}
