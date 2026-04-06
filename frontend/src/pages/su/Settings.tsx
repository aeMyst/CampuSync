import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getMemberships } from "@/api/user/userApi";
import { getSu } from "@/services/suService";
import { useEffect, useState } from "react";

export default function Settings() {
  const [suName, setSuName] = useState("Student Union");
  const [primaryEmail, setPrimaryEmail] = useState("");
  const [contactEmail, setContactEmail] = useState("");

  useEffect(() => {
    getMemberships()
      .then(async (m) => {
        const su = m.suMemberships[0];
        if (!su) return;
        setSuName(su.suName);
        const suData = await getSu(su.suId);
        setPrimaryEmail(suData.primaryEmail ?? "Not set");
        setContactEmail(suData.contactEmail ?? "Not set");
      })
      .catch(() => {});
  }, []);

  return (
    <div className="p-4 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-university-accent">
          {suName} Settings
        </h1>
        <p className="mt-2 text-gray-600">
          Review student union contact details and operating preferences for
          club approvals and announcements.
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
                  readOnly
                  className="border-white/70 bg-white text-gray-800 read-only:cursor-default read-only:opacity-100"
                />
              </div>

              <div className="rounded-xl bg-university-accent p-5 text-white space-y-3">
                <Label className="text-white">SU Contact Email</Label>
                <Input
                  value={contactEmail}
                  readOnly
                  className="border-white/70 bg-white text-gray-800 read-only:cursor-default read-only:opacity-100"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
