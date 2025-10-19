-- Reset sync status to pending for all records
USE emma_robot;
UPDATE baby_names SET sync_status = 'pending' WHERE sync_status = 'failed';
SELECT 'Sync status reset to pending' as message;
SELECT sync_status, COUNT(*) as count FROM baby_names GROUP BY sync_status;
