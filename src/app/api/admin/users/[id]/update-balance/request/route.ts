import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";
import { Resend } from "resend";
import crypto from "crypto";

const resend = new Resend(process.env.RESEND_API_KEY);
const SECRET_KEY = process.env.RESEND_API_KEY || "fallback_secret_key_for_dev"; // Reusing the resend key as a secret for the HMAC

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: targetUserId } = await params;
        const body = await request.json();
        const { amount, note, action } = body;

        if (typeof amount !== "number" || amount <= 0) {
            return Response.json(
                { error: "Amount must be a positive number" },
                { status: 400 }
            );
        }

        if (action !== "credit" && action !== "debit") {
            return Response.json(
                { error: "Action must be either 'credit' or 'debit'" },
                { status: 400 }
            );
        }

        const supabase = await createClient();

        // Optional: fetch admin details here if needed. 
        // For now, the user requested to HARDCODE the admin email.
        const targetAdminEmail = process.env.ADMIN_EMAIL || "herviek2001@gmail.com";

        // Also fetch the target user to show their name in the email
        const { data: targetUser } = await supabase
            .from("users")
            .select("first_name, last_name, email")
            .eq("id", targetUserId)
            .single();

        const userName = targetUser?.first_name
            ? `${targetUser.first_name} ${targetUser.last_name || ""}`.trim()
            : targetUser?.email || "Unknown User";

        // Create the payload
        const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes from now
        const reference = `MANUAL_ADJ_${crypto.randomUUID()}`;
        const payloadObj = {
            userId: targetUserId,
            amount,
            action,
            reference,
            note: note || "Manual Balance Update",
            expiresAt,
        };
        const payloadBase64 = Buffer.from(JSON.stringify(payloadObj)).toString("base64url");

        // Create HMAC signature
        const hmac = crypto.createHmac("sha256", SECRET_KEY);
        hmac.update(payloadBase64);
        const signature = hmac.digest("base64url");

        // Build the confirmation link
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
        const confirmUrl = `${baseUrl}/api/admin/users/${targetUserId}/update-balance/confirm?payload=${payloadBase64}&sig=${signature}`;

        // Format amount for the email
        const formattedAmount = `₦${amount.toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
        const actionText = action === "credit" ? "Credit" : "Debit";
        const prefixedAmount = action === "credit" ? `+${formattedAmount}` : `-${formattedAmount}`;
        const amountColor = action === "credit" ? "#16a34a" : "#dc2626";


        // Send the email
        await resend.emails.send({
            from: "FoodHunt Admin <noreply@updates.foodhunt.cc>",
            to: [targetAdminEmail],
            subject: "Action Required: Confirm Wallet Balance Update",
            html: `
            <div style="font-family: Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #FF7916; margin: 0;">FoodHunt Admin</h1>
                </div>
                <div style="background-color: #f8f9fa; padding: 25px; border-radius: 10px; margin-bottom: 25px;">
                <h3 style="margin-top: 0; color: #333;">Confirm Balance Update</h3>
                <p style="color: #555;">An admin has requested to update a user's wallet balance.</p>
                <ul style="color: #555; padding-left: 20px;">
                    <li><strong>User:</strong> ${userName} (${targetUserId})</li>
                    <li><strong>Action:</strong> ${actionText}</li>
                    <li><strong>Amount:</strong> <span style="color: ${amountColor}; font-weight: bold;">${prefixedAmount}</span></li>
                    <li><strong>Note:</strong> ${payloadObj.note}</li>
                </ul>
                
                <div style="text-align: center; margin-top: 30px; margin-bottom: 20px;">
                    <a href="${confirmUrl}" style="background-color: #FF7916; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                    Confirm & Apply Update
                    </a>
                </div>
                
                <p style="color: #888; font-size: 13px; text-align: center;">
                    This link expires in 15 minutes. If you did not request this, please ignore this email.
                </p>
                </div>
            </div>
            `,
        });

        return Response.json({
            message: "Confirmation email sent successfully. Please check your inbox.",
        });
    } catch (error) {
        console.error("Balance update request error:", error);
        return Response.json(
            { error: error instanceof Error ? error.message : "Internal Server Error" },
            { status: 500 }
        );
    }
}
