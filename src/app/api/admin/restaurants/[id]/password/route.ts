import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

const MIN_PASSWORD_LENGTH = 8;

type PasswordAction = "change" | "reset";

function validatePassword(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`;
  }

  if (!/[A-Z]/.test(password)) {
    return "Password must include at least one uppercase letter";
  }

  if (!/[a-z]/.test(password)) {
    return "Password must include at least one lowercase letter";
  }

  if (!/[0-9]/.test(password)) {
    return "Password must include at least one number";
  }

  return null;
}

function generateTemporaryPassword(length = 12): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const numbers = "23456789";
  const symbols = "!@#$%";
  const all = `${upper}${lower}${numbers}${symbols}`;

  const chars = [
    upper[Math.floor(Math.random() * upper.length)],
    lower[Math.floor(Math.random() * lower.length)],
    numbers[Math.floor(Math.random() * numbers.length)],
    symbols[Math.floor(Math.random() * symbols.length)],
  ];

  for (let i = chars.length; i < length; i++) {
    chars.push(all[Math.floor(Math.random() * all.length)]);
  }

  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join("");
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return Response.json({ error: "Restaurant ID is required" }, { status: 400 });
    }

    const body = await request.json().catch(() => ({}));
    const action = (body.action as PasswordAction | undefined) || "change";

    if (!["change", "reset"].includes(action)) {
      return Response.json(
        { error: "Invalid action. Use 'change' or 'reset'." },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const {
      data: { user: currentUser },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !currentUser) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: currentUserData, error: currentUserError } = await supabase
      .from("users")
      .select("id, is_admin")
      .eq("id", currentUser.id)
      .single();

    if (currentUserError || !currentUserData) {
      return Response.json({ error: "Admin user not found" }, { status: 404 });
    }

    if (!currentUserData.is_admin) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const { data: restaurant, error: restaurantError } = await supabase
      .from("restaurants")
      .select("id, name, owner_id, owner_email")
      .eq("id", id)
      .single();

    if (restaurantError || !restaurant) {
      return Response.json({ error: "Restaurant not found" }, { status: 404 });
    }

    if (!restaurant.owner_id) {
      return Response.json(
        { error: "Restaurant has no owner account" },
        { status: 400 }
      );
    }

    const providedPassword =
      typeof body.password === "string" ? body.password.trim() : "";

    const newPassword =
      action === "reset" && !providedPassword
        ? generateTemporaryPassword()
        : providedPassword;

    if (!newPassword) {
      return Response.json(
        {
          error:
            "Password is required for 'change'. For 'reset', provide a password or let the system generate one.",
        },
        { status: 400 }
      );
    }

    const passwordError = validatePassword(newPassword);

    if (passwordError) {
      return Response.json({ error: passwordError }, { status: 400 });
    }

    const supabaseAdmin = createAdminClient();

    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      restaurant.owner_id,
      { password: newPassword }
    );

    if (updateError) {
      console.error("Failed to update store owner password:", updateError);
      return Response.json(
        { error: "Failed to update password" },
        { status: 500 }
      );
    }

    return Response.json({
      message:
        action === "reset"
          ? "Store owner password reset successfully"
          : "Store owner password changed successfully",
      restaurant: {
        id: restaurant.id,
        name: restaurant.name,
        owner_email: restaurant.owner_email,
      },
      temporaryPassword:
        action === "reset" && !providedPassword ? newPassword : undefined,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return Response.json({ error: message }, { status: 500 });
  }
}
