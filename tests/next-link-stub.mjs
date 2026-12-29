import React from 'react';

export default function NextLinkStub({ href, children, ...rest }) {
  const normalizedHref = typeof href === 'string' ? href : String(href ?? '#');
  return React.createElement('a', { href: normalizedHref, ...rest }, children);
}
