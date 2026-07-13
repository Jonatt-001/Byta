// api/article.js

export default async function handler(req, res) {
  // 1. Get the article slug from the URL (e.g., yoursite.com/api/article?slug=my-post)
  const { slug } = req.query;
  
  if (!slug) {
    return res.status(400).send('Missing slug');
  }

  // 2. Fetch the JSON directly from Supabase (No Node dependencies needed!)
  const supabaseUrl = 'https://rleyphfgelhfxwqizdhn.supabase.co'; // Replace with your actual URL
  const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJsZXlwaGZnZWxoZnh3cWl6ZGhuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM2ODE2MTYsImV4cCI6MjA5OTI1NzYxNn0.cI2yg_joebT9--3jIb6l4LM6EKysKySEbyYR8YKrGTE'; // Replace with your anon key
  
  const response = await fetch(`${supabaseUrl}/rest/v1/articles?slug=eq.${slug}`, {
    headers: {
      'apikey': supabaseKey,
      'Authorization': `Bearer ${supabaseKey}`
    }
  });
  
  const articles = await response.json();
  const article = articles[0];

  if (!article) {
    return res.status(404).send('<h1>Article not found</h1>');
  }

  // 3. Generate the "Static" HTML (With the Mobile & SEO Cheat Code injected)
  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      
      <!-- SEO META TAGS -->
      <title>${article.title} | Your Website</title>
      <meta name="description" content="${article.excerpt || 'Read this article on our site.'}">
      <meta property="og:title" content="${article.title}">
      <meta property="og:description" content="${article.excerpt || 'Read this article on our site.'}">
      <link rel="canonical" href="https://yourdomain.com/api/article?slug=${slug}" />
      
      <!-- THE MOBILE & PROFESSIONAL CSS CHEAT CODE -->
      <style>
        body { 
          font-family: system-ui, -apple-system, sans-serif; 
          background: #ffffff; 
          color: #1a1a1a; 
          margin: 0; 
          padding: 0;
        }
        /* This container guarantees perfect mobile reading and desktop centering */
        .article-body { 
          max-width: 65ch; 
          margin: 2rem auto; 
          padding: 1rem; 
          font-size: clamp(1rem, 2.5vw, 1.2rem); 
          line-height: 1.6; 
        }
        /* This stops images from breaking the mobile layout */
        .article-body img { 
          max-width: 100%; 
          height: auto; 
          border-radius: 8px; 
          margin: 1.5rem 0;
        }
        h1 { font-size: clamp(1.5rem, 4vw, 2.5rem); line-height: 1.2; margin-bottom: 0.5rem;}
        .meta { color: #666; font-size: 0.9rem; margin-bottom: 2rem; }
      </style>
    </head>
    <body>
      <main class="article-body">
        <h1>${article.title}</h1>
        <p class="meta">Published on ${article.date || 'Recent'}</p>
        
        <!-- Your CMS should save the content as HTML or Markdown -->
        <div>${article.content_html}</div> 
      </main>
    </body>
    </html>
  `;

  // 4. Send it to the user (and Google) as a pure HTML file
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(200).send(html);
}
