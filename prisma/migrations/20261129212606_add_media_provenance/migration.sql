-- AlterTable
ALTER TABLE `Market` ADD COLUMN `imageCredit` VARCHAR(200) NULL,
    ADD COLUMN `imageSourceUrl` VARCHAR(300) NULL,
    ADD COLUMN `imageUrl` VARCHAR(300) NULL,
    ADD COLUMN `sourceName` VARCHAR(120) NULL,
    ADD COLUMN `sourceUrl` VARCHAR(300) NULL,
    ADD COLUMN `status` VARCHAR(40) NULL;

-- AlterTable
ALTER TABLE `Product` ADD COLUMN `imageCredit` VARCHAR(200) NULL,
    ADD COLUMN `imageSourceUrl` VARCHAR(300) NULL,
    ADD COLUMN `imageUrl` VARCHAR(300) NULL,
    ADD COLUMN `sourceName` VARCHAR(120) NULL,
    ADD COLUMN `sourceUrl` VARCHAR(300) NULL;
