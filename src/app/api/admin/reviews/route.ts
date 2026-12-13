import { NextRequest, NextResponse } from "next/server";
import { getVerifiedAdmin } from "@/lib/adminAuthServer";
import { createAdminClient } from "@/lib/supabase/server";



export async function GET(req: NextRequest) {
  try {
    const adminSession = await getVerifiedAdmin(req);
    if (!adminSession.authorized) {
      return NextResponse.json(
        { success: false, error: "Access denied. Admin authorization required." },
        { status: 403 }
      );
    }

    const supabase = createAdminClient();
    const { data: dbReviews, error } = await supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[Admin Reviews GET Error]:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      reviews: (dbReviews || []).map(mapReviewFromDb),
    });
  } catch (err: any) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    console.error("[Admin Reviews GET Exception]:", err);
    return NextResponse.json({ success: false, error: "Internal server error fetching reviews." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const adminSession = await getVerifiedAdmin(req);
    if (!adminSession.authorized || adminSession.role !== "main") {
      return NextResponse.json(
        { success: false, error: "Access denied. Only Main Admin can manage player reviews." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const id = body.id || `REV-${Date.now().toString().slice(-4)}`;

    const row = {
      id,
      player_name: String(body.playerName || body.player_name || "Player").trim(),
      role_or_club: String(body.roleOrClub || body.role_or_club || "Club Player").trim(),
      rating: Math.min(5, Math.max(1, Number(body.rating) || 5)),
      equipment: String(body.equipment || "LOKI Tournament Gear").trim(),
      comment: String(body.comment || "").trim(),
      date: String(body.date || new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })),
      // Preserve purchase verification only when updating an existing
      // customer-submitted review. Admin-created testimonials cannot grant it.
      verified: false,
      is_approved: body.isApproved !== undefined ? Boolean(body.isApproved) : true,
    };

    const supabase = createAdminClient();
    const { data: existingReview } = await supabase
      .from("reviews")
      .select("verified")
      .eq("id", id)
      .maybeSingle();
    row.verified = Boolean(existingReview?.verified);
    const { data: saved, error } = await supabase
      .from("reviews")
      .upsert(row, { onConflict: "id" })
      .select()
      .single();

    if (error) {
      console.error("[Admin Reviews Upsert Error]:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      review: mapReviewFromDb(saved || row),
      message: "Review successfully saved to database.",
    });
  } catch (err: any) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    console.error("[Admin Reviews POST Exception]:", err);
    return NextResponse.json({ success: false, error: "Internal server error saving review." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const adminSession = await getVerifiedAdmin(req);
    if (!adminSession.authorized || adminSession.role !== "main") {
      return NextResponse.json(
        { success: false, error: "Access denied. Only Main Admin can delete reviews." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Missing review ID." }, { status: 400 });
    }

    const supabase = createAdminClient();
    const { error } = await supabase.from("reviews").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Review deleted from database." });
  } catch (err: any) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    console.error("[Admin Reviews DELETE Exception]:", err);
    return NextResponse.json({ success: false, error: "Internal server error deleting review." }, { status: 500 });
  }
}

function mapReviewFromDb(row: any) {
  return {
    id: row.id,
    playerName: row.player_name,
    roleOrClub: row.role_or_club,
    rating: Number(row.rating) || 5,
    equipment: row.equipment,
    comment: row.comment,
    date: row.date,
    verified: Boolean(row.verified),
    isApproved: Boolean(row.is_approved),
  };
}
