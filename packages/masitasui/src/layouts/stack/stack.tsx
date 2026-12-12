import { forwardRef } from 'react';
import { Flex, type FlexProps } from '../../layouts/flex/flex';

export type StackProps = Omit<FlexProps, 'direction'> & {
  direction?: 'vertical' | 'horizontal';
};

export const Stack = forwardRef<HTMLDivElement, StackProps>(function Stack(
  { direction = 'vertical', gap = 4, ...rest },
  ref,
) {
  return (
    <Flex
      ref={ref}
      direction={direction === 'vertical' ? 'column' : 'row'}
      gap={gap}
      {...rest}
    />
  );
});
