import { createFileRoute, redirect } from "@tanstack/react-router";
import { ADMIN_BASE_PATH } from "@/lib/admin-path";

export const Route = createFileRoute("/_authenticated/admin-x01xx/dashboard")({
  beforeLoad: () => {
    throw redirect({ to: ADMIN_BASE_PATH });
  },
});
