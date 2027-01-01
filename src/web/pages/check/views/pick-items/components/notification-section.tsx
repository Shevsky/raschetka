import { Checkbox, Stack } from '@mantine/core';
import { observer } from 'mobx-react-lite';
import { useContext } from 'react';
import { formatMoney } from '~/utils/formatters/format-money';
import { formatPlural } from '~/utils/formatters/format-plural';
import { sumBy } from '~/utils/misc/sum-by';
import { NotificationCard } from '~/web/components/cards/notification-card';
import { CheckContext } from '~/web/pages/check/check.context';

export const NotificationSection = observer(() => {
  const store = useContext(CheckContext);

  const remaining = store.remainingItems;

  if (!remaining.length) {
    return (
      <NotificationCard>
        Свободных товаров нет. Нажми <b>«Продолжить»</b>, чтобы проверить итог без личных позиций.
      </NotificationCard>
    );
  }

  if (store.canPickAllItems) {
    const count = formatPlural(remaining.length, '{} позиция', '{} позиции', '{} позиций');
    const picked = store.selfPickedItemIds.length;

    return (
      <Stack gap="md">
        <NotificationCard withClose>
          👋 <b>Остался только ты!</b>
          <br />
          Все остальные уже выбрали свои позиции. Проверь, всё ли оставшееся твоё.
        </NotificationCard>
        <Checkbox
          label={`Выбрать всё · ${count} на ${formatMoney(sumBy(remaining, 'sum'))}`}
          checked={picked === remaining.length}
          indeterminate={picked > 0 && picked < remaining.length}
          onChange={(event) => store.handlePickAllItems(event.currentTarget.checked)}
        />
      </Stack>
    );
  }

  return (
    <NotificationCard withClose>
      📋 Выбери свои товары и&nbsp;нажми кнопку <b>&laquo;Продолжить&raquo;</b> внизу.
      <br />
      <br />
      Можно скроллить вниз ⬇️
    </NotificationCard>
  );
});
