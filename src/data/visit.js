export const outcomes = [
  'Order placed',
  'Follow-up',
  'No order',
  'Shop closed',
];

export const SHOP_LIMIT = 100;
export const NOTE_LIMIT = 500;

export function validate({ shop, outcome, note, photo }) {
  const errors = {};
  if (
    !shop.trim() ||
    shop.length > SHOP_LIMIT ||
    !/[\p{L}\p{N}]/u.test(shop) ||
    /[\r\n]/.test(shop)
  ) {
    errors.shop = `Enter a shop name with a letter or number (up to ${SHOP_LIMIT} characters).`;
  }
  if (!outcomes.some(option => option === outcome)) {
    errors.outcome = 'Choose one outcome.';
  }
  if (
    note.length > NOTE_LIMIT ||
    (note.length && !note.trim()) ||
    note.includes('\0')
  ) {
    errors.note = `Enter up to ${NOTE_LIMIT} characters or leave this blank.`;
  }
  if (
    photo &&
    (!photo.startsWith('data:image/jpeg;base64,') ||
      photo.length <= 23 ||
      photo.length > 2000000)
  ) {
    errors.photo = 'Retake or remove this photo.';
  }
  return errors;
}
