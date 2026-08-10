import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { authService } from '../services/auth.service';
import { generateToken } from '../utils/jwt';
import { sendSuccess, sendError } from '@shared/apiResponse';
import { authConfig } from '@config/auth';
import { env } from '@config/env';

export const authController = {
  async googleLogin(req: Request, res: Response) {
    try {
      const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` + new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID,
        redirect_uri: env.GOOGLE_CALLBACK_URL,
        response_type: 'code',
        scope: 'openid email profile',
        access_type: 'offline',
        prompt: 'consent',
      }).toString();

      res.redirect(googleAuthUrl);
    } catch (error) {
      res.redirect(`${env.CLIENT_URL}/auth/login?error=oauth_init_failed`);
    }
  },

  async googleCallback(req: Request, res: Response) {
    try {
      const { code, error } = req.query;

      if (error) {
        return res.redirect(`${env.CLIENT_URL}/auth/login?error=${error}`);
      }

      if (!code || typeof code !== 'string') {
        return res.redirect(`${env.CLIENT_URL}/auth/login?error=invalid_callback_code`);
      }

      // Exchange code for tokens
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: env.GOOGLE_CLIENT_ID,
          client_secret: env.GOOGLE_CLIENT_SECRET,
          redirect_uri: env.GOOGLE_CALLBACK_URL,
          grant_type: 'authorization_code',
        }).toString(),
      });

      if (!tokenResponse.ok) {
        const errData = await tokenResponse.json().catch(() => ({}));
        throw new Error((errData as any).error_description || 'Failed to exchange OAuth code');
      }

      const tokens = await tokenResponse.json() as any;
      const { access_token } = tokens;

      if (!access_token) {
        throw new Error('Access token missing in Google response');
      }

      // Get profile
      const profileResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${access_token}` },
      });

      if (!profileResponse.ok) {
        throw new Error('Failed to retrieve user profile from Google');
      }

      const profile = await profileResponse.json() as any;
      
      const email = profile.email;
      const name = profile.name || email.split('@')[0];
      const avatar = profile.picture;
      const googleId = profile.sub;

      if (!email) {
        throw new Error('Email not found in Google profile');
      }

      // find or create user
      const user = await authService.findOrCreateUser({
        googleId,
        email,
        name,
        avatar,
      });

      const token = generateToken(user);

      // Set cookie
      res.cookie('access_token', token, {
        httpOnly: true,
        secure: authConfig.jwt.cookieOptions.secure,
        sameSite: authConfig.jwt.cookieOptions.sameSite,
        maxAge: authConfig.jwt.cookieOptions.maxAge,
      });

      res.redirect(`${env.CLIENT_URL}/resumes`);
    } catch (err: any) {
      console.error('Google OAuth callback failed:', err);
      res.redirect(`${env.CLIENT_URL}/auth/login?error=oauth_callback_failed`);
    }
  },

  async getMe(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return sendSuccess(res, { user: null });
      }

      const user = await authService.getUserById(req.user.userId);

      if (!user) {
        return sendSuccess(res, { user: null });
      }

      sendSuccess(res, {
        user: {
          _id: user._id.toString(),
          email: user.email,
          name: user.name,
          avatar: user.avatar,
          plan: user.plan,
        },
      });
    } catch (error) {
      sendError(res, 'INTERNAL_ERROR', 'Failed to fetch user', 500);
    }
  },

  async demoLogin(req: Request, res: Response) {
    try {
      const demoEmail = 'demo@example.com';
      const demoName = 'Demo User';

      // Find or create deterministic demo user
      const user = await authService.findOrCreateUser({
        email: demoEmail,
        name: demoName,
        googleId: 'mock_demo_google_id',
      });

      const token = generateToken(user);

      // Set cookie
      res.cookie('access_token', token, {
        httpOnly: true,
        secure: authConfig.jwt.cookieOptions.secure,
        sameSite: authConfig.jwt.cookieOptions.sameSite,
        maxAge: authConfig.jwt.cookieOptions.maxAge,
      });

      sendSuccess(res, {
        user: {
          _id: user._id.toString(),
          email: user.email,
          name: user.name,
          avatar: user.avatar,
          plan: user.plan,
        },
      });
    } catch (error) {
      sendError(res, 'INTERNAL_ERROR', 'Failed to login as demo user', 500);
    }
  },

  async logout(req: AuthRequest, res: Response) {
    try {
      res.clearCookie('access_token', {
        httpOnly: true,
        secure: authConfig.jwt.cookieOptions.secure,
        sameSite: authConfig.jwt.cookieOptions.sameSite,
      });

      sendSuccess(res, { message: 'Logged out successfully' });
    } catch (error) {
      sendError(res, 'INTERNAL_ERROR', 'Failed to logout', 500);
    }
  },
};
