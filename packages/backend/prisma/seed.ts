import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create demo user
  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      username: 'demo',
      passwordHash,
    },
  });
  console.log(`✅ User created: ${user.email}`);

  // Create demo portfolio
  const portfolio = await prisma.portfolio.upsert({
    where: { slug: 'demo' },
    update: {},
    create: {
      userId: user.id,
      title: 'My Creative Portfolio',
      slug: 'demo',
      isPublished: true,
      themeConfig: JSON.stringify({
        primaryColor: '#6366f1',
        fontFamily: 'Inter',
        darkMode: false,
      }),
    },
  });
  console.log(`✅ Portfolio created: ${portfolio.title}`);

  // Create home page
  const homePage = await prisma.page.upsert({
    where: {
      portfolioId_slug: {
        portfolioId: portfolio.id,
        slug: 'home',
      },
    },
    update: {},
    create: {
      portfolioId: portfolio.id,
      title: 'Home',
      slug: 'home',
      orderIndex: 0,
      seoMetadata: JSON.stringify({
        title: 'My Creative Portfolio — Home',
        description: 'Welcome to my creative portfolio. Explore my projects and skills.',
      }),
    },
  });

  // Create sample blocks for home page
  const blocks = [
    {
      pageId: homePage.id,
      type: 'hero',
      orderIndex: 0,
      content: JSON.stringify({
        title: 'Hello, I\'m a Creative Developer',
        subtitle: 'I build beautiful digital experiences that inspire and delight.',
        backgroundImage: null,
        ctaText: 'View My Work',
        ctaUrl: '#projects',
      }),
    },
    {
      pageId: homePage.id,
      type: 'about',
      orderIndex: 1,
      content: JSON.stringify({
        heading: 'About Me',
        body: 'I am a Full-Stack Developer with 5+ years of experience building modern web applications.',
        image: null,
        layout: 'right',
      }),
    },
    {
      pageId: homePage.id,
      type: 'skills',
      orderIndex: 2,
      content: JSON.stringify({
        heading: 'Skills & Technologies',
        skills: [
          { name: 'React / Next.js', level: 95, icon: '⚛️' },
          { name: 'TypeScript', level: 90, icon: '📘' },
          { name: 'Node.js', level: 88, icon: '🟢' },
          { name: 'PostgreSQL', level: 85, icon: '🐘' },
          { name: 'Docker', level: 80, icon: '🐳' },
          { name: 'UI/UX Design', level: 75, icon: '🎨' },
        ],
        layout: 'grid',
      }),
    },
    {
      pageId: homePage.id,
      type: 'projects',
      orderIndex: 3,
      content: JSON.stringify({
        heading: 'Featured Projects',
        projects: [
          {
            title: 'E-Commerce Platform',
            description: 'A modern shopping experience with real-time inventory.',
            image: null,
            url: 'https://example.com',
            tags: ['Next.js', 'Stripe', 'PostgreSQL'],
          },
          {
            title: 'Task Management App',
            description: 'Collaborative project management tool with kanban boards.',
            image: null,
            url: 'https://example.com',
            tags: ['React', 'Socket.io', 'MongoDB'],
          },
        ],
      }),
    },
    {
      pageId: homePage.id,
      type: 'contact',
      orderIndex: 4,
      content: JSON.stringify({
        heading: 'Get In Touch',
        email: 'demo@example.com',
        phone: null,
        socials: [
          { platform: 'github', url: 'https://github.com' },
          { platform: 'linkedin', url: 'https://linkedin.com' },
        ],
        formEnabled: true,
      }),
    },
  ];

  for (const block of blocks) {
    await prisma.block.create({ data: block });
  }
  console.log(`✅ ${blocks.length} blocks created for home page`);

  // Create about page
  await prisma.page.upsert({
    where: {
      portfolioId_slug: {
        portfolioId: portfolio.id,
        slug: 'about',
      },
    },
    update: {},
    create: {
      portfolioId: portfolio.id,
      title: 'About',
      slug: 'about',
      orderIndex: 1,
      seoMetadata: JSON.stringify({
        title: 'About Me — My Creative Portfolio',
        description: 'Learn more about my background, experience, and skills.',
      }),
    },
  });
  console.log(`✅ About page created`);

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
