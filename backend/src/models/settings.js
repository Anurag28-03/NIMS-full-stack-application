import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
  tabs: {
    type: Map,
    of: [String],
  },
}, { timestamps: true });

const Settings = mongoose.model('Settings', settingsSchema);

export default Settings;
