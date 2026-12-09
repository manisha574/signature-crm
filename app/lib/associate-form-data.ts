export type AssociateRankOption = { value: string; label: string };
export type AssociateSponsor = { name: string; id: string; rank?: string | null };

export const mockAssociateRanks: AssociateRankOption[] = [
  { value: "PA", label: "PA – Property Advisor" },
  { value: "SPA", label: "SPA – Senior Property Advisor" },
  { value: "TM", label: "TM – Team Manager" },
  { value: "AGM", label: "AGM – Assistant General Manager" },
  { value: "BM", label: "BM – Branch Manager" },
  { value: "RBM", label: "RBM – Regional Branch Manager" },
  { value: "ZBM", label: "ZBM – Zonal Branch Manager" },
  { value: "EBP", label: "EBP – Executive Business Partner" },
  { value: "CBP", label: "CBP – Chief Business Partner" },
  { value: "IN_OFFICE_ASSOCIATE", label: "In-Office Associate" },
];
export const mockAssociateProjects = ["Eco Vista", "Signature Greens", "Lake View"];
