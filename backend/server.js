require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const { User, Division, OU } = require('./models/Models');
const { verifyToken, isAdmin } = require('./middleware/auth');

const app = express();
app.use(express.json());
app.use(cors());

// --- DATABASE CONNECTION ---
mongoose
  .connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cooltech_creds')
  .then(() => console.log('Connected to MongoDB...'))
  .catch((err) => console.error('Could not connect to MongoDB:', err));

// --- AUTHENTICATION ---

app.post('/api/register', async (req, res) => {
  const { username, password } = req.body;
  try {
    let user = await User.findOne({ username });
    if (user) return res.status(400).json({ error: 'Username already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      username,
      password: hashedPassword,
      role: 'Normal',
    });

    await newUser.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server error during registration' });
  }
});

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await User.findOne({ username });
    if (user && (await bcrypt.compare(password, user.password))) {
      const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
      );
      res.json({ token, role: user.role, username: user.username });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// --- REPOSITORY ROUTES ---

app.get('/api/units', verifyToken, async (req, res) => {
  try {
    const ous = await OU.find();
    const divisions = await Division.find().populate('ouId');
    res.json({ ous, divisions });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch units' });
  }
});

app.get('/api/repository/:divId', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const division = await Division.findById(req.params.divId);

    const isAssigned = user.assignedDivisions.includes(req.params.divId);
    if (!isAssigned && user.role !== 'Admin') {
      return res.status(403).json({ msg: 'Access Denied' });
    }
    res.json(division.credentialRepository);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/repository/:divId/add', verifyToken, async (req, res) => {
  try {
    const division = await Division.findById(req.params.divId);
    division.credentialRepository.push(req.body);
    await division.save();
    res.json({ msg: 'Credential added' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add' });
  }
});

app.put('/api/repository/:divId/:credId', verifyToken, async (req, res) => {
  try {
    const { siteName, username, password } = req.body;
    const division = await Division.findById(req.params.divId);
    const credential = division.credentialRepository.id(req.params.credId);

    credential.siteName = siteName;
    credential.username = username;
    credential.password = password;

    await division.save();
    res.json({ msg: 'Updated' });
  } catch (err) {
    res.status(500).json({ error: 'Update failed' });
  }
});

app.delete('/api/repository/:divId/:credId', verifyToken, async (req, res) => {
  try {
    const division = await Division.findById(req.params.divId);
    division.credentialRepository = division.credentialRepository.filter(
      (c) => c._id.toString() !== req.params.credId
    );
    await division.save();
    res.json({ msg: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Delete failed' });
  }
});

// --- ADMIN USER MANAGEMENT ---

app.get('/api/users', verifyToken, isAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

app.put('/api/users/:id/role', verifyToken, isAdmin, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { role: req.body.role });
    res.json({ msg: 'Role updated' });
  } catch (err) {
    res.status(500).json({ error: 'Update failed' });
  }
});

// Multi-Division Assignment (Add)
app.put('/api/users/:id/assign', verifyToken, isAdmin, async (req, res) => {
  try {
    const { divisionId } = req.body;
    await User.findByIdAndUpdate(req.params.id, {
      $addToSet: { assignedDivisions: divisionId },
    });
    res.json({ msg: 'Division assigned' });
  } catch (err) {
    res.status(500).json({ error: 'Assignment failed' });
  }
});

// Multi-Division Assignment (Remove)
app.put('/api/users/:id/unassign', verifyToken, isAdmin, async (req, res) => {
  try {
    const { divisionId } = req.body;
    await User.findByIdAndUpdate(req.params.id, {
      $pull: { assignedDivisions: divisionId },
    });
    res.json({ msg: 'Division removed' });
  } catch (err) {
    res.status(500).json({ error: 'Removal failed' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
