const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
    },
    name: { type: String },
    image: { type: String },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
});

const orderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },

        // ✅ Changed from orderItems to items
        items: [orderItemSchema],

        // ✅ Changed from deliveryAddress to shippingAddress
        shippingAddress: {
            street: { type: String, required: true },
            city: { type: String, required: true },
            state: { type: String, required: true },
            zipCode: { type: String, required: true },
            country: { type: String, default: 'US' },
        },

        paymentMethod: {
            type: String,
            enum: ['cod', 'card', 'stripe'],
            default: 'cod',
        },
        paymentStatus: {
            type: String,
            enum: ['pending', 'paid', 'failed'],
            default: 'pending',
        },

        itemsPrice: { type: Number, default: 0 },
        shippingPrice: { type: Number, default: 0 },
        totalPrice: { type: Number, required: true },

        // ✅ Changed from orderStatus to status
        status: {
            type: String,
            enum: [
                'pending',
                'processing',
                'shipped',
                'delivered',
                'cancelled',
            ],
            default: 'pending',
        },

        statusHistory: [
            {
                status: String,
                timestamp: { type: Date, default: Date.now },
                note: String,
            },
        ],

        deliveredAt: Date,
        cancelledAt: Date,
        cancellationReason: String,
        notes: String,
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Order', orderSchema);