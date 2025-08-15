import React from "react";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
      </div>

      <div className="grid gap-6">
        <div className="card p-6">
          <h2 className="text-xl font-semibold mb-4">Account Settings</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Email Notifications</h3>
                <p className="text-sm text-muted-foreground">
                  Receive email notifications about your account
                </p>
              </div>
              <div className="h-6 w-11 rounded-full bg-primary/20 flex items-center justify-end p-1">
                <div className="h-4 w-4 rounded-full bg-primary"></div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Two-Factor Authentication</h3>
                <p className="text-sm text-muted-foreground">
                  Add an extra layer of security to your account
                </p>
              </div>
              <div className="h-6 w-11 rounded-full bg-muted flex items-center p-1">
                <div className="h-4 w-4 rounded-full bg-muted-foreground"></div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Dark Mode</h3>
                <p className="text-sm text-muted-foreground">
                  Toggle between light and dark mode
                </p>
              </div>
              <div className="h-6 w-11 rounded-full bg-muted flex items-center p-1">
                <div className="h-4 w-4 rounded-full bg-muted-foreground"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-xl font-semibold mb-4">Danger Zone</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-destructive">Delete Account</h3>
              <p className="text-sm text-muted-foreground">
                Permanently delete your account and all data
              </p>
              <button className="btn btn-outline mt-2 text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground">
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
