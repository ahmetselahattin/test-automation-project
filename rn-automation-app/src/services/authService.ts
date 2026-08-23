export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
}

export interface LoginResponse {
  success: boolean;
  user?: User;
  token?: string;
  errorMessage?: string;
}

export class AuthService {
  private static validUsers: Record<string, { passwordHash: string; user: User }> = {
    'ahmet@example.com': {
      passwordHash: 'secret123',
      user: {
        id: 'usr_1',
        email: 'ahmet@example.com',
        name: 'Ahmet Selahattin',
        role: 'admin',
      },
    },
  };

  /**
   * E-posta adresinin geçerli formatta olup olmadığını kontrol eder.
   */
  public static validateEmail(email: string): boolean {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email.trim());
  }

  /**
   * Şifre güvenlik kurallarını kontrol eder (Min 6 karakter).
   */
  public static validatePassword(password: string): boolean {
    return typeof password === 'string' && password.trim().length >= 6;
  }

  /**
   * Kullanıcı giriş işlemini simüle eder.
   */
  public static async login(email: string, password: string): Promise<LoginResponse> {
    if (!this.validateEmail(email)) {
      return { success: false, errorMessage: 'Geçersiz e-posta adresi.' };
    }

    if (!this.validatePassword(password)) {
      return { success: false, errorMessage: 'Şifre en az 6 karakter olmalıdır.' };
    }

    const record = this.validUsers[email.toLowerCase().trim()];
    if (!record || record.passwordHash !== password) {
      return { success: false, errorMessage: 'E-posta veya şifre hatalı.' };
    }

    return {
      success: true,
      user: record.user,
      token: `jwt_token_${record.user.id}_${Date.now()}`,
    };
  }
}
