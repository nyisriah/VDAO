import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/auth/register', { name, email, password });
      login(res.data.user);
      toast.success('Registration successful');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-8 py-12">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-slate-900">Create Account</h1>
        <p className="mt-2 text-slate-500">Join the Villadao community</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-slate-100 bg-white p-8 shadow-xl">
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-600">Full Name</label>
          <input 
            type="text" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 p-3 focus:border-green-500 focus:outline-none"
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-600">Email</label>
          <input 
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-slate-200 p-3 focus:border-green-500 focus:outline-none"
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-600">Password</label>
          <input 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-200 p-3 focus:border-green-500 focus:outline-none"
            required
          />
        </div>
        <button className="w-full rounded-2xl bg-green-600 py-4 font-bold text-white transition-all hover:bg-green-700">
          Register
        </button>
      </form>
      <p className="text-center text-slate-500">
        Already have an account? <Link to="/login" className="font-bold text-green-600">Login</Link>
      </p>
    </div>
  );
}
