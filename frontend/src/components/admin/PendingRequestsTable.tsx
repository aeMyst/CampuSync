import { Card, CardContent } from "@/components/ui/card";

export interface PendingRequest {
  universityName: string;
  emailDomain: string;
  requestedDate: string;
}

interface PendingRequestsTableProps {
  requests: PendingRequest[];
}

export default function PendingRequestsTable({ requests }: PendingRequestsTableProps) {
  return (
    <Card className="overflow-hidden p-0">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed">
            <thead>
              <tr className="border-b border-admin-accent bg-[var(--color-light-coral)]">
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                  University Name
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                  Email Domain
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                  Requested Date
                </th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request, index) => (
                <tr
                  key={index}
                  className="hover:bg-gray-100"
                >
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {request.universityName}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {request.emailDomain}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {request.requestedDate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
