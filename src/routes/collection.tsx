import { createFileRoute, redirect } from "@tanstack/react-router";

// The collection now lives on the home page; keep old links working.
export const Route = createFileRoute("/collection")({
  beforeLoad: () => {
    throw redirect({ to: "/", hash: "collection" });
  },
});
