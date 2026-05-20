const express = require('express');
const router = express.Router();
const multer = require('multer');
const { addRecordingJob } = require('../jobs/recordingQueue');
const { getSignedRecordingUrl } = require('../upload');
const pool = require('../db');

const upload = multer({ storage: multer.memoryStorage() });

// Upload a recording (goes to background queue)
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const { callId } = req.body;
    const file = req.file;

    addRecordingJob(file.buffer, file.originalname, file.mimetype, callId);

    res.json({ message: 'Recording queued for upload successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get signed URL for a recording
router.get('/url/:recordingId', async (req, res) => {
  try {
    const { recordingId } = req.params;
    const result = await pool.query(
      'SELECT s3_key FROM recordings WHERE recording_id = $1',
      [recordingId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recording not found' });
    }
    const url = await getSignedRecordingUrl(result.rows[0].s3_key);
    res.json({ url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;