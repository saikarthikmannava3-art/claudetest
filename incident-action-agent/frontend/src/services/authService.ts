/**
 * Authentication Service - Real API authentication
 */
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  access_token: string;
  token_type: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

interface RegisterRequest {
  email: string;
  name: string;
  password: string;
}

export class AuthService {
  /**
   * Login with email and password
   */
  static async login(email: string, password: string): Promise<LoginResponse> {
    try {
      // FastAPI OAuth2 expects url-encoded form data
      const params = new URLSearchParams();
      params.append('username', email);  // FastAPI OAuth2PasswordRequestForm uses 'username'
      params.append('password', password);

      const response = await axios.post<LoginResponse>(
        `${API_BASE_URL}/api/auth/login`,
        params,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      // Store token
      this.setToken(response.data.access_token);

      // Store user info
      localStorage.setItem('spa_user', JSON.stringify(response.data.user));

      return response.data;
    } catch (error: any) {
      console.error('Login error:', error);
      throw new Error(
        error.response?.data?.detail || 'Login failed. Please check your credentials.'
      );
    }
  }

  /**
   * Register new user
   */
  static async register(data: RegisterRequest): Promise<LoginResponse> {
    try {
      const response = await axios.post<LoginResponse>(
        `${API_BASE_URL}/api/auth/register`,
        data
      );

      // Store token
      this.setToken(response.data.access_token);

      // Store user info
      localStorage.setItem('spa_user', JSON.stringify(response.data.user));

      return response.data;
    } catch (error: any) {
      console.error('Registration error:', error);
      throw new Error(
        error.response?.data?.detail || 'Registration failed. Please try again.'
      );
    }
  }

  /**
   * Logout - Clear local storage and token
   */
  static logout() {
    localStorage.removeItem('spa_token');
    localStorage.removeItem('spa_user');
    localStorage.removeItem('spa_selected_repo');
    // Could also call backend logout endpoint if implemented
  }

  /**
   * Check if user is authenticated
   */
  static isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    // Check if token is expired
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const exp = payload.exp * 1000; // Convert to milliseconds
      return Date.now() < exp;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get stored auth token
   */
  static getToken(): string | null {
    return localStorage.getItem('spa_token');
  }

  /**
   * Set auth token
   */
  static setToken(token: string) {
    localStorage.setItem('spa_token', token);
  }

  /**
   * Get stored user
   */
  static getUser(): any | null {
    const userStr = localStorage.getItem('spa_user');
    return userStr ? JSON.parse(userStr) : null;
  }

  /**
   * Get auth headers for API requests
   */
  static getAuthHeaders(): Record<string, string> {
    const token = this.getToken();
    return token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {};
  }

  /**
   * Login with Okta SSO
   */
  static loginWithOkta() {
    // Redirect to Okta login
    window.location.href = `${API_BASE_URL}/api/auth/okta/login`;
  }

  /**
   * Handle Okta callback
   */
  static async handleOktaCallback(token: string): Promise<void> {
    try {
      // Store token
      this.setToken(token);

      // Fetch user info using token
      const response = await axios.get(`${API_BASE_URL}/api/auth/me`, {
        headers: this.getAuthHeaders(),
      });

      // Store user info
      localStorage.setItem('spa_user', JSON.stringify(response.data));
    } catch (error) {
      console.error('Okta callback error:', error);
      throw new Error('Failed to complete Okta login');
    }
  }
}

/**
 * Axios interceptor to add auth token to all requests
 */
export const setupAxiosInterceptors = () => {
  axios.interceptors.request.use(
    (config) => {
      const token = AuthService.getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      // Auth disabled - no redirect on 401
      return Promise.reject(error);
    }
  );
};
