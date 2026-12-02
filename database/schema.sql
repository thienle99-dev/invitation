CREATE TABLE IF NOT EXISTS rsvps (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  guest_name varchar(120) NOT NULL,
  reply text NOT NULL CHECK (reply IN (
    'Chắc chắn mình sẽ đến!',
    'Tiếc quá, mình không tham dự được'
  )),
  transport text CHECK (transport IS NULL OR transport IN (
    'Tự đi đến',
    'Liên hệ Chúc'
  )),
  message varchar(1000),
  created_at timestamptz NOT NULL DEFAULT now()
);
