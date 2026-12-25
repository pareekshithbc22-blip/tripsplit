import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Share } from 'react-native';

import { Button } from '@/components/Button';
import { Section } from '@/components/Section';
import { Txt } from '@/components/Txt';
import { haptics } from '@/lib/haptics';
import { HAS_SAVE_BUTTON, HAS_SEND_BUTTON, savePdf, sendPdf } from '@/lib/pdf';
import { buildSummary } from '@/lib/summary';
import { encodeTrip } from '@/lib/tripCode';
import { colors } from '@/theme';
import type { Trip } from '@/types';

export function ShareSection({ trip }: { trip: Trip }) {
  const [notice, setNotice] = useState<{ text: string; failed?: boolean } | null>(null);

  const copy = async (text: string, done: string) => {
    try {
      await Clipboard.setStringAsync(text);
      haptics.success();
      setNotice({ text: done });
    } catch {
      setNotice({ text: 'Copying didn’t work. Try again.', failed: true });
    }
  };

  const [busy, setBusy] = useState(false);
  const makePdf = async (action: (trip: Trip) => Promise<void>) => {
    setBusy(true);
    setNotice(null);
    try {
      await action(trip);
    } catch {
      setNotice({ text: 'The PDF couldn’t be made. Try again.', failed: true });
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    const summary = buildSummary(trip);
    try {
      await Share.share({ message: summary });
      setNotice(null);
    } catch {
      await copy(summary, 'Sharing isn’t available here, so the summary was copied instead.');
    }
  };

  return (
    <Section
      title="Share with the group"
      hint="Send a message or a PDF. A trip code lets a friend open this trip in their own TripSplit."
    >
      <Button label="Share on WhatsApp" icon="logo-whatsapp" onPress={share} />
      {HAS_SEND_BUTTON && (
        <Button
          label="Send as PDF"
          icon="document-text-outline"
          kind="secondary"
          disabled={busy}
          onPress={() => makePdf(sendPdf)}
        />
      )}
      {HAS_SAVE_BUTTON && (
        <Button
          label="Download PDF"
          icon="download-outline"
          kind="secondary"
          disabled={busy}
          onPress={() => makePdf(savePdf)}
        />
      )}
      <Button
        label="Export trip code"
        icon="copy-outline"
        kind="secondary"
        haptic={null}
        onPress={() => copy(encodeTrip(trip), 'Trip code copied. Paste it into your group chat.')}
      />
      {notice && (
        <Txt
          variant="label"
          color={notice.failed ? colors.red : colors.green}
          accessibilityLiveRegion="polite"
        >
          {notice.text}
        </Txt>
      )}
    </Section>
  );
}
