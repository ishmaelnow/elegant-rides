import React, { useState } from "react";
import { api } from "@/api";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft, CheckCircle, Loader2 } from "lucide-react";
import { createPageUrl } from "../utils";
import { toast } from "sonner";

import StepIndicator from "../components/onboarding/StepIndicator";
import PersonalInfoStep from "../components/onboarding/PersonalInfoStep";
import VehicleDetailsStep from "../components/onboarding/VehicleDetailsStep";
import DocumentsStep from "../components/onboarding/DocumentsStep";
import PayoutStep from "../components/onboarding/PayoutStep";
import TutorialStep from "../components/onboarding/TutorialStep";

const steps = [
  { id: "personal", label: "Personal Info", component: PersonalInfoStep },
  { id: "vehicle", label: "Vehicle Details", component: VehicleDetailsStep },
  { id: "documents", label: "Documents", component: DocumentsStep },
  { id: "payout", label: "Payout Info", component: PayoutStep },
  { id: "tutorial", label: "How It Works", component: TutorialStep },
];

export default function DriverOnboarding() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.auth.me(),
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const validateStep = () => {
    const newErrors = {};

    if (currentStep === 0) {
      if (!formData.name?.trim()) newErrors.name = "Name is required";
      if (!formData.email?.trim()) newErrors.email = "Email is required";
      else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Invalid email format";
      if (!formData.phone?.trim()) newErrors.phone = "Phone number is required";
      if (!formData.address?.trim()) newErrors.address = "Address is required";
    } else if (currentStep === 1) {
      if (!formData.vehicle_make?.trim()) newErrors.vehicle_make = "Make is required";
      if (!formData.vehicle_model?.trim()) newErrors.vehicle_model = "Model is required";
      if (!formData.vehicle_year) newErrors.vehicle_year = "Year is required";
      if (!formData.vehicle_color?.trim()) newErrors.vehicle_color = "Color is required";
      if (!formData.license_plate?.trim()) newErrors.license_plate = "License plate is required";
      if (!formData.vehicle_type) newErrors.vehicle_type = "Vehicle type is required";
    } else if (currentStep === 2) {
      if (!formData.license) newErrors.license = "Driver's license is required";
      if (!formData.registration) newErrors.registration = "Vehicle registration is required";
      if (!formData.insurance) newErrors.insurance = "Insurance certificate is required";
    } else if (currentStep === 3) {
      if (!formData.account_holder_name?.trim()) newErrors.account_holder_name = "Account holder name is required";
      if (!formData.bank_name?.trim()) newErrors.bank_name = "Bank name is required";
      if (!formData.account_type) newErrors.account_type = "Account type is required";
      if (!formData.routing_number?.trim()) newErrors.routing_number = "Routing number is required";
      else if (!/^\d{9}$/.test(formData.routing_number)) newErrors.routing_number = "Must be 9 digits";
      if (!formData.account_number?.trim()) newErrors.account_number = "Account number is required";
      if (!formData.confirm_account_number?.trim()) newErrors.confirm_account_number = "Please confirm account number";
      else if (formData.account_number !== formData.confirm_account_number) {
        newErrors.confirm_account_number = "Account numbers don't match";
      }
    }
    // Step 4 (tutorial) has no validation

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) {
      if (currentStep < steps.length - 1) {
        setCurrentStep((prev) => prev + 1);
      } else {
        submitOnboarding.mutate();
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const submitOnboarding = useMutation({
    mutationFn: async () => {
      // Update user profile
      await api.auth.updateProfile({ phone: formData.phone });

      // Create driver profile
      await api.drivers.updateProfile({
        fullName: formData.name,
        phone: formData.phone,
        vehicleMake: formData.vehicle_make,
        vehicleModel: formData.vehicle_model,
        vehicleYear: Number(formData.vehicle_year) || null,
        licensePlate: formData.license_plate,
        vehicleType: formData.vehicle_type || "economy",
      });

      toast.success("Onboarding complete! Welcome to RideFlow Driver");
    },
    onSuccess: () => {
      setTimeout(() => {
        navigate(createPageUrl("DriverDashboard"));
      }, 1500);
    },
    onError: () => {
      toast.error("Failed to complete onboarding. Please try again.");
    },
  });

  const CurrentStepComponent = steps[currentStep].component;

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-gray-50 to-blue-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Become a Driver</h1>
          <p className="text-gray-500">Complete your profile to start earning with RideFlow</p>
        </div>

        {/* Progress Indicator */}
        <StepIndicator steps={steps} currentStep={currentStep} />

        {/* Form Content */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-6"
        >
          {currentStep !== 4 && (
            <h2 className="text-xl font-bold text-gray-900 mb-6">{steps[currentStep].label}</h2>
          )}
          <CurrentStepComponent data={formData} onChange={handleChange} errors={errors} />
        </motion.div>

        {/* Navigation Buttons */}
        <div className="flex gap-3">
          {currentStep > 0 && (
            <Button
              variant="outline"
              className="h-12 rounded-xl px-6"
              onClick={handleBack}
              disabled={submitOnboarding.isPending}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          )}
          <Button
            className="flex-1 h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold"
            onClick={handleNext}
            disabled={submitOnboarding.isPending}
          >
            {submitOnboarding.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : currentStep === steps.length - 1 ? (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                Complete Onboarding
              </>
            ) : (
              <>
                Continue
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </div>

        {/* Step info */}
        <p className="text-center text-xs text-gray-400 mt-4">
          Step {currentStep + 1} of {steps.length}
        </p>
      </div>
    </div>
  );
}