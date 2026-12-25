CREATE TABLE realms (
  room TEXT PRIMARY KEY, rev INTEGER NOT NULL, stamp TEXT NOT NULL, state TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE heroes (
  room TEXT NOT NULL, owner TEXT NOT NULL, profile TEXT NOT NULL,
  PRIMARY KEY(room, owner)
);
