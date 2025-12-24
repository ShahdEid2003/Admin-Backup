import React from "react";
import { Sidebar, Menu, MenuItem } from "react-pro-sidebar";
import { NavLink } from "react-router-dom";
import {
  FaBars,
  FaThLarge,
  FaChalkboardTeacher,
  FaBookOpen,
  FaLayerGroup,
  FaBullseye,
  FaRegFileAlt,
  FaVideo,
  FaPenNib,
  FaClipboardCheck,
  FaGamepad,
  FaGraduationCap,
} from "react-icons/fa";

export default function SideBar({ collapsed, setCollapsed }) {
  return (
    <Sidebar
      rtl
      collapsed={collapsed}
      width="280px"
      collapsedWidth="88px"
      backgroundColor="#17B978"
      rootStyles={{ border: "none" }}
    >
      {/* Header + Toggle */}
      <div
        style={{
          padding: "14px 12px",
          display: "flex",
          alignItems: "center",
          gap: 10,
          color: "#fff",
          borderBottom: "1px solid rgba(255,255,255,0.2)",
        }}
      >
        {/* زر الفتح / الإغلاق */}
        <button
          onClick={() => setCollapsed((prev) => !prev)}
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            border: "none",
            background: "rgba(255,255,255,0.18)",
            color: "#fff",
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
          }}
          aria-label="toggle sidebar"
          title="فتح / إغلاق"
        >
          <FaBars />
        </button>

        {!collapsed && (
          <div style={{ lineHeight: 1.1 }}>
            <div style={{ fontWeight: 800 }}>المنصة التعليمية</div>
            <div style={{ fontSize: 12, opacity: 0.9, fontWeight: 600 }}>
              لوحة الإدارة
            </div>
          </div>
        )}

        {!collapsed && (
          <div
            style={{
              marginInlineStart: "auto",
              width: 44,
              height: 44,
              borderRadius: 14,
              background: "rgba(255,255,255,0.18)",
              display: "grid",
              placeItems: "center",
            }}
          >
            <FaGraduationCap />
          </div>
        )}
      </div>

      {/* القائمة */}
      <Menu
        menuItemStyles={{
          button: ({ active }) => ({
            margin: "8px 12px",
            borderRadius: 12,
            color: active ? "#0E6E5D" : "#EFFFFA",
            backgroundColor: active ? "#FFFFFF" : "transparent",
            padding: "10px 12px",
            fontWeight: 700,
            gap: 10,
            transition: "all .15s ease",
            ":hover": {
              backgroundColor: active
                ? "#FFFFFF"
                : "rgba(255,255,255,0.12)",
            },
          }),
          icon: ({ active }) => ({
            color: active ? "#0E6E5D" : "#EFFFFA",
            fontSize: 18,
          }),
        }}
      >
        <MenuItem icon={<FaThLarge />} component={<NavLink to="/admin/home" />}>
          لوحة التحكم
        </MenuItem>

        <MenuItem
          icon={<FaChalkboardTeacher />}
          component={<NavLink to="/admin/grades" />}
        >
          الصفوف
        </MenuItem>

        <MenuItem
          icon={<FaBookOpen />}
          component={<NavLink to="/admin/semesters" />}
        >
          الفصول
        </MenuItem>

        <MenuItem
          icon={<FaLayerGroup />}
          component={<NavLink to="/admin/units" />}
        >
          الوحدات
        </MenuItem>

      
        <MenuItem
          icon={<FaRegFileAlt />}
          component={<NavLink to="/admin/stories" />}
        >
          القصص
        </MenuItem>

        <MenuItem icon={<FaVideo />} component={<NavLink to="/admin/videos" />}>
          الفيديوهات
        </MenuItem>

        <MenuItem
          icon={<FaPenNib />}
          component={<NavLink to="/admin/exercises" />}
        >
          التمارين
        </MenuItem>

        

      </Menu>
    </Sidebar>
  );
}
