import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getAttachmentForUser } from "@/lib/queries/messages";
import { getFile } from "@/lib/storage";

// Only the two people in a conversation can download its files. Always sent as an attachment, never rendered.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return new Response("Unauthorized", { status: 401 });
  const attachment = await getAttachmentForUser((await params).id, session.user.id);
  if (!attachment || attachment.kind !== "file") return new Response("Not found", { status: 404 });
  const file = await getFile(attachment.storageKey).catch(() => null);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(file.body, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(attachment.fileName)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
      ...(file.length ? { "Content-Length": String(file.length) } : {}),
    },
  });
}
