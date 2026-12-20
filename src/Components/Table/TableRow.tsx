import type { HTMLAttributes, Ref } from 'react';
import { Box } from '../Box';

type TableRowProps = HTMLAttributes<HTMLTableRowElement> & {
  ref?: Ref<HTMLTableRowElement>;
};

export function TableRow({ className = '', ref, ...props }: TableRowProps) {
  return <Box as="tr" ref={ref} className={className} {...props} />;
}
