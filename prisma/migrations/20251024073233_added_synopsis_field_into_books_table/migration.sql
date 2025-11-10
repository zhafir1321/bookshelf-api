/*
  Warnings:

  - Added the required column `synopsis` to the `books` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `books` ADD COLUMN `synopsis` VARCHAR(191) NOT NULL;
