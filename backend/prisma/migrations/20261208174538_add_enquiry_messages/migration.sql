-- CreateTable
CREATE TABLE `enquiry_messages` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `enquiry_id` INTEGER NOT NULL,
    `admin_id` INTEGER NULL,
    `direction` VARCHAR(10) NOT NULL,
    `from_email` VARCHAR(255) NOT NULL,
    `to_email` VARCHAR(255) NOT NULL,
    `subject` VARCHAR(500) NOT NULL,
    `body_text` TEXT NOT NULL,
    `body_html` LONGTEXT NULL,
    `message_id` VARCHAR(500) NULL,
    `in_reply_to` VARCHAR(500) NULL,
    `refs_header` TEXT NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    `failure_reason` TEXT NULL,
    `is_read` BOOLEAN NOT NULL DEFAULT true,
    `sent_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `enquiry_messages_message_id_key`(`message_id`),
    INDEX `enquiry_messages_enquiry_id_created_at_idx`(`enquiry_id`, `created_at`),
    INDEX `enquiry_messages_direction_is_read_idx`(`direction`, `is_read`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `enquiry_messages` ADD CONSTRAINT `enquiry_messages_enquiry_id_fkey` FOREIGN KEY (`enquiry_id`) REFERENCES `contact_enquiries`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `enquiry_messages` ADD CONSTRAINT `enquiry_messages_admin_id_fkey` FOREIGN KEY (`admin_id`) REFERENCES `admin_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
