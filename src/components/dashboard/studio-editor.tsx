"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type StudioIdentity = {
  id: string;
  full_name: string | null;
  username: string;
  professional_title: string | null;
  bio: string | null;
  theme_config: {
    accentColor?: string;
    layout?: string;
    font?: string;
    radius?: string;
    bgStyle?: string;
  } | null;
};

export function StudioEditor({ identity }: { identity: StudioIdentity }) {
  const initialConfig = identity.theme_config || {
    accentColor: "#7657F6",
    layout: "classic",
    font: "sans",
    radius: "12px",
    bgStyle: "plain",
  };

  const [accentColor, setAccentColor] = useState(initialConfig.accentColor || "#7657F6");
  const [layout, setLayout] = useState(initialConfig.layout || "classic");
  const [font, setFont] = useState(initialConfig.font || "sans");
  const [radius, setRadius] = useState(initialConfig.radius || "12px");
  const [bgStyle, setBgStyle] = useState(initialConfig.bgStyle || "plain");
  const [isSaving, setIsSaving] = useState(false);

  const supabase = createClient();

  const handleSave = async () => {
    setIsSaving(true);
    const { error } = await supabase
      .from("identities")
      .update({
        theme_config: { accentColor, layout, font, radius, bgStyle },
      })
      .eq("id", identity.id);

    setIsSaving(false);

    if (error) {
      alert("Error saving: " + error.message);
    } else {
      alert("Theme saved successfully! Check your public page.");
    }
  };

  const isSerif = font === "serif";
  const isMono = font === "mono";
  const fontClass = isSerif ? "font-serif" : isMono ? "font-mono" : "font-sans";
  const isDarkBg = bgStyle === "dark";
  const isPaper = bgStyle === "paper";

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Left Panel - Settings */}
      <div className="w-80 border-r border-[#EAEAEA] bg-white overflow-y-auto p-6 space-y-8">
        <div>
          <h3 className="text-sm font-semibold text-[#171717] uppercase tracking-wider mb-4">
            Design
          </h3>

          <div className="space-y-6">
            {/* Layout Picker */}
            <div className="space-y-3">
              <Label>Page Layout</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setLayout("classic")}
                  className={`p-3 border rounded-lg text-center text-sm font-medium transition-all ${
                    layout === "classic"
                      ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]"
                      : "border-[#EAEAEA] text-[#777777]"
                  }`}
                >
                  Classic
                </button>
                <button
                  onClick={() => setLayout("minimal")}
                  className={`p-3 border rounded-lg text-center text-sm font-medium transition-all ${
                    layout === "minimal"
                      ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]"
                      : "border-[#EAEAEA] text-[#777777]"
                  }`}
                >
                  Minimal
                </button>
              </div>
            </div>

            {/* Typography */}
            <div className="space-y-3">
              <Label>Typography</Label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: "sans", label: "Sans" },
                  { value: "serif", label: "Serif" },
                  { value: "mono", label: "Mono" },
                ].map((f) => (
                  <button
                    key={f.value}
                    onClick={() => setFont(f.value)}
                    className={`p-2 border rounded-lg text-center text-xs font-medium transition-all ${
                      font === f.value
                        ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]"
                        : "border-[#EAEAEA] text-[#777777]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Background style */}
            <div className="space-y-3">
              <Label>Background</Label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: "plain", label: "Plain" },
                  { value: "paper", label: "Paper" },
                  { value: "soft", label: "Soft" },
                  { value: "dark", label: "Dark" },
                ].map((b) => (
                  <button
                    key={b.value}
                    onClick={() => setBgStyle(b.value)}
                    className={`p-2 border rounded-lg text-center text-xs font-medium transition-all ${
                      bgStyle === b.value
                        ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]"
                        : "border-[#EAEAEA] text-[#777777]"
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Corner radius */}
            <div className="space-y-3">
              <Label>Corner Style</Label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: "0px", label: "Sharp" },
                  { value: "8px", label: "Soft" },
                  { value: "24px", label: "Round" },
                ].map((r) => (
                  <button
                    key={r.value}
                    onClick={() => setRadius(r.value)}
                    className={`p-2 border rounded-lg text-center text-xs font-medium transition-all ${
                      radius === r.value
                        ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]"
                        : "border-[#EAEAEA] text-[#777777]"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Picker */}
            <div className="space-y-3">
              <Label>Accent Color</Label>
              <div className="flex flex-wrap gap-2">
                {["#7657F6", "#101114", "#16865B", "#D94B55", "#D99A35"].map((color) => (
                  <button
                    key={color}
                    onClick={() => setAccentColor(color)}
                    className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${
                      accentColor === color ? "border-[#171717] scale-110" : "border-transparent"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#EAEAEA]">
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full bg-[#171717] hover:bg-[#333] text-white"
          >
            {isSaving ? "Saving..." : "Save Theme"}
          </Button>
        </div>
      </div>

      {/* Center Panel - Live Preview */}
      <div
        className={`flex-1 flex items-center justify-center p-8 overflow-y-auto ${
          isDarkBg
            ? "bg-[#0A0A0C]"
            : isPaper
            ? "bg-[#E8E2D8]"
            : "bg-[#F8F8F6]"
        }`}
      >
        <div
          className={`w-full max-w-2xl overflow-hidden shadow-xl ${
            isDarkBg
              ? "bg-[#191A20] text-[#F8F8F6]"
              : "bg-white border border-[#EAEAEA]"
          } ${fontClass}`}
          style={{ borderRadius: radius }}
        >
          {/* Mock Header */}
          <div
            className={`h-32 relative ${
              isDarkBg ? "bg-[#101114]" : isPaper ? "bg-[#D8D0C4]" : "bg-gray-100"
            }`}
          >
            <div
              className="absolute -bottom-12 left-8 w-24 h-24 rounded-full border-4 border-white bg-white shadow-sm flex items-center justify-center text-3xl font-bold"
              style={{ color: accentColor }}
            >
              {identity.full_name?.charAt(0)}
            </div>
          </div>
          <div className="pt-16 px-8 pb-8">
            <h1
              className={`font-bold mb-1 ${
                isDarkBg ? "text-[#F8F8F6]" : "text-[#171717]"
              } ${
                layout === "classic"
                  ? "text-3xl"
                  : "text-2xl tracking-tight text-center"
              }`}
            >
              {identity.full_name}
            </h1>
            <p
              className={`font-medium mb-6 ${
                isDarkBg ? "text-[#999]" : "text-[#777777]"
              } ${layout === "minimal" ? "text-center" : ""}`}
            >
              {identity.professional_title}
            </p>

            <div
              className={`border-t pt-6 mt-6 ${
                isDarkBg ? "border-[#333]" : "border-[#EAEAEA]"
              } ${layout === "minimal" ? "text-center" : ""}`}
            >
              <h3
                className="text-xs font-bold uppercase tracking-widest mb-2"
                style={{ color: accentColor }}
              >
                About
              </h3>
              <p
                className={`text-sm leading-relaxed ${
                  isDarkBg ? "text-[#CCC]" : "text-[#444]"
                }`}
              >
                {identity.bio || "This is where your bio will appear."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}