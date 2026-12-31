"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Info, Plus, Shield, UserCog, History } from "lucide-react";
import { useCustomers } from "@/components/customers";
import { Button, PageContainer, StatusTag, SurfaceCard } from "@/components/ui";
import { cn, computeAdminUsersSummary } from "@/lib";
import { AdminActivityTab } from "./AdminActivityTab";
import { AdminUserFormModal } from "./AdminUserFormModal";
import { AdminUsersTab } from "./AdminUsersTab";
import { RolesTab } from "./RolesTab";

type AdminPageTab = "users" | "roles" | "activity";

export function AdminUsersPageView() {
  const searchParams = useSearchParams();
  const { adminUsers, adminRoles, activeAdmin, activeAdminRole, canDo } =
    useCustomers();

  const initialTab = searchParams.get("tab") as AdminPageTab | null;
  const [activeTab, setActiveTab] = useState<AdminPageTab>(
    initialTab === "roles" || initialTab === "activity" ? initialTab : "users",
  );
  const [addModalOpen, setAddModalOpen] = useState(false);

  const summary = computeAdminUsersSummary(adminUsers, adminRoles);
  const canCreateUser = canDo("admin-users", "create");

  return (
    <PageContainer className="space-y-6 bg-background">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Admin Users &amp; Roles
            </h1>
            <StatusTag variant="neutral">Frontend Demo RBAC</StatusTag>
          </div>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Manage internal BinRo team members, configurable roles, module
            permissions, and admin activity history.
          </p>
        </div>

        {canCreateUser && activeTab === "users" ? (
          <Button variant="primary" size="md" onClick={() => setAddModalOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Admin User
          </Button>
        ) : null}
      </header>

      {/* Honest Auth/Security Notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-brand-border bg-brand-subtle px-4 py-3 text-xs text-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
        <p>
          <span className="font-semibold">Demonstration Interface Only:</span>{" "}
          You are currently previewing as{" "}
          <span className="font-semibold">{activeAdmin.name}</span> (
          {activeAdminRole?.name ?? "No Role"}). Use the top-right profile menu to
          switch demo users and preview role-aware navigation. Real authentication,
          email invitations, and server-side authorization (Supabase RLS) are{" "}
          <span className="font-medium">not yet implemented</span>.
        </p>
      </div>

      {/* 5 Summary Cards */}
      <section aria-label="Admin users summary" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <SurfaceCard className="bg-surface p-4">
          <p className="text-xs font-medium text-muted-foreground">Total Admin Users</p>
          <p className="mt-2 text-2xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
            {summary.totalUsers}
          </p>
        </SurfaceCard>
        <SurfaceCard className="bg-surface p-4">
          <p className="text-xs font-medium text-muted-foreground">Active Admin Users</p>
          <p className="mt-2 text-2xl font-semibold leading-none tracking-tight text-success tabular-nums">
            {summary.activeUsers}
          </p>
        </SurfaceCard>
        <SurfaceCard className="bg-surface p-4">
          <p className="text-xs font-medium text-muted-foreground">Inactive Admin Users</p>
          <p className="mt-2 text-2xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
            {summary.inactiveUsers}
          </p>
        </SurfaceCard>
        <SurfaceCard className="bg-surface p-4">
          <p className="text-xs font-medium text-muted-foreground">Pending Invitations</p>
          <p className="mt-2 text-2xl font-semibold leading-none tracking-tight text-warning tabular-nums">
            {summary.pendingInvitations}
          </p>
        </SurfaceCard>
        <SurfaceCard className="bg-surface p-4 col-span-2 sm:col-span-1">
          <p className="text-xs font-medium text-muted-foreground">Total Roles</p>
          <p className="mt-2 text-2xl font-semibold leading-none tracking-tight text-brand tabular-nums">
            {summary.totalRoles}
          </p>
        </SurfaceCard>
      </section>

      {/* Tabs */}
      <nav aria-label="Admin access management sections" className="border-b border-border overflow-x-auto">
        <div className="flex min-w-max items-center gap-1">
          {(
            [
              { key: "users", label: "Admin Users", icon: UserCog },
              { key: "roles", label: "Roles & Permissions", icon: Shield },
              { key: "activity", label: "Admin Activity", icon: History },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "relative inline-flex items-center gap-2 whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "text-brand"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {tab.label}
                {isActive ? (
                  <span
                    className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-brand"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </nav>

      {activeTab === "users" ? (
        <AdminUsersTab />
      ) : activeTab === "roles" ? (
        <RolesTab />
      ) : (
        <AdminActivityTab />
      )}

      <AdminUserFormModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
      />
    </PageContainer>
  );
}
