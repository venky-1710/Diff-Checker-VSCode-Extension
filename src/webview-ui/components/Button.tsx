import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  icon?: ReactNode;
}

export function Button({ variant = 'secondary', icon, children, className, ...rest }: ButtonProps): JSX.Element {
  const classes = ['btn', `btn-${variant}`, className].filter(Boolean).join(' ');

  return (
    <button className={classes} {...rest}>
      {icon}
      {children && <span>{children}</span>}
    </button>
  );
}
