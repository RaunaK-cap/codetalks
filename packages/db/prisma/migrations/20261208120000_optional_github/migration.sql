-- Let a user disconnect GitHub without losing their interviews or LinkedIn profile.
ALTER TABLE "Candidate" ALTER COLUMN "githubLogin" DROP NOT NULL;
ALTER TABLE "Candidate" ALTER COLUMN "github" DROP NOT NULL;
