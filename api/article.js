// api/article.js

export default async function handler(req, res) {
  const { slug } = req.query;
  
  if (!slug) {
    return res.status(400).send('<h1>Missing slug parameter</h1><p>Add ?slug=your-article-slug to the URL</p>');
  }

  // Fetch from YOUR Supabase posts table
  const supabaseUrl = 'https://rleyphfgelhfxwqizdhn.supabase.co';
  const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJsZXlwaGZnZWxoZnh3cWl6ZGhuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM2ODE2MTYsImV4cCI6MjA5OTI1NzYxNn0.cI2yg_joebT9--3jIb6l4LM6EKysKySEbyYR8YKrGTE';
  
  const response = await fetch(`${supabaseUrl}/rest/v1/posts?slug=eq.${slug}&status=eq.published`, {
    headers: {
      'apikey': supabaseKey,
      'Authorization': `Bearer ${supabaseKey}`
    }
  });
  
  const posts = await response.json();
  const post = posts[0];

  if (!post) {
    return res.status(404).send(`
      <h1>Article not found</h1>
      <p>No published post with slug "${slug}" exists.</p>
      <p><strong>Fix:</strong> In your Primo Editor, make sure to:</p>
      <ol>
        <li>Set Status to "Published" in the Publish panel</li>
        <li>Click the Publish button</li>
        <li>Use the exact slug from your editor</li>
      </ol>
    `);
  }

  // Generate SEO-optimized, mobile-perfect HTML
  const seoTitle = post.seo_title || post.title;
  const seoDesc = post.seo_description || post.title;
  const ogImage = post.og_image || post.featured_image || '';
  const noindex = post.search_index === 'noindex' ? '<meta name="robots" content="noindex">' : '';
  const canonical = post.canonical_url ? `<link rel="canonical" href="${post.canonical_url}">` : '';
  
  // Render content based on editor mode
  let renderedContent = post.content;
  
  if (post.editor_mode === 'editorjs' || post.editor_mode === 'gutenberg') {
    try {
      const data = JSON.parse(post.content);
      if (Array.isArray(data.blocks)) {
        renderedContent = data.blocks.map(b => {
          if (b.type === 'paragraph') return `<p>${b.data.text}</p>`;
          if (b.type === 'header') return `<h${b.data.level || 2}>${b.data.text}</h${b.data.level || 2}>`;
          if (b.type === 'list') return `<ul>${b.data.items.map(i => `<li>${i.content || i}</li>`).join('')}</ul>`;
          if (b.type === 'quote') return `<blockquote>${b.data.text}</blockquote>`;
          if (b.type === 'code') return `<pre><code>${b.data.code}</code></pre>`;
          if (b.type === 'image') return `<figure><img src="${b.data.file?.url || ''}" alt="${b.data.caption || ''}"><figcaption>${b.data.caption || ''}</figcaption></figure>`;
          return `<p>${b.data?.text || b.content || ''}</p>`;
        }).join('');
      }
    } catch(e) {
      console.warn('JSON parse failed, using raw HTML');
    }
  }

  // Featured image
  const featuredImg = post.featured_image ? 
    `<div class="featured-image"><img src="${post.featured_image}" alt="${post.title}">${post.featured_image_caption ? `<p class="caption">${post.featured_image_caption}</p>` : ''}</div>` : '';

  // Tags
  const tags = post.seo_tags ? post.seo_tags.split(',').map(tag => 
    `<span class="tag">${tag.trim()}</span>`
  ).join('') : '';

  // THE MOBILE & SEO CHEAT CODE CSS
  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
      <meta name="theme-color" content="#ff5a1f">
      
      <!-- SEO -->
      <title>${seoTitle}</title>
      <meta name="description" content="${seoDesc}">
      <meta name="author" content="${post.author || 'Primo Editor'}">
      ${noindex}
      ${canonical}
      
      <!-- Open Graph -->
      <meta property="og:title" content="${seoTitle}">
      <meta property="og:description" content="${seoDesc}">
      <meta property="og:type" content="article">
      <meta property="og:url" content="https://byta-smoky.vercel.app/api/article?slug=${slug}">
      ${ogImage ? `<meta property="og:image" content="${ogImage}">` : ''}
      <meta property="article:published_time" content="${post.updated_at || new Date().toISOString()}">
      <meta property="article:author" content="${post.author || 'Primo Editor'}">
      ${post.category ? `<meta property="article:section" content="${post.category}">` : ''}
      
      <!-- Twitter Card -->
      <meta name="twitter:card" content="summary_large_image">
      <meta name="twitter:title" content="${seoTitle}">
      <meta name="twitter:description" content="${seoDesc}">
      ${ogImage ? `<meta name="twitter:image" content="${ogImage}">` : ''}
      
      <!-- PROFESSIONAL MOBILE CSS -->
      <style>
        :root {
          --accent: #ff5a1f;
          --text: #1a1a1a;
          --text-muted: #666;
          --bg: #ffffff;
          --border: #e5e5e5;
        }
        
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          background: var(--bg);
          color: var(--text);
          line-height: 1.6;
          -webkit-font-smoothing: antialiased;
        }
        
        /* PERFECT READING CONTAINER */
        .article-container {
          max-width: 680px;
          margin: 0 auto;
          padding: 2rem 1.5rem;
        }
        
        /* TYPOGRAPHY THAT WORKS ON MOBILE */
        h1 {
          font-size: clamp(1.75rem, 5vw, 2.5rem);
          line-height: 1.2;
          margin-bottom: 0.75rem;
          letter-spacing: -0.02em;
        }
        
        h2 {
          font-size: clamp(1.4rem, 4vw, 1.8rem);
          margin: 2rem 0 1rem;
          line-height: 1.3;
        }
        
        h3 {
          font-size: clamp(1.2rem, 3vw, 1.4rem);
          margin: 1.5rem 0 0.75rem;
        }
        
        p {
          font-size: clamp(1rem, 2.2vw, 1.125rem);
          margin-bottom: 1.25rem;
          line-height: 1.7;
        }
        
        /* MOBILE-PERFECT IMAGES */
        .featured-image {
          margin: 1.5rem 0 2rem;
          border-radius: 12px;
          overflow: hidden;
        }
        
        .featured-image img {
          width: 100%;
          height: auto;
          display: block;
        }
        
        .featured-image .caption {
          font-size: 0.875rem;
          color: var(--text-muted);
          padding: 0.75rem;
          text-align: center;
          font-style: italic;
        }
        
        figure {
          margin: 2rem 0;
        }
        
        figure img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
        }
        
        figcaption {
          font-size: 0.875rem;
          color: var(--text-muted);
          margin-top: 0.75rem;
          text-align: center;
        }
        
        /* BLOCKQUOTE */
        blockquote {
          border-left: 4px solid var(--accent);
          padding-left: 1.25rem;
          margin: 1.5rem 0;
          font-style: italic;
          color: var(--text-muted);
          font-size: clamp(1.05rem, 2.5vw, 1.25rem);
        }
        
        /* CODE */
        pre {
          background: #f5f5f5;
          padding: 1.25rem;
          border-radius: 8px;
          overflow-x: auto;
          margin: 1.5rem 0;
          font-size: 0.9rem;
        }
        
        code {
          font-family: "SF Mono", Monaco, monospace;
        }
        
        /* LISTS */
        ul, ol {
          margin: 1rem 0 1.5rem;
          padding-left: 1.75rem;
        }
        
        li {
          margin-bottom: 0.5rem;
          font-size: clamp(1rem, 2.2vw, 1.125rem);
        }
        
        /* META INFO */
        .article-meta {
          padding-bottom: 1.5rem;
          border-bottom: 1px solid var(--border);
          margin-bottom: 2rem;
        }
        
        .article-meta .category {
          display: inline-block;
          background: var(--accent);
          color: white;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 0.75rem;
        }
        
        .article-meta .author {
          font-size: 0.95rem;
          color: var(--text-muted);
          margin-bottom: 0.25rem;
        }
        
        .article-meta .date {
          font-size: 0.875rem;
          color: var(--text-muted);
        }
        
        /* TAGS */
        .tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-top: 1rem;
        }
        
        .tag {
          background: #f5f5f5;
          padding: 0.35rem 0.75rem;
          border-radius: 6px;
          font-size: 0.85rem;
          color: var(--text-muted);
        }
        
        /* LINKS */
        a {
          color: var(--accent);
          text-decoration: none;
          border-bottom: 1px solid transparent;
          transition: border-color 0.2s;
        }
        
        a:hover {
          border-bottom-color: var(--accent);
        }
        
        /* HR */
        hr {
          border: none;
          border-top: 1px solid var(--border);
          margin: 2.5rem 0;
        }
        
        /* TABLES */
        table {
          width: 100%;
          border-collapse: collapse;
          margin: 1.5rem 0;
          font-size: 0.95rem;
        }
        
        th, td {
          border: 1px solid var(--border);
          padding: 0.75rem;
          text-align: left;
        }
        
        th {
          background: #f5f5f5;
          font-weight: 600;
        }
        
        /* SPECIAL BLOCKS */
        .callout-block {
          background: #fff3ed;
          border-left: 4px solid var(--accent);
          padding: 1.25rem;
          border-radius: 8px;
          margin: 1.5rem 0;
        }
        
        .youtube-block, .video-block {
          margin: 2rem 0;
          border-radius: 12px;
          overflow: hidden;
        }
        
        .youtube-block iframe, .video-block video {
          width: 100%;
          aspect-ratio: 16/9;
          display: block;
        }
        
        .gallery-block {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 0.75rem;
          margin: 2rem 0;
        }
        
        .gallery-block img {
          width: 100%;
          aspect-ratio: 1;
          object-fit: cover;
          border-radius: 8px;
        }
        
        /* RESPONSIVE */
        @media (max-width: 640px) {
          .article-container {
            padding: 1.5rem 1.25rem;
          }
        }
      </style>
    </head>
    <body>
      <article class="article-container">
        ${post.category ? `<span class="category">${post.category}</span>` : ''}
        <h1>${post.title}</h1>
        
        <div class="article-meta">
          <div class="author">By ${post.author || 'Primo Editor'}</div>
          <div class="date">${new Date(post.updated_at || Date.now()).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}</div>
          ${tags ? `<div class="tags">${tags}</div>` : ''}
        </div>
        
        ${featuredImg}
        
        <div class="article-content">
          ${renderedContent}
        </div>
      </article>
    </body>
    </html>
  `;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');
  res.status(200).send(html);
}
