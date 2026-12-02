export function toastQueue(state, action) {
  if (action.type === 'dismiss') return state.filter((item) => item.id !== action.id);
  if (action.type !== 'show' || !action.toast.message?.trim()) return state;
  const toast = { ...action.toast, message: action.toast.message.trim() };
  if (state.some((item) => item.message === toast.message && item.type === toast.type)) return state;
  // Keep the visible message; bound pending messages during bursts of API failures.
  return [...state.slice(0, 4), toast];
}
