import React, { useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import {
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Users,
  BookOpen,
  BarChart3,
} from "lucide-react";

export default function AdminNav() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const navLinks = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/admin" },
    { icon: BookOpen, label: "Exams", path: "/admin/exams" },
    { icon: BookOpen, label: "Questions", path: "/admin/questions" },
    { icon: Users, label: "Students", path: "/admin/students" },
    { icon: BarChart3, label: "Reports", path: "/admin/reports" },
  ];

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <button
            onClick={() => navigate("/admin")}
            className="flex items-center gap-3 focus:outline-none focus:ring-2 focus:ring-white"
            aria-label="Go to dashboard"
          >
            <img
              src="/logo.jpg"
              alt="ExamPortal Logo"
              className="h-10 w-10 object-contain"
            />
            <span className="text-2xl font-bold hidden sm:inline">
              ExamPortal
            </span>
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 py-2 rounded-lg transition duration-200 focus:outline-none focus:ring-2 focus:ring-white ${
                      isActive
                        ? "bg-blue-700 font-semibold"
                        : "hover:bg-blue-700"
                    }`
                  }
                >
                  <Icon size={18} />
                  <span className="font-medium">{link.label}</span>
                </NavLink>
              );
            })}
          </div>

          {/* User Info + Logout */}
          <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-2 bg-white text-gray-800 rounded-full px-3 py-1">
              <span className="font-medium">{user.name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 focus:outline-none"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ${
            mobileMenuOpen ? "max-h-screen pb-4" : "max-h-0"
          }`}
        >
          <div className="flex flex-col gap-1 mt-2 px-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `w-full flex items-center gap-3 px-4 py-3 text-left rounded-lg transition ${
                      isActive
                        ? "bg-blue-700 font-semibold"
                        : "hover:bg-blue-700"
                    }`
                  }
                >
                  <Icon size={18} />
                  <span className="font-medium">{link.label}</span>
                </NavLink>
              );
            })}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 bg-red-600 hover:bg-red-700 rounded-lg mt-2"
            >
              <LogOut size={18} />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
