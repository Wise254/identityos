import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TEMPLATES, TEMPLATE_CATEGORIES } from "@/lib/templates";

export default function TemplatesPage() {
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
            12 templates. One platform.
          </h1>
          <p className="text-lg text-[#777777] mt-6 max-w-2xl mx-auto">
            Every template is art-directed for a different profession and personality. Choose, customize, publish.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {TEMPLATE_CATEGORIES.map((cat) => (
            <span
              key={cat}
              className="px-4 py-1.5 rounded-full text-xs font-semibold bg-white border border-[#EAEAEA] text-[#777777]"
            >
              {cat}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {TEMPLATES.map((template) => (
            <div
              key={template.id}
              className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* Preview */}
              <div
                className="h-40 p-4 flex flex-col justify-end"
                style={{ backgroundColor: template.preview.bg }}
              >
                <div
                  className="w-10 h-10 rounded-full mb-2"
                  style={{ backgroundColor: template.preview.accent }}
                />
                <div
                  className="h-2 w-24 rounded mb-1"
                  style={{ backgroundColor: template.preview.fg, opacity: 0.8 }}
                />
                <div
                  className="h-1.5 w-16 rounded"
                  style={{ backgroundColor: template.preview.fg, opacity: 0.4 }}
                />
              </div>
              {/* Info */}
              <div className="p-5">
                <p className="text-[10px] font-semibold text-[#7657F6] uppercase tracking-wider">
                  {template.category}
                </p>
                <h3 className="text-lg font-semibold text-[#171717] mt-1">
                  {template.name}
                </h3>
                <p className="text-sm text-[#777777] mt-2 leading-relaxed">
                  {template.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <Link href="/signup">
            <Button className="bg-[#7657F6] hover:bg-[#6344e5] text-white h-12 px-8 text-base gap-2">
              Create your identity <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}