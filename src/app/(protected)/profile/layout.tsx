import { type Metadata } from "next";
import { Separator } from "@haive/ui"

export const metadata: Metadata = {
  title: "Profile Settings - Staidium AI",
  description: "Manage your Staidium AI account settings and preferences",
};

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-6 py-6 px-6 md:px-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Profile Settings</h1>
        <p className="text-muted-foreground mt-2">
          Manage your account settings and set your preferences.
        </p>
      </div>
      <Separator />
      <div className="mx-auto max-w-5xl">{children}</div>
    </div>
  );
}
