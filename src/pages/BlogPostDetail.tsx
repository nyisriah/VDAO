import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { User, Calendar, Tag } from 'lucide-react';

export default function BlogPostDetail() {
  const { slug } = useParams();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await axios.get(`/api/blog/${slug}`);
        setPost(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [slug]);

  if (loading) return <div className="flex h-96 items-center justify-center">Loading...</div>;
  if (!post) return <div>Post not found</div>;

  return (
    <article className="mx-auto max-w-4xl space-y-8">
      <header className="space-y-6 text-center">
        <div className="flex justify-center gap-4 text-sm font-bold uppercase tracking-widest text-green-600">
          <span>{post.categoryId?.name}</span>
        </div>
        <h1 className="text-4xl font-extrabold text-slate-900 md:text-6xl">{post.title}</h1>
        <div className="flex items-center justify-center gap-6 text-slate-500">
          <div className="flex items-center gap-2">
            <User size={18} /> {post.authorId?.name}
          </div>
          <div className="flex items-center gap-2">
            <Calendar size={18} /> {format(new Date(post.publishedAt), 'MMMM dd, yyyy')}
          </div>
        </div>
      </header>

      <div className="overflow-hidden rounded-3xl shadow-2xl">
        <img src={post.featuredImage} className="h-[500px] w-full object-cover" alt={post.title} />
      </div>

      <div className="prose prose-lg prose-slate mx-auto mt-12 max-w-none">
        <div dangerouslySetInnerHTML={{ __html: post.content }} />
      </div>

      <footer className="mt-16 border-t border-slate-100 pt-8">
        <div className="flex items-center gap-4">
          <Tag size={20} className="text-slate-400" />
          <div className="flex gap-2">
            {post.tags?.map((tag: any) => (
              <span key={tag._id} className="rounded-full bg-slate-100 px-4 py-1 text-sm font-medium text-slate-600">
                #{tag.name}
              </span>
            ))}
          </div>
        </div>
      </footer>
    </article>
  );
}
