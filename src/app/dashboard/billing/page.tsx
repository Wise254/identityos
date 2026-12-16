import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Check, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    features: [
      "One identity",
      "Basic templates",
      "Up to 5 portfolio projects",
      "IdentityOS subdomain",
      "One digital business card",
      "Basic analytics",
    ],
  },
  {
    name: "Pro",
    price: "$8",
    period: "per month",
    features: [
      "Multiple identities",
      "Premium templates",
      "Unlimited portfolio projects",
      "Custom domains",
      "Advanced customization",
      "Multiple digital cards",
      "Advanced analytics",
      "No IdentityOS branding",
    ],
    highlighted: true,
  },
  {
    name: "Studio",
    price: "$19",
    period: "per month",
    features: [
      "Everything in Pro",
      "Expanded identity limits",
      "Advanced design controls",
      "Version history",
      "Multiple domains",
      "Advanced analytics",
      "Collaboration features",
      "Priority support",
    ],
  },
];

export default async function BillingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">Billing</h2>
        <p className="text-[#777777] mt-1">Manage your plan and payment history.</p>
      </div>

      {/* Current plan banner */}
      <div className="bg-white rounded-2xl border border-[#EAEAEA] p-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-xs font-semibold text-[#7657F6] uppercase tracking-wider">Current plan</p>
            <h3 className="text-2xl font-bold text-[#171717] mt-1">Free</h3>
            <p className="text-sm text-[#777777] mt-1">
              You are on the free plan. Upgrade anytime for more features.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-[#777777]">Signed in as {user?.email}</span>
          </div>
        </div>
      </div>

      {/* Coming soon notice */}
      <div className="bg-[#F0ECFF] border border-[#7657F6]/20 rounded-2xl p-6">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-[#7657F6] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-base font-semibold text-[#7657F6]">Payment coming soon</h3>
            <p className="text-sm text-[#7657F6]/80 mt-1">
              Stripe billing is being integrated. All features are currently available on the Free plan during our beta. We&apos;ll notify you before charging you anything.
            </p>
          </div>
        </div>
      </div>

      {/* Plan comparison */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`bg-white rounded-2xl p-6 border ${
              plan.highlighted ? "border-[#7657F6] shadow-lg" : "border-[#EAEAEA]"
            }`}
          >
            <h3 className="text-xl font-bold text-[#171717]">{plan.name}</h3>
            <div className="mt-4 mb-6">
              <span className="text-4xl font-bold text-[#171717]">{plan.price}</span>
              <span className="text-sm text-[#777777] ml-2">{plan.period}</span>
            </div>
            <ul className="space-y-2 mb-6">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-sm text-[#333]">
                  <Check className="w-4 h-4 text-[#16865B] shrink-0 mt-0.5" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button
              disabled
              className={`w-full ${
                plan.highlighted
                  ? "bg-[#7657F6] text-white"
                  : "bg-[#171717] text-white"
              } opacity-60 cursor-not-allowed`}
            >
              {plan.name === "Free" ? "Current plan" : "Coming soon"}
            </Button>
          </div>
        ))}
      </div>

      {/* Footer link */}
      <div className="text-center">
        <Link
          href="/pricing"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#7657F6] hover:underline"
        >
          Learn more about plans <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}