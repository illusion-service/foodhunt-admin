// User types matching database schema
export interface User {
    id: string;
    email: string;
    first_name: string | null;
    last_name: string | null;
    phone_number: string | null;
    onboarding_complete: boolean;
    created_at: string;
    updated_at: string;
    is_admin: boolean;
    is_paused: boolean | null;
    paused_reason: string | null;
    paused_at: string | null;
    wallets?: { balance: number }[] | { balance: number } | null;
}

// Paginated response type
export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    totalWalletBalance?: number;
    totalActive?: number;
    totalPaused?: number;
    totalAdmins?: number;
}

// Table columns
export type UserTableColumn =
    | "name"
    | "email"
    | "phone_number"
    | "is_admin"
    | "is_paused"
    | "onboarding_complete"
    | "wallet_balance"
    | "created_at"
    | "actions";

// Sort options
export interface SortDescriptor {
    column: string;
    direction: "ascending" | "descending";
}

// Filter options
export interface UserFilters {
    search: string;
    isAdmin: "all" | "admin" | "user";
    isPaused: "all" | "paused" | "active";
}
