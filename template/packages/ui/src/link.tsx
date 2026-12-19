import type { ComponentType, ReactNode } from "react";

export type UiLinkProps = {
  href: string;
  className?: string;
  title?: string;
  "aria-label"?: string;
  children: ReactNode;
};

export type UiLink = ComponentType<UiLinkProps>;

export function AnchorLink({ href, className, title, children, ...rest }: UiLinkProps) {
  return (
    <a href={href} className={className} title={title} {...rest}>
      {children}
    </a>
  );
}
