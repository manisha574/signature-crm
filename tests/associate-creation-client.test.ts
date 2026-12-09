import { afterEach, describe, expect, it, vi } from "vitest";
import { createAssociateRegistration, createInOfficeAssociateRegistration, type CreateAssociateRegistrationInput } from "@/app/lib/api";
import { buildAssociateRegistrationDetails, validateAndSubmitAssociateForm, type AssociateFormValues } from "@/app/lib/associate-form-validation";

const formValues: AssociateFormValues = {
  fullName: "Applicant Name", mobile: "9876543210", email: "applicant@example.test", rank: "IN_OFFICE_ASSOCIATE",
  dateOfBirth: "1990-01-01", gender: "Female", maritalStatus: "Single", profession: "Business", parentName: "Parent Name",
  address: "10 Example Road", city: "Bengaluru", district: "Bengaluru Urban", state: "Karnataka", pinCode: "560001",
  pan: "abcde1234f", aadhaar: "123456789012", project: "Eco Vista", plotNumber: "E-014", edc: "", plc: "", plotValue: "",
  bookingAmount: "", paymentMode: "", transactionId: "",
};

const registrationDetails = {
  email: "applicant@example.test",
  displayName: "Applicant Name",
  mobile: "+919876543210",
  joiningMethod: "IN_PERSON" as const,
  applicantDetails: {
    dateOfBirth: "1990-01-01", gender: "Female", maritalStatus: "Single", profession: "Business", parentName: "Parent Name",
    address: "10 Example Road", city: "Bengaluru", district: "Bengaluru Urban", state: "Karnataka", pinCode: "560001",
    pan: "ABCDE1234F", aadhaar: "123456789012",
  },
  declarationAccepted: true as const,
  plotBookingDetails: { projectName: "Eco Vista", plotNumber: "E-014", edc: "", plc: "", plotValue: "", bookingAmount: "", paymentMode: "", transactionId: "" },
};

const normalAssociateInput: CreateAssociateRegistrationInput = { ...registrationDetails, proposedRank: "SPA" };
const inOfficeInput = { ...registrationDetails, officeRole: "IN_OFFICE_ASSOCIATE" as const };

function mockSuccessResponse() {
  return new Response(JSON.stringify({
    success: true,
    data: {
      registration: {
        id: "registration-id", status: "PENDING", sponsor_account_id: null, joining_method: "IN_PERSON",
        proposed_rank: null, proposed_office_role: "IN_OFFICE_ASSOCIATE",
      },
      sgId: "SG000123",
      username: "Applicant.00123",
      invitationToken: "one-time-token",
    },
    error: null,
    meta: {},
  }), { status: 201, headers: { "Content-Type": "application/json" } });
}

afterEach(() => vi.unstubAllGlobals());

describe("Associate registration API client", () => {
  it("maps the standalone In-Office option to an officeRole payload with no Associate rank", async () => {
    const fetchMock = vi.fn().mockResolvedValue(mockSuccessResponse());
    vi.stubGlobal("fetch", fetchMock);
    const input = { ...buildAssociateRegistrationDetails(formValues), officeRole: "IN_OFFICE_ASSOCIATE" as const };

    const result = await createInOfficeAssociateRegistration(input);

    expect(input).toEqual(inOfficeInput);
    expect(input).not.toHaveProperty("proposedRank");
    expect(fetchMock).toHaveBeenCalledWith("/api/v1/accounts/in-office-associate", expect.objectContaining({
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input),
    }));
    expect(result).toMatchObject({
      registration: { id: "registration-id", status: "PENDING", proposed_rank: null, proposed_office_role: "IN_OFFICE_ASSOCIATE" },
      sgId: "SG000123", username: "Applicant.00123", invitationToken: "one-time-token",
    });
  });

  it("keeps normal Associate ranks on the original endpoint and payload", async () => {
    const fetchMock = vi.fn().mockResolvedValue(mockSuccessResponse());
    vi.stubGlobal("fetch", fetchMock);

    await createAssociateRegistration(normalAssociateInput);

    expect(fetchMock).toHaveBeenCalledWith("/api/v1/associate-registrations", expect.objectContaining({
      method: "POST", credentials: "include", body: JSON.stringify(normalAssociateInput),
    }));
  });

  it("surfaces backend errors without treating failures as successful registrations", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      success: false, data: null, error: { code: "FORBIDDEN", message: "Only Admin or Super Admin may register." }, meta: {},
    }), { status: 403, headers: { "Content-Type": "application/json" } })));

    await expect(createInOfficeAssociateRegistration(inOfficeInput)).rejects.toMatchObject({
      status: 403, code: "FORBIDDEN", message: "Only Admin or Super Admin may register.",
    });
  });
});

describe("Associate form validation", () => {
  const emptyValues: AssociateFormValues = {
    fullName: "", mobile: "", email: "", rank: "", dateOfBirth: "", gender: "", maritalStatus: "", profession: "", parentName: "",
    address: "", city: "", district: "", state: "", pinCode: "", pan: "", aadhaar: "", project: "", plotNumber: "", edc: "", plc: "",
    plotValue: "", bookingAmount: "", paymentMode: "", transactionId: "",
  };

  it("does not invoke submission for invalid form data", async () => {
    const submit = vi.fn().mockResolvedValue({ registration: { id: "unused" } });
    const { errors } = await validateAndSubmitAssociateForm(emptyValues, false, submit);
    expect(errors.fullName).toBe("Full Name is required.");
    expect(errors.email).toBe("Email ID is required.");
    expect(errors.rank).toBe("Proposed Rank is required.");
    expect(errors.declaration).toBe("Please accept the declaration before continuing.");
    expect(submit).not.toHaveBeenCalled();
  });

  it("accepts In-Office Associate as its own registration option without another rank", async () => {
    const submit = vi.fn().mockResolvedValue({ registration: { id: "registration-id" } });
    const { errors, result } = await validateAndSubmitAssociateForm({ ...formValues }, true, submit);
    expect(errors).toEqual({});
    expect(result).toEqual({ registration: { id: "registration-id" } });
    expect(submit).toHaveBeenCalledOnce();
  });

  it("rejects mobile and Aadhaar values that are not exact digit-only lengths without submitting", async () => {
    const submit = vi.fn().mockResolvedValue({ registration: { id: "unused" } });
    const { errors } = await validateAndSubmitAssociateForm(
      { ...formValues, mobile: "98765 4321a", aadhaar: "12345678901x" },
      true,
      submit,
    );

    expect(errors.mobile).toBe("Mobile Number must contain exactly 10 digits.");
    expect(errors.aadhaar).toBe("Aadhaar Number must contain exactly 12 digits.");
    expect(submit).not.toHaveBeenCalled();
  });
});
