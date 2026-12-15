-- AlterEnum
BEGIN;
CREATE TYPE "Gender_new" AS ENUM ('MALE', 'FEMALE');
ALTER TABLE "public"."Guest" ALTER COLUMN "gender" DROP DEFAULT;
ALTER TABLE "Guest" ALTER COLUMN "gender" TYPE "Gender_new" USING ("gender"::text::"Gender_new");
ALTER TYPE "Gender" RENAME TO "Gender_old";
ALTER TYPE "Gender_new" RENAME TO "Gender";
DROP TYPE "public"."Gender_old";
COMMIT;

-- AlterTable
ALTER TABLE "Guest" ALTER COLUMN "gender" DROP DEFAULT;

-- AlterTable
ALTER TABLE "InvitationGroup" ADD COLUMN     "salutationPrefix" TEXT;

