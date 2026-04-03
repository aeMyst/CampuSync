import { AccountSection } from "@/components/student/settings/AccountSection";
import { ProfileSection } from "@/components/student/settings/ProfileSection";
import { SettingsSection } from "@/components/student/settings/SettingsSection";

function StudentSettings() {
  return (
    <div className="w-full max-w-none space-y-8 p-4 pb-12 sm:p-6 lg:p-8">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight text-black">Settings</h1>
        <p className="text-sm text-neutral-600">
          Manage your profile and clubs you lead.
        </p>
      </header>
      <div className="flex flex-col gap-6 sm:gap-8">
        <ProfileSection />
        <AccountSection />
        <SettingsSection title="Clubs you manage">
          <div className="rounded-xl border border-dashed border-university-accent/30 bg-university-accent/[0.04] px-6 py-10 text-center">
            <p className="text-sm font-medium text-neutral-700">
              club links will appear here once connected
            </p>
            <p className="mt-2 text-sm text-neutral-500">
              backend integration
            </p>
          </div>
        </SettingsSection>
      </div>
    </div>
  );
}

export default StudentSettings;
