import type { UserProfile, UserRole } from '../Redux/userSlice';

export const getUserFullName = (
  user: UserProfile | null,
  role: UserRole,
): string => {
  if (!user) {
    return role === 'collector' ? 'Collector' : 'User';
  }
  const combined = `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim();
  return (
    user.fullName?.trim() ||
    combined ||
    (role === 'collector' ? 'Collector' : 'User')
  );
};

export const getUserInitials = (
  user: UserProfile | null,
  role: UserRole,
): string => {
  if (!user) {
    return role === 'collector' ? 'C' : 'U';
  }
  const first = user.firstName?.trim()?.[0] ?? '';
  const last = user.lastName?.trim()?.[0] ?? '';
  const initials = `${first}${last}`.toUpperCase();
  return initials || (role === 'collector' ? 'C' : 'U');
};
