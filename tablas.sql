CREATE DATABASE IF NOT EXISTS talentflow
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

CREATE USER 'talentflow_app'@'localhost'
IDENTIFIED BY 'MySQLPass';

GRANT SELECT, INSERT, UPDATE, DELETE
ON talentflow.*
TO 'talentflow_app'@'localhost';