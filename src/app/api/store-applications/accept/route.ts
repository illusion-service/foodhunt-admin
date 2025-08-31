import { Resend } from 'resend';
import { v4 as uuidv4 } from 'uuid';

import { createClient } from '@/lib/supabase/server';

// create table public.store_applications (
//   id uuid not null default extensions.uuid_generate_v4 (),
//   created_at timestamp with time zone null default now(),
//   full_name text not null,
//   business_name text not null,
//   email text not null,
//   phone_number text not null,
//   is_registered boolean not null,
//   business_address text not null,
//   cuisine_type text not null,
//   store_description text not null,
//   status public.store_applications_tyoe not null default 'pending'::store_applications_tyoe,
//   signup_code text null,
//   constraint store_applications_pkey primary key (id),
//   constraint store_applications_business_name_key unique (business_name),
//   constraint store_applications_email_key unique (email)
// ) TABLESPACE pg_default;

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  const supabase = await createClient();

  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return Response.json(
      { error: "Missing 'id' query parameter" },
      { status: 400 }
    );
  }

  const { data: application, error: fetchError } = await supabase
    .from("store_applications")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError || !application) {
    return Response.json(
      { error: "Store application not found" },
      { status: 404 }
    );
  }

  const signup_code = uuidv4().split("-")[0];

  const { error } = await supabase
    .from("store_applications")
    .update({ status: "accepted", signup_code })
    .eq("id", id);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  try {
    const { data: emailData, error: emailError } = await resend.emails.send({
      from: "Foodhunt Merchants <noreply@updates.foodhunt.cc>",
      to: [application.email],
      subject: "🎉 Your Store Application Has Been Approved!",
      html: `
        <div style="font-family: Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #FF7916; margin: 0;">Congratulations, ${
              application.full_name || "Store Owner"
            }!</h1>
          </div>
          
          <div style="background-color: #f8f9fa; padding: 25px; border-radius: 10px; margin-bottom: 25px;">
            <h2 style="color: #333; margin-top: 0;">Your store application has been approved! 🎉</h2>
            <p style="color: #666; line-height: 1.6;">
              We're excited to have you join our platform. You can now start setting up your store and begin accepting orders from customers.
            </p>
          </div>

          <div style="background-color: #fff3e0; border: 2px solid #FF7916; padding: 20px; border-radius: 10px; margin-bottom: 25px;">
            <h3 style="color: #FF7916; margin-top: 0;">Your Store Signup Code</h3>
            <div style="background-color: #fff; padding: 15px; border-radius: 5px; text-align: center;">
              <code style="font-size: 20px; font-weight: bold; color: #FF7916; letter-spacing: 2px;">${signup_code}</code>
            </div>
            <p style="color: #666; font-size: 14px; margin-bottom: 0;">
              Use this code to complete your store registration. Keep it safe and don't share it with others.
            </p>
          </div>

          <div style="margin-bottom: 25px;">
            <h3 style="color: #333;">Next Steps:</h3>
            <ol style="color: #666; line-height: 1.8;">
              <li>Download our merchant app or visit our dashboard</li>
              <li>Use your signup code to complete registration</li>
              <li>Set up your store profile and menu</li>
              <li>Configure your payment and delivery settings</li>
              <li>Start accepting orders!</li>
            </ol>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="https://foodhunt.cc/store/create-account?code=${signup_code}" 
               style="background-color: #FF7916; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
              Complete Store Setup
            </a>
          </div>

          <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px;">
            <p style="color: #999; font-size: 14px; text-align: center;">
              Need help? Contact our support team at support@foodhunt.cc
            </p>
          </div>
        </div>
      `,
      text: `
        Congratulations ${application.full_name || "Store Owner"}!

        Your store application (${application.business_name || ""}) has been approved! 🎉

        Your Store Signup Code: ${signup_code}
        
        Next Steps:
        1. Download our merchant app or visit our dashboard
        2. Use your signup code to complete registration
        3. Set up your store profile and menu
        4. Configure your payment and delivery settings
        5. Start accepting orders!

        Complete your store setup: https://foodhunt.cc/merchant/create-account?code=${signup_code}

        Need help? Contact our support team at support@foodhunt.cc
      `,
    });

    if (emailError) {
      console.error("Failed to send email:", emailError);
      return Response.json({
        message: "Application accepted",
        signup_code,
        emailSent: false,
        emailError: emailError.message,
      });
    }

    return Response.json({
      message: "Application accepted and email sent",
      signup_code,
      emailSent: true,
      emailId: emailData?.id,
    });
  } catch (emailError) {
    console.error("Failed to send email:", emailError);
    return Response.json({
      message: "Application accepted",
      signup_code,
      emailSent: false,
      emailError: "Failed to send notification email",
    });
  }
}
