import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

const SECRET_KEY = process.env.RESEND_API_KEY || "fallback_secret_key_for_dev";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: targetUserIdParam } = await params;
        const { searchParams } = new URL(request.url);
        const payloadBase64 = searchParams.get("payload");
        const signature = searchParams.get("sig");

        if (!payloadBase64 || !signature) {
            return new NextResponse("Missing payload or signature. Invalid link.", { status: 400 });
        }

        // 1. Verify HMAC signature
        const expectedHmac = crypto.createHmac("sha256", SECRET_KEY);
        expectedHmac.update(payloadBase64);
        const expectedSignature = expectedHmac.digest("base64url");

        if (signature !== expectedSignature) {
            return new NextResponse("Invalid signature. This link may have been tampered with.", { status: 403 });
        }

        // 2. Parse and validate Payload
        const payloadObj = JSON.parse(Buffer.from(payloadBase64, "base64url").toString("utf-8"));

        if (payloadObj.userId !== targetUserIdParam) {
            return new NextResponse("Mismatch in user IDs. Invalid link.", { status: 400 });
        }

        if (Date.now() > payloadObj.expiresAt) {
            return new NextResponse("This confirmation link has expired. Please request a new one.", { status: 403 });
        }

        const amount = payloadObj.amount;
        if (typeof amount !== "number" || amount <= 0) {
            return new NextResponse("Invalid amount in payload.", { status: 400 });
        }

        // 3. Apply the balance update securely
        const supabase = await createClient();

        // Fetch the user's wallet
        const { data: wallet, error: fetchError } = await supabase
            .from("wallets")
            .select("id, balance")
            .eq("user_id", payloadObj.userId)
            .single();

        if (fetchError || !wallet) {
            return new NextResponse("Wallet not found for this user.", { status: 404 });
        }

        const newBalance = (wallet.balance || 0) + amount;

        // Update the wallet balance
        const { error: updateError } = await supabase
            .from("wallets")
            .update({ balance: newBalance })
            .eq("id", wallet.id);

        if (updateError) {
            return new NextResponse("Failed to update wallet balance: " + updateError.message, { status: 500 });
        }

        // 4. Return a success HTML page
        const formattedAmount = `₦${amount.toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
        const dashboardUrl = `${process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin}/users`;

        const html = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Balance Updated</title>
                <style>
                    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background-color: #f9fafb; }
                    .card { background: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); text-align: center; max-width: 400px; width: 100%; border-top: 4px solid #16a34a; }
                    .icon { color: #16a34a; font-size: 48px; margin-bottom: 20px; }
                    h1 { margin: 0 0 10px; color: #111827; font-size: 24px; }
                    p { color: #4b5563; margin-bottom: 24px; line-height: 1.5; }
                    .amount { font-weight: bold; color: #111827; }
                    a.btn { display: inline-block; background-color: #FF7916; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500; transition: background-color 0.2s; }
                    a.btn:hover { background-color: #e66b10; }
                </style>
            </head>
            <body>
                <div class="card">
                    <div class="icon">✓</div>
                    <h1>Balance Updated</h1>
                    <p>Successfully credited <span class="amount">${formattedAmount}</span> to the user's wallet.</p>
                    <a href="${dashboardUrl}" class="btn">Return to Dashboard</a>
                </div>
            </body>
            </html>
        `;

        return new NextResponse(html, {
            headers: { "Content-Type": "text/html" },
        });
    } catch (error) {
        console.error("Balance update confirm error:", error);
        return new NextResponse("Internal Server Error while confirming the update.", { status: 500 });
    }
}
