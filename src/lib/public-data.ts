import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Profile = {
  id: string;
  username: string;
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
  verified: boolean;
};

export type LinkRow = {
  id: string;
  label: string;
  sub: string | null;
  url: string;
  icon: string | null;
  icon_bg: string | null;
  position: number;
  display_style?: "card" | "circle" | "auto" | null;
  copy_on_click?: boolean | null;
  copy_value?: string | null;
};

// Explicit column projections — no `select *`, smaller payloads.
const PROFILE_COLUMNS = "id, username, display_name, bio, avatar_url, verified";
const LINK_COLUMNS =
  "id, label, sub, url, icon, icon_bg, position, display_style, copy_on_click, copy_value";

export const publicProfileQuery = () =>
  queryOptions({
    queryKey: ["public", "profile"] as const,
    staleTime: 5 * 60_000,
    gcTime: 60 * 60_000,
    queryFn: async (): Promise<Profile | null> => {
      const { data, error } = await supabase
        .from("profiles")
        .select(PROFILE_COLUMNS)
        .order("created_at", { ascending: true })
        .limit(1);
      if (error) throw error;
      return ((data?.[0] as Profile | undefined) ?? null) as Profile | null;
    },
  });

export const publicLinksQuery = (userId: string | undefined) =>
  queryOptions({
    queryKey: ["public", "links", userId ?? "none"] as const,
    enabled: !!userId,
    staleTime: 5 * 60_000,
    gcTime: 60 * 60_000,
    queryFn: async (): Promise<LinkRow[]> => {
      const { data, error } = await supabase
        .from("links")
        .select(LINK_COLUMNS)
        .eq("user_id", userId!)
        .eq("is_active", true)
        .order("position");
      if (error) throw error;
      return (data ?? []) as LinkRow[];
    },
  });
