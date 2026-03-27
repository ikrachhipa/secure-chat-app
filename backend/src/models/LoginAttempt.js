const mongoose = require('mongoose');

const loginAttemptSchema = mongoose.Schema({
    username: { type: String, required: true },
    ipAddress: { type: String, required: true },
    success: { type: Boolean, required: true },
    timestamp: { type: Date, default: Date.now }
});

const LoginAttempt = mongoose.model('LoginAttempt', loginAttemptSchema);
module.exports = LoginAttempt;
