import { Alert, AlertDescription, AlertTitle, Box, Table } from '@chakra-ui/react';
import { ChangeEvent, JSX, useEffect, useState } from 'react';
import { CheckCircle, Cross, Trash } from 'lucide-react';

import { Edit } from 'lucide-react';
import dynamic from 'next/dynamic';
import { parse } from 'csv-parse/browser/esm/sync';
import { useColorModeValue } from '@/components/ui/color-mode';

// Dynamic imports for better performance
const ButtonComponent = dynamic(() => import('@/components/Buttons/Button'), {
  loading: () => (
    <Box h="40px" w="200px" bg="gray.200" borderRadius="md" />
  ),
  ssr: false
});

const InputComponent = dynamic(() => import('@/components/Inputs/CustomInputField'), {
  loading: () => (
    <Box h="40px" w="200px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const MultipleCSVUpload = dynamic(() => import('../Shared/CSVUpload').then(mod => ({ default: mod.MultipleCSVUpload })), {
  loading: () => (
    <Box h="100px" w="400px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

interface LicenseRecord {
  plate: string;
  stateShort: string;
}

const validation = ({ data, setErrors, setWarnings }: { data: any; setErrors: any; setWarnings: any }) => {
  const fileErrors: { [key: number]: string[] } = {};
  const fileWarnings: { [key: number]: string[] } = {};

  data.forEach((row: any, index: any) => {
    if (!row?.[0]?.trim()) {
      fileErrors[index + 1] = [...(fileErrors[index + 1] || []), 'License Plate is required.'];
    }
    if (!row?.[1]?.trim()) {
      fileWarnings[index + 1] = [...(fileWarnings[index + 1] || []), 'State Short is missing.'];
    }
  });

  setErrors(fileErrors);
  setWarnings(fileWarnings);
};
const LicenseCsvEditor = ({ onChange }: any): JSX.Element => {
  const [records, setRecords] = useState<LicenseRecord[]>([]);
  const [event, setEvent] = useState<ChangeEvent<HTMLInputElement>>();
  const [file, setFile] = useState<any>();
  const [errors, setErrors] = useState<{ [key: number]: string[] }>({});
  const [warnings, setWarnings] = useState<{ [key: number]: string[] }>({});
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editedRow, setEditedRow] = useState<LicenseRecord | null>(null);
  const [showValidation, setShowValidation] = useState<boolean>(false);

  // Theme colors
  const textColor = useColorModeValue('gray.700', 'gray.300');

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>, oldFile?: any): Promise<void> => {
    const file = oldFile || e?.target?.files?.[0];
    if (!file) return;

    setFile(file);
    // setEvent(e);
    const text = await file.text();
    let parsed: any = [];

    try {
      parsed = parse(text, {
        // columns: true,
        // skip_empty_lines: true,
        trim: true,
      });

      // const headers = Object.keys(parsed[0] || {});
      // const missingHeaders = requiredHeaders.filter((h) => !headers.includes(h));

      // if (headers.length < 2) {
      //   fileErrors[0] = [...(fileErrors[0] || []), 'CSV must have at least 2 columns.'];
      // }
      // if (missingHeaders.length > 0) {
      //   fileErrors[0] = [...(fileErrors[0] || []), `Missing required columns: ${missingHeaders.join(', ')}`];
      // }
      validation({ data: parsed, setErrors, setWarnings });
    } catch (error) {
      // fileErrors[0] = [...(fileErrors[0] || []), 'Failed to parse CSV. Please check the file format.'];
    }

    setRecords(parsed?.map(([plate, stateShort]: any) => ({ plate: plate, stateShort: stateShort })));
  };

  const startEditing = (index: number): void => {
    setEditingIndex(index);
    setEditedRow({ ...records[index] });
  };

  const saveEdit = (): void => {
    if (editingIndex === null || !editedRow) return;
    const updated = [...records];
    updated[editingIndex] = editedRow;
    setRecords(updated);
    validation({ data: updated, setErrors, setWarnings });

    cancelEdit();
  };

  const cancelEdit = (): void => {
    setEditingIndex(null);
    setEditedRow(null);
  };

  const deleteRow = (index: number): void => {
    const updated = [...records];
    updated.splice(index, 1);
    setRecords(updated);
    validation({ data: updated, setErrors, setWarnings });
  };

  const handleFieldChange = (field: keyof LicenseRecord, value: string): void => {
    if (!editedRow) return;
    setEditedRow({ ...editedRow, [field]: value });
    handleFileChange(event as ChangeEvent<HTMLInputElement>);
  };

  useEffect(() => {
    onChange(records);
  }, [records])
  return (
    <div>
      <MultipleCSVUpload handleFileChange={handleFileChange} />

      {records.length > 0 && (
        <div className="mt-6">
          <Table.Root
            overflow={'hidden'}
            size="sm"
            variant="outline"
            bg="white"
            color="black"
            outline={'unset'}
            border={'none !important'}
            borderRadius={4}
            colorPalette={'white'}
          >
            <Table.Header>
              <Table.Row bg="white">
                <Table.Cell color={textColor} as="th">
                  License Plate
                </Table.Cell>
                <Table.Cell color={textColor} as="th">
                  State (Short)
                </Table.Cell>
                <Table.Cell color={textColor} as="th">
                  Actions
                </Table.Cell>
              </Table.Row>
            </Table.Header>
            <Table.Body color="black">
              {records.map((record, index) => (
                <Table.Row key={index} color={'black'}>
                  {editingIndex === index ? (
                    <>
                      <Table.Cell color={textColor}>
                        <InputComponent
                          label="License Plate"
                          value={editedRow?.plate || ''}
                          onChange={(e) => handleFieldChange('plate', e.target.value)}
                        />
                      </Table.Cell>
                      <Table.Cell color={textColor}>
                        <InputComponent
                          label="State (Short)"
                          value={editedRow?.stateShort || ''}
                          onChange={(e) => handleFieldChange('stateShort', e.target.value)}
                        />
                      </Table.Cell>
                      <Table.Cell color={textColor}>
                        <ButtonComponent size="sm" onClick={saveEdit} bg="gray.500">
                        <CheckCircle />
                        </ButtonComponent>{' '}
                        <ButtonComponent variant="secondary" size="sm" onClick={cancelEdit}>
                          <Cross />
                        </ButtonComponent>
                      </Table.Cell>
                    </>
                  ) : (
                    <>
                      <Table.Cell color={textColor}>{record.plate || 'Missing'}</Table.Cell>
                      <Table.Cell color={textColor}>{record.stateShort || 'Missing'}</Table.Cell>
                      <Table.Cell color={textColor}>
                        <ButtonComponent bg="gray.500" size="sm" onClick={() => startEditing(index)}>
                          <Edit />
                        </ButtonComponent>{' '}
                        <ButtonComponent variant="secondary" size="sm" onClick={() => deleteRow(index)}>
                          <Trash />
                        </ButtonComponent>
                      </Table.Cell>
                    </>
                  )}
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>
        </div>
      )}
      {(Object.keys(errors).length > 0 || Object.keys(warnings).length > 0) && (
        <div className="mt-4">
          <h4 className="font-semibold text-red-600">
            Validation Results:
            <ButtonComponent size="sm" onClick={() => setShowValidation(!showValidation)}>
              {showValidation ? 'Hide' : 'Show'}
            </ButtonComponent>
          </h4>

          {showValidation && (
            <div className="space-y-2 mt-2">
              {Object.entries(errors).map(([key, value]) => (
                <Alert.Root key={`error-${key}`} status="error" borderRadius="md">
                  <Alert.Indicator />
                  <AlertTitle mr={2}>Error at Row {key}:</AlertTitle>
                  <AlertDescription>{value.join(', ')}</AlertDescription>
                </Alert.Root>
              ))}
              {Object.entries(warnings).map(([key, value]) => (
                <Alert.Root key={`warning-${key}`} status="warning" borderRadius="md">
                  <Alert.Indicator />
                  <AlertTitle mr={2}>Warning at Row {key}:</AlertTitle>
                  <AlertDescription>{value.join(', ')}</AlertDescription>
                </Alert.Root>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LicenseCsvEditor;
