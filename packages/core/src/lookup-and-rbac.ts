export type AppRole = 'ADMIN' | 'DIREZIONE' | 'AGRONOMO' | 'SUPERINTENDENT' | 'GREENKEEPER';

export type Permission =
  | 'SAAS_LICENSES_MANAGE'
  | 'ADMIN_LIVE_PREVIEW'
  | 'MULTI_COURSE_SWITCH'
  | 'VIEW_FINANCIAL_COSTS'
  | 'MANAGE_RATES_PRICES'
  | 'CONFIGURE_IRRIGATION'
  | 'VIEW_IRRIGATION'
  | 'MANAGE_WAREHOUSE'
  | 'VIEW_WAREHOUSE'
  | 'MANAGE_FLEET_MAINTENANCE'
  | 'VALIDATE_WORKLOGS'
  | 'CREATE_WORKLOG';

const ROLE_PERMISSIONS: Record<AppRole, Permission[]> = {
  ADMIN: [
    'SAAS_LICENSES_MANAGE',
    'ADMIN_LIVE_PREVIEW',
    'MULTI_COURSE_SWITCH',
    'VIEW_FINANCIAL_COSTS',
    'MANAGE_RATES_PRICES',
    'CONFIGURE_IRRIGATION',
    'VIEW_IRRIGATION',
    'MANAGE_WAREHOUSE',
    'VIEW_WAREHOUSE',
    'MANAGE_FLEET_MAINTENANCE',
    'VALIDATE_WORKLOGS',
    'CREATE_WORKLOG',
  ],
  DIREZIONE: [
    'VIEW_FINANCIAL_COSTS',
    'MANAGE_RATES_PRICES',
    'VIEW_IRRIGATION',
    'VIEW_WAREHOUSE',
    'VALIDATE_WORKLOGS',
    'CREATE_WORKLOG',
  ],
  AGRONOMO: [
    'MULTI_COURSE_SWITCH',
    'CONFIGURE_IRRIGATION',
    'VIEW_IRRIGATION',
    'VIEW_WAREHOUSE',
    'VALIDATE_WORKLOGS',
    'CREATE_WORKLOG',
  ],
  SUPERINTENDENT: [
    'VIEW_IRRIGATION',
    'MANAGE_WAREHOUSE',
    'VIEW_WAREHOUSE',
    'MANAGE_FLEET_MAINTENANCE',
    'VALIDATE_WORKLOGS',
    'CREATE_WORKLOG',
  ],
  GREENKEEPER: ['CREATE_WORKLOG'],
};

export function hasPermission(role: AppRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export interface LookupMatrices {
  workArea: Array<{ workTypeId: string; areaId: string }>;
  machineArea: Array<{ machineId: string; areaId: string }>;
  workMachine: Array<{ workTypeId: string; machineId: string }>;
  workAttachment: Array<{ workTypeId: string; attachmentId: string }>;
}

export function validateWorkCombination(
  matrices: LookupMatrices,
  selection: {
    areaId: string;
    workTypeId: string;
    machineId?: string | null;
    attachmentId?: string | null;
  }
): { valid: boolean; reason?: string } {
  const { areaId, workTypeId, machineId, attachmentId } = selection;

  const validWorkArea = matrices.workArea.some(
    (r) => r.workTypeId === workTypeId && r.areaId === areaId
  );
  if (!validWorkArea) {
    return { valid: false, reason: 'WORK_TYPE_NOT_ALLOWED_IN_AREA' };
  }

  if (machineId) {
    const validMachineArea = matrices.machineArea.some(
      (r) => r.machineId === machineId && r.areaId === areaId
    );
    if (!validMachineArea) {
      return { valid: false, reason: 'MACHINE_NOT_ALLOWED_IN_AREA' };
    }

    const workRules = matrices.workMachine.filter((r) => r.workTypeId === workTypeId);
    if (workRules.length > 0 && !workRules.some((r) => r.machineId === machineId)) {
      return { valid: false, reason: 'MACHINE_NOT_ALLOWED_FOR_WORK_TYPE' };
    }
  }

  if (attachmentId) {
    const validAttach = matrices.workAttachment.some(
      (r) => r.workTypeId === workTypeId && r.attachmentId === attachmentId
    );
    if (!validAttach) {
      return { valid: false, reason: 'ATTACHMENT_NOT_ALLOWED_FOR_WORK_TYPE' };
    }
  }

  return { valid: true };
}
