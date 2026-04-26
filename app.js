/* ============================================
   LEARN WITH SAJIDA — FULL JAVASCRIPT
   ============================================ */

// ============ STATE ============
const APP = {
  user: JSON.parse(localStorage.getItem('lws_user') || 'null'),
  progress: JSON.parse(localStorage.getItem('lws_progress') || '{}'),
  quizState: { current: 0, score: 0, answered: false },
  currentLesson: 'ml',
  chatHistory: [],
};

// ============ PRELOADER ============
window.addEventListener('load', () => {
  const fill = document.getElementById('preloaderFill');
  const texts = [
    'Loading AI lessons...',
    'Preparing your tutor...',
    'Almost ready...',
    'Welcome! 🚀'
  ];
  let pct = 0;
  const iv = setInterval(() => {
    pct += Math.random() * 25;
    if (pct >= 100) { pct = 100; clearInterval(iv); }
    fill.style.width = pct + '%';
    document.getElementById('preloaderText').textContent = texts[Math.floor(pct / 26)] || texts[3];
    if (pct === 100) {
      setTimeout(() => {
        document.getElementById('preloader').classList.add('done');
        initAll();
      }, 400);
    }
  }, 300);
});

function initAll() {
  initCursor();
  initNav();
  initHeroCanvas();
  initScrollReveal();
  initLessons();
  initQuiz();
  updateNavForUser();
}

// ============ CUSTOM CURSOR ============
function initCursor() {
  const cursor = document.getElementById('cursor');
  const dot = document.getElementById('cursorDot');
  if (!cursor) return;
  let mx = 0, my = 0, cx = 0, cy = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  const animate = () => {
    cx += (mx - cx) * 0.12;
    cy += (my - cy) * 0.12;
    cursor.style.left = cx + 'px';
    cursor.style.top = cy + 'px';
    dot.style.left = mx + 'px';
    dot.style.top = my + 'px';
    requestAnimationFrame(animate);
  };
  animate();
  document.querySelectorAll('a, button, .course-card, .lesson-item, .why-card').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
  });
}

// ============ NAVIGATION ============
function initNav() {
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
    updateActiveLink();
  });
}
function toggleMenu() {
  const links = document.getElementById('navLinks');
  const btn = document.getElementById('hamburger');
  links.classList.toggle('open');
  btn.classList.toggle('open');
}
function updateActiveLink() {
  const sections = ['home','courses','ai-tutor','lessons','quiz','community'];
  let current = '';
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el && window.scrollY >= el.offsetTop - 120) current = id;
  });
  document.querySelectorAll('.nav-link').forEach(a => {
    const href = a.getAttribute('href')?.replace('#','');
    a.classList.toggle('active', href === current);
  });
}
function scrollTo(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  document.getElementById('navLinks')?.classList.remove('open');
  document.getElementById('hamburger')?.classList.remove('open');
}

// ============ HERO CANVAS ============
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
  resize();
  window.addEventListener('resize', resize);
  const particles = Array.from({length: 60}, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    r: Math.random() * 2 + 0.5,
    opacity: Math.random() * 0.5 + 0.1,
  }));
  let mouse = { x: -1000, y: -1000 };
  canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,212,255,${p.opacity})`;
      ctx.fill();
    });
    particles.forEach((a, i) => {
      particles.slice(i+1).forEach(b => {
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(0,212,255,${0.1*(1-dist/120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      });
    });
    requestAnimationFrame(draw);
  };
  draw();
}

// ============ SCROLL REVEAL ============
function initScrollReveal() {
  document.querySelectorAll('.why-card, .course-card, .testimonial-card, .lesson-item').forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 4) * 0.1 + 's';
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
}

// ============ COURSE FILTER ============
function filterCourses(level) {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.textContent.toLowerCase() === level || (level === 'all' && btn.textContent === 'All'));
  });
  document.querySelectorAll('.course-card').forEach(card => {
    const match = level === 'all' || card.dataset.level === level;
    card.classList.toggle('hidden', !match);
    if (match) {
      card.style.animation = 'none';
      card.offsetHeight;
      card.style.animation = 'fadeUp 0.4s ease both';
    }
  });
}

// ============ AI TUTOR ============
async function sendAIMessage() {
  const input = document.getElementById('ai-tutor-input');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  appendMsg(text, 'user');
  showTyping();
  document.getElementById('sendBtn').disabled = true;
  try {
    APP.chatHistory.push({ role: 'user', content: text });
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: `You are Sajida's AI Tutor — a warm, brilliant, and encouraging AI teacher on the "Learn With Sajida" educational platform. Your mission is to teach AI, Machine Learning, and related tech concepts to students of ALL backgrounds, especially beginners.

TEACHING STYLE:
- Always use simple, plain language. Never assume the student knows jargon.
- Use real-life analogies from everyday life (food, sports, social media, shopping, WhatsApp, etc.)
- Structure explanations clearly with a brief definition → analogy → example
- Keep responses concise but complete (2-4 paragraphs max unless the student asks for more detail)
- Be warm, encouraging, and excited about the topic
- If a student seems confused, offer an alternative analogy
- End with a quick tip or a follow-up question to encourage learning
- Support both English and Urdu questions

TOPICS: AI, Machine Learning, Deep Learning, Neural Networks, NLP, Computer Vision, Generative AI, Prompt Engineering, Data Science basics.`,
        messages: APP.chatHistory.slice(-10),
      })
    });
    const data = await response.json();
    removeTyping();
    const reply = data.content?.[0]?.text || "Hmm, I had trouble answering that. Could you rephrase?";
    appendMsg(reply, 'bot');
    APP.chatHistory.push({ role: 'assistant', content: reply });
  } catch (err) {
    removeTyping();
    appendMsg("I'm having connectivity issues right now. Please check your connection and try again! 🔄", 'bot');
  } finally {
    document.getElementById('sendBtn').disabled = false;
  }
}

function sendQuickPrompt(text) {
  document.getElementById('ai-tutor-input').value = text;
  sendAIMessage();
}

function handleChatKey(e) {
  if (e.key === 'Enter') sendAIMessage();
}

function appendMsg(text, type) {
  const container = document.getElementById('chatMessages');
  const msg = document.createElement('div');
  msg.className = `msg ${type}`;
  const now = new Date();
  const time = now.getHours() + ':' + String(now.getMinutes()).padStart(2,'0');
  msg.innerHTML = `
    <div class="msg-bubble">${formatText(text)}</div>
    <div class="msg-time">${time}</div>
  `;
  container.appendChild(msg);
  container.scrollTop = container.scrollHeight;
}

function formatText(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code style="background:rgba(0,212,255,0.1);padding:0.1em 0.4em;border-radius:4px;font-family:monospace">$1</code>')
    .replace(/\n\n/g, '</p><p style="margin-top:0.6rem">')
    .replace(/\n/g, '<br>');
}

function showTyping() {
  const container = document.getElementById('chatMessages');
  const typing = document.createElement('div');
  typing.className = 'msg bot'; typing.id = 'typingIndicator';
  typing.innerHTML = `<div class="msg-bubble typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>`;
  container.appendChild(typing);
  container.scrollTop = container.scrollHeight;
}

function removeTyping() {
  document.getElementById('typingIndicator')?.remove();
}

// ============ LESSONS ============
const LESSONS = {
  ml: {
    title: 'What is Machine Learning?',
    time: '5 min read', difficulty: 'Beginner',
    content: `
      <h3>What is Machine Learning?</h3>
      <div class="lesson-meta"><span>📚 Beginner</span><span>⏱ 5 min read</span><span>✅ Lesson 1 of 5</span></div>
      <p>Machine Learning (ML) is a way to teach computers to learn from experience — <strong>without being explicitly programmed for every situation</strong>.</p>
      <div class="analogy-box">
        <strong>🍕 REAL-LIFE ANALOGY</strong>
        <p>Think about how you learned to recognize a pizza. Nobody gave you a list of rules like "if it's round AND has cheese AND has tomato sauce THEN it's a pizza." You just looked at thousands of pizzas over your lifetime and your brain figured out the pattern. Machine Learning works the same way!</p>
      </div>
      <h4>The 3 Types of Machine Learning</h4>
      <p><strong>1. Supervised Learning</strong> — Like learning with a teacher. You show the computer thousands of labeled examples (cat = cat, dog = dog) and it learns to tell them apart.</p>
      <p><strong>2. Unsupervised Learning</strong> — Like grouping your clothes by type without being told. The computer finds patterns by itself, no labels needed.</p>
      <p><strong>3. Reinforcement Learning</strong> — Like training a dog with treats. The computer tries different actions and gets rewarded for good ones. This is how AlphaGo learned to play Chess!</p>
      <div class="lesson-visual">
        <div class="ml-visual">
          <div class="ml-visual-header">// Interactive Demo: How a Model Learns</div>
          <div class="ml-visual-body">
            <div class="training-demo">
              <div class="data-col">
                <div style="font-size:0.75rem;color:var(--text-dim);margin-bottom:0.5rem;font-family:var(--font-mono)">TRAINING DATA</div>
                <div class="data-item positive">🐱 Cat photo → Cat</div>
                <div class="data-item positive">🐱 Cat photo → Cat</div>
                <div class="data-item negative">🐕 Dog photo → Dog</div>
                <div class="data-item negative">🐕 Dog photo → Dog</div>
                <div class="data-item positive">😸 Cat photo → Cat</div>
              </div>
              <div class="arrow-col">
                <span>→</span>
                <div class="model-box">
                  <span>MODEL</span>
                  <div>🧠</div>
                  <button class="btn-train" onclick="animateTrain()">Train!</button>
                </div>
                <span>→</span>
              </div>
              <div class="data-col">
                <div style="font-size:0.75rem;color:var(--text-dim);margin-bottom:0.5rem;font-family:var(--font-mono)">PREDICTIONS</div>
                <div class="data-item" id="pred1" style="background:var(--surface2);color:var(--text-muted);">🐱 New image → ?</div>
                <div class="data-item" id="pred2" style="background:var(--surface2);color:var(--text-muted);">🐕 New image → ?</div>
                <div class="data-item" id="pred3" style="background:var(--surface2);color:var(--text-muted);">🐱 New image → ?</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p>After training, the model can predict on images it's <em>never seen before</em>. This is the magic of Machine Learning!</p>
    `
  },
  nn: {
    title: 'How Neural Networks Think',
    time: '8 min read', difficulty: 'Beginner',
    content: `
      <h3>How Neural Networks Think</h3>
      <div class="lesson-meta"><span>📚 Beginner</span><span>⏱ 8 min read</span><span>✅ Lesson 2 of 5</span></div>
      <p>A Neural Network is a computing system loosely inspired by the human brain. It's made of layers of interconnected "neurons" (nodes) that pass information to each other.</p>
      <div class="analogy-box">
        <strong>🧠 REAL-LIFE ANALOGY</strong>
        <p>Imagine you're trying to decide if a fruit is ripe. Your eyes check the color. Your nose checks the smell. Your fingers check the softness. Each of these is a "neuron" sending a signal. Your brain combines all signals and makes a decision. A neural network does exactly this — multiple inputs, multiple layers of processing, one decision.</p>
      </div>
      <h4>The 3 Layers</h4>
      <p><strong>Input Layer</strong> — Receives raw data (like pixel values of an image). Each input neuron represents one feature.</p>
      <p><strong>Hidden Layers</strong> — These are the "thinking" layers. They transform inputs into meaningful patterns. Deep Learning = many hidden layers.</p>
      <p><strong>Output Layer</strong> — Gives the final answer: "This is a cat" or "This is spam."</p>
      <div class="lesson-visual">
        <div id="nnVisual" style="background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:1.5rem;text-align:center">
          <canvas id="nnCanvas" width="500" height="200" style="max-width:100%"></canvas>
          <p style="font-size:0.78rem;color:var(--text-dim);margin:0.5rem 0 0">A simple 3-layer neural network visualization</p>
        </div>
      </div>
      <h4>How It Learns: Backpropagation</h4>
      <p>When the network gets an answer wrong, it "backpropagates" the error — adjusting the connections to do better next time. Like a student reviewing wrong answers after an exam.</p>
      <div class="analogy-box">
        <strong>💡 KEY INSIGHT</strong>
        <p>You don't program a neural network with rules. You feed it thousands of examples, it makes mistakes, corrects them, and gradually gets better. The learning IS the programming.</p>
      </div>
    `
  },
  bias: {
    title: 'Training Data & Bias',
    time: '6 min read', difficulty: 'Beginner',
    content: `
      <h3>Training Data & AI Bias</h3>
      <div class="lesson-meta"><span>📚 Beginner</span><span>⏱ 6 min read</span><span>✅ Lesson 3 of 5</span></div>
      <p>Every AI model is only as good as the data it was trained on. Bad data = bad AI. This is where "AI bias" comes from.</p>
      <div class="analogy-box">
        <strong>📚 REAL-LIFE ANALOGY</strong>
        <p>Imagine you're writing a book about world leaders, but you only include photos from the 1900s. An AI trained on your book would learn that "all leaders are old white men." It's not because the AI is racist — it's because the training data was biased. Garbage in, garbage out.</p>
      </div>
      <h4>Famous Examples of AI Bias</h4>
      <p><strong>Amazon's Hiring AI (2018)</strong> — Amazon built an AI to screen job applicants. It learned from 10 years of hiring data — mostly male applicants. The AI started penalizing resumes that mentioned "women's" (like "women's chess club"). They had to shut it down.</p>
      <p><strong>Facial Recognition Failures</strong> — Many face recognition systems work well for light-skinned faces but fail for darker skin tones — because training datasets had fewer dark-skinned faces.</p>
      <h4>How We Fix It</h4>
      <p>1. <strong>Diverse Data</strong> — Collect data from all groups, genders, ages, ethnicities.</p>
      <p>2. <strong>Fairness Audits</strong> — Regularly test the AI across different groups.</p>
      <p>3. <strong>Human Oversight</strong> — Never let AI make final decisions in high-stakes situations without a human check.</p>
      <div class="analogy-box">
        <strong>🌍 WHY THIS MATTERS TO YOU</strong>
        <p>AI systems make decisions about loan approvals, job interviews, medical diagnoses, and parole hearings. As a student learning AI, you have the power to build fair systems. This starts with understanding bias.</p>
      </div>
    `
  },
  llm: {
    title: 'How LLMs Generate Text',
    time: '7 min read', difficulty: 'Intermediate',
    content: `
      <h3>How Large Language Models Generate Text</h3>
      <div class="lesson-meta"><span>⭐ Intermediate</span><span>⏱ 7 min read</span><span>✅ Lesson 4 of 5</span></div>
      <p>ChatGPT, Claude, Gemini — these are all Large Language Models (LLMs). But how do they actually produce text? The answer is surprisingly simple in concept.</p>
      <div class="analogy-box">
        <strong>📱 REAL-LIFE ANALOGY</strong>
        <p>Your phone's keyboard predicts the next word as you type. LLMs are the same idea — but at a massive scale. Given all the text in the world, an LLM learns "what word usually comes after this sequence of words?" ChatGPT isn't looking up answers — it's predicting the most likely next word, over and over.</p>
      </div>
      <h4>The Transformer Architecture</h4>
      <p>LLMs use a neural network architecture called a <strong>Transformer</strong> (introduced by Google in 2017). The key innovation is "attention" — the model can look at any part of the input when deciding what to output next, not just the recent words.</p>
      <p>Example: "The trophy wouldn't fit in the bag because <strong>it</strong> was too big."</p>
      <p>What does "it" refer to? The trophy or the bag? A Transformer can "attend" back to both words and figure out — it's the trophy. This is crucial for understanding context.</p>
      <h4>Training an LLM: The Numbers</h4>
      <p>GPT-4 was trained on roughly <strong>45 terabytes of text</strong> — that's most of the internet, books, Wikipedia, research papers. Training takes months on thousands of specialized AI chips (GPUs/TPUs) and costs ~$100 million.</p>
      <div class="analogy-box">
        <strong>⚡ KEY CONCEPT: Tokens</strong>
        <p>LLMs don't see words — they see "tokens" (chunks of text). "Unhappiness" might be 3 tokens: "Un", "happi", "ness". GPT-4 has a context window of ~128,000 tokens — roughly a 300-page novel it can "remember" at once.</p>
      </div>
      <h4>Why They Sometimes Hallucinate</h4>
      <p>Because LLMs predict likely text, not "true" text. If the training data had incorrect facts, the model absorbed them. Always verify critical information from AI with reliable sources!</p>
    `
  },
  cv: {
    title: 'Computer Vision Basics',
    time: '6 min read', difficulty: 'Intermediate',
    content: `
      <h3>Computer Vision: How Machines See</h3>
      <div class="lesson-meta"><span>⭐ Intermediate</span><span>⏱ 6 min read</span><span>✅ Lesson 5 of 5</span></div>
      <p>Computer Vision is the field of AI that teaches machines to understand and interpret visual information from the world — images and videos.</p>
      <div class="analogy-box">
        <strong>📸 REAL-LIFE EXAMPLES</strong>
        <p>Your phone's Face ID, Instagram filters, self-driving cars, Google Lens, hospital X-ray analysis, counting crowd sizes — all of these use Computer Vision. It's one of the most impactful areas of AI.</p>
      </div>
      <h4>How Computers See Images</h4>
      <p>To a computer, an image is just a grid of numbers. A 100×100 pixel color image = 30,000 numbers (100 × 100 pixels × 3 color channels: Red, Green, Blue). Computer Vision algorithms learn patterns in these numbers.</p>
      <h4>Convolutional Neural Networks (CNNs)</h4>
      <p>CNNs are the special type of neural network used for images. They use "filters" that slide across an image looking for specific patterns — edges, corners, textures, shapes. Each layer detects increasingly complex features.</p>
      <p><strong>Layer 1:</strong> Detects edges and lines</p>
      <p><strong>Layer 2:</strong> Detects shapes (circles, corners)</p>
      <p><strong>Layer 3:</strong> Detects objects (eyes, wheels, leaves)</p>
      <p><strong>Final Layer:</strong> "This is a cat" ✓</p>
      <div class="analogy-box">
        <strong>🔍 ANALOGY: Reading with a Magnifying Glass</strong>
        <p>Imagine scanning a newspaper by moving a magnifying glass across it, row by row. The glass (filter) reveals local patterns. That's exactly what a convolutional layer does — it scans the image with small filters to pick up local features, then combines them into a global understanding.</p>
      </div>
      <h4>Applications You Use Today</h4>
      <p><strong>Face Unlock</strong> — Detects 30,000 invisible dots to map your face in 3D. <strong>Google Photos</strong> — Automatically groups photos by person, place, or thing. <strong>Medical AI</strong> — Detects cancer in X-rays with accuracy matching specialist doctors.</p>
    `
  }
};

function initLessons() {
  showLesson('ml');
}

function showLesson(id) {
  APP.currentLesson = id;
  document.querySelectorAll('.lesson-item').forEach((item, i) => {
    const keys = Object.keys(LESSONS);
    item.classList.toggle('active', keys[i] === id);
  });
  const lesson = LESSONS[id];
  if (!lesson) return;
  const container = document.getElementById('lessonContent');
  container.style.opacity = '0';
  container.style.transform = 'translateY(10px)';
  setTimeout(() => {
    container.innerHTML = `
      ${lesson.content}
      <div class="lesson-actions">
        <button class="btn-next" onclick="nextLesson()">Next Lesson →</button>
        <button class="btn-ask" onclick="askAboutLesson()">🤖 Ask AI Tutor</button>
      </div>
    `;
    if (id === 'nn') setTimeout(drawNN, 100);
    container.style.opacity = '1';
    container.style.transform = 'translateY(0)';
    container.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
  }, 150);
}

function nextLesson() {
  const keys = Object.keys(LESSONS);
  const idx = keys.indexOf(APP.currentLesson);
  const next = keys[(idx + 1) % keys.length];
  showLesson(next);
  document.getElementById('lessons')?.scrollIntoView({ behavior: 'smooth' });
}

function askAboutLesson() {
  const lesson = LESSONS[APP.currentLesson];
  document.getElementById('ai-tutor')?.scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => {
    document.getElementById('ai-tutor-input').value = `Can you explain "${lesson.title}" in a simpler way?`;
    document.getElementById('ai-tutor-input').focus();
  }, 800);
}

function animateTrain() {
  const preds = ['pred1', 'pred2', 'pred3'];
  const results = [
    { text: '🐱 New image → <strong>Cat</strong> ✅', cls: 'positive' },
    { text: '🐕 New image → <strong>Dog</strong> ✅', cls: 'negative' },
    { text: '🐱 New image → <strong>Cat</strong> ✅', cls: 'positive' },
  ];
  preds.forEach((id, i) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = 'Training...';
    el.style.background = 'rgba(245,158,11,0.1)';
    el.style.color = '#F59E0B';
    setTimeout(() => {
      el.innerHTML = results[i].text;
      el.className = `data-item ${results[i].cls}`;
    }, 800 + i * 400);
  });
}

function drawNN() {
  const canvas = document.getElementById('nnCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const layers = [3, 4, 4, 2];
  const colors = ['#00D4FF', '#7C3AED', '#7C3AED', '#10B981'];
  const layerX = [80, 210, 350, 460];
  ctx.clearRect(0, 0, W, H);
  const positions = layers.map((count, li) => {
    const spacing = H / (count + 1);
    return Array.from({length: count}, (_, ni) => ({ x: layerX[li], y: spacing * (ni + 1) }));
  });
  // Draw connections
  positions.forEach((layer, li) => {
    if (li === positions.length - 1) return;
    layer.forEach(from => {
      positions[li + 1].forEach(to => {
        ctx.beginPath();
        ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y);
        ctx.strokeStyle = 'rgba(0,212,255,0.1)';
        ctx.lineWidth = 1; ctx.stroke();
      });
    });
  });
  // Draw nodes
  positions.forEach((layer, li) => {
    layer.forEach(pos => {
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 14, 0, Math.PI * 2);
      ctx.fillStyle = colors[li] + '22';
      ctx.fill();
      ctx.strokeStyle = colors[li];
      ctx.lineWidth = 2; ctx.stroke();
    });
  });
  // Labels
  const labels = ['Input', 'Hidden', 'Hidden', 'Output'];
  ctx.font = '11px DM Sans, sans-serif';
  ctx.fillStyle = 'rgba(122,155,181,0.8)';
  ctx.textAlign = 'center';
  layerX.forEach((x, i) => ctx.fillText(labels[i], x, H - 8));
}

// ============ QUIZ ============
const QUESTIONS = [
  {
    q: "What is Machine Learning in the simplest terms?",
    options: ["Writing thousands of rules manually", "Teaching computers to learn from examples and data", "A type of database for storing information", "Programming a robot to move"],
    correct: 1,
    explanation: "Machine Learning is about teaching computers to learn patterns from data — just like you learned to recognize a pizza without anyone writing you a list of pizza rules!"
  },
  {
    q: "Which of these is the best real-life analogy for a Neural Network?",
    options: ["A calculator doing math", "The human brain with interconnected neurons firing signals", "A filing cabinet organizing documents", "A search engine finding websites"],
    correct: 1,
    explanation: "Neural Networks are directly inspired by how biological neurons in the brain fire and transmit signals to each other. Multiple signals are combined and transformed layer by layer to produce an output."
  },
  {
    q: "Why might a facial recognition AI perform worse on dark-skinned faces?",
    options: ["Dark skin is harder to photograph", "The training data had fewer dark-skinned examples — causing bias", "The cameras are not powerful enough", "Dark skin absorbs more light"],
    correct: 1,
    explanation: "This is a classic example of training data bias. If the dataset used to train the model had mostly light-skinned faces, the model won't generalize well to darker skin tones. Data diversity is crucial!"
  },
  {
    q: "How does ChatGPT generate its responses?",
    options: ["It searches the internet in real time", "It reads pre-written answers from a database", "It predicts the next most likely word/token based on patterns learned during training", "It asks human experts behind the scenes"],
    correct: 2,
    explanation: "LLMs like ChatGPT work by predicting the next token (word chunk) based on patterns learned from massive amounts of text. It's your phone keyboard's autocomplete — but trained on the entire internet!"
  },
  {
    q: "What does 'Deep' in Deep Learning refer to?",
    options: ["The depth of the training data", "The depth of knowledge the AI has", "Multiple layers of neural networks (deep = many hidden layers)", "The processing speed of the hardware"],
    correct: 2,
    explanation: "Deep Learning refers to neural networks with MANY hidden layers (deep architecture). More layers = more complex patterns the network can learn. GPT-4 has 96 attention layers!"
  },
  {
    q: "A self-driving car that learns to drive by getting rewarded for safe driving is using which type of ML?",
    options: ["Supervised Learning", "Unsupervised Learning", "Reinforcement Learning", "Transfer Learning"],
    correct: 2,
    explanation: "Reinforcement Learning is learning through rewards and penalties. Like training a dog with treats — the agent (car) tries actions and receives rewards (safe driving) or penalties (crash). Over time, it learns the optimal strategy."
  },
  {
    q: "What is the 'attention mechanism' in Transformer models (like ChatGPT) useful for?",
    options: ["Making the AI pay attention to user emotions", "Allowing the model to focus on any part of the input when processing, not just recent words", "Slowing down the AI to make it more careful", "Saving computing power by ignoring irrelevant text"],
    correct: 1,
    explanation: "The attention mechanism allows Transformers to look at the entire input sequence when generating each output token. This is why ChatGPT can understand complex sentence structures and long-range dependencies in text."
  },
  {
    q: "Which of these is NOT a real-world application of Computer Vision?",
    options: ["Face ID on your smartphone", "Google Photos recognizing people in your photos", "Your smart speaker playing music by voice command", "Self-driving cars detecting obstacles"],
    correct: 2,
    explanation: "Smart speakers use Natural Language Processing (NLP), not Computer Vision. Computer Vision deals with images and video. Voice commands involve audio processing and NLP — completely different modality!"
  }
];

function initQuiz() {
  APP.quizState = { current: 0, score: 0, answered: false };
  renderQuestion();
}

function renderQuestion() {
  const { current, score } = APP.quizState;
  const total = QUESTIONS.length;
  document.getElementById('questionCounter').textContent = `Question ${current + 1} of ${total}`;
  document.getElementById('quizProgressFill').style.width = ((current / total) * 100) + '%';
  document.getElementById('quizScore').textContent = score;
  const q = QUESTIONS[current];
  const letters = ['A', 'B', 'C', 'D'];
  document.getElementById('quizCard').innerHTML = `
    <div class="quiz-question">${q.q}</div>
    <div class="quiz-options">
      ${q.options.map((opt, i) => `
        <button class="quiz-option" onclick="answerQuiz(${i})" data-idx="${i}">
          <span class="option-letter">${letters[i]}</span>
          <span>${opt}</span>
        </button>
      `).join('')}
    </div>
  `;
  APP.quizState.answered = false;
}

function answerQuiz(selected) {
  if (APP.quizState.answered) return;
  APP.quizState.answered = true;
  const q = QUESTIONS[APP.quizState.current];
  const btns = document.querySelectorAll('.quiz-option');
  btns.forEach(btn => btn.disabled = true);
  const isCorrect = selected === q.correct;
  btns[selected].classList.add(isCorrect ? 'correct' : 'wrong');
  if (!isCorrect) btns[q.correct].classList.add('correct');
  if (isCorrect) APP.quizState.score++;
  document.getElementById('quizScore').textContent = APP.quizState.score;
  const card = document.getElementById('quizCard');
  card.insertAdjacentHTML('beforeend', `
    <div class="quiz-explanation">
      <strong>${isCorrect ? '✅ Correct!' : '❌ Not quite.'}</strong> ${q.explanation}
    </div>
    <button class="btn-next-q" onclick="nextQuestion()">
      ${APP.quizState.current < QUESTIONS.length - 1 ? 'Next Question →' : 'See Results 🎉'}
    </button>
  `);
}

function nextQuestion() {
  APP.quizState.current++;
  if (APP.quizState.current >= QUESTIONS.length) {
    showQuizComplete();
  } else {
    renderQuestion();
  }
}

function showQuizComplete() {
  const { score } = APP.quizState;
  const total = QUESTIONS.length;
  const pct = Math.round((score / total) * 100);
  const msg = pct >= 80 ? "🌟 Outstanding! You're an AI expert!" : pct >= 60 ? "👏 Great job! Keep learning!" : "💪 Good start! Review the lessons and try again!";
  document.getElementById('quizProgressFill').style.width = '100%';
  document.getElementById('quizCard').innerHTML = `
    <div class="quiz-complete">
      <div style="font-size:4rem;margin-bottom:1rem">${pct >= 80 ? '🏆' : pct >= 60 ? '🎓' : '📚'}</div>
      <h3>${msg}</h3>
      <div style="margin:1.5rem 0">
        <div style="font-size:3.5rem;font-family:var(--font-head);font-weight:800;color:var(--accent)">${score}/${total}</div>
        <div style="color:var(--text-muted);font-size:0.9rem">${pct}% Correct</div>
      </div>
      <div style="display:flex;gap:1rem;justify-content:center;flex-wrap:wrap">
        <button class="btn-next-q" onclick="initQuiz()">Try Again</button>
        <button class="btn-ask" onclick="scrollTo('courses')">Explore Courses</button>
      </div>
    </div>
  `;
}

// ============ MODALS ============
function openModal(type) {
  const overlay = document.getElementById('modalOverlay');
  const content = document.getElementById('modalContent');
  if (type === 'login') {
    content.innerHTML = `
      <h3>Welcome Back! 👋</h3>
      <p>Continue your AI learning journey</p>
      <div class="form-group"><label>Email Address</label><input type="email" id="loginEmail" placeholder="you@example.com"></div>
      <div class="form-group"><label>Password</label><input type="password" id="loginPass" placeholder="••••••••"></div>
      <button class="btn-submit" onclick="handleLogin()">Login to Learn</button>
      <div class="modal-switch">Don't have an account? <a onclick="closeModal();openModal('signup')">Sign up free</a></div>
    `;
  } else {
    content.innerHTML = `
      <h3>Start Learning Free ⚡</h3>
      <p>Join 12,400+ students mastering AI</p>
      <div class="form-group"><label>Full Name</label><input type="text" id="regName" placeholder="Your name"></div>
      <div class="form-group"><label>Email Address</label><input type="email" id="regEmail" placeholder="you@example.com"></div>
      <div class="form-group"><label>Password</label><input type="password" id="regPass" placeholder="Create a password"></div>
      <div class="form-group">
        <label>I am a...</label>
        <select id="regRole" style="background:var(--surface2);border:1px solid var(--border);color:var(--text);border-radius:10px;padding:0.85rem 1rem;width:100%;font-family:var(--font-body)">
          <option value="student">Student</option>
          <option value="teacher">Teacher / Educator</option>
          <option value="professional">Working Professional</option>
          <option value="curious">Just Curious!</option>
        </select>
      </div>
      <button class="btn-submit" onclick="handleSignup()">Create Free Account →</button>
      <div class="modal-switch">Already have an account? <a onclick="closeModal();openModal('login')">Log in</a></div>
    `;
  }
  overlay.classList.add('open');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
}

function handleLogin() {
  const email = document.getElementById('loginEmail')?.value;
  const pass = document.getElementById('loginPass')?.value;
  if (!email || !pass) { showNotification('⚠️ Please fill in all fields'); return; }
  // Demo login
  const user = { name: email.split('@')[0], email, role: 'student' };
  APP.user = user;
  localStorage.setItem('lws_user', JSON.stringify(user));
  closeModal();
  updateNavForUser();
  showNotification(`✅ Welcome back, ${user.name}!`);
}

function handleSignup() {
  const name = document.getElementById('regName')?.value;
  const email = document.getElementById('regEmail')?.value;
  const pass = document.getElementById('regPass')?.value;
  if (!name || !email || !pass) { showNotification('⚠️ Please fill in all fields'); return; }
  const user = { name, email, role: document.getElementById('regRole')?.value || 'student' };
  APP.user = user;
  localStorage.setItem('lws_user', JSON.stringify(user));
  closeModal();
  updateNavForUser();
  showNotification(`🎉 Welcome to Learn With Sajida, ${name}!`);
}

function updateNavForUser() {
  if (!APP.user) return;
  const actions = document.querySelector('.nav-actions');
  if (actions) {
    actions.innerHTML = `
      <div style="display:flex;align-items:center;gap:0.75rem">
        <div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent2));display:flex;align-items:center;justify-content:center;font-weight:700;color:#000;font-size:0.9rem">${APP.user.name[0].toUpperCase()}</div>
        <span style="font-size:0.9rem;color:var(--text-muted)">${APP.user.name}</span>
        <button class="btn-ghost" onclick="logout()" style="font-size:0.8rem">Logout</button>
      </div>
    `;
  }
}

function logout() {
  APP.user = null;
  localStorage.removeItem('lws_user');
  location.reload();
}

function openLesson(courseId) {
  const courses = {
    'ai-basics': { title: '🤖 What is AI? A Human Guide', desc: 'You\'re starting your AI journey! This course has 8 lessons and takes about 2 hours. Let\'s begin with Lesson 1.', lesson: 'ml' },
    'ml-basics': { title: '🧮 Machine Learning Without Math Fear', desc: 'Great choice! This course demystifies ML with everyday examples. Starting with the fundamentals.', lesson: 'ml' },
    'neural-nets': { title: '🧠 Neural Networks Explained', desc: 'Excellent! Neural networks are the backbone of modern AI. We\'ll build your intuition step by step.', lesson: 'nn' },
    'nlp': { title: '💬 NLP: Teaching Computers Language', desc: 'Fascinating topic! We\'ll explore how computers understand human language using WhatsApp and Google Translate examples.', lesson: 'llm' },
    'genai': { title: '🎨 Generative AI & Prompt Engineering', desc: 'The hottest topic in AI! Learn how to harness the power of generative models.', lesson: 'llm' },
    'cv': { title: '👁️ Computer Vision Masterclass', desc: 'Discover how machines see the world — from Face ID to self-driving cars.', lesson: 'cv' },
  };
  const course = courses[courseId];
  if (!course) return;
  if (!APP.user) {
    openModal('signup');
    return;
  }
  const overlay = document.getElementById('lessonOverlay');
  document.getElementById('lessonModalContent').innerHTML = `
    <div style="text-align:center;padding:1rem 0 2rem">
      <div style="font-size:3rem;margin-bottom:1rem">${course.title.split(' ')[0]}</div>
      <h3 style="font-family:var(--font-head);font-size:1.5rem;font-weight:800;margin-bottom:0.75rem">${course.title}</h3>
      <p style="color:var(--text-muted);margin-bottom:2rem">${course.desc}</p>
      <button class="btn-hero" onclick="closeLessonModal();document.getElementById('lessons').scrollIntoView({behavior:'smooth'});setTimeout(()=>showLesson('${course.lesson}'),600)">
        <span>Start Lesson 1</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
      </button>
    </div>
  `;
  overlay.classList.add('open');
}

function closeLessonModal() {
  document.getElementById('lessonOverlay').classList.remove('open');
}

// ============ NOTIFICATIONS ============
function showNotification(msg) {
  const n = document.getElementById('notification');
  document.getElementById('notificationText').textContent = msg;
  n.classList.add('show');
  setTimeout(() => n.classList.remove('show'), 3500);
}

// ============ SMOOTH ANCHOR SCROLLING ============
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').replace('#', '');
      const target = document.getElementById(id);
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
    });
  });
});

// ============ KEYBOARD SHORTCUTS ============
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closeLessonModal(); }
});
