import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ContactPage() {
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

      <div className="max-w-2xl mx-auto px-6 py-24">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#777777] hover:text-[#171717] mb-8">
          <ArrowLeft className="w-4 h-4" /> Back to home
        </Link>
        <h1 className="text-5xl font-bold tracking-tight text-[#171717] mb-6">
          Get in touch
        </h1>
        <p className="text-lg text-[#777777] mb-12">
          Questions, feedback, or partnership inquiries — we read every message.
        </p>

        <div className="bg-white p-8 rounded-2xl border border-[#EAEAEA]">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#F0ECFF] text-[#7657F6] flex items-center justify-center shrink-0">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#171717]">Email us</h3>
              <p className="text-sm text-[#777777] mt-1">
                For general inquiries, support, or anything else:
              </p>
              <a
                href="mailto:hello@identityos.com"
                className="text-[#7657F6] font-medium mt-2 inline-block hover:underline"
              >
                hello@identityos.com
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-white p-8 rounded-2xl border border-[#EAEAEA]">
          <h3 className="text-lg font-semibold text-[#171717] mb-2">Find us elsewhere</h3>
          <p className="text-sm text-[#777777]">
            Coming soon: Twitter, LinkedIn, and a community forum.
          </p>
        </div>
      </div>
    </div>
  );
}