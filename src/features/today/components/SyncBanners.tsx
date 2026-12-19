import { View } from 'react-native';

import { Banner } from '@/components/Banner';
import { Button } from '@/components/Button';
import { colors } from '@/theme';
import { screen } from '../styles';

/** Only shown when something needs attention: offline, failed syncs, or visits still waiting. */
export function SyncBanners({ online, failed, unsynced, onRetryAll }: { online: boolean | null; failed: number; unsynced: number; onRetryAll: () => void }) {
  return (
    <View style={screen.banners}>
      {online === false && <Banner icon="cloud-offline" text="Offline – visits are saved on this phone" fg={colors.warn} bg={colors.warnBg} />}
      {failed > 0 ? (
        <Banner icon="alert-circle" text={`${failed} failed to sync · ${unsynced} not synced yet`} fg={colors.danger} bg={colors.dangerBg}>
          <Button primary tone="danger" icon="refresh" label="Retry failed syncs" onPress={onRetryAll} hint="Tries to send every unsynced visit again" />
        </Banner>
      ) : unsynced > 0 ? (
        <Banner icon="cloud-upload-outline" text={`${unsynced} saved on phone – waiting to sync`} fg={colors.info} bg={colors.infoBg} />
      ) : null}
    </View>
  );
}
