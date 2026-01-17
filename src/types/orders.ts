// Order status enum matching database
export type OrderStatus =
    | 'pending'
    | 'confirmed'
    | 'preparing'
    | "rejected"
    // | 'ready_for_pickup'
    | 'out_for_delivery'
    | 'delivered'
    | 'cancelled';

// Payment status enum matching database
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

// Payment method enum
export type PaymentMethod = 'card' | "cash" | "payment_link" | "wallet" | 'bank_transfer' | 'cash_on_delivery';

// Order interface matching database schema
export interface Order {
    id: string;
    user_id: string;
    restaurant_id: string;
    delivery_address_id: string;
    status: OrderStatus;
    total_amount: number;
    delivery_fee: number;
    service_charge: number;
    payment_status: PaymentStatus;
    special_instructions: string | null;
    estimated_delivery_time: string | null;
    actual_delivery_time: string | null;
    created_at: string;
    updated_at: string;
    metadata: Record<string, unknown> | null;
    payment_reference: string | null;
    payment_method: PaymentMethod | null;
    reminder_count: number;
    is_peak_hours: boolean;
    courier: CourierInfo | null;
    discount_amount: number;
    promo_code_used: string | null;
    promotion_id: string | null;
    // Joined relations
    user?: OrderUser;
    restaurant?: OrderRestaurant;
    address?: OrderAddress;
}

// Courier info
export interface CourierInfo {
    name?: string;
    phone?: string;
    vehicle?: string;
    tracking_url?: string;
}

// User info for order
export interface OrderUser {
    id: string;
    first_name: string | null;
    last_name: string | null;
    email: string;
    phone_number: string | null;
}

// Restaurant info for order
export interface OrderRestaurant {
    id: string;
    name: string;
    logo_url: string | null;
    phone_number: string | null;
}

// Address info for order
export interface OrderAddress {
    id: string;
    street: string;
    city: string;
    state: string;
    house_number: string | null;
    postal_code: string | null;
    latitude: number | null;
    longitude: number | null;
}

// Order item interface
export interface OrderItem {
    id: string;
    order_id: string;
    menu_item_id: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    special_requests: string | null;
    menu_item?: {
        id: string;
        name: string;
        image_url: string | null;
    };
}

// Filters
export interface OrderFilters {
    search: string;
    status: 'all' | OrderStatus;
    paymentStatus: 'all' | PaymentStatus;
    dateRange: 'all' | 'today' | 'week' | 'month';
}

// Order statistics
export interface OrderStats {
    total: number;
    pending: number;
    confirmed: number;
    preparing: number;
    outForDelivery: number;
    delivered: number;
    cancelled: number;
}

// Status color mapping
export const ORDER_STATUS_COLORS: Record<OrderStatus, "warning" | "primary" | "secondary" | "success" | "danger" | "default"> = {
    pending: "warning",
    confirmed: "primary",
    preparing: "secondary",
    // ready_for_pickup: "primary",
    out_for_delivery: "primary",
    delivered: "success",
    cancelled: "danger",
    rejected: "danger",
};

export const PAYMENT_STATUS_COLORS: Record<PaymentStatus, "warning" | "success" | "danger" | "default"> = {
    pending: "warning",
    completed: "success",
    failed: "danger",
    refunded: "default",
};

// Status labels for display
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
    pending: "Pending",
    confirmed: "Confirmed",
    preparing: "Preparing",
    // ready_for_pickup: "Ready for Pickup",
    out_for_delivery: "Out for Delivery",
    delivered: "Delivered",
    cancelled: "Cancelled",
    rejected: "Rejected",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
    pending: "Pending",
    completed: "Paid",
    failed: "Failed",
    refunded: "Refunded",
};
