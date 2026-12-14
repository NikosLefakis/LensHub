import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { displayName } from "@/lib/profile-schema";
import { countUnread } from "@/lib/queries/messages";
import { getOwnProfile } from "@/lib/queries/profile";

// What the navbar needs about the signed-in user: name, avatar and unread count.
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  const noStore = { "Cache-Control": "private, no-store" };
  if (!session) return Response.json({ signedIn: false }, { status: 401, headers: noStore });
  const [profile, unread] = await Promise.all([getOwnProfile(session.user.id), countUnread(session.user.id)]);
  if (!profile) return Response.json({ signedIn: false }, { status: 401, headers: noStore });
  return Response.json({ signedIn: true, name: displayName(profile), avatarKey: profile.avatarKey, unread }, { headers: noStore });
}
