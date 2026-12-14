import Link from "next/link";
import { ArrowLeft, Layout, Briefcase, QrCode, BarChart3, Palette, Globe, MessageSquare, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Layout,
    title: "Website Studio",
    description: "A real visual editor with color, typography, layout, and section control. Save drafts, preview instantly, publish with one click.",
  },
  {
    icon: Briefcase,
    title: "Portfolio Studio",
    description: "Showcase projects with images, case studies, categories, and external links. Each project gets its own public page.",
  },
  {
    icon: QrCode,
    title: "Digital Business Cards",
    description: "Generate a mobile-first card with a QR code and vCard download. Share via WhatsApp, email, or NFC.",
  },
  {
    icon: BarChart3,
    title: "Identity Intelligence",
    description: "Real analytics — total views, device breakdown, popular pages, and traffic sources. No fabricated numbers, ever.",
  },
  {
    icon: Palette,
    title: "Curated Templates",
    description: "Twelve art-directed templates for every profession. Apply, customize, publish.",
  },
  {
    icon: Globe,
    title: "Custom Domains",
    description: "Connect your own domain to your identity page. SSL included, DNS verified.",
  },
  {
    icon: MessageSquare,
    title: "Contact Inbox",
    description: "Visitors reach you through a secure contact form. Messages land in your inbox with reply-via-email built in.",
  },
  {
    icon: Shield,
    title: "Privacy & Security",
    description: "Row-level security on every table. Your data is yours. Export or delete it whenever you want.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-[#F8F8F6]">
      <nav className="border-b border-[#EAEAEA] bg-white">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-semibold tracking-tight text-[#171717]">IdentityOS</Link>
          <div className="flex items-center gap-3">
            <Link href="/login"><Button variant="ghost" className="text-sm">Sign in</Button></Link>
            <Link href="/signup"><Button className="bg-[#171717] text-white hover:bg-[#333] text-sm">Get started</Button></Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#777777] hover:text-[#171717] mb-8">
            <ArrowLeft className="w-4 h-4" /> Back to home
          </Link>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-[#171717]">
            Everything in one place
          </h1>
          <p className="text-lg text-[#777777] mt-6 max-w-2xl mx-auto">
            IdentityOS combines the tools you need to build, publish, and understand your digital presence.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div key={f.title} className="bg-white border border-[#EAEAEA] rounded-2xl p-6">
              <div className="w-12 h-12 rounded-xl bg-[#F0ECFF] text-[#7657F6] flex items-center justify-center mb-4">
                <f.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-[#171717]">{f.title}</h3>
              <p className="text-sm text-[#777777] mt-2 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <Link href="/signup">
            <Button className="bg-[#7657F6] hover:bg-[#6344e5] text-white h-12 px-8 text-base">
              Create your identity
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}