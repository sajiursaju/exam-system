CREATE TABLE `teacher_permissions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `teacher_id` INTEGER NOT NULL,
    `permissions` JSON NOT NULL,
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `teacher_permissions_teacher_id_key` (`teacher_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `teacher_permissions`
ADD CONSTRAINT `teacher_permissions_teacher_id_fkey`
FOREIGN KEY (`teacher_id`)
REFERENCES `teachers` (`id`)
ON DELETE CASCADE
ON UPDATE CASCADE;