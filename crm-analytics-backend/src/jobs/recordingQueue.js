const PQueue = require('p-queue').default;
const { uploadRecording } = require('../upload');
const pool = require('../db');

const queue = new PQueue({ concurrency: 1 });

function addRecordingJob(fileBuffer, fileName, mimeType, callId) {
  queue.add(async () => {
    try {
      console.log(`Processing upload for call ${callId}...`);
      const s3Key = await uploadRecording(fileBuffer, fileName, mimeType);
      await pool.query(
        'INSERT INTO recordings (call_id, s3_key) VALUES ($1, $2)',
        [callId, s3Key]
      );
      console.log(`Upload complete for call ${callId}`);
    } catch (err) {
      console.error(`Upload failed for call ${callId}:`, err.message);
    }
  });
}

module.exports = { addRecordingJob };