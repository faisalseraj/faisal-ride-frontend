'use client';

import { Badge, Box, Code, HStack, IconButton, Spinner, Text, VStack } from '@chakra-ui/react';
import { Edit, Info, Plus, Trash2 } from 'lucide-react';
import {
  IRole,
  CreateRoleDTO,
  getAllPermissions,
  getAllRoles,
  getApisByPermission,
  removePermissionFromAllRoles,
  updateRole,
  createRole,
} from '@/app/_services/roles.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { CustomTable } from '../Shared/Table';
import DialogComponent from '@/components/Modal/DialogComponent';
import InputComponent from '@/components/Inputs/CustomInputField';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useSelf } from '@/app/_hooks/useSelf';
import { useState } from 'react';

export const RolesList = () => {
  const queryClient = useQueryClient();
  const { self } = useSelf();
  const [selectedRole, setSelectedRole] = useState<IRole | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [newPermission, setNewPermission] = useState<string>('');
  const [newRoleName, setNewRoleName] = useState<string>('');
  const [newRoleDescription, setNewRoleDescription] = useState<string>('');
  const [permissionToDelete, setPermissionToDelete] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [permissionToView, setPermissionToView] = useState<string | null>(null);
  const [isApisModalOpen, setIsApisModalOpen] = useState(false);
  const [apisData, setApisData] = useState<{
    permission: string;
    count: number;
    apis: Array<{ method: string; path: string; fullPath: string; routeFile: string; permissions: string[] }>;
  } | null>(null);
  const [isLoadingApis, setIsLoadingApis] = useState(false);

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const textColor = useColorModeValue('gray.700', 'gray.200');
  const inputBgColor = useColorModeValue('gray.50', 'gray.700');
  const customPermissionBgColor = useColorModeValue('blue.50', 'blue.900');
  const customPermissionTextColor = useColorModeValue('blue.600', 'blue.300');
  const infoBgColor = useColorModeValue('blue.50', 'blue.900');
  const codeBgColor = useColorModeValue('gray.100', 'gray.700');

  // Check if user is admin
  const isAdmin = self?.userType === 'admin';

  const { data: roles, isLoading: rolesLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: getAllRoles,
    enabled: isAdmin,
  });

  const { data: allPermissions, isLoading: permissionsLoading } = useQuery({
    queryKey: ['all-permissions'],
    queryFn: getAllPermissions,
    enabled: isAdmin,
  });

  const updateMutation = useMutation({
    mutationFn: ({ roleName, data }: { roleName: string; data: { permissions: string[] } }) => updateRole(roleName, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      queryClient.invalidateQueries({ queryKey: ['all-permissions'] }); // Refresh permissions list
      setIsEditOpen(false);
      setSelectedRole(null);
      setSelectedPermissions([]);
      setNewPermission(''); // Clear new permission input
      toaster.create({
        title: 'Success',
        description: 'Role updated successfully',
        type: 'success',
        duration: 3000,
      });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to update role',
        type: 'error',
        duration: 5000,
      });
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateRoleDTO) => createRole(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      queryClient.invalidateQueries({ queryKey: ['all-permissions'] });
      setIsCreateOpen(false);
      setNewRoleName('');
      setNewRoleDescription('');
      setSelectedPermissions([]);
      setNewPermission('');
      toaster.create({
        title: 'Success',
        description: 'Role created successfully',
        type: 'success',
        duration: 3000,
      });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to create role',
        type: 'error',
        duration: 5000,
      });
    },
  });

  const deletePermissionMutation = useMutation({
    mutationFn: (permission: string) => removePermissionFromAllRoles(permission),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      queryClient.invalidateQueries({ queryKey: ['all-permissions'] });
      setIsDeleteModalOpen(false);
      setPermissionToDelete(null);
      toaster.create({
        title: 'Success',
        description: data?.message || `Permission removed from ${data?.removedFrom || 0} role(s)`,
        type: 'success',
        duration: 5000,
      });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to remove permission',
        type: 'error',
        duration: 5000,
      });
    },
  });

  const handleEdit = (role: IRole) => {
    setSelectedRole(role);
    setSelectedPermissions([...role.permissions]);
    setIsEditOpen(true);
  };

  const handlePermissionToggle = (permission: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permission) ? prev.filter((p) => p !== permission) : [...prev, permission]
    );
  };

  const handleAddNewPermission = () => {
    if (newPermission.trim() && !selectedPermissions.includes(newPermission.trim())) {
      setSelectedPermissions((prev) => [...prev, newPermission.trim()]);
      setNewPermission('');
    }
  };

  const handleRemovePermission = (permission: string) => {
    setSelectedPermissions((prev) => prev.filter((p) => p !== permission));
  };

  const handleSave = () => {
    if (!selectedRole) return;
    updateMutation.mutate({
      roleName: selectedRole.name,
      data: { permissions: selectedPermissions },
    });
  };

  const handleCancel = () => {
    setIsEditOpen(false);
    setSelectedRole(null);
    setSelectedPermissions([]);
    setNewPermission('');
  };

  const handleCreateNew = () => {
    setIsCreateOpen(true);
    setSelectedPermissions([]);
    setNewRoleName('');
    setNewRoleDescription('');
    setNewPermission('');
  };

  const handleCancelCreate = () => {
    setIsCreateOpen(false);
    setNewRoleName('');
    setNewRoleDescription('');
    setSelectedPermissions([]);
    setNewPermission('');
  };

  const handleSaveNew = () => {
    if (!newRoleName.trim()) {
      toaster.create({
        title: 'Error',
        description: 'Role name is required',
        type: 'error',
        duration: 3000,
      });
      return;
    }

    if (selectedPermissions.length === 0) {
      toaster.create({
        title: 'Warning',
        description: 'No permissions selected. Role will be created without permissions.',
        type: 'warning',
        duration: 3000,
      });
    }

    createMutation.mutate({
      name: newRoleName.trim().toLowerCase(),
      permissions: selectedPermissions,
      description: newRoleDescription.trim() || undefined,
    });
  };

  const handleDeletePermission = (permission: string) => {
    setPermissionToDelete(permission);
    setIsDeleteModalOpen(true);
  };

  const confirmDeletePermission = () => {
    if (permissionToDelete) {
      deletePermissionMutation.mutate(permissionToDelete);
    }
  };

  const handleViewApis = async (permission: string) => {
    setPermissionToView(permission);
    setIsApisModalOpen(true);
    setIsLoadingApis(true);
    setApisData(null);

    try {
      const data = await getApisByPermission(permission);
      setApisData(data);
    } catch (error: any) {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to fetch APIs',
        type: 'error',
        duration: 5000,
      });
    } finally {
      setIsLoadingApis(false);
    }
  };

  if (!isAdmin) {
    return (
      <Box p={8} textAlign="center">
        <Text fontSize="xl" fontWeight="bold" color={textColor}>
          Access Denied
        </Text>
        <Text color={textColor} mt={2}>
          Only administrators can manage roles.
        </Text>
      </Box>
    );
  }

  if (rolesLoading || permissionsLoading) {
    return (
      <Box p={8} display="flex" justifyContent="center" alignItems="center" minH="400px">
        <VStack gap={4}>
          <Spinner size="lg" color="blue.500" />
          <Text color={textColor}>Loading roles...</Text>
        </VStack>
      </Box>
    );
  }

  const tableFields = [
    { key: 'name', label: 'User Type', sortable: true },
    { key: 'permissions', label: 'Permissions Count', sortable: true, renderValue: (value: any) => value.length },
    { key: 'description', label: 'Description', sortable: false },
  ];

  const tableItems = (roles || []).map((role) => ({
    ...role,
    permissions: role.permissions,
  }));

  return (
    <Box p={{ base: 4, md: 8 }}>
      <VStack align="stretch" gap={6}>
        <HStack justify="space-between" align="flex-start">
          <Box>
            <Text fontSize="2xl" fontWeight="bold" color={textColor} mb={2}>
              Roles Management
            </Text>
            <Text color={textColor} fontSize="sm">
              Manage role permissions. Only administrators can modify roles.
            </Text>
          </Box>
          {!isEditOpen && !isCreateOpen && (
            <ButtonComponent
              onClick={handleCreateNew}
              bg="green.500"
              _hover={{ bg: 'green.600' }}
              leftIcon={<Plus size={18} />}
            >
              Create New Role
            </ButtonComponent>
          )}
        </HStack>

        {!isEditOpen && !isCreateOpen ? (
          <CustomTable
            tableId="roles-table"
            resizable={true}
            header="Roles"
            subHeader="View and manage system roles and their permissions"
            fields={tableFields}
            items={tableItems}
            isLoading={rolesLoading}
            defaultColumnWidth={400}
            action={(role: any) => (
              <HStack justify="flex-end">
                <IconButton onClick={() => handleEdit(role)}>
                  <Edit size={14} />
                </IconButton>
              </HStack>
            )}
          />
        ) : isEditOpen ? (
          <Box bg={bgColor} p={6} rounded="lg" border="1px solid" borderColor={borderColor}>
            <VStack align="stretch" gap={4}>
              <Box>
                <Text fontSize="xl" fontWeight="bold" color={textColor} mb={1}>
                  Edit Role: {selectedRole?.name}
                </Text>
                {selectedRole?.description && (
                  <Text fontSize="sm" color={textColor} opacity={0.7}>
                    {selectedRole.description}
                  </Text>
                )}
              </Box>

              <Box maxH="500px" overflowY="auto" border="1px solid" borderColor={borderColor} p={4} rounded="md">
                <Text fontWeight="medium" color={textColor} mb={4}>
                  Select Permissions:
                </Text>

                {/* Add new permission input */}
                <Box mb={4} p={3} bg={inputBgColor} rounded="md">
                  <HStack gap={2}>
                    <InputComponent
                      type="text"
                      placeholder="Enter new permission name (e.g., 'manageReports')"
                      value={newPermission}
                      onChange={(e) => setNewPermission(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddNewPermission();
                        }
                      }}
                      size="sm"
                      flex={1}
                    />
                    <ButtonComponent
                      size="sm"
                      onClick={handleAddNewPermission}
                      disabled={!newPermission.trim() || selectedPermissions.includes(newPermission.trim())}
                    >
                      Add
                    </ButtonComponent>
                  </HStack>
                </Box>

                <VStack align="stretch" gap={2}>
                  {/* Show existing permissions from all roles */}
                  {(allPermissions || []).map((permission) => (
                    <HStack key={permission} justify="space-between" align="center">
                      <Box flex={1}>
                        <InputComponent
                          type="checkbox"
                          label={permission}
                          checked={selectedPermissions.includes(permission)}
                          onChange={(event) => {
                            const isChecked =
                              Boolean(event?.target?.value) || Boolean((event?.target as HTMLInputElement)?.checked);
                            if (isChecked !== selectedPermissions.includes(permission)) {
                              handlePermissionToggle(permission);
                            }
                          }}
                          size="md"
                        />
                      </Box>
                      <HStack gap={1}>
                        {/* <IconButton
                          aria-label={`View APIs using ${permission}`}
                          size="sm"
                          variant="ghost"
                          colorPalette="blue"
                          onClick={() => handleViewApis(permission)}
                        >
                          <Info size={16} />
                        </IconButton> */}
                        <IconButton
                          aria-label={`Delete ${permission} from all roles`}
                          size="sm"
                          variant="ghost"
                          colorPalette="red"
                          onClick={() => handleDeletePermission(permission)}
                        >
                          <Trash2 size={16} />
                        </IconButton>
                      </HStack>
                    </HStack>
                  ))}

                  {/* Show custom permissions that are not in allPermissions list */}
                  {selectedPermissions
                    .filter((p) => !(allPermissions || []).includes(p))
                    .map((permission) => (
                      <Box
                        key={permission}
                        p={2}
                        border="1px solid"
                        borderColor={borderColor}
                        rounded="md"
                        bg={customPermissionBgColor}
                      >
                        <HStack justify="space-between">
                          <InputComponent
                            type="checkbox"
                            label={permission}
                            checked={true}
                            onChange={() => handleRemovePermission(permission)}
                            size="md"
                          />
                          <Text fontSize="xs" color={customPermissionTextColor} fontStyle="italic">
                            Custom
                          </Text>
                        </HStack>
                      </Box>
                    ))}
                </VStack>
              </Box>

              <HStack justify="flex-end" gap={2} mt={4}>
                <ButtonComponent variant="secondary" onClick={handleCancel}>
                  Cancel
                </ButtonComponent>
                <ButtonComponent bg="green.500" isLoading={updateMutation.isPending} onClick={handleSave}>
                  Save Changes
                </ButtonComponent>
              </HStack>
            </VStack>
          </Box>
        ) : (
          <Box bg={bgColor} p={6} rounded="lg" border="1px solid" borderColor={borderColor}>
            <VStack align="stretch" gap={4}>
              <Box>
                <Text fontSize="xl" fontWeight="bold" color={textColor} mb={1}>
                  Create New Role
                </Text>
                <Text fontSize="sm" color={textColor} opacity={0.7}>
                  Create a new user type with custom permissions
                </Text>
              </Box>

              <VStack align="stretch" gap={3}>
                <InputComponent
                  type="text"
                  label="Role Name"
                  placeholder="e.g., moderator, driver, passenger"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  required
                  helperText="Role name will be converted to lowercase (e.g., 'Moderator' becomes 'moderator')"
                />

                <InputComponent
                  type="textarea"
                  label="Description (Optional)"
                  placeholder="Describe what this role is for..."
                  value={newRoleDescription}
                  onChange={(e) => setNewRoleDescription(e.target.value)}
                  rows={3}
                />
              </VStack>

              <Box maxH="500px" overflowY="auto" border="1px solid" borderColor={borderColor} p={4} rounded="md">
                <Text fontWeight="medium" color={textColor} mb={4}>
                  Select Permissions:
                </Text>

                {/* Add new permission input */}
                <Box mb={4} p={3} bg={inputBgColor} rounded="md">
                  <HStack gap={2}>
                    <InputComponent
                      type="text"
                      placeholder="Enter new permission name (e.g., 'manageReports')"
                      value={newPermission}
                      onChange={(e) => setNewPermission(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddNewPermission();
                        }
                      }}
                      size="sm"
                      flex={1}
                    />
                    <ButtonComponent
                      size="sm"
                      onClick={handleAddNewPermission}
                      disabled={!newPermission.trim() || selectedPermissions.includes(newPermission.trim())}
                    >
                      Add
                    </ButtonComponent>
                  </HStack>
                </Box>

                <VStack align="stretch" gap={2}>
                  {/* Show existing permissions from all roles */}
                  {(allPermissions || []).map((permission) => (
                    <HStack key={permission} justify="space-between" align="center">
                      <Box flex={1}>
                        <InputComponent
                          type="checkbox"
                          label={permission}
                          checked={selectedPermissions.includes(permission)}
                          onChange={(event) => {
                            const isChecked =
                              Boolean(event?.target?.value) || Boolean((event?.target as HTMLInputElement)?.checked);
                            if (isChecked !== selectedPermissions.includes(permission)) {
                              handlePermissionToggle(permission);
                            }
                          }}
                          size="md"
                        />
                      </Box>
                    </HStack>
                  ))}

                  {/* Show custom permissions that are not in allPermissions list */}
                  {selectedPermissions
                    .filter((p) => !(allPermissions || []).includes(p))
                    .map((permission) => (
                      <Box
                        key={permission}
                        p={2}
                        border="1px solid"
                        borderColor={borderColor}
                        rounded="md"
                        bg={customPermissionBgColor}
                      >
                        <HStack justify="space-between">
                          <InputComponent
                            type="checkbox"
                            label={permission}
                            checked={true}
                            onChange={() => handleRemovePermission(permission)}
                            size="md"
                          />
                          <Text fontSize="xs" color={customPermissionTextColor} fontStyle="italic">
                            Custom
                          </Text>
                        </HStack>
                      </Box>
                    ))}
                </VStack>
              </Box>

              <HStack justify="flex-end" gap={2} mt={4}>
                <ButtonComponent variant="secondary" onClick={handleCancelCreate}>
                  Cancel
                </ButtonComponent>
                <ButtonComponent bg="green.500" isLoading={createMutation.isPending} onClick={handleSaveNew}>
                  Create Role
                </ButtonComponent>
              </HStack>
            </VStack>
          </Box>
        )}
      </VStack>

      {/* Delete Permission Confirmation Modal */}
      <DialogComponent
        isOpen={isDeleteModalOpen}
        onOpenChange={setIsDeleteModalOpen}
        title="Remove Permission from All Roles"
      >
        <VStack align="stretch" gap={4}>
          <Text color={textColor}>
            Are you sure you want to remove the permission <strong>"{permissionToDelete}"</strong> from all roles?
          </Text>
          <Text fontSize="sm" color={textColor} opacity={0.7}>
            This action will remove this permission from all roles that currently have it. This action cannot be undone.
          </Text>
          <HStack justify="flex-end" gap={2} mt={4}>
            <ButtonComponent variant="secondary" onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </ButtonComponent>
            <ButtonComponent bg="red.500" isLoading={deletePermissionMutation.isPending} onClick={confirmDeletePermission}>
              Remove Permission
            </ButtonComponent>
          </HStack>
        </VStack>
      </DialogComponent>

      {/* APIs Using Permission Modal */}
      <DialogComponent
        isOpen={isApisModalOpen}
        onOpenChange={() => {
          setIsApisModalOpen(false);
          setPermissionToView(null);
          setApisData(null);
        }}
        title={`APIs Using Permission: ${permissionToView}`}
        size="xl"
      >
        <VStack align="stretch" gap={4}>
          {isLoadingApis ? (
            <VStack gap={4} py={8}>
              <Spinner size="lg" color="blue.500" />
              <Text color={textColor}>Scanning routes for APIs...</Text>
            </VStack>
          ) : apisData ? (
            <>
              <Box p={3} bg={infoBgColor} rounded="md">
                <Text fontSize="sm" color={textColor}>
                  Found <strong>{apisData.count}</strong> API endpoint(s) using the permission{' '}
                  <strong>"{apisData.permission}"</strong>
                </Text>
              </Box>

              {apisData.count === 0 ? (
                <Box p={4} textAlign="center">
                  <Text color={textColor} opacity={0.7}>
                    No APIs found using this permission.
                  </Text>
                </Box>
              ) : (
                <Box maxH="500px" overflowY="auto" border="1px solid" borderColor={borderColor} rounded="md" p={4}>
                  <VStack align="stretch" gap={3}>
                    {apisData.apis.map((api, index) => (
                      <Box key={index} p={3} border="1px solid" borderColor={borderColor} rounded="md" bg={bgColor}>
                        <HStack justify="space-between" align="start" mb={2}>
                          <Badge
                            colorPalette={
                              api.method === 'GET'
                                ? 'green'
                                : api.method === 'POST'
                                ? 'blue'
                                : api.method === 'PUT' || api.method === 'PATCH'
                                ? 'orange'
                                : api.method === 'DELETE'
                                ? 'red'
                                : 'gray'
                            }
                            fontSize="xs"
                          >
                            {api.method}
                          </Badge>
                          <Text fontSize="xs" color={textColor} opacity={0.6}>
                            {api.routeFile}
                          </Text>
                        </HStack>
                        <Code
                          p={2}
                          display="block"
                          bg={codeBgColor}
                          color={textColor}
                          fontSize="sm"
                          rounded="md"
                          wordBreak="break-all"
                        >
                          {api.fullPath}
                        </Code>
                        {api.path !== api.fullPath && (
                          <Text fontSize="xs" color={textColor} opacity={0.6} mt={1}>
                            Route: {api.path}
                          </Text>
                        )}
                        {api.permissions && api.permissions.length > 0 && (
                          <Box mt={2} pt={2} borderTop="1px solid" borderColor={borderColor}>
                            <Text fontSize="xs" fontWeight="medium" color={textColor} mb={1}>
                              Permissions:
                            </Text>
                            <HStack gap={1} flexWrap="wrap">
                              {api.permissions.map((perm, permIndex) => (
                                <Badge
                                  key={permIndex}
                                  colorPalette={perm === permissionToView ? 'blue' : 'gray'}
                                  fontSize="xs"
                                  px={2}
                                  py={1}
                                >
                                  {perm}
                                </Badge>
                              ))}
                            </HStack>
                          </Box>
                        )}
                      </Box>
                    ))}
                  </VStack>
                </Box>
              )}
            </>
          ) : (
            <Box p={4} textAlign="center">
              <Text color={textColor} opacity={0.7}>
                No data available.
              </Text>
            </Box>
          )}

          <HStack justify="flex-end" mt={4}>
            <ButtonComponent variant="secondary" onClick={() => setIsApisModalOpen(false)}>
              Close
            </ButtonComponent>
          </HStack>
        </VStack>
      </DialogComponent>
    </Box>
  );
};
