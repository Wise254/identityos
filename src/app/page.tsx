import Link from "next/link";
import { ArrowRight, Sparkles, Layout, Briefcase, QrCode, BarChart3, Palette, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MarketingHomepage() {
  return (
    <div className="min-h-screen bg-[#F8F8F6]">
      {/* Navigation */}
      <nav className="border-b border-[#EAEAEA] bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-semibold tracking-tight text-[#171717]">
            IdentityOS
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#777777]">
            <Link href="/features" className="hover:text-[#171717] transition-colors">Features</Link>
            <Link href="/templates" className="hover:text-[#171717] transition-colors">Templates</Link>
            <Link href="/pricing" className="hover:text-[#171717] transition-colors">Pricing</Link>
            <Link href="/explore" className="hover:text-[#171717] transition-colors">Explore</Link>
          </div>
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

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-24 pb-32 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F0ECFF] text-[#7657F6] text-xs font-semibold mb-8">
          <Sparkles className="w-3 h-3" />
          Your identity. Your world. Your platform.
        </div>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-[#171717] leading-[1.05] max-w-4xl mx-auto">
          Your identity deserves its own space.
        </h1>
        <p className="text-xl text-[#777777] mt-8 max-w-2xl mx-auto leading-relaxed">
          Create a beautiful digital presence that brings your story, work, achievements and personality together. One platform. Infinite possibilities.
        </p>
        <div className="flex items-center justify-center gap-4 mt-12">
          <Link href="/signup">
            <Button className="bg-[#7657F6] hover:bg-[#6344e5] text-white h-12 px-8 text-base gap-2">
              Create your identity <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/explore">
            <Button variant="outline" className="h-12 px-8 text-base">
              Explore identities
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-6xl mx-auto px-6 pb-32">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-[#171717] tracking-tight">
            Everything you need to own your identity
          </h2>
          <p className="text-lg text-[#777777] mt-4 max-w-2xl mx-auto">
            From a single profile page to a complete portfolio and analytics suite.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FeatureCard
            icon={<Layout className="w-6 h-6" />}
            title="Website Studio"
            description="Design your identity page with a visual editor. Customize colors, layouts, and content."
            href="/features"
          />
          <FeatureCard
            icon={<Briefcase className="w-6 h-6" />}
            title="Portfolio"
            description="Showcase your best work with project galleries, case studies, and media."
            href="/features"
          />
          <FeatureCard
            icon={<QrCode className="w-6 h-6" />}
            title="Digital Cards"
            description="Share your identity instantly with QR codes and downloadable vCards."
            href="/features"
          />
          <FeatureCard
            icon={<BarChart3 className="w-6 h-6" />}
            title="Analytics"
            description="Track visits, devices, and engagement with real, unfiltered insights."
            href="/features"
          />
          <FeatureCard
            icon={<Palette className="w-6 h-6" />}
            title="Templates"
            description="Twelve art-directed templates for every profession and personality."
            href="/templates"
          />
          <FeatureCard
            icon={<Globe className="w-6 h-6" />}
            title="Custom Domains"
            description="Use your own domain for the ultimate in professional identity."
            href="/pricing"
          />
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#101114] text-white py-24">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
            Ready to claim your space?
          </h2>
          <p className="text-lg text-white/70 mt-6 max-w-2xl mx-auto">
            Free forever. Upgrade when you&apos;re ready. Join the future of digital identity.
          </p>
          <Link href="/signup">
            <Button className="bg-white text-[#171717] hover:bg-gray-100 h-12 px-8 text-base mt-8 gap-2">
              Create your identity <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#EAEAEA] bg-white">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-sm font-semibold text-[#171717] mb-4">Product</h3>
              <ul className="space-y-2 text-sm text-[#777777]">
                <li><Link href="/features" className="hover:text-[#171717]">Features</Link></li>
                <li><Link href="/templates" className="hover:text-[#171717]">Templates</Link></li>
                <li><Link href="/pricing" className="hover:text-[#171717]">Pricing</Link></li>
                <li><Link href="/explore" className="hover:text-[#171717]">Explore</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#171717] mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-[#777777]">
                <li><Link href="/about" className="hover:text-[#171717]">About</Link></li>
                <li><Link href="/blog" className="hover:text-[#171717]">Blog</Link></li>
                <li><Link href="/contact" className="hover:text-[#171717]">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#171717] mb-4">Legal</h3>
              <ul className="space-y-2 text-sm text-[#777777]">
                <li><span className="cursor-not-allowed">Privacy Policy</span></li>
                <li><span className="cursor-not-allowed">Terms of Service</span></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#171717] mb-4">Account</h3>
              <ul className="space-y-2 text-sm text-[#777777]">
                <li><Link href="/login" className="hover:text-[#171717]">Sign in</Link></li>
                <li><Link href="/signup" className="hover:text-[#171717]">Sign up</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-[#EAEAEA] text-center text-sm text-[#777777]">
            © 2026 IdentityOS. Your identity. Your world. Your platform.
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, href }: { icon: React.ReactNode; title: string; description: string; href: string }) {
  return (
    <Link href={href}>
      <div className="bg-white border border-[#EAEAEA] rounded-2xl p-6 hover:shadow-md transition-shadow h-full">
        <div className="w-12 h-12 rounded-xl bg-[#F0ECFF] text-[#7657F6] flex items-center justify-center mb-4">
          {icon}
        </div>
        <h3 className="text-lg font-semibold text-[#171717]">{title}</h3>
        <p className="text-sm text-[#777777] mt-2 leading-relaxed">{description}</p>
      </div>
    </Link>
  );
}