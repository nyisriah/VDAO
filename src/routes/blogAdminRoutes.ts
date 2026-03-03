import { Router } from 'express';
import BlogPost from '../models/BlogPost';
import BlogCategory from '../models/BlogCategory';
import BlogTag from '../models/BlogTag';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { UserRole } from '../models/User';
import slugify from 'slugify';
import { body, validationResult } from 'express-validator';
import createDOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';

const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window as any);

const router = Router();

// Admin: Get all posts (including drafts)
router.get('/posts', authenticate, authorize(UserRole.ADMIN), async (req, res) => {
  try {
    const posts = await BlogPost.find()
      .populate('authorId', 'name')
      .populate('categoryId', 'name')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Create post
router.post('/posts', authenticate, authorize(UserRole.ADMIN), [
  body('title').notEmpty(),
  body('content').notEmpty(),
], async (req: AuthRequest, res: any) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { title, content, status, categoryId, tags, excerpt, featuredImage, metaTitle, metaDescription } = req.body;
    const slug = slugify(title, { lower: true, strict: true });
    
    // Sanitize HTML content
    const sanitizedContent = DOMPurify.sanitize(content);

    const post = new BlogPost({
      title,
      slug,
      content: sanitizedContent,
      excerpt,
      featuredImage,
      categoryId,
      tags,
      status,
      metaTitle,
      metaDescription,
      authorId: req.user._id,
      publishedAt: status === 'PUBLISHED' ? new Date() : null
    });

    await post.save();
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Update post
router.put('/posts/:id', authenticate, authorize(UserRole.ADMIN), async (req: AuthRequest, res: any) => {
  try {
    const { title, content, status } = req.body;
    const post = await BlogPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    if (title) {
      post.title = title;
      post.slug = slugify(title, { lower: true, strict: true });
    }
    if (content) post.content = DOMPurify.sanitize(content);
    if (status) {
      if (status === 'PUBLISHED' && post.status !== 'PUBLISHED') {
        post.publishedAt = new Date();
      }
      post.status = status;
    }

    Object.assign(post, req.body);
    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Delete post
router.delete('/posts/:id', authenticate, authorize(UserRole.ADMIN), async (req, res) => {
  try {
    await BlogPost.findByIdAndDelete(req.params.id);
    res.json({ message: 'Post deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Categories & Tags CRUD
router.post('/categories', authenticate, authorize(UserRole.ADMIN), async (req, res) => {
  try {
    const { name, description } = req.body;
    const category = new BlogCategory({ name, slug: slugify(name, { lower: true }), description });
    await category.save();
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/categories', authenticate, authorize(UserRole.ADMIN), async (req, res) => {
  try {
    const categories = await BlogCategory.find();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
