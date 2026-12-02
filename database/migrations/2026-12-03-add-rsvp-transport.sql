ALTER TABLE rsvps
ADD COLUMN IF NOT EXISTS transport text CHECK (transport IS NULL OR transport IN (
  'Tự đi đến',
  'Liên hệ Chúc'
));
