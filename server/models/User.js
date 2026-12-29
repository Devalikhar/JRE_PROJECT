const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
            {
                        name: {
                                    type: String,
                                    required: true,
                                    trim: true
                        },
                        email: {
                                    type: String,
                                    required: true,
                                    unique: true,
                                    lowercase:true,
                                    trim: true
                        },
                        phone: {
                        type: String,
                        required: true,
                        trim: true
                        },

                        password: {
                                    type: String,
                                    required: true
                        },
                        role: {
                                    type: String,
                                    enum: [
                                                "user",
                                                "admin",
                                                "superadmin",
                                                "deliveryManager"
                                    ],
                                    default: "user"
                        },
                        deliveryCenterId: {
                                    type: mongoose.Schema.Types.ObjectId,
                                    ref: "DeliveryCenter",
                                    default: null

                        },
                        isActive: {
                                    type: Boolean,
                                    default: true
                                    },

                        mustChangePassword: {
                                    type: Boolean,
                                    default: false
                                    },
                        isEmailVerified: {
                                    type: Boolean,
                                    default: false,
                        },

                        emailOtpHash: {
                                    type: String,
                                    default: null,
                        },

                        emailOtpExpiresAt: {
                                    type: Date,
                                    default: null,
                        },

                        emailOtpPurpose: {
                                    type: String,
                                    enum: ["signup", "login", null],
                                    default: null,
                        },

                        emailOtpAttempts: {
                                    type: Number,
                                    default: 0,
                        },
                        resetPasswordOTP: {
                                    type: String,
                                    default:null,
                        },
                        resetPasswordOTPExpiry: {
                                    type: Date,
                                    default: null,
                        },
                        resetPasswordVerified: {
                                    type: Boolean,
                                    default: false,
                        },
                        isBlocked: {
                                    type: Boolean,
                                    default: false
                        }

                        },
                        {
                        timestamps: true
                        },



            );

const User = mongoose.model("User",userSchema);

module.exports = User;