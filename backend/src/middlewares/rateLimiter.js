const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 10000, // Increased for development: Limit each IP to 10000 requests per `window`.
    standardHeaders: 'draft-7', // draft-6: `RateLimit-*` headers; draft-7: combined `RateLimit` header
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
    message: { message: 'Too many requests from this IP, please try again later.' }
});

const loginLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    limit: 100, // Increased for development: Limit each IP to 100 login requests per `window`.
    message: { message: 'Too many login attempts, please try again after an hour' }
});

module.exports = { apiLimiter, loginLimiter };
