import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveDemoAuthDecision, sanitizeRedirectPath } from '../lib/middleware-auth';
import { executeOnboardingStep4 } from '../app/onboarding/onboarding-submit';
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
