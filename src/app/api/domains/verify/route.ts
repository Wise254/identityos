import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { promises as dns } from "dns";

export async function POST(request: NextRequest) {
  try {
    const { domainId } = await request.json();

    if (!domainId) {
      return NextResponse.json({ error: "Missing domainId" }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Fetch the domain record (verify ownership)
    const { data: domainRecord, error: fetchError } = await supabase
      .from("domains")
      .select("*")
      .eq("id", domainId)
      .eq("user_id", user.id)
      .single();

    if (fetchError || !domainRecord) {
      return NextResponse.json({ error: "Domain not found" }, { status: 404 });
    }

    // Perform DNS TXT lookup
    const expectedValue = `identityos-verify=${domainRecord.verification_token}`;

    let txtRecords: string[][] = [];
    try {
      txtRecords = await dns.resolveTxt(`_identityos-verify.${domainRecord.domain}`);
    } catch (dnsError) {
      // DNS lookup failed — the record doesn't exist yet
      return NextResponse.json({
        verified: false,
        message:
          "TXT record not found. Make sure you've added the DNS record and waited a few minutes for propagation.",
      });
    }

    // Flatten the TXT records (they come as arrays of strings)
    const allValues = txtRecords.flat();

    const found = allValues.some((val) => val === expectedValue || val.includes(expectedValue));

    if (found) {
      await supabase
        .from("domains")
        .update({
          verified: true,
          verified_at: new Date().toISOString(),
          status: "verified",
        })
        .eq("id", domainId);

      return NextResponse.json({ verified: true });
    }

    return NextResponse.json({
      verified: false,
      message: `Expected TXT record value "${expectedValue}" not found in DNS response.`,
    });
  } catch (err) {
    console.error("Domain verify error:", err);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}