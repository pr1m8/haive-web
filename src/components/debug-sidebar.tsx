"use client";

import * as React from "react";

export function DebugSidebar() {
  return (
    <div className="h-screen bg-background border-r w-[200px]">
      <div className="p-4 border-b">
        <h2 className="font-bold">Debug Menu</h2>
      </div>
      <div className="p-4 space-y-2">
        <h3 className="font-medium mb-2">Direct Links</h3>
        <ul className="space-y-2">
          <li>
            <a
              href="/dashboard"
              className="block p-2 bg-primary text-white rounded mb-1"
            >
              Dashboard
            </a>
          </li>
          <li>
            <a
              href="/community"
              className="block p-2 bg-primary text-white rounded mb-1"
            >
              Community
            </a>
          </li>
          <li>
            <a
              href="/markets"
              className="block p-2 bg-primary text-white rounded mb-1"
            >
              Markets
            </a>
          </li>
          <li>
            <a
              href="/profile"
              className="block p-2 bg-primary text-white rounded mb-1"
            >
              Profile
            </a>
          </li>
        </ul>

        <h3 className="font-medium mt-4 mb-2">Path Info</h3>
        <div className="p-2 bg-muted rounded text-sm overflow-auto">
          <pre id="path-info">Current path will show here when page loads</pre>
        </div>

        <script
          dangerouslySetInnerHTML={{
            __html: `
            document.getElementById('path-info').textContent = 
              'Path: ' + window.location.pathname + 
              '\\nFull URL: ' + window.location.href;
          `,
          }}
        />

        <div className="mt-4">
          <button
            className="p-2 bg-destructive text-white rounded w-full"
            onClick={() => {
              console.log("Testing navigation in console");
              alert("Current path: " + window.location.pathname);
            }}
          >
            Debug Info
          </button>
        </div>
      </div>
    </div>
  );
}
