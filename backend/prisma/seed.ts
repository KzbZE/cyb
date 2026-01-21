import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.userReadItem.deleteMany();
  await prisma.itemTag.deleteMany();
  await prisma.item.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.source.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const adminPassword = await bcrypt.hash('admin123', 10);
  const analystPassword = await bcrypt.hash('analyst123', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@cyb.local',
      username: 'admin',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  const analyst = await prisma.user.create({
    data: {
      email: 'analyst@cyb.local',
      username: 'analyst',
      password: analystPassword,
      role: 'ANALYST',
    },
  });

  console.log('✅ Created users:', { admin: admin.email, analyst: analyst.email });

  // Create sources (RSS feeds)
  const sources = await Promise.all([
    prisma.source.create({
      data: {
        name: 'NVD CVE Feed',
        type: 'RSS',
        url: 'https://nvd.nist.gov/feeds/xml/cve/misc/nvd-rss.xml',
        description: 'National Vulnerability Database RSS feed',
        enabled: true,
      },
    }),
    prisma.source.create({
      data: {
        name: 'CERT-FR Alertes',
        type: 'RSS',
        url: 'https://www.cert.ssi.gouv.fr/feed/',
        description: 'CERT-FR alertes de sécurité',
        enabled: true,
      },
    }),
    prisma.source.create({
      data: {
        name: 'CISA Alerts',
        type: 'RSS',
        url: 'https://www.cisa.gov/cybersecurity-advisories/all.xml',
        description: 'CISA Cybersecurity Advisories',
        enabled: true,
      },
    }),
    prisma.source.create({
      data: {
        name: 'KrebsOnSecurity',
        type: 'RSS',
        url: 'https://krebsonsecurity.com/feed/',
        description: 'Blog de Brian Krebs sur la cybersécurité',
        enabled: true,
      },
    }),
    prisma.source.create({
      data: {
        name: 'BleepingComputer',
        type: 'RSS',
        url: 'https://www.bleepingcomputer.com/feed/',
        description: 'News et tutoriels cybersécurité',
        enabled: true,
      },
    }),
    prisma.source.create({
      data: {
        name: 'The Hacker News',
        type: 'RSS',
        url: 'https://feeds.feedburner.com/TheHackersNews',
        description: 'Breaking cybersecurity news',
        enabled: true,
      },
    }),
  ]);

  console.log(`✅ Created ${sources.length} sources`);

  // Create tags
  const tags = await Promise.all([
    prisma.tag.create({ data: { name: 'CVE', color: '#DC2626' } }),
    prisma.tag.create({ data: { name: 'RCE', color: '#EA580C' } }),
    prisma.tag.create({ data: { name: 'Zero-Day', color: '#9333EA' } }),
    prisma.tag.create({ data: { name: 'Microsoft', color: '#2563EB' } }),
    prisma.tag.create({ data: { name: 'Ransomware', color: '#DB2777' } }),
    prisma.tag.create({ data: { name: 'Phishing', color: '#CA8A04' } }),
    prisma.tag.create({ data: { name: 'Critical', color: '#DC2626' } }),
    prisma.tag.create({ data: { name: 'News', color: '#0891B2' } }),
  ]);

  console.log(`✅ Created ${tags.length} tags`);

  // Create sample items
  const nvdSource = sources[0];
  const krebsSource = sources[3];

  await prisma.item.create({
    data: {
      title: 'CVE-2024-21413: Microsoft Outlook RCE Vulnerability',
      description: 'Microsoft Outlook Remote Code Execution Vulnerability allows attackers to execute arbitrary code via specially crafted emails.',
      url: 'https://nvd.nist.gov/vuln/detail/CVE-2024-21413',
      publishedAt: new Date('2024-02-13'),
      contentHash: 'hash_cve_2024_21413',
      score: 95,
      sourceId: nvdSource.id,
      metadata: {
        cveId: 'CVE-2024-21413',
        cvssScore: 9.8,
        vendor: 'Microsoft',
        product: 'Outlook',
        exploited: true,
      },
      tags: {
        create: [
          { tag: { connect: { name: 'CVE' } } },
          { tag: { connect: { name: 'RCE' } } },
          { tag: { connect: { name: 'Microsoft' } } },
          { tag: { connect: { name: 'Critical' } } },
        ],
      },
    },
  });

  await prisma.item.create({
    data: {
      title: 'New Ransomware Campaign Targets Healthcare Sector',
      description: 'Security researchers have identified a new ransomware campaign specifically targeting hospitals and healthcare providers.',
      url: 'https://krebsonsecurity.com/2024/01/ransomware-healthcare',
      publishedAt: new Date('2024-01-15'),
      contentHash: 'hash_ransomware_healthcare',
      score: 75,
      sourceId: krebsSource.id,
      metadata: {
        sector: 'Healthcare',
        threat: 'Ransomware',
      },
      tags: {
        create: [
          { tag: { connect: { name: 'Ransomware' } } },
          { tag: { connect: { name: 'News' } } },
        ],
      },
    },
  });

  console.log('✅ Created sample items');

  console.log('🎉 Seeding completed!');
  console.log('\n📝 Test credentials:');
  console.log('  Admin: admin@cyb.local / admin123');
  console.log('  Analyst: analyst@cyb.local / analyst123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
