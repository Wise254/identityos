import Link from "next/link";
import { Check, ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Everything you need to launch your digital identity.",
    features: [
      "One identity",
      "Basic templates",
      "Up to 5 portfolio projects",
      "IdentityOS subdomain",
      "One digital business card",
      "Basic analytics",
    ],
    cta: "Start free",
    href: "/signup",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$8",
    period: "per month",
    description: "For professionals who want full control.",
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
    cta: "Upgrade to Pro",
    href: "/signup",
    highlighted: true,
  },
  {
    name: "Studio",
    price: "$19",
    period: "per month",
    description: "For agencies, studios, and power users.",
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
    cta: "Upgrade to Studio",
    href: "/signup",
    highlighted: false,
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#F8F8F6]">
      <nav className="border-b border-[#EAEAEA] bg-white">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-semibold tracking-tight text-[#171717]">IdentityOS</Link>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" className="text-sm">Sign in</Button>
            </Link>
            <Link href="/signup">
              <Button className="bg-[#171717] text-white hover:bg-[#333] text-sm">Get started</Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#777777] hover:text-[#171717] mb-8">
            <ArrowLeft className="w-4 h-4" /> Back to home
          </Link>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-[#171717]">
            Simple, honest pricing
          </h1>
          <p className="text-lg text-[#777777] mt-6 max-w-2xl mx-auto">
            Start free forever. Upgrade when you need more identities, custom domains, and advanced features.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative bg-white rounded-3xl p-8 border ${
                plan.highlighted ? "border-[#7657F6] shadow-xl" : "border-[#EAEAEA]"
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#7657F6] text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Most popular
                </div>
              )}
              <h2 className="text-2xl font-bold text-[#171717]">{plan.name}</h2>
              <p className="text-sm text-[#777777] mt-2">{plan.description}</p>
              <div className="mt-6 mb-8">
                <span className="text-5xl font-bold text-[#171717]">{plan.price}</span>
                <span className="text-[#777777] ml-2">{plan.period}</span>
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm text-[#333]">
                    <Check className="w-4 h-4 text-[#16865B] shrink-0 mt-0.5" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link href={plan.href}>
                <Button
                  className={`w-full h-11 ${
                    plan.highlighted
                      ? "bg-[#7657F6] text-white hover:bg-[#6344e5]"
                      : "bg-[#171717] text-white hover:bg-[#333]"
                  }`}
                >
                  {plan.cta}
                </Button>
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center text-sm text-[#777777]">
          <p>All plans include SSL, 99.9% uptime, and GDPR-compliant data handling.</p>
          <p className="mt-2">Prices in USD. Cancel anytime. No hidden fees.</p>
        </div>
      </div>
    </div>
  );
}