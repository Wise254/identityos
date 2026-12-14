import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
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

      <div className="max-w-3xl mx-auto px-6 py-24">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#777777] hover:text-[#171717] mb-8">
          <ArrowLeft className="w-4 h-4" /> Back to home
        </Link>
        <h1 className="text-5xl font-bold tracking-tight text-[#171717] mb-8">
          Your identity belongs to you.
        </h1>
        <div className="prose prose-lg text-[#333] space-y-6">
          <p className="text-xl leading-relaxed">
            IdentityOS exists because the tools we use to present ourselves online are fragmented. Your bio lives on one site. Your portfolio on another. Your business card is a PDF. Your resume is a Word file. And your analytics are scattered across services that profit from your data.
          </p>
          <p className="text-xl leading-relaxed">
            We believe it should not be this hard. Every professional deserves a beautiful, fast, and private digital home.
          </p>
          <p className="text-xl leading-relaxed">
            IdentityOS brings together everything you need — identity pages, portfolios, business cards, analytics, contact management — in one calm, premium workspace. You design it. You own it. You publish it under your own domain.
          </p>
          <p className="text-xl leading-relaxed">
            No algorithms. No ads. No hidden tracking. Just a beautiful platform for your professional life.
          </p>
        </div>

        <div className="mt-16 p-8 bg-white border border-[#EAEAEA] rounded-2xl">
          <h2 className="text-2xl font-bold text-[#171717] mb-4">Our principles</h2>
          <ul className="space-y-3 text-[#333]">
            <li>• Your identity belongs to you — always.</li>
            <li>• Design should be simple. Sophisticated. Editorial.</li>
            <li>• Every number in your analytics is real.</li>
            <li>• Privacy is not a feature. It is the foundation.</li>
            <li>• Build for the person, not the platform.</li>
          </ul>
        </div>

        <div className="mt-12 text-center">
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