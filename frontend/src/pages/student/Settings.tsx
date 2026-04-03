import { SettingsSection } from "@/components/student/settings/SettingsSection";

function StudentSettings() {
  return (
    <div className="space-y-4 p-4">
      <h1 className="text-2xl font-semibold text-black">Settings</h1>
      <div className="flex flex-col gap-4">
        <SettingsSection title="Profile">
          <p className="text-sm text-muted-foreground">Placeholder</p>
        </SettingsSection>
        <SettingsSection title="Clubs you manage">
          <p className="text-sm text-muted-foreground">Placeholder</p>
        </SettingsSection>
      </div>
    </div>
  );
}

export default StudentSettings;
