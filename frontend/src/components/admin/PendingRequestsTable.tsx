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
    <Card className="flex h-full min-h-0 flex-col overflow-hidden p-0">
      <CardContent className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
        {requests.length === 0 ? (
          <div className="flex min-h-[20rem] flex-1 items-center justify-center text-gray-500">
            No Pending University Requests
          </div>
        ) : (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="grid shrink-0 grid-cols-3 border-b border-admin-accent bg-admin-accent/30 px-4 py-3 text-left text-sm font-semibold text-gray-900">
            <span>University Name</span>
            <span>Email Domain</span>
            <span>Requested Date</span>
          </div>
          <div className="min-h-0 flex-1 overflow-auto">
            <table className="w-full table-fixed">
              <tbody>
                {requests.map((request, index) => (
                  <tr
                    key={index}
                    className="border-b border-gray-200 hover:bg-gray-100 last:border-b-0"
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
        </div>
        )}
      </CardContent>
    </Card>
  );
}
