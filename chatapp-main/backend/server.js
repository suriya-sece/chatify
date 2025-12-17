const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const connectDB = require('./db');
const User = require('./models/User');
const Message = require('./models/Message');

const app = express();
const PORT = 5000;


connectDB();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Routes
app.post('/api/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ error: 'User/Email already exists' });
    }
    const userCount = await User.countDocuments();
    if (userCount >= 5) {
      return res.status(400).json({ error: 'Maximum 5 users allowed' });
    }
    const newUser = new User({ username, email, password });
    await newUser.save();
    res.json({ token: 'mock-token-' + email, username });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/signin', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    res.json({ token: 'mock-token-' + email, username: user.username });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/users', async (req, res) => {
  try {
    const token = req.headers.authorization;
    if (!token || !token.startsWith('mock-token-')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const email = token.replace('mock-token-', '');
    const users = await User.find({ email: { $ne: email } }).select('email username');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/messages', async (req, res) => {
  try {
    const token = req.headers.authorization;
    if (!token || !token.startsWith('mock-token-')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const userEmail = token.replace('mock-token-', '');
    const { with: withUser } = req.query;
    const messages = await Message.find({
      $or: [
        { from: userEmail, to: withUser },
        { from: withUser, to: userEmail }
      ]
    }).sort({ timestamp: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/messages', async (req, res) => {
  try {
    const token = req.headers.authorization;
    if (!token || !token.startsWith('mock-token-')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const fromEmail = token.replace('mock-token-', '');
    const { to, text } = req.body;
    const newMessage = new Message({ from: fromEmail, to, text });
    await newMessage.save();
    res.json(newMessage);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});