import { call } from '.';

export interface IRole {
  name: string;
  permissions: string[];
  description?: string;
}

export type UpdateRoleDTO = {
  permissions?: string[];
  description?: string;
};

export type CreateRoleDTO = {
  name: string;
  permissions: string[];
  description?: string;
};

export const getAllRoles = async () => {
  return await call<IRole[]>({
    method: 'GET',
    path: `v1/roles`,
  });
};

export const createRole = async (data: CreateRoleDTO) => {
  return await call<IRole>({
    method: 'POST',
    path: `v1/roles`,
    data,
  });
};

export const getRoleByName = async (roleName: string) => {
  return await call<IRole>({
    method: 'GET',
    path: `v1/roles/${roleName}`,
  });
};

export const updateRole = async (roleName: string, data: UpdateRoleDTO) => {
  return await call<IRole>({
    method: 'PATCH',
    path: `v1/roles/${roleName}`,
    data,
  });
};

export const getAllPermissions = async () => {
  return await call<string[]>({
    method: 'GET',
    path: `v1/roles/permissions`,
  });
};

export const removePermissionFromAllRoles = async (permission: string) => {
  return await call<{ message: string; removedFrom: number; roles: string[] }>({
    method: 'POST',
    path: `v1/roles/permissions/remove`,
    data: { permission },
  });
};

export const getApisByPermission = async (permission: string) => {
  return await call<{ permission: string; count: number; apis: Array<{ method: string; path: string; fullPath: string; routeFile: string; permissions: string[] }> }>({
    method: 'GET',
    path: `v1/roles/permissions/${encodeURIComponent(permission)}/apis`,
  });
};

