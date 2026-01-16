// Restaurant types matching database schema
export interface Restaurant {
    id: string;
    name: string;
    description: string | null;
    header_image_url: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    logo_url: string | null;
    street: string | null;
    city: string | null;
    state: string | null;
    country: string | null;
    postal_code: string | null;
    latitude: number | null;
    longitude: number | null;
    owner_email: string | null;
    onboarding_complete: boolean | null;
    phone_number: string | null;
    business_hours: Record<string, unknown> | null;
    house_number: string | null;
    type: string | null;
    paystack_subaccount_code: string | null;
    payout_bank_name: string | null;
    payout_account_number: string | null;
    paystack_subaccount_isverified: boolean;
    payout_account_name: string | null;
    owner_name: string | null;
    owner_national_id_url: string | null;
    kyc_agreement_signed: boolean | null;
    kyc_agreement_signed_at: string | null;
    kyc_status: string | null;
    kyc_reviewer_note: string | null;
    kyc_last_reviewed_at: string | null;
    fcm_token: string | null;
}

// Table columns
export type RestaurantTableColumn =
    | "name"
    | "location"
    | "owner_email"
    | "phone_number"
    | "is_active"
    | "kyc_status"
    | "onboarding_complete"
    | "payout_verified"
    | "created_at"
    | "actions";

// Filter options
export interface RestaurantFilters {
    search: string;
    isActive: "all" | "active" | "inactive";
    kycStatus: "all" | "approved" | "pending" | "rejected";
    onboardingComplete: "all" | "complete" | "incomplete";
}

// Re-export PaginatedResponse from users types for consistency
export type { PaginatedResponse } from "./users";

