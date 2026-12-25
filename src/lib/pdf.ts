import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { buildReport, reportFileName } from '@/lib/report';
import type { Trip } from '@/types';

/** iPhones save files from the share sheet, so a separate save button is Android-only. */
export const HAS_SAVE_BUTTON = Platform.OS === 'android';
export const HAS_SEND_BUTTON = true;

/** Makes the PDF on the phone and opens the share sheet: WhatsApp, Drive, email. */
export async function sendPdf(trip: Trip): Promise<void> {
  const { uri } = await Print.printToFileAsync({ html: buildReport(trip) });
  const file = new File(Paths.cache, reportFileName(trip));
  if (file.exists) file.delete();
  await new File(uri).copy(file);
  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/pdf',
    UTI: 'com.adobe.pdf',
    dialogTitle: trip.name,
  });
}

/** Opens Android's own "Save as PDF" screen, where the person picks the folder. */
export async function savePdf(trip: Trip): Promise<void> {
  await Print.printAsync({ html: buildReport(trip) });
}
