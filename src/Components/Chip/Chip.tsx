import React, { ComponentProps, forwardRef } from 'react';
import clsx from 'clsx';
import { Box, BoxDerived, BoxDerivedProps, type BoxProps } from '../Box';
import { classPrefix } from '../../utils/classPrefix';
import { createPolymorphic, PolymorphicProps } from '../../types/polymorphic';
import { Close as CloseIcon } from '../Icon';
import { CompositeProps } from '@floating-ui/react';

//---------------------------------------------------------------
// Types
//---------------------------------------------------------------

export const sizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
export type ChipSize = (typeof sizes)[number];

export type ContentProps = BoxDerivedProps & ComponentProps<'span'>;

export type Variant = 'solid' | 'base' | 'outlined' | 'ghost' | (string & {});
export type Intent =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | (string & {});

export type OwnChipProps = {
  intent?: Intent;
  variant?: Variant;
  size?: ChipSize;

  contentProps?: ContentProps;

  noInteraction?: boolean; // removes hover/active interaction styles

  disabled?: boolean;
  selected?: boolean; // selected / current (pagination, tabs)

  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;

  startSlot?: React.ReactNode;
  endSlot?: React.ReactNode;

  iconOnly?: boolean;

  onRemove?: () => void;
};

type ImplChipProps = OwnChipProps &
  Omit<BoxProps, 'size'> &
  ComponentProps<'button'> & {
    as: React.ElementType;
  };

export type ChipProps = OwnChipProps & Omit<BoxProps, 'size'>;

//-----------------------------------------------------------
// Helpers
//-----------------------------------------------------------
export const prefix = (name: string = '') => {
  return classPrefix(`--chip${name}`);
};

//-----------------------------------------------------------
// Chip implementation
//-----------------------------------------------------------

const ImplChip = (
  {
    as,
    className,
    children,
    intent = 'primary',
    variant = 'base',
    size = 'md',

    contentProps,

    noInteraction = false,

    rounded = 'sm',

    startIcon,
    endIcon,

    startSlot,
    endSlot,

    iconOnly = false,

    disabled = false,
    selected = false,

    onRemove,

    onClick,
    onKeyDown,

    whiteSpace = 'nowrap',
    lineHeight = 1,

    ...rest
  }: ImplChipProps,
  ref: React.Ref<any>,
) => {
  const { href, target, rel } = rest as any;

  const removable = onRemove != null;

  if (iconOnly && children == null) {
    console.warn('Chip: `iconOnly` requires children.');
  }

  if (iconOnly && (startIcon || endIcon)) {
    console.warn('Chip: `iconOnly` cannot be used together with `startIcon` or `endIcon`.');
  }

  if (iconOnly && removable) {
    console.warn('Chip: `iconOnly` cannot be used together with `onRemove`.');
  }

  const resolvedAs: React.ElementType = removable ? 'div' : (as ?? 'button');

  if (href && onClick) {
    console.warn('Chip: both href and onClick provided. href takes priority.');
  }

  const isButton = resolvedAs === 'button';
  const isLink = resolvedAs === 'a' || (!!href && !isButton && !removable);
  const isInteractive = (isButton || isLink || !!onClick) && !disabled && !noInteraction;
  // const isInteractive =
  //     (isButton || isLink || !!onClick) && !disabled && !removable && !noInteraction;

  const handleClick = (e: React.MouseEvent<any>) => {
    if (disabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    onClick?.(e);
  };

  const handleKeyDown = (e: React.KeyboardEvent<any>) => {
    if (disabled) {
      e.preventDefault();
      return;
    }

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick(e as any);
    }

    onKeyDown?.(e);
  };

  const handleRemove = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation(); // 🔥 critical
    e.preventDefault();
    if (disabled) return;
    onRemove?.();
  };

  return (
    <Box
      {...rest}
      as={resolvedAs}
      aria-disabled={disabled || undefined} // safe for any element
      aria-pressed={isButton ? selected : undefined} // only for toggle buttons (not links)
      role={!isButton && !isLink && isInteractive ? 'button' : undefined} // add for custom interactive elements (not button/link)
      rel={isLink ? (target === '_blank' ? (rel ?? 'noopener noreferrer') : rel) : undefined} // prevent window.opener security issues
      tabIndex={isInteractive ? 0 : -1} // enable focus for non-focusable interactive elements (link/button focusable)
      ref={ref}
      className={clsx(prefix(), className)}
      disabled={isButton ? disabled : undefined}
      rounded={rounded}
      whiteSpace={whiteSpace}
      lineHeight={lineHeight}
      type={isButton ? 'button' : undefined}
      onClick={isInteractive ? handleClick : undefined}
      onKeyDown={!isButton && !isLink && isInteractive ? handleKeyDown : undefined}
      data-variant={variant}
      data-intent={intent}
      data-size={size}
      data-icon-only={iconOnly || undefined}
      data-removable={removable || undefined}
      data-disabled={disabled || undefined}
      data-selected={selected || undefined}
      data-interactive={isInteractive || undefined}
    >
      {/* START ICON */}
      {startIcon != null && <span className={prefix(`__icon`)}>{startIcon}</span>}

      {/* START SLOT */}
      {startSlot != null && <span className={prefix('__slot')}>{startSlot}</span>}

      {/* CONTENT */}
      {!iconOnly && (
        <BoxDerived
          {...contentProps}
          as="span"
          className={clsx(prefix(`__content`), contentProps?.className)}
        >
          {children}
        </BoxDerived>
      )}

      {/* ICON ONLY */}
      {iconOnly && <span className={prefix('__icon')}>{children}</span>}

      {/* END SLOT */}
      {endSlot != null && <span className={prefix('__slot')}>{endSlot}</span>}

      {/* END ICON */}
      {endIcon != null && <span className={prefix(`__icon`)}>{endIcon}</span>}

      {removable && (
        <Box
          as="button"
          type="button"
          rounded="xs"
          className={prefix('__remove')}
          aria-label={typeof children === 'string' ? `Remove ${children}` : 'Remove'}
          onClick={handleRemove}
          onKeyDown={(e) => {
            e.stopPropagation();
          }}
          disabled={disabled}
        >
          <span className={prefix('__remove-icon')}>
            <CloseIcon />
          </span>
        </Box>
      )}
    </Box>
  );
};

export const Chip = createPolymorphic<ChipProps, 'button'>(forwardRef(ImplChip), 'Chip');

// Chip.displayName = 'Chip';

// export { Chip };
