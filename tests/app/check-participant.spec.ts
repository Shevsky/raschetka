import { getCheckFilledMessage } from '~/app/bot/core/messages/checks.messages';
import { CheckModel, CheckParticipantModel, UserModel } from '~/persistence';
import { calculateParticipantSums } from '~/utils/business/calculate-participant-sums';
import { getParticipantName, isGuest } from '~/utils/business/check-participant';

const author = { id: 'author', name: 'Ира' } as UserModel;
const member: CheckParticipantModel = {
  id: 'p1',
  checkId: 'check',
  userId: author.id,
  user: author,
  guestName: null,
  filled: true,
  items: [],
  itemGroups: []
};
const guest: CheckParticipantModel = {
  ...member,
  id: 'p2',
  userId: null,
  user: null,
  guestName: 'Катя',
  filled: false
};
const check = {
  id: 'check',
  title: 'Обед',
  userId: author.id,
  participants: [member, guest],
  tipsSum: 1000,
  items: [{ id: 'free', participantId: null, groupId: null }]
} as CheckModel;

describe('Участники чека', () => {
  test('Отсутствие загруженного профиля не делает участника гостем', () => {
    const unloaded = { ...member, user: undefined };
    expect(isGuest(unloaded)).toBe(false);
    expect(getParticipantName(unloaded)).toBe('Участник');
    expect(getParticipantName(member)).toBe('Ира');
    expect(isGuest(guest)).toBe(true);
    expect(getParticipantName(guest)).toBe('Катя');
  });

  test('Гость и зарегистрированный участник получают равные доли общего и чаевых', () => {
    const group = { id: 'group', name: 'Общее', checkId: check.id };
    const sharedCheck = {
      ...check,
      itemGroups: [{ ...group, participants: [member, guest], items: [{ sum: 10001 }] }]
    } as CheckModel;

    for (const participant of [member, guest]) {
      const sums = calculateParticipantSums(sharedCheck, { ...participant, itemGroups: [group] });
      expect(sums.itemGroupsSums.get(group)).toBe(5001);
      expect(sums.tipsSum).toBe(500);
      expect(sums.totalSum).toBe(5501);
    }
  });

  test('Бот не ждёт выбора от гостя, даже если остались свободные товары', () => {
    const [message] = getCheckFilledMessage(check, author, member);
    expect(message).toContain('Все заполнили свои чеки');
    expect(message).not.toContain('Катя');
    expect(message).not.toContain('tg://');
  });

  test('Бот ждёт участника без загруженного профиля и не создаёт битую ссылку', () => {
    const other = { ...member, id: 'p3', userId: 'other', user: undefined, filled: false };
    const [message] = getCheckFilledMessage({ ...check, participants: [member, guest, other] }, author, member);
    expect(message).toContain('ещё 1 кто не заполнил свой чек (это Участник)');
    expect(message).not.toContain('tg://');
  });

  test('У зарегистрированного участника сохраняется упоминание Telegram', () => {
    const user = { id: 'other', name: 'Иван', accounts: [{ provider: 'TELEGRAM', providerId: '123' }] } as UserModel;
    const other = { ...member, id: 'p3', userId: user.id, user };
    const [message] = getCheckFilledMessage({ ...check, participants: [member, guest, other] }, author, other);
    expect(message).toContain('tg://user?id=123');
    expect(message).toContain('Иван');
  });
});
