'use client';

import { useGetTowRequestById } from '@/app/_hooks/useGetTowRequestById';
import { useParams } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';

export const useIsFieldEditable = () => {
  const { self } = useSelf();
  const params = useParams();
  const id = params['towRequestId'] as string;
  const { towRequest } = useGetTowRequestById(id === 'new' ? undefined : id!);
  
  const isEditable = (fieldName: string) => {
    const isLicensePlateField = fieldName === 'plateText' || fieldName.includes('requester');
    const isTowCompanyEmployee = self?.userType === 'tow-company-employee';
    const isNotEditableBecauseOfUserType = isTowCompanyEmployee && isLicensePlateField;
    if (isNotEditableBecauseOfUserType) return true;
    const isEditableByAssignedTo =
      self?.userType === 'tow-company-employee' && towRequest?.assignedTo === self?.id && towRequest?.status === 'ASSIGNED';

    return isEditableByAssignedTo;
  };
  
  return { isEditable };
};
