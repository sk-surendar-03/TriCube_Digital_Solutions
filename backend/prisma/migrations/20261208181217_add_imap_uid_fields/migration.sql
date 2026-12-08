-- AlterTable
ALTER TABLE `enquiry_messages` ADD COLUMN `imap_uid` INTEGER NULL,
    ADD COLUMN `imap_uid_validity` INTEGER NULL;

-- CreateIndex
CREATE INDEX `enquiry_messages_imap_uid_imap_uid_validity_idx` ON `enquiry_messages`(`imap_uid`, `imap_uid_validity`);
