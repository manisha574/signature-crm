import type {
  AccountStatus,
  AccountType,
  AssociateRank,
  OfficeRole,
  Permission,
} from "@/src/config/authorization/authorization";
export type Account = {
  id: string;
  auth_user_id: string;
  username: string | null;
  account_type: AccountType;
  office_role: OfficeRole | null;
  associate_rank: AssociateRank | null;
  account_status: AccountStatus;
  display_name: string | null;
  mobile: string | null;
  referral_id?: string | null;
  created_by_user_id?: string | null;
  created_by_sg_id?: string | null;
};
export type Identity = Account & { permissions: readonly Permission[] };
