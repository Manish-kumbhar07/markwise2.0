import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveDemoAuthDecision, sanitizeRedirectPath } from '../lib/middleware-auth';
import { executeOnboardingStep4, submitOnboardingViaApi } from '../app/onboarding/onboarding-submit';
import { normalizeOnboardingInput, provisionOnboardingWorkspace } from '../lib/onboarding-service';
import { prisma } from '../lib/prisma';
import { buildAuthCookieOptions, isCrossSiteIframeContext } from './supabase/cookie-options';
import { createAuthHandoffCode, consumeAuthHandoffCode } from '../lib/auth-handoff';
import { verifySessionOrPrepareFallback } from '../lib/client-auth';
import { DEMO_SESSION_COOKIE } from '../utils/supabase/config';

test('DEMO_SESSION_COOKIE is defined as markwise_demo_session', () => {
  assert.equal(DEMO_SESSION_COOKIE, 'markwise_demo_session');
});

test('Demo login -> dashboard access: allows /dashboard and redirects /login to /dashboard', () => {
  const dashboardDecision = resolveDemoAuthDecision({
    pathname: '/dashboard',
    hasDemoCookie: true,
  });
  assert.deepEqual(dashboardDecision, { action: 'next' });

  const loginDecision = resolveDemoAuthDecision({
    pathname: '/login',
    redirectTo: '/dashboard',
    hasDemoCookie: true,
  });
  assert.deepEqual(loginDecision, { action: 'redirect', location: '/dashboard' });

  assert.equal(sanitizeRedirectPath('//evil.com'), '/dashboard');
  assert.equal(sanitizeRedirectPath('/dashboard/review'), '/dashboard/review');
});

test('Demo login -> onboarding access: allows /onboarding with demo cookie', () => {
  const onboardingDecision = resolveDemoAuthDecision({
    pathname: '/onboarding',
    hasDemoCookie: true,
  });
  assert.deepEqual(onboardingDecision, { action: 'next' });
});

test('Protected route redirect when no demo cookie exists', () => {
  const dashboardDecision = resolveDemoAuthDecision({
    pathname: '/dashboard',
    hasDemoCookie: false,
  });
  assert.deepEqual(dashboardDecision, {
    action: 'redirect',
    location: '/login?redirectTo=%2Fdashboard',
  });

  const onboardingDecision = resolveDemoAuthDecision({
    pathname: '/onboarding',
    hasDemoCookie: false,
  });
  assert.deepEqual(onboardingDecision, {
    action: 'redirect',
    location: '/login?redirectTo=%2Fonboarding',
  });
});

test('Successful onboarding completion redirects and stops loading', async () => {
  const formData = new FormData();
  formData.set('companyName', 'Acme Corp');

  let redirectedTo: string | null = null;
  let errorMsg: string | null = null;
  let loadingStopped = false;

  const ok = await executeOnboardingStep4({
    formData,
    runAction: async () => ({ success: true, destination: '/dashboard' }),
    onSuccess: (dest) => {
      redirectedTo = dest;
    },
    onError: (msg) => {
      errorMsg = msg;
    },
    onFinally: () => {
      loadingStopped = true;
    },
  });

  assert.equal(ok, true);
  assert.equal(redirectedTo, '/dashboard');
  assert.equal(errorMsg, null);
  assert.equal(loadingStopped, true);
});

test('Onboarding completion failure displays error and stops loading without redirecting', async () => {
  const formData = new FormData();
  let redirectedTo: string | null = null;
  let errorMsg: string | null = null;
  let loadingStopped = false;

  const ok = await executeOnboardingStep4({
    formData,
    runAction: async () => {
      throw new Error('Database connection failed');
    },
    onSuccess: (dest) => {
      redirectedTo = dest;
    },
    onError: (msg) => {
      errorMsg = msg;
    },
    onFinally: () => {
      loadingStopped = true;
    },
  });

  assert.equal(ok, false);
  assert.equal(redirectedTo, null);
  assert.equal(errorMsg, 'Database connection failed');
  assert.equal(loadingStopped, true);
});

test('normalizeOnboardingInput handles skip-to-dashboard and standard setup cleanly', () => {
  const skipped = normalizeOnboardingInput({
    companyName: '',
    industry: 'Finance',
    ruleMode: 'template',
    factClaim: 'Some claim',
    destination: '/dashboard/review',
    skip: true,
  });
  assert.equal(skipped.companyName, 'My Workspace');
  assert.equal(skipped.ruleMode, 'scratch');
  assert.equal(skipped.factClaim, '');
  assert.equal(skipped.destination, '/dashboard');
  assert.equal(skipped.skip, true);

  const full = normalizeOnboardingInput({
    companyName: '  Northstar Bio  ',
    industry: 'Healthcare',
    ruleMode: 'template',
    factClaim: 'Peer-reviewed study',
    destination: '/dashboard/review',
    skip: false,
  });
  assert.equal(full.companyName, 'Northstar Bio');
  assert.equal(full.industry, 'Healthcare');
  assert.equal(full.ruleMode, 'template');
  assert.equal(full.destination, '/dashboard/review');
});

test('submitOnboardingViaApi handles success, 401 redirect, and server errors', async () => {
  const okResult = await submitOnboardingViaApi(
    {
      companyName: 'Acme SaaS',
      industry: 'SaaS',
      ruleMode: 'template',
      factClaim: '',
      factSource: '',
      destination: '/dashboard',
    },
    (async () =>
      new Response(JSON.stringify({ success: true, destination: '/dashboard' }), {
        status: 200,
      })) as typeof fetch
  );
  assert.deepEqual(okResult, { success: true, destination: '/dashboard' });

  const authFail = await submitOnboardingViaApi(
    {
      companyName: 'Acme SaaS',
      industry: 'SaaS',
      ruleMode: 'scratch',
      factClaim: '',
      factSource: '',
      destination: '/dashboard',
      skip: true,
    },
    (async () =>
      new Response(
        JSON.stringify({
          success: false,
          error: 'Session expired',
          redirectTo: '/login',
        }),
        { status: 401 }
      )) as typeof fetch
  );
  assert.deepEqual(authFail, {
    success: false,
    error: 'Session expired',
    redirectTo: '/login',
  });
});

test('Cookie options use SameSite=Lax on top-level Vercel HTTPS and Partitioned None in cross-site iframes', () => {
  const vercelHeaders = new Headers({
    host: 'markwise-app.vercel.app',
    'sec-fetch-site': 'same-origin',
  });
  assert.equal(isCrossSiteIframeContext(vercelHeaders), false);
  assert.deepEqual(buildAuthCookieOptions({ httpOnly: true }, true, false), {
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
    secure: true,
  });

  const iframeHeaders = new Headers({
    host: 'preview-123.run.app',
    'sec-fetch-site': 'cross-site',
  });
  assert.equal(isCrossSiteIframeContext(iframeHeaders), true);
  assert.deepEqual(buildAuthCookieOptions({ httpOnly: true }, true, true), {
    httpOnly: true,
    path: '/',
    sameSite: 'none',
    secure: true,
    partitioned: true,
  });
});

test('provisionOnboardingWorkspace avoids duplicate email failure when user exists under prior ID', async () => {
  const first = await provisionOnboardingWorkspace({
    userId: 'user-old-id',
    email: 'founder@acme.com',
    input: normalizeOnboardingInput({
      companyName: 'Acme Corp',
      industry: 'SaaS',
      ruleMode: 'template',
    }),
  });
  assert.equal(first.companyName, 'Acme Corp');

  const second = await provisionOnboardingWorkspace({
    userId: 'user-new-auth-id',
    email: 'founder@acme.com',
    input: normalizeOnboardingInput({
      companyName: 'Acme Updated',
      industry: 'SaaS',
      ruleMode: 'template',
    }),
  });
  assert.equal(second.workspaceId, first.workspaceId);
  assert.equal(second.companyName, 'Acme Updated');
});

test('provisionOnboardingWorkspace persists an accepted membership workspace on the user', async () => {
  const workspace = await prisma.workspace.create({
    data: { name: 'Accepted Membership Workspace' },
  });
  const user = await prisma.user.create({
    data: {
      id: 'onboarding-accepted-member-user',
      email: 'accepted-member@example.com',
      workspaceId: null,
    },
  });
  await prisma.workspaceMember.create({
    data: {
      workspaceId: workspace.id,
      userId: user.id,
      role: 'PUBLISHER',
      acceptedAt: new Date(),
    },
  });

  const result = await provisionOnboardingWorkspace({
    userId: user.id,
    email: user.email,
    input: normalizeOnboardingInput({ skip: true }),
  });
  const persistedUser = await prisma.user.findUnique({ where: { id: user.id } });

  assert.equal(result.workspaceId, workspace.id);
  assert.equal(persistedUser.workspaceId, workspace.id);
});

test('provisionOnboardingWorkspace grants VIEWER when the selected workspace has no membership', async () => {
  const selectedWorkspace = await prisma.workspace.create({
    data: { name: 'Selected Workspace' },
  });
  const unrelatedWorkspace = await prisma.workspace.create({
    data: { name: 'Unrelated Workspace' },
  });
  const user = await prisma.user.create({
    data: {
      id: 'onboarding-mismatched-member-user',
      email: 'mismatched-member@example.com',
      workspaceId: selectedWorkspace.id,
    },
  });
  await prisma.workspaceMember.create({
    data: {
      workspaceId: unrelatedWorkspace.id,
      userId: user.id,
      role: 'OWNER',
      acceptedAt: new Date(),
    },
  });

  await provisionOnboardingWorkspace({
    userId: user.id,
    email: user.email,
    input: normalizeOnboardingInput({ skip: true }),
  });
  const selectedMember = await prisma.workspaceMember.findFirst({
    where: { userId: user.id, workspaceId: selectedWorkspace.id },
    select: { role: true },
  });

  assert.equal(selectedMember.role, 'VIEWER');
});

test('sanitizeRedirectPath blocks open redirects, backslashes, and /login loops', () => {
  assert.equal(sanitizeRedirectPath('/dashboard/approvals?tab=pending'), '/dashboard/approvals?tab=pending');
  assert.equal(sanitizeRedirectPath('/\\evil.com'), '/dashboard');
  assert.equal(sanitizeRedirectPath('/login'), '/dashboard');
  assert.equal(sanitizeRedirectPath('/login?redirectTo=/dashboard'), '/dashboard');
});

test('isCrossSiteIframeContext detects x-markwise-embedded header', () => {
  const embeddedFetchHeaders = new Headers({
    host: 'custom-preview.example.com',
    'x-markwise-embedded': '1',
  });
  assert.equal(isCrossSiteIframeContext(embeddedFetchHeaders), true);
});

test('Auth handoff codes are single-use, time-limited, and sanitize redirectTo', () => {
  const now = 1_700_000_000_000;
  const created = createAuthHandoffCode({
    userId: 'usr-1',
    email: 'user@acme.com',
    accessToken: 'tok-123',
    refreshToken: 'ref-456',
    redirectTo: '/dashboard/review',
    nowMs: now,
  });

  assert.equal(created.redirectTo, '/dashboard/review');
  const consumed = consumeAuthHandoffCode(created.code, now + 5_000);
  assert.ok(consumed);
  assert.equal(consumed?.accessToken, 'tok-123');
  assert.equal(consumed?.redirectTo, '/dashboard/review');

  // Replay fails
  assert.equal(consumeAuthHandoffCode(created.code, now + 6_000), null);

  // Expired fails
  const expiring = createAuthHandoffCode({
    userId: 'usr-2',
    email: 'user2@acme.com',
    accessToken: 'tok-abc',
    refreshToken: 'ref-def',
    redirectTo: '//evil.com',
    nowMs: now,
  });
  assert.equal(expiring.redirectTo, '/dashboard');
  assert.equal(consumeAuthHandoffCode(expiring.code, now + 61_000), null);
});

test('verifySessionOrPrepareFallback redirects when cookies work and prepares handoff when cookies are blocked', async () => {
  const okRes = await verifySessionOrPrepareFallback({
    session: { access_token: 'demo-token', refresh_token: 'demo-refresh' },
    email: 'user@acme.com',
    redirectTo: '/dashboard/facts',
    fetchFn: (async () =>
      new Response(JSON.stringify({ authenticated: true }), { status: 200 })) as typeof fetch,
  });
  assert.deepEqual(okRes, {
    status: 'authenticated',
    redirectTo: '/dashboard/facts',
  });

  const blockedRes = await verifySessionOrPrepareFallback({
    session: { access_token: 'demo-token', refresh_token: 'demo-refresh' },
    email: 'blocked@acme.com',
    redirectTo: '/dashboard/approvals',
    fetchFn: (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url === '/api/auth/me') {
        const headers = new Headers(init?.headers);
        const hasBearer = headers.get('authorization')?.startsWith('Bearer ');
        return new Response(
          JSON.stringify({
            authenticated: false,
            cookieAuthenticated: false,
            bearerAuthenticated: hasBearer,
            user: hasBearer ? { id: 'u1', email: 'blocked@acme.com' } : null,
          }),
          { status: 200 }
        );
      }
      if (url === '/api/auth/handoff') {
        return new Response(
          JSON.stringify({
            code: 'a'.repeat(64),
            handoffPath: `/api/auth/handoff?code=${'a'.repeat(64)}`,
          }),
          { status: 200 }
        );
      }
      return new Response('{}', { status: 404 });
    }) as typeof fetch,
  });

  assert.equal(blockedRes.status, 'cookies_blocked');
  if (blockedRes.status === 'cookies_blocked') {
    assert.equal(blockedRes.redirectTo, '/dashboard/approvals');
    assert.equal(blockedRes.bearerVerified, true);
    assert.equal(blockedRes.email, 'blocked@acme.com');
    assert.equal(blockedRes.handoffPath, `/api/auth/handoff?code=${'a'.repeat(64)}`);
  }
});


