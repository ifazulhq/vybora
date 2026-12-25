"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/features/auth/actions";
import {
  createChannelSchema,
  createCommunitySchema,
  updateRoleSchema,
} from "./schemas";

export async function createCommunityAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = createCommunitySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    visibility: formData.get("visibility") ?? "public",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Check your community details.",
    };
  }

  const supabase = await createClient();
  if (!supabase) return { status: "error", message: "Supabase not configured." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Sign in to create a community." };

  const { data: community, error } = await supabase
    .from("communities")
    .insert({
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description,
      visibility: parsed.data.visibility,
      owner_id: user.id,
    })
    .select("id, slug")
    .single();

  if (error) {
    if (error.code === "23505") {
      return { status: "error", message: "That community slug is already taken." };
    }
    return { status: "error", message: error.message };
  }

  // Bootstrap owner membership and default channels
  await supabase.from("community_memberships").insert({
    community_id: community.id,
    user_id: user.id,
    role: "owner",
  });

  await supabase.from("community_channels").insert([
    {
      community_id: community.id,
      name: "general",
      type: "text",
      description: "General community chat",
      position: 0,
    },
    {
      community_id: community.id,
      name: "watch-lounge",
      type: "watch",
      description: "Watch room channel (Phase 4)",
      position: 1,
    },
    {
      community_id: community.id,
      name: "voice-deck",
      type: "voice",
      description: "Voice lounge channel (Phase 6)",
      position: 2,
    },
  ]);

  revalidatePath("/communities");
  redirect(`/communities/${community.slug}`);
}

export async function joinCommunityAction(formData: FormData): Promise<void> {
  const communityId = String(formData.get("communityId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  if (!communityId) return;

  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from("community_memberships").insert({
    community_id: communityId,
    user_id: user.id,
    role: "member",
  });

  revalidatePath("/communities");
  if (slug) revalidatePath(`/communities/${slug}`);
}

export async function leaveCommunityAction(formData: FormData): Promise<void> {
  const communityId = String(formData.get("communityId") ?? "");
  if (!communityId) return;

  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("community_memberships")
    .delete()
    .eq("community_id", communityId)
    .eq("user_id", user.id);

  revalidatePath("/communities");
  redirect("/communities");
}

export async function createChannelAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = createChannelSchema.safeParse({
    communityId: formData.get("communityId"),
    name: formData.get("name"),
    type: formData.get("type") ?? "text",
    description: formData.get("description") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid channel details.",
    };
  }

  const supabase = await createClient();
  if (!supabase) return { status: "error", message: "Supabase not configured." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Sign in first." };

  const { data: allowed } = await supabase.rpc("has_community_role", {
    p_community_id: parsed.data.communityId,
    p_user_id: user.id,
    p_roles: ["owner", "admin", "moderator"],
  });

  if (!allowed) {
    return { status: "error", message: "Only staff can create channels." };
  }

  const { error } = await supabase.from("community_channels").insert({
    community_id: parsed.data.communityId,
    name: parsed.data.name,
    type: parsed.data.type,
    description: parsed.data.description,
    position: 10,
  });

  if (error) {
    if (error.code === "23505") {
      return { status: "error", message: "A channel with that name already exists." };
    }
    return { status: "error", message: error.message };
  }

  const slug = String(formData.get("slug") ?? "");
  if (slug) revalidatePath(`/communities/${slug}`);
  return { status: "success", message: `Channel #${parsed.data.name} created.` };
}

export async function updateMemberRoleAction(formData: FormData): Promise<void> {
  const parsed = updateRoleSchema.safeParse({
    communityId: formData.get("communityId"),
    userId: formData.get("userId"),
    role: formData.get("role"),
  });
  if (!parsed.success) return;

  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: allowed } = await supabase.rpc("has_community_role", {
    p_community_id: parsed.data.communityId,
    p_user_id: user.id,
    p_roles: ["owner", "admin"],
  });
  if (!allowed) return;

  await supabase
    .from("community_memberships")
    .update({ role: parsed.data.role })
    .eq("community_id", parsed.data.communityId)
    .eq("user_id", parsed.data.userId)
    .neq("role", "owner");

  const slug = String(formData.get("slug") ?? "");
  if (slug) revalidatePath(`/communities/${slug}`);
}
