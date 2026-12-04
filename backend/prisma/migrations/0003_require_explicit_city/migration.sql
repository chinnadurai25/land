-- Remove the Madurai default so new listings must provide their actual city.
ALTER TABLE `Location` ALTER COLUMN `city` DROP DEFAULT;
