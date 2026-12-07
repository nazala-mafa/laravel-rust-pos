const formatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' });

export const formatDateTime = (value?: string | null) => (value ? formatter.format(new Date(value)) : '-');
export const formatDate = (value?: string | null) => (value ? dateFormatter.format(new Date(value)) : '-');
