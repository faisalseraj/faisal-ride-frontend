// CustomTabs.tsx
import { ConditionalValue, Tabs } from '@chakra-ui/react';
import { ReactElement, ReactNode } from 'react';

type TabItem = {
  title: string | ReactNode;
  value: string;
  icon?: ReactNode;
  content: ReactNode;
  disabled?: boolean;
};

type CustomTabsProps = {
  items: TabItem[];
  onChangeHandler?: any;

  variant?: ConditionalValue<'outline' | 'line' | 'subtle' | 'enclosed' | 'plain' | undefined>;
};

const CustomTabs = ({ items, variant = 'outline', onChangeHandler, ...rest }: CustomTabsProps) => {
  return (
    <Tabs.Root variant={variant} defaultValue={items[0].value} {...rest}>
      <Tabs.List gap={10} bg="gray.600" rounded="l3" p="4" w={'100%'}>
        {items.map((item) => (
          <Tabs.Trigger
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            color={'white'}
            {...(onChangeHandler ? { onClick: () => (item.disabled ? null : onChangeHandler(item.value)) } : {})}
          >
            {item.icon && <span style={{ marginRight: '0.5rem' }}>{item.icon}</span>}
            {typeof item.title === 'string' ? item.title : <>{item.title}</>}
          </Tabs.Trigger>
        ))}
      </Tabs.List>

      {items.map((item) => (
        <Tabs.Content key={item.value} value={item.value}>
          {item.content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
};

export default CustomTabs;
