-- Preserve only encrypted invitation tokens so authorized staff can recover
-- the active one-time link after approval, refresh, or navigation.
alter table public.invitations
  add column if not exists token_ciphertext text;

notify pgrst, 'reload schema';
