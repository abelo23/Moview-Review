import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { API_URL } from '../../utils/constants';
const Login = ({ onLoginSuccess }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        try {
            console.log('🚀 Attempting login...');
            setLoading(true);
            
            const response = await axios.post(`${API_URL}/auth/login`, { email, password });
            
            console.log('✅ Login API Response:', response.data);
            
            const token = response.data.token;
            setLoading(false);
            console.log('🔐 TOKEN RECEIVED:', token);
            
            if (!token) {
                setLoading(false);
                console.error('❌ NO TOKEN RECEIVED FROM SERVER');
                setError('Login failed: No token received from server');
                return;
            }
            
            localStorage.setItem('token', token);
            console.log('💾 Token stored as "token" in localStorage');
            
            const storedToken = localStorage.getItem('token'); 
            console.log('✅ Token verification - retrieved from localStorage:', storedToken ? 'SUCCESS' : 'FAILED');
            
            onLoginSuccess(token); 
            
            console.log('🎉 Login successful! Redirecting to /review...');
            
            navigate('/movies'); 
            
        } catch (error) {
            setLoading(false);
            console.error('❌ Login failed:', error);
            
            const errorMsg = 
                error.response && error.response.data && error.response.data.msg
                    ? error.response.data.msg
                    : 'Login failed. Please check your network or server.';
            
            setError(errorMsg);
        }
    };

    return (
        <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-xl mt-10">
            <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">🔑 Login</h2>
            
            {error && (
                <div className="mb-4 p-3 text-sm text-red-700 bg-red-100 border border-red-400 rounded">
                    {error}
                </div>
            )}

            <form onSubmit={handleLogin} className="mt-4">
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700" htmlFor="email">Email:</label>
                    <input
                        id="email"
                        type="email"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700" htmlFor="password">Password:</label>
                    <input
                        id="password"
                        type="password"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                <button 
                    type="submit" 
                    className="w-full py-2 px-4 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150"
                >
                    
                    {loading ? <span >Signing In ...</span>: <span>Sign In 🔐</span>}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-600">
                Don't have an account? 
                <Link to="/register" className="text-indigo-600 hover:text-indigo-500 hover:underline font-medium ml-1"> Register here</Link>
            </p>
        </div>
    );
};

export default Login;