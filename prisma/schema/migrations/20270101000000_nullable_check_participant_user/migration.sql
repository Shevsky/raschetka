ALTER TABLE "CheckParticipant"
    ALTER COLUMN "userId" DROP NOT NULL,
    ADD COLUMN "guestName" TEXT,
    ADD CONSTRAINT "CheckParticipant_identity_check" CHECK (
        ("userId" IS NOT NULL AND "guestName" IS NULL)
        OR ("userId" IS NULL AND "guestName" IS NOT NULL AND "guestName" ~ '[^[:space:]]')
    );
