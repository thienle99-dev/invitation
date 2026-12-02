CREATE TABLE IF NOT EXISTS rsvps (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  guest_name varchar(120) NOT NULL,
  phone varchar(20),
  reply text NOT NULL CHECK (reply IN (
    'Chắc chắn mình sẽ đến!',
    'Tiếc quá, mình không tham dự được'
  )),
  message varchar(1000),
  created_at timestamptz NOT NULL DEFAULT now()
);
