import AdminTopNav from "@/components/admin/AdminTopNav";
import { Outlet } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <AdminTopNav />
      <Outlet />
    </div>
  );
}
