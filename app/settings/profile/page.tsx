import { getCurrentUser } from "@/lib/database/store";
import { Card, CardContent } from "@/components/ui/card";
import { ProfileForm } from "./ProfileForm";

export const dynamic = "force-dynamic";

export default async function ProfileSettingsPage() {
  const user = await getCurrentUser();

  return (
    <Card>
      <CardContent className="space-y-4 pt-5">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={user.avatar} alt={user.name} className="h-16 w-16 rounded-full object-cover" />
          <div>
            <div className="font-semibold text-navy-900 dark:text-white">{user.name}</div>
            <div className="text-sm text-navy-500 dark:text-navy-400">{user.email}</div>
          </div>
        </div>
        <ProfileForm name={user.name} email={user.email} />
      </CardContent>
    </Card>
  );
}
