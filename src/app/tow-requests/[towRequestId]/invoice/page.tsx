'use client';

import { ArrowLeft, Download, Mail } from 'lucide-react';
import { Box, HStack, Spinner, Text, VStack } from '@chakra-ui/react';
import { downloadInvoicePDF, emailInvoicePDF } from '@/app/_services/tow-requests.service';
import { useParams, useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

import { SyncLoader } from 'react-spinners';
import dynamic from 'next/dynamic';
import { format } from 'date-fns';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useGetTowRequestById } from '@/app/_hooks/useGetTowRequestById';
import { useSelf } from '@/app/_hooks/useSelf';

// Dynamic imports for better performance
const ButtonComponent = dynamic(() => import('@/components/Buttons/Button'), {
  loading: () => <Box h="40px" w="100px" bg="gray.200" borderRadius="md" />,
  ssr: false,
});

const TowRequestAccessDenied = dynamic(
  () => import('@/app/_components/Shared/AccessDenied').then((mod) => ({ default: mod.TowRequestAccessDenied })),
  {
    loading: () => (
      <Box minH="200px" display="flex" alignItems="center" justifyContent="center">
        <VStack gap={4}>
          <Spinner size="lg" color="blue.500" />
          <Text color="gray.600">Loading access denied page...</Text>
        </VStack>
      </Box>
    ),
    ssr: false,
  }
);

export default function TowRequestInvoice() {
  const { towRequestId } = useParams();
  const router = useRouter();
  const { self } = useSelf();
  const {
    towRequest,
    towRequestLoading: isLoading,
    isAccessDenied,
    isNotFound,
    refetch,
  } = useGetTowRequestById(towRequestId as string);

  const invoiceRef = useRef<HTMLDivElement>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  // Theme-aware colors
  const pageBgColor = useColorModeValue('gray.100', 'gray.700');

  if (isLoading) {
    return (
      <Box minH="100vh" bg={pageBgColor} display="flex" alignItems="center" justifyContent="center">
        <SyncLoader />
      </Box>
    );
  }

  if (isAccessDenied) {
    if (self?.userType === 'tow-company-employee' && self?.isTowOperator) {
      return (
        <Box minH="100vh" bg={pageBgColor} display="flex" alignItems="center" justifyContent="center" p={4}>
          <Box textAlign="center">
            <Text fontSize="2xl" fontWeight="bold" color="gray.600" mb={4}>
              Tow Request Not Assigned to You
            </Text>
            <Text color="gray.600" mb={6}>
              This tow request is not assigned to you. You can only view tow requests that have been specifically assigned to
              you.
            </Text>
          </Box>
        </Box>
      );
    }

    if (self?.userType?.includes('parking-spaces-provider')) {
      return (
        <Box minH="100vh" bg={pageBgColor} display="flex" alignItems="center" justifyContent="center" p={4}>
          <Box textAlign="center">
            <Text fontSize="2xl" fontWeight="bold" color="gray.600" mb={4}>
              Access Restricted
            </Text>
            <Text color="gray.600" mb={6}>
              You can only view invoices for tow requests created by your company or yourself.
            </Text>
          </Box>
        </Box>
      );
    }

    return <TowRequestAccessDenied onRetry={refetch} />;
  }

  if (isNotFound) {
    return (
      <Box minH="100vh" bg={pageBgColor} display="flex" alignItems="center" justifyContent="center" p={4}>
        <Box textAlign="center">
          <Text fontSize="2xl" fontWeight="bold" color="gray.600" mb={4}>
            Tow Request Not Found
          </Text>
          <Text color="gray.600" mb={6}>
            The tow request you're looking for doesn't exist or has been removed.
          </Text>
        </Box>
      </Box>
    );
  }

  const handleDownload = async () => {
    if (!towRequestId) {
      toaster.create({
        title: 'Error',
        description: 'Tow request ID not found',
        type: 'error',
        duration: 3000,
      });
      return;
    }

    setIsGeneratingPDF(true);
    try {
      const blob = await downloadInvoicePDF(towRequestId as string);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Invoice_${towRequest?.invoiceNumber || towRequest?.id || towRequest?._id || 'invoice'}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toaster.create({
        title: 'Success',
        description: 'PDF downloaded successfully',
        type: 'success',
        duration: 3000,
      });
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toaster.create({
        title: 'Error',
        description: 'Failed to download PDF. Please try again.',
        type: 'error',
        duration: 3000,
      });
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleEmailInvoice = async () => {
    if (!towRequestId) {
      toaster.create({
        title: 'Error',
        description: 'Tow request ID not found',
        type: 'error',
        duration: 3000,
      });
      return;
    }

    setIsSendingEmail(true);
    try {
      const result = await emailInvoicePDF(towRequestId as string);
      toaster.create({
        title: 'Success',
        description: `Invoice email sent successfully to ${result.sentTo}`,
        type: 'success',
        duration: 5000,
      });
    } catch (error) {
      console.error('Error sending invoice email:', error);
      toaster.create({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to send invoice email. Please try again.',
        type: 'error',
        duration: 3000,
      });
    } finally {
      setIsSendingEmail(false);
    }
  };

  // Data extraction
  const invoiceNumber = towRequest?.invoiceNumber || towRequest?.id || towRequest?._id;
  const printedDate = format(new Date(), 'M/d/yyyy');
  const companyName = self?.company?.companyName || 'Tow Company';
  const companyAddress = self?.company?.businessAddress || '';
  const companyPhone = self?.company?.businessPhoneNumber || self?.phoneNumber || '';

  const requestedDateTime = towRequest?.createdAt ? format(new Date(towRequest.createdAt), 'M/d/yyyy @ h:mm a') : 'N/A';
  const completedDateTime = (towRequest as any)?.completedAt
    ? format(new Date((towRequest as any).completedAt), 'M/d/yyyy @ h:mm a')
    : 'N/A';

  const requesterName = towRequest?.requesterName || 'N/A';
  const requesterPhone = towRequest?.requesterPhoneNumber || 'N/A';
  const towFrom = towRequest?.location?.address || 'N/A';
  const towTo = towRequest?.destination?.address || 'N/A';

  const driverName = towRequest?.assignedToName || 'N/A';
  const truckNumber = towRequest?.truckNumber || '';

  // Vehicle info
  const vehicleYear = towRequest?.vehicleYear || '';
  const vehicleMake = towRequest?.vehicleMake || '';
  const vehicleModel = towRequest?.vehicleModel || '';
  const vehicleColor = towRequest?.vehicleColor || '';
  const vehicleVin = towRequest?.vin || '-';
  const vehiclePlate = towRequest?.licensePlates?.[0]?.plateText || '-';
  const vehicleOdometer = towRequest?.odometer || '-';

  // Charges processing
  type ChargeRow = { description: string; quantity: number; price: number; lineTotal: number; isMileage: boolean };
  const chargeRows: ChargeRow[] = [];
  let subtotal = 0;

  // Check if this is a consent-based tow
  const isConsentTow = (towRequest as any)?.towType === 'Consent';

  if (towRequest?.charges) {
    const charges = towRequest.charges;

    if (isConsentTow) {
      // For consent-based tows, only show the consentTowFee
      const consentFee = charges.consentTowFee ?? 0;
      chargeRows.push({
        description: 'Tow/Hook Fee',
        quantity: 1,
        price: consentFee,
        lineTotal: consentFee,
        isMileage: false,
      });

      subtotal = consentFee;
    } else {
      // For PPI and other tow types, show all charges

      // Mileage charges
      if (charges.unloadedEnrouteMileage && (charges.unloadedEnrouteMileage.quantity ?? 0) > 0) {
        chargeRows.push({
          description: 'Unloaded Enroute Mileage',
          quantity: charges.unloadedEnrouteMileage.quantity ?? 0,
          price: 0,
          lineTotal: charges.unloadedEnrouteMileage.quantity ?? 0,
          isMileage: true,
        });
      }
      if (charges.loadedHookedMileage && (charges.loadedHookedMileage.quantity ?? 0) > 0) {
        chargeRows.push({
          description: 'Loaded Hooked Mileage',
          quantity: charges.loadedHookedMileage.quantity ?? 0,
          price: 0,
          lineTotal: charges.loadedHookedMileage.quantity ?? 0,
          isMileage: true,
        });
      }

      // Other charges
      if (
        charges.privatePropertyTowFee &&
        ((charges.privatePropertyTowFee.quantity ?? 0) > 0 || (charges.privatePropertyTowFee.price ?? 0) > 0)
      ) {
        const qty = charges.privatePropertyTowFee.quantity ?? 1;
        const price = charges.privatePropertyTowFee.price ?? 0;
        chargeRows.push({ description: 'Tow/Hook Fee', quantity: qty, price, lineTotal: qty * price, isMileage: false });
      }
      if (charges.impoundFee && ((charges.impoundFee.quantity ?? 0) > 0 || (charges.impoundFee.price ?? 0) > 0)) {
        const qty = charges.impoundFee.quantity ?? 1;
        const price = charges.impoundFee.price ?? 0;
        chargeRows.push({ description: 'Impound Fee', quantity: qty, price, lineTotal: qty * price, isMileage: false });
      }
      if (
        charges.notificationFee &&
        ((charges.notificationFee.quantity ?? 0) > 0 || (charges.notificationFee.price ?? 0) > 0)
      ) {
        const qty = charges.notificationFee.quantity ?? 1;
        const price = charges.notificationFee.price ?? 0;
        chargeRows.push({ description: 'Notification Fee', quantity: qty, price, lineTotal: qty * price, isMileage: false });
      }
      if (
        charges.dailyImpoundRate &&
        ((charges.dailyImpoundRate.quantity ?? 0) > 0 || (charges.dailyImpoundRate.price ?? 0) > 0)
      ) {
        const qty = charges.dailyImpoundRate.quantity ?? 1;
        const price = charges.dailyImpoundRate.price ?? 0;
        chargeRows.push({
          description: 'Daily Impound Rate',
          quantity: qty,
          price,
          lineTotal: qty * price,
          isMileage: false,
        });
      }

      subtotal = charges.subTotal ?? chargeRows.filter((r) => !r.isMileage).reduce((sum, row) => sum + row.lineTotal, 0);
    }
  }

  const taxes = 0;
  const grandTotal = subtotal + taxes;
  const amountDue = 0;

  // Styles matching the backend PDF template
  const styles = {
    container: {
      maxWidth: '800px',
      margin: '0 auto',
      background: '#fff',
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '11px',
      lineHeight: 1.4,
      color: '#000',
      padding: '20px',
      backgroundColor: 'gray.100',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '20px',
      paddingBottom: '15px',
      borderBottom: '2px solid #000',
    },
    companyName: {
      fontSize: '18px',
      fontWeight: 'bold',
      marginBottom: '4px',
    },
    companyAddress: {
      fontSize: '10px',
      color: '#333',
    },
    receiptTitle: {
      fontSize: '28px',
      fontWeight: 'normal',
      color: '#333',
      marginBottom: '2px',
    },
    invoiceNumber: {
      fontSize: '14px',
      fontWeight: 'bold',
    },
    printedDate: {
      fontSize: '10px',
      color: '#666',
      marginTop: '4px',
    },
    infoSection: {
      display: 'flex',
      gap: '40px',
      marginBottom: '20px',
    },
    infoColumn: {
      flex: 1,
    },
    infoRow: {
      display: 'flex',
      marginBottom: '6px',
    },
    infoLabel: {
      fontWeight: 'bold',
      minWidth: '130px',
      color: '#333',
    },
    infoValue: {
      flex: 1,
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse' as const,
      marginBottom: '20px',
    },
    th: {
      border: '1px solid #000',
      padding: '6px 8px',
      textAlign: 'left' as const,
      backgroundColor: '#f5f5f5',
      fontWeight: 'bold',
      fontSize: '10px',
    },
    td: {
      border: '1px solid #000',
      padding: '6px 8px',
      fontSize: '11px',
    },
    chargesTh: {
      border: '1px solid #000',
      padding: '8px 10px',
      backgroundColor: '#e8e8e8',
      fontWeight: 'bold',
      textAlign: 'left' as const,
      fontSize: '10px',
    },
    chargesTd: {
      border: '1px solid #000',
      padding: '8px 10px',
      fontSize: '11px',
    },
    chargesTdRight: {
      border: '1px solid #000',
      padding: '8px 10px',
      fontSize: '11px',
      textAlign: 'right' as const,
      width: '80px',
    },
    // Borderless versions for consent-based tows
    chargesTdNoBorder: {
      padding: '8px 10px',
      fontSize: '11px',
    },
    chargesTdRightNoBorder: {
      padding: '8px 10px',
      fontSize: '11px',
      textAlign: 'right' as const,
      width: '80px',
    },
    totalsSection: {
      display: 'flex',
      justifyContent: 'flex-end',
      marginBottom: '10px',
    },
    totalsBox: {
      width: '280px',
    },
    totalRow: {
      display: 'flex',
      justifyContent: 'space-between',
      padding: '4px 0',
      borderBottom: '1px solid #ddd',
    },
    grandTotalRow: {
      display: 'flex',
      justifyContent: 'space-between',
      padding: '4px 0',
      fontWeight: 'bold',
      borderBottom: '2px solid #000',
    },
    amountDueRow: {
      display: 'flex',
      justifyContent: 'space-between',
      padding: '4px 0',
      fontWeight: 'bold',
      fontSize: '13px',
    },
    paymentNote: {
      fontSize: '11px',
      fontWeight: 'bold',
      textAlign: 'center' as const,
      margin: '15px 0',
      padding: '8px',
      backgroundColor: '#f9f9f9',
      border: '1px solid #ddd',
    },
    footerNote: {
      fontSize: '10px',
      color: '#333',
      marginBottom: '20px',
      padding: '10px',
      backgroundColor: '#f9f9f9',
    },
    signatureLine: {
      borderBottom: '1px solid #000',
      width: '300px',
      marginTop: '30px',
    },
    signatureLabel: {
      fontSize: '10px',
      marginTop: '4px',
    },
    regulatoryInfo: {
      fontSize: '9px',
      color: '#666',
      marginTop: '20px',
      paddingTop: '15px',
      borderTop: '1px solid #ddd',
    },
    poweredBy: {
      fontSize: '9px',
      color: '#999',
      textAlign: 'left' as const,
      marginTop: '20px',
    },
  };

  console.log(self?.email?.includes('dummy'), "self?.email?.includes('dummy')", self?.email)

  return (
    <Box minH="100vh" bg={pageBgColor} p={{ base: 2, md: 4 }}>
      {/* Action Buttons */}
      <Box maxW="800px" mx="auto" mb={4}>
        <HStack gap={2} justify="space-between" flexWrap="wrap">
          <ButtonComponent variant="secondary" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={16} /> Back
          </ButtonComponent>
          <HStack gap={2}>
            <ButtonComponent size="sm" onClick={handleDownload} isLoading={isGeneratingPDF} disabled={isGeneratingPDF}>
              <Download size={16} /> {isGeneratingPDF ? 'Generating...' : 'Download PDF'}
            </ButtonComponent>
            <ButtonComponent
              variant="secondary"
              size="sm"
              onClick={handleEmailInvoice}
              isLoading={isSendingEmail}
              disabled={self?.email?.includes('dummy')}

            >
              <Mail size={16} /> {isSendingEmail ? 'Sending...' : 'Email Invoice'}
            </ButtonComponent>
          </HStack>
        </HStack>
      </Box>

      {/* Invoice Content */}
      <div ref={invoiceRef} style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <div style={styles.companyName}>{companyName}</div>
            <div style={styles.companyAddress}>
              {companyAddress && (
                <>
                  {companyAddress}
                  <br />
                </>
              )}
              {companyPhone && <>Phone: {companyPhone}</>}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={styles.receiptTitle}>Receipt</div>
            <div style={styles.invoiceNumber}>Invoice #{invoiceNumber}</div>
            <div style={styles.printedDate}>Printed {printedDate}</div>
          </div>
        </div>

        {/* Two Column Info */}
        <div style={styles.infoSection}>
          <div style={styles.infoColumn}>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Call #</span>
              <span style={styles.infoValue}>{invoiceNumber}</span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Tow Reason</span>
              <span style={styles.infoValue}>{(towRequest as any)?.towReason || 'Tow'}</span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Driver</span>
              <span style={styles.infoValue}>{driverName}</span>
            </div>
            {truckNumber && (
              <div style={styles.infoRow}>
                <span style={styles.infoLabel}>Truck</span>
                <span style={styles.infoValue}>{truckNumber}</span>
              </div>
            )}
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Date/Time Requested</span>
              <span style={styles.infoValue}>{requestedDateTime}</span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Date/Time Completed</span>
              <span style={styles.infoValue}>{completedDateTime}</span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Contact</span>
              <span style={styles.infoValue}>
                {requesterName}, {requesterPhone}
              </span>
            </div>
          </div>
          <div style={styles.infoColumn}>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Authorized by</span>
              <span style={styles.infoValue}>{requesterName}</span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Tow From</span>
              <span style={styles.infoValue}>{towFrom}</span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Tow To</span>
              <span style={styles.infoValue}>{towTo}</span>
            </div>
          </div>
        </div>

        {/* Vehicle Table */}
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Year</th>
              <th style={styles.th}>Make</th>
              <th style={styles.th}>Model</th>
              <th style={styles.th}>Color</th>
              <th style={styles.th}>VIN</th>
              <th style={styles.th}>Plate</th>
              <th style={styles.th}>Odometer</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={styles.td}>{vehicleYear}</td>
              <td style={styles.td}>{vehicleMake}</td>
              <td style={styles.td}>{vehicleModel}</td>
              <td style={styles.td}>{vehicleColor}</td>
              <td style={styles.td}>{vehicleVin}</td>
              <td style={styles.td}>{vehiclePlate}</td>
              <td style={styles.td}>{vehicleOdometer}</td>
            </tr>
          </tbody>
        </table>

        {/* Charges Table */}
        {chargeRows.length > 0 && (
          <>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.chargesTh}>Charge Description</th>
                  <th style={{ ...styles.chargesTh, textAlign: 'right', width: '80px' }}>Quantity</th>
                  <th style={{ ...styles.chargesTh, textAlign: 'right', width: '80px' }}>Price</th>
                  <th style={{ ...styles.chargesTh, textAlign: 'right', width: '80px' }}>Line Total</th>
                </tr>
              </thead>
              <tbody>
                {chargeRows.map((row, index) => (
                  <tr key={index}>
                    <td style={isConsentTow ? styles.chargesTdNoBorder : styles.chargesTd}>{row.description}</td>
                    <td style={isConsentTow ? styles.chargesTdRightNoBorder : styles.chargesTdRight}>
                      {row.isMileage ? `${row.quantity} miles` : row.quantity}
                    </td>
                    <td style={isConsentTow ? styles.chargesTdRightNoBorder : styles.chargesTdRight}>
                      {row.isMileage ? '-' : `$${row.price.toFixed(2)}`}
                    </td>
                    <td style={isConsentTow ? styles.chargesTdRightNoBorder : styles.chargesTdRight}>
                      {row.isMileage ? `${row.quantity} miles` : `$${row.lineTotal.toFixed(2)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div style={styles.totalsSection}>
              <div style={styles.totalsBox}>
                <div style={styles.totalRow}>
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div style={styles.totalRow}>
                  <span>Taxes</span>
                  <span>${taxes.toFixed(2)}</span>
                </div>
                <div style={styles.grandTotalRow}>
                  <span>Grand Total</span>
                  <span>${grandTotal.toFixed(2)}</span>
                </div>
                <div style={styles.amountDueRow}>
                  <span>Amount Due:</span>
                  <span>${amountDue.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {grandTotal > 0 && (
              <div style={styles.paymentNote}>
                Payment of ${grandTotal.toFixed(2)} applied on {printedDate}
              </div>
            )}
          </>
        )}

        {/* Footer Note */}
        <div style={styles.footerNote}>
          {companyName} appreciates your business; if you have any questions regarding this invoice, please contact us
          {companyPhone && ` at ${companyPhone}`}.
        </div>

        {/* Signature */}
        <div style={{ margin: '25px 0' }}>
          <div style={styles.signatureLine}></div>
          <div style={styles.signatureLabel}>Signature</div>
        </div>

        {/* Regulatory Info */}
        <div style={styles.regulatoryInfo}>
          <p>
            You may direct all complaints to your local Department of Licensing & Regulation or through the towing company's
            official contact channels.
          </p>
        </div>

        {/* Powered By */}
        <div style={styles.poweredBy}>Created with Hits Towing Manager | www.hitstowingmanager.com</div>
      </div>
    </Box>
  );
}
