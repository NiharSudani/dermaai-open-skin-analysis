import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  username: string;
  email: string;
  password?: string;
  role: string;
  gender?: string;
  age?: number;
  skinType?: string;
  location?: string;
  profilePhoto?: string;
  accountCreatedDate: Date;
}

const UserSchema: Schema = new Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String }, // Optional if using OAuth in the future, but required for local signups
  role: { type: String, default: 'user' },
  gender: { type: String, enum: ['Male', 'Female', 'Other'] },
  age: { type: Number },
  skinType: { type: String },
  location: { type: String },
  profilePhoto: { type: String },
  accountCreatedDate: { type: Date, default: Date.now },
});

// Check if the model exists before compiling it
const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
