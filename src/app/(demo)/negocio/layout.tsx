import type { Metadata } from "next";
import { DashboardLayout } from "@/features/provider-dashboard/dashboard-layout";
export const metadata: Metadata = { title: "Mi negocio · Nidú", robots: { index: false, follow: false } };
export default function BusinessLayout({ children }: { children: React.ReactNode }) { return <DashboardLayout>{children}</DashboardLayout>; }
