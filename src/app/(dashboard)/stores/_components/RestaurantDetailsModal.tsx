"use client";

import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Chip,
  Divider,
  Image,
} from "@heroui/react";
import { Restaurant } from "@/types/restaurants";
import {
  Mail,
  MapPin,
  Calendar,
  CheckCircle2,
  XCircle,
  Building2,
  CreditCard,
  FileText,
  Shield,
  Store,
} from "lucide-react";

interface RestaurantDetailsModalProps {
  restaurant: Restaurant | null;
  isOpen: boolean;
  onClose: () => void;
  onToggleActive: (restaurantId: string, currentIsActive: boolean) => void;
  onOpenKycModal: (restaurant: Restaurant) => void;
}

export default function RestaurantDetailsModal({
  restaurant,
  isOpen,
  onClose,
  onToggleActive,
  onOpenKycModal,
}: RestaurantDetailsModalProps) {
  if (!restaurant) return null;

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getKycStatusColor = (
    status: string | null,
  ): "success" | "warning" | "danger" | "default" => {
    switch (status) {
      case "approved":
        return "success";
      case "pending":
        return "warning";
      case "rejected":
        return "danger";
      default:
        return "default";
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="3xl" scrollBehavior="inside">
      <ModalContent>
        <ModalHeader className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-primary to-orange-600 p-3 rounded-xl">
              <Store className="text-white" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold">{restaurant.name}</h3>
              <p className="text-sm text-subtitle-text font-normal">
                Restaurant Details
              </p>
            </div>
          </div>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-6">
            {/* Images */}
            <div className="grid grid-cols-2 gap-4">
              {restaurant.logo_url && (
                <div>
                  <p className="text-sm text-subtitle-text mb-2">Logo</p>
                  <Image
                    src={restaurant.logo_url}
                    alt="Restaurant logo"
                    className="w-full h-32 object-cover rounded-lg"
                  />
                </div>
              )}
              {restaurant.header_image_url && (
                <div>
                  <p className="text-sm text-subtitle-text mb-2">
                    Header Image
                  </p>
                  <Image
                    src={restaurant.header_image_url}
                    alt="Restaurant header"
                    className="w-full h-32 object-cover rounded-lg"
                  />
                </div>
              )}
            </div>

            {/* Basic Info */}
            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Building2 size={18} className="text-primary" />
                Basic Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 bg-gray-bg rounded-lg">
                  <p className="text-sm text-subtitle-text">Type</p>
                  <p className="font-medium">
                    {restaurant.type || "Restaurant"}
                  </p>
                </div>
                <div className="p-3 bg-gray-bg rounded-lg">
                  <p className="text-sm text-subtitle-text">Phone Number</p>
                  <p className="font-medium">
                    {restaurant.phone_number || "N/A"}
                  </p>
                </div>
                {restaurant.description && (
                  <div className="col-span-2 p-3 bg-gray-bg rounded-lg">
                    <p className="text-sm text-subtitle-text">Description</p>
                    <p className="text-sm">{restaurant.description}</p>
                  </div>
                )}
              </div>
            </div>

            <Divider />

            {/* Location */}
            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <MapPin size={18} className="text-primary" />
                Location
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 bg-gray-bg rounded-lg">
                  <p className="text-sm text-subtitle-text">Address</p>
                  <p className="font-medium">
                    {[restaurant.house_number, restaurant.street]
                      .filter(Boolean)
                      .join(" ") || "N/A"}
                  </p>
                </div>
                <div className="p-3 bg-gray-bg rounded-lg">
                  <p className="text-sm text-subtitle-text">City & State</p>
                  <p className="font-medium">
                    {[restaurant.city, restaurant.state]
                      .filter(Boolean)
                      .join(", ") || "N/A"}
                  </p>
                </div>
                <div className="p-3 bg-gray-bg rounded-lg">
                  <p className="text-sm text-subtitle-text">Country & Postal</p>
                  <p className="font-medium">
                    {[restaurant.country, restaurant.postal_code]
                      .filter(Boolean)
                      .join(" - ") || "N/A"}
                  </p>
                </div>
                {restaurant.latitude && restaurant.longitude && (
                  <div className="p-3 bg-gray-bg rounded-lg">
                    <p className="text-sm text-subtitle-text">Coordinates</p>
                    <p className="text-xs font-mono">
                      {restaurant.latitude.toFixed(6)},{" "}
                      {restaurant.longitude.toFixed(6)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <Divider />

            {/* Owner Info */}
            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Mail size={18} className="text-primary" />
                Owner Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 bg-gray-bg rounded-lg">
                  <p className="text-sm text-subtitle-text">Name</p>
                  <p className="font-medium">
                    {restaurant.owner_name || "N/A"}
                  </p>
                </div>
                <div className="p-3 bg-gray-bg rounded-lg">
                  <p className="text-sm text-subtitle-text">Email</p>
                  <p className="font-medium">
                    {restaurant.owner_email || "N/A"}
                  </p>
                </div>
              </div>
            </div>

            <Divider />

            {/* Status Chips */}
            <div>
              <h4 className="font-semibold mb-3">Status</h4>
              <div className="flex flex-wrap gap-2">
                <Chip
                  color={restaurant.is_active ? "success" : "danger"}
                  variant="flat"
                  startContent={
                    restaurant.is_active ? (
                      <CheckCircle2 size={16} />
                    ) : (
                      <XCircle size={16} />
                    )
                  }>
                  {restaurant.is_active ? "Active" : "Inactive"}
                </Chip>
                <Chip
                  color={getKycStatusColor(restaurant.kyc_status)}
                  variant="flat"
                  startContent={<Shield size={16} />}>
                  KYC: {restaurant.kyc_status || "Not Submitted"}
                </Chip>
                <Chip
                  color={restaurant.onboarding_complete ? "success" : "default"}
                  variant="flat"
                  startContent={
                    restaurant.onboarding_complete ? (
                      <CheckCircle2 size={16} />
                    ) : (
                      <XCircle size={16} />
                    )
                  }>
                  {restaurant.onboarding_complete
                    ? "Onboarded"
                    : "Not Onboarded"}
                </Chip>
                <Chip
                  color={
                    restaurant.paystack_subaccount_isverified
                      ? "success"
                      : "default"
                  }
                  variant="flat"
                  startContent={<CreditCard size={16} />}>
                  {restaurant.paystack_subaccount_isverified
                    ? "Payout Verified"
                    : "Payout Unverified"}
                </Chip>
              </div>
            </div>

            {/* Payout Info */}
            {restaurant.payout_bank_name && (
              <>
                <Divider />
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <CreditCard size={18} className="text-primary" />
                    Payout Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3 bg-gray-bg rounded-lg">
                      <p className="text-sm text-subtitle-text">Bank Name</p>
                      <p className="font-medium">
                        {restaurant.payout_bank_name}
                      </p>
                    </div>
                    <div className="p-3 bg-gray-bg rounded-lg">
                      <p className="text-sm text-subtitle-text">
                        Account Number
                      </p>
                      <p className="font-medium">
                        {restaurant.payout_account_number || "N/A"}
                      </p>
                    </div>
                    <div className="col-span-2 p-3 bg-gray-bg rounded-lg">
                      <p className="text-sm text-subtitle-text">Account Name</p>
                      <p className="font-medium">
                        {restaurant.payout_account_name || "N/A"}
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Dates */}
            <Divider />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex items-start gap-3 p-3 bg-gray-bg rounded-lg">
                <Calendar className="text-primary mt-1" size={20} />
                <div className="flex-1">
                  <p className="text-sm text-subtitle-text">Created</p>
                  <p className="text-sm font-medium">
                    {formatDate(restaurant.created_at)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-bg rounded-lg">
                <Calendar className="text-primary mt-1" size={20} />
                <div className="flex-1">
                  <p className="text-sm text-subtitle-text">Last Updated</p>
                  <p className="text-sm font-medium">
                    {formatDate(restaurant.updated_at)}
                  </p>
                </div>
              </div>
            </div>

            {/* Restaurant ID */}
            <div className="p-3 bg-gray-bg rounded-lg">
              <p className="text-sm text-subtitle-text mb-1">Restaurant ID</p>
              <p className="text-xs font-mono bg-white p-2 rounded border border-gray-border">
                {restaurant.id}
              </p>
            </div>
          </div>
        </ModalBody>
        <ModalFooter className="flex-wrap gap-2">
          <Button
            color="primary"
            variant="flat"
            startContent={<FileText size={16} />}
            onPress={() => {
              onOpenKycModal(restaurant);
              onClose();
            }}>
            View KYC Details
          </Button>
          <Button
            color={restaurant.is_active ? "danger" : "success"}
            variant="flat"
            onPress={() => onToggleActive(restaurant.id, restaurant.is_active)}>
            {restaurant.is_active ? "Deactivate" : "Activate"} Restaurant
          </Button>
          <Button color="primary" onPress={onClose}>
            Close
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
