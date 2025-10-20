import { JWTUtils, JWTPayload, JWTRefreshPayload } from '../utils/jwt';
import { EncryptionUtils } from '../utils/encryption';

// User interface for authentication
export interface User {
  id: string;
  universityId: string;
  email: string;
  password: string;
  role: 'student' | 'professor' | 'admin';
  firstName: string;
  lastName: string;
  isActive: boolean;
  tokenVersion: number;
  createdAt: Date;
  updatedAt: Date;
}

// Login request interface
export interface LoginRequest {
  universityId: string;
  password: string;
}

// Register request interface
export interface RegisterRequest {
  universityId: string;
  email: string;
  password: string;
  role: 'student' | 'professor' | 'admin';
  firstName: string;
  lastName: string;
}

// Authentication response interface
export interface AuthResponse {
  user: Omit<User, 'password' | 'tokenVersion'>;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

// Token refresh request interface
export interface RefreshTokenRequest {
  refreshToken: string;
}

// Password change request interface
export interface ChangePasswordRequest {
  userId: string;
  currentPassword: string;
  newPassword: string;
}

// Authentication service class
export class AuthService {
  // In-memory user storage (replace with database in production)
  private static users: User[] = [];
  private static refreshTokens: Map<string, string> = new Map(); // refreshToken -> userId

  /**
   * Register a new user
   * @param registerData - User registration data
   * @returns Authentication response with tokens
   */
  static async register(registerData: RegisterRequest): Promise<AuthResponse> {
    try {
      // Validate input
      this.validateRegisterData(registerData);

      // Check if user already exists
      const existingUser = this.users.find(user => 
        user.email === registerData.email || user.universityId === registerData.universityId
      );
      if (existingUser) {
        throw new Error('User with this email or university ID already exists');
      }

      // Hash password
      const hashedPassword = await EncryptionUtils.hashPassword(registerData.password);

      // Create new user
      const newUser: User = {
        id: this.generateUserId(),
        universityId: registerData.universityId,
        email: registerData.email.toLowerCase(),
        password: hashedPassword,
        role: registerData.role,
        firstName: registerData.firstName,
        lastName: registerData.lastName,
        isActive: true,
        tokenVersion: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Save user
      this.users.push(newUser);

      // Generate tokens
      const tokens = await this.generateTokens(newUser);

      return {
        user: this.sanitizeUser(newUser),
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresIn: this.getTokenExpirationTime()
      };
    } catch (error) {
      throw new Error(`Registration failed: ${error}`);
    }
  }

  /**
   * Login user
   * @param loginData - User login data
   * @returns Authentication response with tokens
   */
  static async login(loginData: LoginRequest): Promise<AuthResponse> {
    try {
      // Validate input
      this.validateLoginData(loginData);

      // Find user by university ID
      const user = this.users.find(u => u.universityId === loginData.universityId);
      if (!user) {
        throw new Error('Invalid university ID or password');
      }

      // Check if user is active
      if (!user.isActive) {
        throw new Error('Account is deactivated');
      }

      // Verify password
      const isPasswordValid = await EncryptionUtils.verifyPassword(loginData.password, user.password);
      if (!isPasswordValid) {
        throw new Error('Invalid university ID or password');
      }

      // Generate tokens
      const tokens = await this.generateTokens(user);

      return {
        user: this.sanitizeUser(user),
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresIn: this.getTokenExpirationTime()
      };
    } catch (error) {
      throw new Error(`Login failed: ${error}`);
    }
  }

  /**
   * Refresh access token
   * @param refreshData - Refresh token data
   * @returns New authentication response
   */
  static async refreshToken(refreshData: RefreshTokenRequest): Promise<AuthResponse> {
    try {
      // Verify refresh token
      const payload = JWTUtils.verifyRefreshToken(refreshData.refreshToken);

      // Check if refresh token exists in our store
      const storedUserId = this.refreshTokens.get(refreshData.refreshToken);
      if (!storedUserId || storedUserId !== payload.userId) {
        throw new Error('Invalid refresh token');
      }

      // Find user
      const user = this.users.find(u => u.id === payload.userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if user is active
      if (!user.isActive) {
        throw new Error('Account is deactivated');
      }

      // Check token version
      if (user.tokenVersion !== payload.tokenVersion) {
        throw new Error('Token version mismatch');
      }

      // Remove old refresh token
      this.refreshTokens.delete(refreshData.refreshToken);

      // Generate new tokens
      const tokens = await this.generateTokens(user);

      return {
        user: this.sanitizeUser(user),
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresIn: this.getTokenExpirationTime()
      };
    } catch (error) {
      throw new Error(`Token refresh failed: ${error}`);
    }
  }

  /**
   * Logout user
   * @param refreshToken - Refresh token to invalidate
   */
  static async logout(refreshToken: string): Promise<void> {
    try {
      // Remove refresh token from store
      this.refreshTokens.delete(refreshToken);
    } catch (error) {
      throw new Error(`Logout failed: ${error}`);
    }
  }

  /**
   * Change user password
   * @param changePasswordData - Password change data
   */
  static async changePassword(changePasswordData: ChangePasswordRequest): Promise<void> {
    try {
      // Find user
      const user = this.users.find(u => u.id === changePasswordData.userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Verify current password
      const isCurrentPasswordValid = await EncryptionUtils.verifyPassword(
        changePasswordData.currentPassword,
        user.password
      );
      if (!isCurrentPasswordValid) {
        throw new Error('Current password is incorrect');
      }

      // Validate new password
      if (changePasswordData.newPassword.length < 6) {
        throw new Error('New password must be at least 6 characters long');
      }

      // Hash new password
      const hashedNewPassword = await EncryptionUtils.hashPassword(changePasswordData.newPassword);

      // Update user
      user.password = hashedNewPassword;
      user.tokenVersion += 1; // Invalidate all existing tokens
      user.updatedAt = new Date();

      // Remove all refresh tokens for this user
      for (const [token, userId] of this.refreshTokens.entries()) {
        if (userId === user.id) {
          this.refreshTokens.delete(token);
        }
      }
    } catch (error) {
      throw new Error(`Password change failed: ${error}`);
    }
  }

  /**
   * Get user by ID
   * @param userId - User ID
   * @returns User data without sensitive information
   */
  static async getUserById(userId: string): Promise<Omit<User, 'password' | 'tokenVersion'> | null> {
    try {
      const user = this.users.find(u => u.id === userId);
      return user ? this.sanitizeUser(user) : null;
    } catch (error) {
      throw new Error(`Failed to get user: ${error}`);
    }
  }

  /**
   * Verify access token and get user
   * @param accessToken - Access token to verify
   * @returns User data if token is valid
   */
  static async verifyAccessToken(accessToken: string): Promise<Omit<User, 'password' | 'tokenVersion'> | null> {
    try {
      const payload = JWTUtils.verifyAccessToken(accessToken);
      const user = this.users.find(u => u.id === payload.userId);
      
      if (!user || !user.isActive) {
        return null;
      }

      return this.sanitizeUser(user);
    } catch (error) {
      return null;
    }
  }

  /**
   * Generate tokens for user
   * @param user - User to generate tokens for
   * @returns Object containing access and refresh tokens
   */
  private static async generateTokens(user: User): Promise<{ accessToken: string; refreshToken: string }> {
    const accessTokenPayload: Omit<JWTPayload, 'iat' | 'exp'> = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    const refreshTokenPayload: Omit<JWTRefreshPayload, 'iat' | 'exp'> = {
      userId: user.id,
      tokenVersion: user.tokenVersion
    };

    const accessToken = JWTUtils.generateAccessToken(accessTokenPayload);
    const refreshToken = JWTUtils.generateRefreshToken(refreshTokenPayload);

    // Store refresh token
    this.refreshTokens.set(refreshToken, user.id);

    return { accessToken, refreshToken };
  }

  /**
   * Sanitize user data (remove sensitive information)
   * @param user - User to sanitize
   * @returns Sanitized user data
   */
  private static sanitizeUser(user: User): Omit<User, 'password' | 'tokenVersion'> {
    const { password, tokenVersion, ...sanitizedUser } = user;
    return sanitizedUser;
  }

  /**
   * Generate unique user ID
   * @returns Unique user ID
   */
  private static generateUserId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get token expiration time in seconds
   * @returns Expiration time in seconds
   */
  private static getTokenExpirationTime(): number {
    const expiresIn = process.env.JWT_EXPIRES_IN || '15m';
    const timeValue = parseInt(expiresIn);
    const timeUnit = expiresIn.slice(-1);

    switch (timeUnit) {
      case 'm': return timeValue * 60;
      case 'h': return timeValue * 3600;
      case 'd': return timeValue * 86400;
      default: return 900; // 15 minutes default
    }
  }

  /**
   * Validate registration data
   * @param data - Registration data to validate
   */
  private static validateRegisterData(data: RegisterRequest): void {
    if (!data.universityId || !data.email || !data.password || !data.firstName || !data.lastName) {
      throw new Error('All fields are required');
    }

    if (!this.isValidUniversityId(data.universityId)) {
      throw new Error('University ID must be 8 digits');
    }

    if (!this.isValidEmail(data.email)) {
      throw new Error('Invalid email format');
    }

    if (!this.isValidPassword(data.password)) {
      throw new Error('Password must be 1-9 digits');
    }

    if (!['student', 'professor', 'admin'].includes(data.role)) {
      throw new Error('Invalid role');
    }
  }

  /**
   * Validate login data
   * @param data - Login data to validate
   */
  private static validateLoginData(data: LoginRequest): void {
    if (!data.universityId || !data.password) {
      throw new Error('University ID and password are required');
    }

    if (!this.isValidUniversityId(data.universityId)) {
      throw new Error('University ID must be 8 digits');
    }

    if (!this.isValidPassword(data.password)) {
      throw new Error('Password must be 1-9 digits');
    }
  }

  /**
   * Validate university ID format
   * @param universityId - University ID to validate
   * @returns True if university ID is valid
   */
  private static isValidUniversityId(universityId: string): boolean {
    const universityIdRegex = /^\d{8}$/;
    return universityIdRegex.test(universityId);
  }

  /**
   * Validate password format (1-9 digits)
   * @param password - Password to validate
   * @returns True if password is valid
   */
  private static isValidPassword(password: string): boolean {
    const passwordRegex = /^[1-9]\d{0,8}$/;
    return passwordRegex.test(password);
  }

  /**
   * Validate email format
   * @param email - Email to validate
   * @returns True if email is valid
   */
  private static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Get all users (for admin purposes)
   * @returns Array of sanitized users
   */
  static async getAllUsers(): Promise<Omit<User, 'password' | 'tokenVersion'>[]> {
    return this.users.map(user => this.sanitizeUser(user));
  }

  /**
   * Deactivate user account
   * @param userId - User ID to deactivate
   */
  static async deactivateUser(userId: string): Promise<void> {
    const user = this.users.find(u => u.id === userId);
    if (!user) {
      throw new Error('User not found');
    }

    user.isActive = false;
    user.updatedAt = new Date();

    // Remove all refresh tokens for this user
    for (const [token, uid] of this.refreshTokens.entries()) {
      if (uid === userId) {
        this.refreshTokens.delete(token);
      }
    }
  }
}

export default AuthService;
