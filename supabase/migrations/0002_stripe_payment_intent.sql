-- Webhook stores the Stripe PaymentIntent so refunds/disputes can revoke the right buyer
-- without needing an email on the charge. Run in the Supabase SQL editor after 0001.
alter table public.paid_users add column if not exists stripe_payment_intent text;
create index if not exists paid_users_stripe_payment_intent_idx
  on public.paid_users (stripe_payment_intent);
