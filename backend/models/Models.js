const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['Normal', 'Management', 'Admin'],
    default: 'Normal',
  },
  assignedOUs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'OU' }],
  assignedDivisions: [
    { type: mongoose.Schema.Types.ObjectId, ref: 'Division' },
  ],
});

const OUSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const DivisionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  ouId: { type: mongoose.Schema.Types.ObjectId, ref: 'OU' },
  credentialRepository: [
    {
      siteName: String,
      username: String,
      password: String,
    },
  ],
});

module.exports = {
  User: mongoose.model('User', UserSchema),
  OU: mongoose.model('OU', OUSchema),
  Division: mongoose.model('Division', DivisionSchema),
};
