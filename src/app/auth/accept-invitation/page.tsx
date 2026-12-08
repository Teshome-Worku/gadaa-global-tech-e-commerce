import { AcceptInvitationView } from "@/components/auth/AcceptInvitationView";

export const dynamic = "force-dynamic";

export default async function AcceptInvitationPage({ searchParams }: { searchParams: Promise<{ invitation?: string }> }) {
  const { invitation = "" } = await searchParams;
  return <AcceptInvitationView invitationId={invitation} />;
}

