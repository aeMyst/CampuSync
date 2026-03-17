import AdminTopNav from "@/components/admin/AdminTopNav";
import { Outlet } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <AdminTopNav />
      <main className="min-h-0 flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
