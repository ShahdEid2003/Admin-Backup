import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/SideBar"; 

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div dir="rtl" style={{ display: "flex", minHeight: "100vh" }}>
      <AdminSidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <main style={{ flex: 1, minWidth: 0 }}>
        <Outlet />
      </main>
    </div>
  );
}
