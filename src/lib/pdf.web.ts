import { buildReport } from '@/lib/report';
import type { Trip } from '@/types';

export const HAS_SAVE_BUTTON = true;
export const HAS_SEND_BUTTON = false;

/** The browser's print window, which offers "Save as PDF". Used when testing on a laptop. */
export async function savePdf(trip: Trip): Promise<void> {
  document.getElementById('trip-report')?.remove();
  const frame = document.createElement('iframe');
  frame.id = 'trip-report';
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden';
  frame.srcdoc = buildReport(trip);
  await new Promise((resolve) => {
    frame.onload = resolve;
    document.body.appendChild(frame);
  });
  frame.contentWindow?.print();
}

export const sendPdf = savePdf;
