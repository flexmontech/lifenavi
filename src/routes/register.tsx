import { createFileRoute, redirect } from "@tanstack/react-router";

// The old sign-up address still works and leads to the account page.
export const Route = createFileRoute("/register")({
  beforeLoad: () => {
    throw redirect({ to: "/auth", search: { mode: "signup" } });
  },
});
