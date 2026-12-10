export function getAccountDestination(account) {
  if (account?.profile?.role === 'doctor') return '/doctor'
  if (account?.doctorRequest?.status === 'pending') {
    return '/doctor/pending'
  }
  return '/patient'
}
