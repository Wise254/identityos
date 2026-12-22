"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { saveOnboardingProgress, clearOnboardingProgress } from "@/app/actions/onboarding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, ArrowRight, Check, Sparkles, Palette, User } from "lucide-react";

const PROFESSIONS = [
  { value: "developer", label: "Developer" },
  { value: "designer", label: "Designer" },
  { value: "founder", label: "Founder" },
  { value: "freelancer", label: "Freelancer" },
  { value: "student", label: "Student" },
  { value: "photographer", label: "Photographer" },
  { value: "creator", label: "Creator" },
  { value: "consultant", label: "Consultant" },
  { value: "professional", label: "Professional" },
  { value: "other", label: "Other" },
];

const GOALS = [
  { value: "find-clients", label: "Find clients" },
  { value: "get-hired", label: "Get hired" },
  { value: "showcase-work", label: "Showcase work" },
  { value: "build-brand", label: "Build a personal brand" },
  { value: "network", label: "Network" },
  { value: "showcase-achievements", label: "Showcase achievements" },
];

const DESIGN_PREFS = [
  { value: "minimal", label: "Minimal", desc: "Clean, centered, calm" },
  { value: "editorial", label: "Editorial", desc: "Magazine-style with serif type" },
  { value: "creative", label: "Creative", desc: "Expressive and bold" },
  { value: "professional", label: "Professional", desc: "Classic business look" },
  { value: "futuristic", label: "Futuristic", desc: "Modern, dark, high-contrast" },
  { value: "luxury", label: "Luxury", desc: "Refined, spacious, premium" },
];

type Step = "welcome" | "profession" | "details" | "goals" | "design" | "identity";

type InitialState = {
  step?: Step;
  profession?: string;
  fullName?: string;
  username?: string;
  title?: string;
  bio?: string;
  goals?: string[];
  designPreference?: string;
};

type ProfileDefaults = {
  fullName: string;
  profession: string;
  goals: string[];
  designPreference: string;
};

export function OnboardingClient({
  initialState,
  profileDefaults,
}: {
  initialState: InitialState;
  profileDefaults: ProfileDefaults;
}) {
  const [step, setStep] = useState<Step>(initialState.step || "welcome");
  const [profession, setProfession] = useState(initialState.profession || profileDefaults.profession);
  const [fullName, setFullName] = useState(initialState.fullName || profileDefaults.fullName);
  const [username, setUsername] = useState(initialState.username || "");
  const [title, setTitle] = useState(initialState.title || "");
  const [bio, setBio] = useState(initialState.bio || "");
  const [selectedGoals, setSelectedGoals] = useState<string[]>(
    initialState.goals || profileDefaults.goals
  );
  const [designPreference, setDesignPreference] = useState(
    initialState.designPreference || profileDefaults.designPreference
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const router = useRouter();

  const steps: Step[] = ["welcome", "profession", "details", "goals", "design", "identity"];
  const stepIndex = steps.indexOf(step);
  const progress = ((stepIndex + 1) / steps.length) * 100;

  // Save progress whenever step changes (debounced)
  useEffect(() => {
    if (step === "welcome") return; // Don't save on the initial welcome
    const timer = setTimeout(async () => {
      setSaving(true);
      await saveOnboardingProgress({
        step,
        profession,
        fullName,
        username,
        title,
        bio,
        goals: selectedGoals,
        designPreference,
      });
      setSaving(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [step, profession, fullName, username, title, bio, selectedGoals, designPreference]);

  const toggleGoal = (goal: string) => {
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const handleComplete = async () => {
    if (!fullName || !username) {
      setError("Please provide at least a name and username.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("You must be logged in.");

      const cleanUsername = username.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

      const themeMap: Record<string, { accentColor: string; layout: string; font: string; radius: string; bgStyle: string }> = {
        minimal: { accentColor: "#171717", layout: "minimal", font: "sans", radius: "0px", bgStyle: "plain" },
        editorial: { accentColor: "#171717", layout: "editorial", font: "serif", radius: "4px", bgStyle: "paper" },
        creative: { accentColor: "#7657F6", layout: "classic", font: "sans", radius: "24px", bgStyle: "soft" },
        professional: { accentColor: "#7657F6", layout: "classic", font: "sans", radius: "12px", bgStyle: "plain" },
        futuristic: { accentColor: "#16865B", layout: "minimal", font: "mono", radius: "8px", bgStyle: "dark" },
        luxury: { accentColor: "#D99A35", layout: "editorial", font: "serif", radius: "0px", bgStyle: "paper" },
      };
      const theme_config = themeMap[designPreference] || themeMap.professional;

      const { error: identityError } = await supabase.from("identities").insert({
        user_id: user.id,
        username: cleanUsername,
        full_name: fullName,
        professional_title: title,
        bio: bio,
        is_published: false,
        theme_config,
      });

      if (identityError) {
        if (identityError.code === "23505") {
          throw new Error("That username is taken. Try another one.");
        }
        throw identityError;
      }

      await supabase
        .from("profiles")
        .update({
          onboarding_completed: true,
          profession,
          onboarding_goals: selectedGoals,
          design_preference: designPreference,
          full_name: fullName,
        })
        .eq("id", user.id);

      await clearOnboardingProgress();

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-[#EAEAEA] shadow-sm overflow-hidden">
        {step !== "welcome" && (
          <div className="h-1 bg-[#EAEAEA]">
            <div
              className="h-full bg-[#7657F6] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        <div className="p-8 sm:p-12">
          {saving && (
            <div className="absolute top-4 right-4 text-xs text-[#777777]">Saving...</div>
          )}

          {step === "welcome" && (
            <div className="text-center space-y-6">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F0ECFF] text-[#7657F6] flex items-center justify-center">
                <Sparkles className="w-8 h-8" />
              </div>
              <h1 className="text-4xl font-bold tracking-tight text-[#171717]">
                Welcome to IdentityOS
              </h1>
              <p className="text-lg text-[#777777] max-w-md mx-auto">
                Let&apos;s set up your first identity. It takes 60 seconds, and you can customize everything later.
              </p>
              <Button
                onClick={() => setStep("profession")}
                className="bg-[#7657F6] hover:bg-[#6344e5] text-white h-12 px-8 text-base gap-2"
              >
                Get started <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          )}

          {step === "profession" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold text-[#171717]">What do you do?</h2>
                <p className="text-[#777777] mt-2">We&apos;ll tailor your experience based on your profession.</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {PROFESSIONS.map((p) => (
                  <button
                    key={p.value}
                    onClick={() => setProfession(p.value)}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      profession === p.value
                        ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]"
                        : "border-[#EAEAEA] hover:border-[#D0D0D0]"
                    }`}
                  >
                    <span className="text-sm font-medium">{p.label}</span>
                  </button>
                ))}
              </div>
              <div className="flex justify-between pt-4">
                <Button variant="ghost" onClick={() => setStep("welcome")}>
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button
                  onClick={() => setStep("details")}
                  disabled={!profession}
                  className="bg-[#7657F6] hover:bg-[#6344e5] text-white"
                >
                  Continue <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {step === "details" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold text-[#171717]">Tell us about you</h2>
                <p className="text-[#777777] mt-2">These will appear on your public profile.</p>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full name</Label>
                  <Input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Jane Doe"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="username">Username (your public URL)</Label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-[#777777] whitespace-nowrap">identityos.com/</span>
                    <Input
                      id="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="janedoe"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="title">Professional title</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Product Designer"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bio">Short bio (optional)</Label>
                  <textarea
                    id="bio"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full rounded-md border border-[#EAEAEA] bg-[#F8F8F6] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
                    placeholder="I design digital products for mission-driven teams."
                  />
                </div>
              </div>
              <div className="flex justify-between pt-4">
                <Button variant="ghost" onClick={() => setStep("profession")}>
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button
                  onClick={() => setStep("goals")}
                  disabled={!fullName || !username}
                  className="bg-[#7657F6] hover:bg-[#6344e5] text-white"
                >
                  Continue <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {step === "goals" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold text-[#171717]">What are you hoping to do?</h2>
                <p className="text-[#777777] mt-2">Choose all that apply.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {GOALS.map((g) => (
                  <button
                    key={g.value}
                    onClick={() => toggleGoal(g.value)}
                    className={`p-4 rounded-xl border text-left transition-all flex items-center gap-3 ${
                      selectedGoals.includes(g.value)
                        ? "border-[#7657F6] bg-[#F0ECFF]"
                        : "border-[#EAEAEA] hover:border-[#D0D0D0]"
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${
                      selectedGoals.includes(g.value)
                        ? "border-[#7657F6] bg-[#7657F6]"
                        : "border-[#D0D0D0]"
                    }`}>
                      {selectedGoals.includes(g.value) && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <span className="text-sm font-medium">{g.label}</span>
                  </button>
                ))}
              </div>
              <div className="flex justify-between pt-4">
                <Button variant="ghost" onClick={() => setStep("details")}>
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button
                  onClick={() => setStep("design")}
                  className="bg-[#7657F6] hover:bg-[#6344e5] text-white"
                >
                  Continue <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {step === "design" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold text-[#171717]">Pick a vibe</h2>
                <p className="text-[#777777] mt-2">You can change this anytime in the Studio.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DESIGN_PREFS.map((d) => (
                  <button
                    key={d.value}
                    onClick={() => setDesignPreference(d.value)}
                    className={`p-5 rounded-xl border text-left transition-all ${
                      designPreference === d.value
                        ? "border-[#7657F6] bg-[#F0ECFF]"
                        : "border-[#EAEAEA] hover:border-[#D0D0D0]"
                    }`}
                  >
                    <p className="text-base font-semibold text-[#171717]">{d.label}</p>
                    <p className="text-xs text-[#777777] mt-1">{d.desc}</p>
                  </button>
                ))}
              </div>
              <div className="flex justify-between pt-4">
                <Button variant="ghost" onClick={() => setStep("goals")}>
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button
                  onClick={() => setStep("identity")}
                  disabled={!designPreference}
                  className="bg-[#7657F6] hover:bg-[#6344e5] text-white"
                >
                  Continue <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {step === "identity" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold text-[#171717]">Almost there</h2>
                <p className="text-[#777777] mt-2">Here&apos;s what we&apos;ll create for you.</p>
              </div>
              <div className="bg-[#F8F8F6] rounded-2xl p-6 border border-[#EAEAEA] space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <User className="w-4 h-4 text-[#7657F6]" />
                  <span><strong>{fullName}</strong> — {title || "Professional"}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Sparkles className="w-4 h-4 text-[#7657F6]" />
                  <span>Public URL: <strong>identityos.com/{username.toLowerCase().replace(/\s+/g, '-')}</strong></span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Palette className="w-4 h-4 text-[#7657F6]" />
                  <span>Design vibe: <strong>{DESIGN_PREFS.find(d => d.value === designPreference)?.label}</strong></span>
                </div>
              </div>

              {error && (
                <div className="p-3 text-sm text-[#D94B55] bg-[#D94B55]/10 rounded-lg">
                  {error}
                </div>
              )}

              <div className="flex justify-between pt-4">
                <Button variant="ghost" onClick={() => setStep("design")}>
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button
                  onClick={handleComplete}
                  disabled={loading}
                  className="bg-[#7657F6] hover:bg-[#6344e5] text-white"
                >
                  {loading ? "Creating your identity..." : "Create my identity"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}