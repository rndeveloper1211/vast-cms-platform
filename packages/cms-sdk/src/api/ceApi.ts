import {createApiClient} from './apiClient';
import type {AccessTokenProvider} from './apiTypes';

export type CeProfile = {
  name: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  stateId: number;
  districtId: number;
  pinCode: string;
  referenceName: string;
  referenceMobile: string;
  referenceEmail: string;
  referenceRelation: string;
  referenceAddress: string;
  emergencyContactName: string;
  emergencyContactMobile: string;
  emergencyContactRelation: string;
  emergencyContactAddress: string;
  vehicleType: string;
  vehicleNumber: string;
  aadhaarNumber: string;
  panNumber: string;
  otherDocumentName: string;
  otherDocumentNumber: string;
  civilScore: string;
  educationQualification: string;
  educationInstitute: string;
  educationYear: string;
  workExperienceType: string;
  previousCompany: string;
  previousDesignation: string;
  experienceYears: string;
};

export type CeProfileStatus = {
  success: boolean;
  CEId: number;
  Name: string;
  ApprovalStatus: string;
  Status: boolean;
  RejectionRemarks: string | null;
  nextScreen: string;
  aadhaarMasked: string;
  panMasked: string;
};

type CeProfileField = Capitalize<Exclude<keyof CeProfile, 'panNumber'>> | 'PANNumber';

export type CeProfileRecord = Partial<Record<CeProfileField, string | number | null>> & {
  CEId?: number;
  State?: string | null;
  District?: string | null;
  ApprovalStatus?: string | null;
  RejectionRemarks?: string | null;
  DateOfJoin?: string | null;
};

export type CeProfileDocument = {
  documentCode: string;
  uploaded: boolean;
  reviewStatus: string;
  required: boolean;
};

export type CeDocumentsResponse = {success: boolean; documents: CeProfileDocument[]};
export type CeDocumentUploadResponse = {success?: boolean; message?: string};

export type CeProfileResponse = {
  success: boolean;
  profile?: CeProfileRecord | null;
  documents?: CeProfileDocument[];
};

export type CeProfileUpdateResponse = {
  success: boolean;
  message?: string;
  approvalStatus?: string;
  accountEnabled?: boolean;
};

function toUpdatePayload(profile: CeProfile) {
  return {
    name: profile.name,
    mobile: profile.mobile,
    email: profile.email,
    address: profile.address,
    city: profile.city,
    stateId: profile.stateId,
    districtId: profile.districtId,
    pinCode: profile.pinCode,
    referenceName: profile.referenceName,
    referenceMobile: profile.referenceMobile,
    referenceEmail: profile.referenceEmail,
    referenceRelation: profile.referenceRelation,
    referenceAddress: profile.referenceAddress,
    emergencyContactName: profile.emergencyContactName,
    emergencyContactMobile: profile.emergencyContactMobile,
    emergencyContactRelation: profile.emergencyContactRelation,
    emergencyContactAddress: profile.emergencyContactAddress,
    vehicleType: profile.vehicleType,
    vehicleNumber: profile.vehicleNumber,
    aadhaarNumber: profile.aadhaarNumber,
    panNumber: profile.panNumber,
    otherDocumentName: profile.otherDocumentName,
    otherDocumentNumber: profile.otherDocumentNumber,
    civilScore: profile.civilScore,
    educationQualification: profile.educationQualification,
    educationYear: profile.educationYear,
    educationInstitute: profile.educationInstitute,
    workExperienceType: profile.workExperienceType,
    previousCompany: profile.previousCompany,
    previousDesignation: profile.previousDesignation,
    experienceYears: profile.experienceYears,
  };
}

export type CeLocation = {id: number; name: string};
export type CeLocationResponse = {success: boolean; data: CeLocation[]};

export function createCeApi(getAccessToken?: AccessTokenProvider, refreshAccessToken?: () => Promise<string | null | undefined>) {
  const api = createApiClient({getAccessToken, refreshAccessToken});
  const uploadDocument = (documentCode: string, file: FormData) =>
    api.post<CeDocumentUploadResponse>(`/api/ce/documents/${encodeURIComponent(documentCode)}`, file, {
      headers: {'Content-Type': 'multipart/form-data'},
    });

  return {
    getProfileStatus: () => api.get<CeProfileStatus>('/api/ce/profile-status'),
    getProfile: () => api.get<CeProfileResponse>('/api/ce/profile'),
    updateProfile: (profile: CeProfile) => api.put<CeProfileUpdateResponse>('/api/ce/profile', toUpdatePayload(profile)),
    getStates: () => api.get<CeLocationResponse>('/api/ce/states'),
    getDistricts: (stateId: number) => api.get<CeLocationResponse>(`/api/ce/districts/${stateId}`),
    getDocuments: () => api.get<CeDocumentsResponse>('/api/ce/documents'),
    uploadDocument,
    uploadAadhaar: (file: FormData) => uploadDocument('aadhaar', file),
  };
}
