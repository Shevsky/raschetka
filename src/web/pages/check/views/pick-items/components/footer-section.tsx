import { Box, Button, Group, Modal, Stack, Text } from '@mantine/core';
import { observer } from 'mobx-react-lite';
import { useContext, useState } from 'react';
import { formatMoney } from '~/utils/formatters/format-money';
import { formatPlural } from '~/utils/formatters/format-plural';
import { CheckContext } from '~/web/pages/check/check.context';
import { CheckViewType } from '~/web/pages/check/check.views';
import { mounted } from '~/web/utils/ui/mount-point';

export const FooterSection = mounted(
  'footer',
  observer(() => {
    const store = useContext(CheckContext);
    const [emptySelectionStep, setEmptySelectionStep] = useState<'warning' | 'confirmation' | null>(null);

    const itemsCount = store.selfPickedItemIds.length;
    const itemsSum = store.selfPickedItemsSum;

    const handleToConfirmPickedItems = () => {
      store.handleView({
        type: CheckViewType.CONFIRM_PICKED_ITEMS
      });
    };

    const handleContinue = () => {
      if (!itemsCount) {
        setEmptySelectionStep('warning');
      } else {
        handleToConfirmPickedItems();
      }
    };

    const handleReturn = () => setEmptySelectionStep(null);
    const isWarning = emptySelectionStep === 'warning';

    return (
      <Group align="center" justify="space-between" wrap="nowrap">
        {emptySelectionStep && (
          <Modal
            key={emptySelectionStep}
            onClose={handleReturn}
            title={isWarning ? 'Ты ничего не выбрал!' : 'Ты точно уверен, что не ошибся? Нужно выбрать свои товары!'}
            withCloseButton={false}
            opened
            centered
          >
            <Stack gap="sm">
              <Button onClick={handleReturn} data-autofocus>
                Вернуться к выбору
              </Button>
              <Button
                color="gray"
                variant="light"
                onClick={isWarning ? () => setEmptySelectionStep('confirmation') : handleToConfirmPickedItems}
              >
                {isWarning ? 'Я понимаю' : 'Я точно уверен'}
              </Button>
            </Stack>
          </Modal>
        )}
        <Button size="xs" color="blue" onClick={handleContinue}>
          Продолжить
        </Button>
        {itemsCount > 0 && (
          <Box>
            <Text size="xs" ta="right">
              <Text component="span">{itemsCount}</Text>
              &nbsp;
              <Text c="dimmed" component="span">
                {formatPlural(itemsCount, 'товар', 'товара', 'товаров')}
              </Text>
            </Text>
            <Text size="xs" mt={2} ta="right">
              <Text c="dimmed" component="span">
                На
              </Text>
              &nbsp;
              <Text component="span">{formatMoney(itemsSum)}</Text>
            </Text>
          </Box>
        )}
      </Group>
    );
  })
);
