import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { motion } from 'motion/react';

export default function BlogList() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await axios.get('/api/blog');
        if (res.data && Array.isArray(res.data.posts)) {
          setPosts(res.data.posts);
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
    fetchPosts();
  }, []);

  return (
    <div className="space-y-12">
      <header className="text-center space-y-4">
        <h1 className="text-4xl font-extrabold text-slate-900 md:text-6xl">Villadao <span className="text-green-600">Journal</span></h1>
        <p className="text-lg text-slate-500">Insights, news, and guides about decentralized travel and luxury villas.</p>
      </header>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          Array(6).fill(0).map((_, i) => (
            <div key={i} className="h-96 animate-pulse rounded-3xl bg-slate-100"></div>
          ))
        ) : (
          posts.map((post: any) => (
            <motion.article 
              key={post._id}
              whileHover={{ y: -8 }}
              className="group overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-md transition-all hover:shadow-xl"
            >
              <Link to={`/blog/${post.slug}`}>
                <div className="h-56 overflow-hidden">
                  <img 
                    src={post.featuredImage || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80'} 
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    alt={post.title}
                  />
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-green-600">
                    {post.categoryId?.name || 'Travel'}
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 group-hover:text-green-600">{post.title}</h2>
                  <p className="line-clamp-3 text-slate-500">{post.excerpt}</p>
                  <div className="flex items-center justify-between border-t border-slate-50 pt-4">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-slate-200"></div>
                      <span className="text-sm font-medium text-slate-700">{post.authorId?.name}</span>
                    </div>
                    <span className="text-xs text-slate-400">
                      {post.publishedAt ? format(new Date(post.publishedAt), 'MMM dd, yyyy') : 'Draft'}
                    </span>
                  </div>
                </div>
              </Link>
            </motion.article>
          ))
        )}
      </div>
    </div>
  );
}
