import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { payout_id } = await req.json();

        if (!payout_id) {
            return NextResponse.json(
                { success: false, error: "Payout ID is required" },
                { status: 400 }
            );
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseServiceRoleKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        if (!supabaseUrl || !supabaseServiceRoleKey) {
            console.error("Missing Supabase configuration");
            return NextResponse.json(
                { success: false, error: "Server configuration error" },
                { status: 500 }
            );
        }

        const response = await fetch(`${supabaseUrl}/functions/v1/retry-payout`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${supabaseServiceRoleKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ payout_id }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            return NextResponse.json(
                { success: false, error: data.error || data.message || "Retry failed" },
                { status: response.status === 200 ? 400 : response.status }
            );
        }

        return NextResponse.json({ success: true, data });
    } catch (error) {
        console.error("Error in retry payout API:", error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : "Internal server error" },
            { status: 500 }
        );
    }
}
