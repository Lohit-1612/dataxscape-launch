import React from 'react';

export interface ProtectedRouteProps {
  isAllowed?: boolean;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  isAllowed = true,
  fallback = null,
  children,
}) => (isAllowed ? <>{children}</> : <>{fallback}</>);
