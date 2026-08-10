import { User, IUser } from '../models/User';

export interface CreateUserInput {
  googleId: string;
  email: string;
  name: string;
  avatar?: string;
}

export const authService = {
  async findOrCreateUser(input: CreateUserInput): Promise<IUser> {
    let user = await User.findOne({ email: input.email });

    if (user) {
      // Update user if Google data changed
      if (input.googleId && !user.googleId) {
        user.googleId = input.googleId;
      }
      if (input.avatar && !user.avatar) {
        user.avatar = input.avatar;
      }
      await user.save();
      return user;
    }

    // Create new user
    user = await User.create({
      googleId: input.googleId,
      email: input.email,
      name: input.name,
      avatar: input.avatar,
      plan: 'free',
    });

    return user;
  },

  async getUserById(userId: string): Promise<IUser | null> {
    return User.findById(userId);
  },

  async getUserByEmail(email: string): Promise<IUser | null> {
    return User.findOne({ email: email.toLowerCase() });
  },

  async getUserByGoogleId(googleId: string): Promise<IUser | null> {
    return User.findOne({ googleId });
  },
};
