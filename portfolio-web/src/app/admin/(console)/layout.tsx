import React from "react";
import { redirect } from "next/navigation";
import { getServerAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const newBriefsCount = await prisma.clientBrief.count({
    where: { status: "NEW" },
  });

  return (
    <AdminShell user={session.user} newBriefsCount={newBriefsCount}>
      {children}
    </AdminShell>
  );
}
