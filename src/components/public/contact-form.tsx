"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitContact } from "@/app/actions/contact";
import { trackEvent } from "@/lib/track";

export function ContactForm({ identityId }: { identityId: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    // Client-side pre-check (matches server schema)
    const clientErrors: string[] = [];
    if (name.trim().length < 3) clientErrors.push("Name must be at least 3 characters");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) clientErrors.push("Please enter a valid email address");
    if (message.trim().length < 10) clientErrors.push("Message must be at least 10 characters");

    if (clientErrors.length > 0) {
      setErrorMessage(clientErrors.join(" • "));
      setStatus("error");
      return;
    }

    setStatus("loading");

    const result = await submitContact({
      identityId,
      senderName: name,
      senderEmail: email,
      message,
      honeypot,
    });

    if (result.success) {
      setStatus("success");
      setName("");
      setEmail("");
      setMessage("");
      // Track the submission as an analytics event
      trackEvent({
        identityId,
        eventType: "contact_submission",
        path: window.location.pathname,
      });
    } else {
      setErrorMessage(result.error || "Something went wrong.");
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="bg-[#16865B]/10 border border-[#16865B]/20 p-6 rounded-xl text-center">
        <h3 className="text-[#16865B] font-semibold mb-1">Message sent!</h3>
        <p className="text-sm text-[#16865B]/80">
          Thank you for reaching out. I&apos;ll get back to you soon.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {status === "error" && (
        <div className="p-3 text-sm text-[#D94B55] bg-[#D94B55]/10 rounded-lg">
          {errorMessage}
        </div>
      )}

      {/* Honeypot field — hidden from humans, catches bots */}
      <div style={{ position: "absolute", left: "-9999px" }} aria-hidden="true">
        <label htmlFor="website">Leave this empty</label>
        <input
          id="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="senderName">Your Name</Label>
          <Input
            id="senderName"
            required
            minLength={2}
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            className="bg-[#F8F8F6] border-transparent focus:bg-white"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="senderEmail">Your Email</Label>
          <Input
            id="senderEmail"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="john@example.com"
            className="bg-[#F8F8F6] border-transparent focus:bg-white"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="senderMessage">Message</Label>
        <textarea
          id="senderMessage"
          required
          minLength={10}
          maxLength={2000}
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-md border-transparent bg-[#F8F8F6] px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7657F6] focus:ring-offset-2"
          placeholder="Hi, I'd love to work with you..."
        />
      </div>

      <Button
        type="submit"
        disabled={status === "loading"}
        className="w-full bg-[#7657F6] text-white hover:bg-[#6344e5]"
      >
        {status === "loading" ? "Sending..." : "Send Message"}
      </Button>
    </form>
  );
}