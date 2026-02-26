import React, { useState, useEffect } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { motion } from "framer-motion";
import { X, CreditCard, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const CARD_STYLE = {
  style: {
    base: {
      fontSize: "16px",
      color: "#111827",
      fontFamily: "ui-sans-serif, system-ui, sans-serif",
      "::placeholder": { color: "#9ca3af" },
    },
    invalid: { color: "#ef4444" },
  },
};

function CheckoutForm({ amount, description, onSuccess, onClose }) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [cardComplete, setCardComplete] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements || !cardComplete) return;

    setProcessing(true);
    try {
      // Get payment intent from Edge Function
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-payment-intent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ amount, description }),
        }
      );

      const { clientSecret, error: fnError } = await res.json();
      if (fnError) throw new Error(fnError);

      // Confirm card payment
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: { card: elements.getElement(CardElement) },
      });

      if (stripeError) throw new Error(stripeError.message);
      if (paymentIntent.status === "succeeded") {
        onSuccess(paymentIntent);
      }
    } catch (err) {
      toast.error("Payment failed", { description: err.message });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
        <CardElement options={CARD_STYLE} onChange={(e) => setCardComplete(e.complete)} />
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-400">
        <Lock className="w-3.5 h-3.5" />
        <span>Secured by Stripe — your card details are never stored</span>
      </div>

      <div className="flex gap-3">
        <Button type="button" variant="outline" className="flex-1 rounded-xl" onClick={onClose} disabled={processing}>
          Cancel
        </Button>
        <Button
          type="submit"
          className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-700"
          disabled={!cardComplete || processing}
        >
          {processing ? (
            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing…</>
          ) : (
            <><CreditCard className="w-4 h-4 mr-2" /> Pay ${Number(amount).toFixed(2)}</>
          )}
        </Button>
      </div>
    </form>
  );
}

export default function StripePaymentModal({ amount, description, onSuccess, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl p-6"
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Card Payment</h2>
            <p className="text-sm text-gray-500">{description}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="bg-blue-50 rounded-xl px-4 py-3 mb-5 text-center">
          <p className="text-sm text-blue-600 font-medium">Amount to charge</p>
          <p className="text-3xl font-bold text-blue-700">${Number(amount).toFixed(2)}</p>
        </div>

        <Elements stripe={stripePromise}>
          <CheckoutForm
            amount={amount}
            description={description}
            onSuccess={onSuccess}
            onClose={onClose}
          />
        </Elements>
      </motion.div>
    </div>
  );
}
