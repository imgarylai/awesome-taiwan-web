/** 分類的唯一來源；順序就是 README 與網站的顯示順序。 */
export const CATEGORIES = [
  { id: 'payment', name: '金流' },
  { id: 'einvoice', name: '電子發票' },
  { id: 'validation', name: '表單驗證' },
  { id: 'address', name: '地址與郵遞區號' },
  { id: 'bank', name: '銀行代碼' },
  { id: 'date', name: '日期與工作日' },
  { id: 'logistics', name: '物流' },
  { id: 'login', name: '登入與身分' },
  { id: 'sms', name: '簡訊通知' },
  { id: 'public-data', name: '公共資料' },
  { id: 'other', name: '其他' },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];
