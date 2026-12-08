# Staff invitations setup

The admin portal keeps its existing Prisma-backed staff passwords and sessions. Supabase Auth is used to deliver the invitation and verify the recipient's email; after accepting, the recipient chooses a password used by the existing admin login flow. Role and activation decisions always come from PostgreSQL.

## Environment

Add these values to the server environment (the two public values are also needed by the browser acceptance page):

- NEXT_PUBLIC_SUPABASE_URL: the existing Supabase project URL.
- NEXT_PUBLIC_SUPABASE_ANON_KEY: the project's anon/publishable key.
- SUPABASE_SERVICE_ROLE_KEY: privileged key; server-side only, never prefix it with NEXT_PUBLIC_.
- NEXT_PUBLIC_SITE_URL: exact public origin, for example http://localhost:3000 during local development.

The current local .env only contains database and admin-provisioning keys. Copy the Supabase values from the existing Supabase project; do not use the example placeholders as credentials.

## Supabase Auth dashboard

1. Add <NEXT_PUBLIC_SITE_URL>/auth/accept-invitation and <NEXT_PUBLIC_SITE_URL>/auth/reset-password to Authentication → URL Configuration → Redirect URLs. Add the production origin too.
2. Set the email link / OTP expiry to 3600 seconds so it matches the application's one-hour invitation expiry.
3. Configure custom SMTP before inviting non-project-team addresses. Supabase's default SMTP is limited to project team members.
4. Customize the Invitation email template to identify Gadaa and show the invited name and role. For example:

~~~html
<h2>You've been invited to Gadaa Global Technologies</h2>
<p>Hello {{ .Data.full_name }},</p>
<p>Your assigned portal role is {{ .Data.role }}.</p>
<p><a href="{{ .ConfirmationURL }}">Accept your invitation</a></p>
<p>This invitation link expires in one hour.</p>
~~~

The role shown in email metadata is informational only. The role applied to the account is read from the server-side invitation record.

## Database

Apply the new migration before using Staff Access:

~~~sh
npm run db:deploy
~~~

The migration adds the invitation lifecycle table and an optional Supabase Auth user id to staff profiles. It does not rewrite or remove existing staff sessions or passwords.

