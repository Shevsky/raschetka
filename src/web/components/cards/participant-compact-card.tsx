import { Text } from '@mantine/core';
import { IconCheck, IconX } from '@tabler/icons-react';
import { CheckParticipantModel } from '~/persistence';
import { getParticipantName, isGuest } from '~/utils/business/check-participant';
import { EmojiAvatar } from '~/web/components/avatars/emoji-avatar';
import { CompactCard } from '~/web/components/cards/compact-card';
import { UserCompactCard } from '~/web/components/cards/user-compact-card';
import { variables } from '~/web/utils/ui/variables';

type ParticipantCompactCardProps = {
  participant: CheckParticipantModel;
  withChevron?: boolean;
  onClick?(): void;
};

export const ParticipantCompactCard = ({ participant, withChevron, onClick }: ParticipantCompactCardProps) => {
  const guest = isGuest(participant);
  const status =
    !guest &&
    (participant.filled ? <IconCheck color={variables.colors.green6} size={22} /> : <IconX color={variables.colors.gray6} size={22} />);

  if (participant.user) {
    return <UserCompactCard user={participant.user} rightAccessory={status} withChevron={withChevron} onClick={onClick} />;
  }

  return (
    <CompactCard
      leftAccessory={<EmojiAvatar emoji="👤" color="gray" />}
      rightAccessory={status}
      withChevron={withChevron}
      onClick={onClick}
    >
      <Text size="sm" fw={500}>
        {getParticipantName(participant)}
      </Text>
      <Text c="dimmed" size="xs">
        Гость
      </Text>
    </CompactCard>
  );
};
