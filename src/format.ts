const dateFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei' });

/** 臺北時間的 YYYY-MM-DD。 */
export const formatDate = (iso: string) => dateFormat.format(new Date(iso));
