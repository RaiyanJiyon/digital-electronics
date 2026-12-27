import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/options";

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login?redirect=/dashboard/admin");
  }

  if (session.user.role !== "admin") {
    redirect("/");
  }

  return children;
}
