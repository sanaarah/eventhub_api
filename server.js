const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());

const eventsFile = path.join(__dirname, 'data', 'events.json');

// Read events
function readEvents() {
  try {
    return JSON.parse(fs.readFileSync(eventsFile, 'utf8'));
  } catch (e) {
    return [];
  }
}

// Write events
function writeEvents(events) {
  fs.writeFileSync(eventsFile, JSON.stringify(events, null, 2));
}

// ✅ Create event
app.post('/api/events', (req, res) => {
  const { title, description, date, location, maxAttendees } = req.body;

  if (!title || !date || !location || !maxAttendees) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  if (isNaN(maxAttendees) || maxAttendees <= 0) {
    return res.status(400).json({ error: 'maxAttendees must be a positive integer' });
  }

  const newEvent = {
    eventId: "EVT-" + Date.now(),
    title,
    description: description || "",
    date,
    location,
    maxAttendees: parseInt(maxAttendees),
    currentAttendees: 0,
    status: "upcoming"
  };

  const events = readEvents();
  events.push(newEvent);
  writeEvents(events);

  res.status(201).json(newEvent);
});

// ✅ Get all events
app.get('/api/events', (req, res) => {
  try {
    res.json(readEvents());
  } catch (e) {
    res.status(500).json({ error: 'Could not read events file' });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
