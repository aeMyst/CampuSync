import { AccountSection } from "@/components/student/settings/AccountSection";
import { ProfileSection } from "@/components/student/settings/ProfileSection";

function StudentSettings() {
  return (
    <div className="w-full max-w-none space-y-8 p-4 pb-12 sm:p-6 lg:p-8">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight text-black">Settings</h1>
        <p className="text-sm text-neutral-600">
          Manage your profile and account.
        </p>
      </header>
      <div className="flex flex-col gap-6 sm:gap-8">
        <ProfileSection />
        <AccountSection />
      </div>
    </div>
  );
}

export default StudentSettings;
