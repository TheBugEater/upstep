import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ appName?: string | string[]; returnTo?: string | string[] }>;
}) {
  const { appName: appNameParam, returnTo } = await searchParams;
  const appName = (Array.isArray(appNameParam) ? appNameParam[0] : appNameParam)?.trim();
  const requestedReturn = (Array.isArray(returnTo) ? returnTo[0] : returnTo) ?? "";
  const isInvitation = /^\/invite\/[A-Za-z0-9-]+$/.test(requestedReturn);
  const isIssue = /^\/dashboard\/projects\/[A-Za-z0-9-]+(\?issue=|\/tasks\/)[A-Za-z0-9-]+$/.test(requestedReturn);
  const isMobile = /^\/mobile\/connect\?challenge=[A-Za-z0-9_-]{43}&state=[A-Za-z0-9_-]{43}$/.test(requestedReturn);
  const callbackUrl = isInvitation || isIssue || isMobile
    ? requestedReturn
    : appName ? `/dashboard?newProject=${encodeURIComponent(appName)}` : "/dashboard";

  const session = await auth();
  if (session?.user?.id && session.user.email) redirect(callbackUrl);

  return <LoginForm appName={appName} callbackUrl={callbackUrl} isInvitation={isInvitation} />;
}
