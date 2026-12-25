CREATE TABLE explorers (
  room TEXT NOT NULL, player TEXT NOT NULL, shown TEXT NOT NULL, touched INTEGER NOT NULL,
  PRIMARY KEY(room, player)
);
--> statement-breakpoint
CREATE INDEX active_explorers ON explorers (room,touched);
--> statement-breakpoint
CREATE INDEX expired_explorers ON explorers (touched);
