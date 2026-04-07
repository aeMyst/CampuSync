import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { getMemberships } from "@/api/user/userApi";
import { getSu } from "@/services/suService";
import { useEffect, useState } from "react";
import api from "@/services/api";

export default function Settings() {
  const [suId, setSuId] = useState<string | null>(null);
  const [suName, setSuName] = useState("Student Union");
  const [primaryEmail, setPrimaryEmail] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getMemberships()
      .then(async (m) => {
        const su = m.suMemberships[0];
        if (!su) return;
        setSuId(su.suId);
        setSuName(su.suName);
        const suData = await getSu(su.suId);
        setPrimaryEmail(suData.primaryEmail ?? "");
        setContactEmail(suData.contactEmail ?? "");
      })
      .catch(() => {});
  }, []);

  // save updated emails
  const handleSave = async () => {
    if (!suId) return;
    setSaving(true);
    try {
      await api.patch(`/su/${suId}/emails`, { primaryEmail, contactEmail });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      // handle error
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-university-accent">
          {suName} Settings
        </h1>
        <p className="mt-2 text-gray-600">
          Manage your student union contact details.
        </p>
      </div>

      <Card className="border-university-accent/15">
        <CardContent>
          <div className="rounded-3xl border-2 border-university-accent/60 bg-university-accent/10 p-6 md:p-8">
            <div className="space-y-6 max-h-[34rem] overflow-y-auto pr-2">
              <div className="rounded-xl bg-university-accent p-5 text-white space-y-3">
                <Label className="text-white">Primary SU Email</Label>
                <Input
                  value={primaryEmail}
                  onChange={(e) => setPrimaryEmail(e.target.value)}
                  placeholder="e.g. uasu@ualberta.ca"
                  className="border-white/70 bg-white text-gray-800 read-only:cursor-default read-only:opacity-100"
                />
              </div>

              <div className="rounded-xl bg-university-accent p-5 text-white space-y-3">
                <Label className="text-white">SU Contact Email</Label>
                <Input
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="e.g. uasu.contact@ualberta.ca"
                  className="border-white/70 bg-white text-gray-800 read-only:cursor-default read-only:opacity-100"
                />
              </div>

              <div className="flex items-center gap-3">
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-university-accent text-white hover:bg-university-accent/90"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
                {saved && (
                  <span className="text-sm text-green-600 font-medium">
                    Saved successfully!
                  </span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
