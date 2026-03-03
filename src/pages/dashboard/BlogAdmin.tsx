import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, FileText } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function BlogAdmin() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPost, setEditingPost] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    status: 'DRAFT',
    featuredImage: ''
  });

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await axios.get('/api/admin/blog/posts');
      if (res.data && Array.isArray(res.data.data)) {
        setPosts(res.data.data);
      } else if (Array.isArray(res.data)) {
        setPosts(res.data);
      } else {
        setPosts([]);
      }
    } catch (err) {
      console.error(err);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingPost) {
        await axios.put(`/api/admin/blog/posts/${editingPost._id}`, formData);
      } else {
        await axios.post('/api/admin/blog/posts', formData);
      }
      setShowForm(false);
      setEditingPost(null);
      setFormData({ title: '', content: '', excerpt: '', status: 'DRAFT', featuredImage: '' });
      toast.success(editingPost ? 'Post updated' : 'Post created');
      fetchPosts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save post');
    }
  };

  const handleEdit = (post: any) => {
    setEditingPost(post);
    setFormData({
      title: post.title,
      content: post.content,
      excerpt: post.excerpt,
      status: post.status,
      featuredImage: post.featuredImage
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      await axios.delete(`/api/admin/blog/posts/${id}`);
      toast.success('Post deleted');
      fetchPosts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete post');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Blog Management</h2>
        <button 
          onClick={() => { setShowForm(true); setEditingPost(null); }}
          className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-2 font-bold text-white hover:bg-green-700"
        >
          <Plus size={20} /> Create Post
        </button>
      </div>

      {showForm ? (
        <form onSubmit={handleSubmit} className="space-y-6 rounded-3xl border border-slate-100 bg-white p-8 shadow-xl">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-slate-600">Title</label>
              <input 
                type="text" 
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full rounded-xl border border-slate-200 p-3 focus:border-green-500 focus:outline-none"
                required
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-slate-600">Excerpt</label>
              <textarea 
                value={formData.excerpt}
                onChange={(e) => setFormData({...formData, excerpt: e.target.value})}
                className="w-full rounded-xl border border-slate-200 p-3 focus:border-green-500 focus:outline-none"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-slate-600">Content (HTML)</label>
              <textarea 
                value={formData.content}
                onChange={(e) => setFormData({...formData, content: e.target.value})}
                className="h-64 w-full rounded-xl border border-slate-200 p-3 font-mono text-sm focus:border-green-500 focus:outline-none"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-600">Featured Image URL</label>
              <input 
                type="text" 
                value={formData.featuredImage}
                onChange={(e) => setFormData({...formData, featuredImage: e.target.value})}
                className="w-full rounded-xl border border-slate-200 p-3 focus:border-green-500 focus:outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-600">Status</label>
              <select 
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value})}
                className="w-full rounded-xl border border-slate-200 p-3 focus:border-green-500 focus:outline-none"
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
              </select>
            </div>
          </div>
          <div className="flex gap-4">
            <button type="submit" className="rounded-xl bg-green-600 px-8 py-3 font-bold text-white hover:bg-green-700">
              {editingPost ? 'Update Post' : 'Create Post'}
            </button>
            <button 
              type="button" 
              onClick={() => setShowForm(false)}
              className="rounded-xl bg-slate-100 px-8 py-3 font-bold text-slate-600 hover:bg-slate-200"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-sm font-bold text-slate-500">
              <tr>
                <th className="px-6 py-4">Title</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Author</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {posts.map((post: any) => (
                <tr key={post._id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4 font-bold text-slate-900">{post.title}</td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${post.status === 'PUBLISHED' ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                      {post.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{post.authorId?.name}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-3">
                      <button onClick={() => handleEdit(post)} className="text-slate-400 hover:text-blue-600"><Edit size={18} /></button>
                      <button onClick={() => handleDelete(post._id)} className="text-slate-400 hover:text-red-500"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
