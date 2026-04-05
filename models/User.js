// This defines what a "User" looks like in our database
// Think of it as a template/blueprint for user data

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please provide your name'],
            trim: true, // Removes extra spaces
            maxlength: [50, 'Name cannot exceed 50 characters'],
        },
        email: {
            type: String,
            required: [true, 'Please provide your email'],
            unique: true, // No two users can have same email
            lowercase: true,
            match: [
                /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                'Please provide a valid email',
            ],
        },
        password: {
            type: String,
            required: [true, 'Please provide a password'],
            minlength: [6, 'Password must be at least 6 characters'],
            select: false, // Don't include password in query results by default
        },
        phone: {
            type: String,
            trim: true,
        },
        address: {
            street: String,
            city: String,
            state: String,
            pincode: String,
        },
        role: {
            type: String,
            enum: ['customer', 'admin'], // Only these two values are allowed
            default: 'customer',
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        resetPasswordToken: String,
        resetPasswordExpire: Date,
    },
    {
        timestamps: true, // Automatically adds createdAt and updatedAt fields
    }
);

// This runs BEFORE saving a user to database
// It automatically hashes the password for security
userSchema.pre('save', async function (next) {
    // Only hash if password was modified (not on profile updates)
    if (!this.isModified('password')) {
        return next();
    }

    // Hash password with strength of 12 (higher = more secure but slower)
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Method to compare entered password with stored hashed password
userSchema.methods.comparePassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);