import axios from 'axios';

// Dev: '' (Vite proxy). Production: set VITE_API_URL to your deployed backend URL.
export default axios.create({
  baseURL: (import.meta.env.VITE_API_URL || '') + '/api',
  withCredentials: true, // sends the JWT cookie
});

export const err = (e) => e.response?.data?.message || e.message || 'Something went wrong';
