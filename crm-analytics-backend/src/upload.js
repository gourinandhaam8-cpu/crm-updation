const { PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const s3Client = require('./config/aws');
require('dotenv').config();

async function uploadRecording(fileBuffer, fileName, mimeType) {
  const params = {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: `recordings/${fileName}`,
    Body: fileBuffer,
    ContentType: mimeType,
  };
  await s3Client.send(new PutObjectCommand(params));
  return `recordings/${fileName}`;
}

async function getSignedRecordingUrl(s3Key) {
  const params = {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: s3Key,
  };
  const url = await getSignedUrl(
    s3Client,
    new GetObjectCommand(params),
    { expiresIn: 3600 }
  );
  return url;
}

module.exports = { uploadRecording, getSignedRecordingUrl };