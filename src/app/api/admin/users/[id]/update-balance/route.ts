import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { amount, note } = body;

        if (typeof amount !== "number" || amount <= 0) {
            return Response.json(
                { error: "Amount must be a positive number" },
                { status: 400 }
            );
        }

        const supabase = await createClient();

        // Fetch the user's wallet
        const { data: wallet, error: fetchError } = await supabase
            .from("wallets")
            .select("id, balance")
            .eq("user_id", id)
            .single();

        if (fetchError || !wallet) {
            return Response.json(
                { error: "Wallet not found for this user" },
                { status: 404 }
            );
        }

        const newBalance = (wallet.balance || 0) + amount;

        // Update the wallet balance
        const { data, error } = await supabase
            .from("wallets")
            .update({ balance: newBalance })
            .eq("id", wallet.id)
            .select()
            .single();

        if (error) {
            return Response.json({ error: error.message }, { status: 500 });
        }

        return Response.json({
            message: `Wallet balance updated successfully. Added ₦${amount.toLocaleString("en-NG", { minimumFractionDigits: 2 })}${note ? ` — ${note}` : ""}`,
            wallet: data,
            previousBalance: wallet.balance,
            newBalance,
        });
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Internal Server Error";
        return Response.json({ error: message }, { status: 500 });
    }
}
