import { Router } from 'express';
import BlogPost from '../models/BlogPost';
import BlogCategory from '../models/BlogCategory';
import BlogTag from '../models/BlogTag';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { UserRole } from '../models/User';
import slugify from 'slugify';

const router = Router();

// Public: Get all posts
router.get('/', async (req, res) => {
  try {
    const { category, tag, page = 1, limit = 9 } = req.query;
    let query: any = { status: 'PUBLISHED' };

    if (category) {
      const cat = await BlogCategory.findOne({ slug: category as string });
      if (cat) query.categoryId = cat._id;
    }

    if (tag) {
      const t = await BlogTag.findOne({ slug: tag as string });
      if (t) query.tags = t._id;
    }

    const posts = await BlogPost.find(query)
      .populate('authorId', 'name avatar')
      .populate('categoryId', 'name slug')
      .sort({ publishedAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await BlogPost.countDocuments(query);

    res.json({ posts, total, pages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Public: Get single post by slug
router.get('/:slug', async (req, res) => {
  try {
    const post = await BlogPost.findOne({ slug: req.params.slug, status: 'PUBLISHED' })
      .populate('authorId', 'name avatar')
      .populate('categoryId', 'name slug')
      .populate('tags', 'name slug');

    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Create post
router.post('/', authenticate, authorize(UserRole.ADMIN), async (req: AuthRequest, res) => {
  try {
    const { title, content, status, categoryId, tags } = req.body;
    const slug = slugify(title, { lower: true, strict: true });

    const post = new BlogPost({
      ...req.body,
      slug,
      authorId: req.user._id,
      publishedAt: status === 'PUBLISHED' ? new Date() : null
    });

    await post.save();
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
