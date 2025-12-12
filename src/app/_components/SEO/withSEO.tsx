'use client';

import { ComponentType } from 'react';
import { PageSEO } from './PageSEO';

interface WithSEOProps {
  page: string;
  noIndex?: boolean;
  title?: string;
  description?: string;
  keywords?: string;
}

export function withSEO<P extends object>(
  WrappedComponent: ComponentType<P>,
  seoProps: WithSEOProps
) {
  const ComponentWithSEO = (props: P) => {
    return (
      <>
        <PageSEO {...seoProps} />
        <WrappedComponent {...props} />
      </>
    );
  };

  ComponentWithSEO.displayName = `withSEO(${WrappedComponent.displayName || WrappedComponent.name})`;

  return ComponentWithSEO;
}
