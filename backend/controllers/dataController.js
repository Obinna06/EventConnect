const Data = require('../models/data');
const { s3Client, BUCKET, REGION } = require('../config/spaces');
const { PutObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

// GET all events
exports.getAllData = async (req, res) => {
  try {
    // This finds all events and joins the "clubs" collection for extra info
    const events = await Data.aggregate([
      {
        $lookup: {
          from: "clubs",             // collection name in MongoDB
          localField: "clubId",      // field in Data model
          foreignField: "_id",       // matching field in Clubs
          as: "club"                 // new field to store matched club
        }
      },
      {
        $unwind: {
          path: "$club",             // deconstructs the club array
          preserveNullAndEmptyArrays: true // allows events with no club
        }
      }
    ]);

    // Send the list of events as JSON
    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET a single event by ID
exports.getDataById = async (req, res) => {
  try {
    const event = await Data.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.status(200).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE an existing event
exports.updateData = async (req, res) => {
  try {
    const { id } = req.params; // Get ID from the URL
    // Update the document and return the new version
    const updatedEvent = await Data.findByIdAndUpdate(id, req.body, { new: true });
    if (!updatedEvent) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.status(200).json(updatedEvent); // Return updated event to client
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Presign function
exports.generatePresignUrl = async (req, res) => {
  console.log("hit");
  try {
    const file = req.file;
    const filename = `${Date.now()}-${file.originalname}`;
    
    const command = new PutObjectCommand({
      Bucket: BUCKET,
      Key: filename,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: "public-read"
    });

    await s3Client.send(command);
    
    const publicUrl = `https://${BUCKET}.${REGION}.digitaloceanspaces.com/${filename}`;
    res.json({ publicUrl });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ message: 'Upload failed' });
  }
};