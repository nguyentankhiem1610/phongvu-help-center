# Supabase backend setup

## Install the schema

In the Supabase Dashboard for the intended project, open **SQL Editor** and run these files in order:

1. `schema.sql` creates the application tables and constraints.
2. `roles_and_policies.sql` creates profile synchronization triggers, role checks, RPC functions, grants, and row-level security policies. It also backfills `public.users` for existing Auth users.
3. `bootstrap_first_admin.sql` is a one-time bootstrap for `admin@gmail.com` when no active application admin exists.
4. `component_image_storage.sql` creates the public image bucket and limits upload/delete to application admins.
5. `add_component_image_url.sql` adds the image URL column for projects created before the catalog image update. It is safe to run more than once.
6. `add_catalog_image_sources.sql` adds source-page columns for external catalog images. It is safe to run more than once.
7. `seed.sql` adds catalog, laptop, and component data used by the application.
8. `seed_existing_customers.sql` promotes the two technician accounts shown in the project and creates bookings and work orders for the four existing customer profiles.

The Auth Users page only manages sign-in identities. Application roles are stored in `public.users.role`. A newly registered account receives `customer` by default. The first admin must be promoted through the SQL Editor because the `admin_set_user_role` RPC and the application UI correctly require the caller to already be an admin.

After the bootstrap query returns `role = admin`, sign out and sign back in so the app reloads the profile role. Admins can then change other users' roles from **Tài khoản & phân quyền**. That screen prevents self-demotion and the database function prevents demoting the last active admin.

## Data and migration safety

Run `seed.sql` only after the schema, policies, and image migrations exist. It adds catalog data using direct Wikimedia Commons image URLs and saves each file's source page for attribution. The records are sample products and the photos are representative references, not exact product photos for every model. Admins can upload JPEG, PNG, or WebP component photos up to 5 MB from the inventory screen; files go to the `component-images` Storage bucket and the public URL is saved on the component row. Run `seed_existing_customers.sql` after the referenced Auth profiles exist and the service catalog has been seeded. It is repeatable and fails before changing roles if the expected profiles are missing. Do not add credentials, `service_role` keys, or Supabase secret keys to frontend environment variables or seed files.

If the project already has an active admin, do not run the one-time bootstrap script; use the in-app role management page instead. Review the project ref in the Dashboard before executing SQL so the changes land in the intended Supabase project.
