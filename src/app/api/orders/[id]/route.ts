import { NextResponse } from "next/server";
import { currentUser } from "@/lib/accounts";
import { query } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** DELETE /api/orders/[id] -> cancel an open order you own. */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "no session" }, { status: 401 });
  const { id } = await params;

  const rows = await query(
    `UPDATE orders SET status = 'cancelled'
       WHERE id = $1 AND user_id = $2 AND status = 'open'
     RETURNING id`,
    [id, user.id],
  );
  if (rows.length === 0) {
    return NextResponse.json({ error: "not cancellable" }, { status: 404 });
  }
  return NextResponse.json({ cancelled: id });
}
