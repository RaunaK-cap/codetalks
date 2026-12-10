-- Admins skip the daily credit limit. Set by hand in the database.
ALTER TABLE "user" ADD COLUMN     "isAdmin" BOOLEAN NOT NULL DEFAULT false;
