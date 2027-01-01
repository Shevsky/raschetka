import { CheckParticipantModel } from '~/persistence';

// Связь user может быть не загружена и у зарегистрированного участника.
export function isGuest(participant: CheckParticipantModel): boolean {
  return participant.userId === null;
}

export function getParticipantName(participant: CheckParticipantModel): string {
  if (isGuest(participant)) {
    return participant.guestName?.trim() || 'Гость';
  }

  return participant.user?.name ?? 'Участник';
}
