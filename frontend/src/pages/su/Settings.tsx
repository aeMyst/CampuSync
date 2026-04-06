import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Settings() {
  return (
    <div className="p-4 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-university-accent">
          Student Union Settings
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
                  value="campusync@su.com"
                  readOnly
                  className="border-white/70 bg-white text-gray-800 read-only:cursor-default read-only:opacity-100"
                />
              </div>

              <div className="rounded-xl bg-university-accent p-5 text-white space-y-3">
                <Label className="text-white">SU Contact Email</Label>
                <Input
                  value="campusync.contact@su.com"
                  readOnly
                  className="border-white/70 bg-white text-gray-800 read-only:cursor-default read-only:opacity-100"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-university-accent/25 bg-white p-5 space-y-3">
                  <div>
                    <h2 className="text-lg font-semibold text-university-accent">
                      Approval Workflow
                    </h2>
                    <p className="text-sm text-gray-500">
                      Default review handling for club approvals.
                    </p>
                  </div>
                  <div className="space-y-3 text-sm text-gray-700">
                    <div className="flex items-center justify-between rounded-lg bg-university-accent/5 px-4 py-3">
                      <span className="font-medium">
                        Default reviewer group
                      </span>
                      <span className="text-university-accent">
                        Student Union Executives
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-university-accent/5 px-4 py-3">
                      <span className="font-medium">Review target</span>
                      <span className="text-university-accent">
                        3 business days
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-university-accent/5 px-4 py-3">
                      <span className="font-medium">Escalation window</span>
                      <span className="text-university-accent">48 hours</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-university-accent/25 bg-white p-5 space-y-3">
                  <div>
                    <h2 className="text-lg font-semibold text-university-accent">
                      Announcement Defaults
                    </h2>
                    <p className="text-sm text-gray-500">
                      Shared communication defaults for SU announcements.
                    </p>
                  </div>
                  <div className="space-y-3 text-sm text-gray-700">
                    <div className="flex items-center justify-between rounded-lg bg-university-accent/5 px-4 py-3">
                      <span className="font-medium">Default audience</span>
                      <span className="text-university-accent">
                        All Students
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-university-accent/5 px-4 py-3">
                      <span className="font-medium">Minimum lead time</span>
                      <span className="text-university-accent">24 hours</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-university-accent/5 px-4 py-3">
                      <span className="font-medium">Default visibility</span>
                      <span className="text-university-accent">
                        Campus-wide
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-university-accent/25 bg-white p-5 space-y-3">
                <div>
                  <h2 className="text-lg font-semibold text-university-accent">
                    Public Contact Information
                  </h2>
                  <p className="text-sm text-gray-500">
                    Information shown to students when they need support from
                    the SU.
                  </p>
                </div>
                <div className="grid gap-3 md:grid-cols-3 text-sm text-gray-700">
                  <div className="rounded-lg bg-university-accent/5 px-4 py-3">
                    <p className="font-medium text-gray-900">Office Location</p>
                    <p className="mt-1 text-university-accent">MacHall 210</p>
                  </div>
                  <div className="rounded-lg bg-university-accent/5 px-4 py-3">
                    <p className="font-medium text-gray-900">Office Hours</p>
                    <p className="mt-1 text-university-accent">
                      Mon-Fri, 9 AM - 4 PM
                    </p>
                  </div>
                  <div className="rounded-lg bg-university-accent/5 px-4 py-3">
                    <p className="font-medium text-gray-900">
                      Response Expectation
                    </p>
                    <p className="mt-1 text-university-accent">
                      Within 2 business days
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
