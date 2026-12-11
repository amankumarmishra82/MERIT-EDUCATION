import fs from 'fs/promises';
import path from 'path';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { slugify } from '../src/utils/security.js';

const DEFAULT_CATEGORIES = [
  { name: 'Spoken English', type: 'BOTH', description: 'Practical spoken English guides and conversation patterns.' },
  { name: 'English Grammar', type: 'BOTH', description: 'Foundational grammar rules, tenses, voice, and narration.' },
  { name: 'Vocabulary', type: 'BOTH', description: 'Essential word lists, synonyms, antonyms, and idioms.' },
  { name: 'Daily Use Sentences', type: 'MATERIAL', description: 'Everyday English sentences for fluent speaking.' },
  { name: 'Reading Practice', type: 'MATERIAL', description: 'Passages and comprehension exercises.' },
  { name: 'Writing Practice', type: 'MATERIAL', description: 'Letters, essays, paragraphs, and formal writing.' },
  { name: 'Pronunciation', type: 'MATERIAL', description: 'Phonetics and spoken pronunciation guidance.' },
  { name: 'Personality Development', type: 'MATERIAL', description: 'Confidence building and communication etiquette.' },
  { name: 'Practice Sets', type: 'MATERIAL', description: 'Solved and unsolved English revision sheets.' },
  { name: 'Other Materials', type: 'MATERIAL', description: 'Additional study notes and guides.' },
  { name: 'Tenses', type: 'QUIZ', description: 'Present, Past, and Future tense MCQ practice.' },
  { name: 'Prepositions', type: 'QUIZ', description: 'Usage of at, in, on, by, for, since, and more.' },
  { name: 'Articles', type: 'QUIZ', description: 'Practice questions on a, an, and the.' },
  { name: 'Sentence Correction', type: 'QUIZ', description: 'Spot and fix grammatical errors.' },
  { name: 'Reading Comprehension', type: 'QUIZ', description: 'Passage-based MCQ comprehension quizzes.' },
  { name: 'Daily English Practice', type: 'QUIZ', description: 'Mixed daily English practice tests.' },
  { name: 'General English', type: 'QUIZ', description: 'Comprehensive English proficiency quizzes.' },
];

const DEFAULT_SETTINGS = {
  instituteName: 'EasyEnglish',
  tagline: 'Learn Today, Lead Tomorrow',
  teacherName: 'Naval Sir',
  teacherPhotoUrl: '',
  teacherIntro:
    'Dedicated English educator at EasyEnglish, guiding students in spoken English, grammar foundations, vocabulary building, and confident communication.',
  teacherQualifications: '',
  teacherExperience: '',
  teacherPhilosophy:
    'Strong communication begins with clarity in fundamentals, consistent daily practice, and a supportive learning environment where every student can grow with confidence.',
  teachingSubjects:
    'Spoken English, English Grammar, Vocabulary, Daily Use English Sentences, Reading Practice, Writing Practice, Pronunciation, Personality Development, Communication Skills',
  instituteIntro:
    'EasyEnglish is a dedicated English learning institute in Dumra, Sitamarhi, committed to providing free, structured, and accessible English study materials and interactive practice quizzes for learners.',
  instituteMission:
    'To empower every student with free access to quality English grammar resources, practical vocabulary, and self-assessment quizzes without financial barriers.',
  address: 'Shanti Nagar, Dumra, Sitamarhi, Bihar, India. Near SBI Bank.',
  phone: '7323939353',
  whatsapp: '7323939353',
  email: 'contact@easyenglish.in',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Shanti+Nagar+Dumra+Sitamarhi+Bihar',
};

async function createGeneratedPdf({ title, subtitle, lines, pageCount = 2 }) {
  const doc = await PDFDocument.create();
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const regular = await doc.embedFont(StandardFonts.Helvetica);

  for (let p = 1; p <= pageCount; p++) {
    const page = doc.addPage([595, 842]);
    page.drawRectangle({ x: 0, y: 760, width: 595, height: 82, color: rgb(0.06, 0.18, 0.35) });
    page.drawText('EasyEnglish — Learn Today, Lead Tomorrow', {
      x: 40,
      y: 805,
      size: 13,
      font: bold,
      color: rgb(1, 0.84, 0),
    });
    page.drawText(`${title} (Page ${p} of ${pageCount})`, {
      x: 40,
      y: 780,
      size: 16,
      font: bold,
      color: rgb(1, 1, 1),
    });
    page.drawText(subtitle, {
      x: 40,
      y: 725,
      size: 11,
      font: bold,
      color: rgb(0.11, 0.31, 0.85),
    });

    let y = 690;
    for (const line of lines) {
      page.drawText(line, {
        x: 40,
        y,
        size: 11,
        font: regular,
        color: rgb(0.09, 0.15, 0.33),
      });
      y -= 24;
    }

    page.drawText('Prepared by Naval Sir | Shanti Nagar, Dumra, Sitamarhi | Free Educational Material', {
      x: 40,
      y: 36,
      size: 9,
      font: regular,
      color: rgb(0.39, 0.45, 0.55),
    });
  }

  return Buffer.from(await doc.save());
}

async function seed() {
  console.log('Seeding categories and default site settings...');

  for (const cat of DEFAULT_CATEGORIES) {
    const slug = slugify(cat.name);
    await prisma.category.upsert({
      where: { slug },
      update: { name: cat.name, type: cat.type, description: cat.description },
      create: { name: cat.name, slug, type: cat.type, description: cat.description },
    });
  }

  const LEGACY_VALUES = {
    instituteName: 'MERIT EDUCATION',
    teacherIntro:
      'Dedicated English educator at Merit Education, guiding students in spoken English, grammar foundations, vocabulary building, and confident communication.',
    instituteIntro:
      'MERIT EDUCATION is a dedicated English learning institute in Dumra, Sitamarhi, committed to providing free, structured, and accessible English study materials and interactive practice quizzes for learners.',
    email: 'contact@meriteducation.in',
  };

  for (const [settingKey, settingValue] of Object.entries(DEFAULT_SETTINGS)) {
    const existing = await prisma.siteSetting.findUnique({ where: { settingKey } });
    if (!existing) {
      await prisma.siteSetting.create({ data: { settingKey, settingValue } });
    } else if (LEGACY_VALUES[settingKey] && existing.settingValue === LEGACY_VALUES[settingKey]) {
      await prisma.siteSetting.update({ where: { settingKey }, data: { settingValue } });
    }
  }

  const adminUser = await prisma.user.findFirst({
    where: { role: { in: ['TEACHER_ADMIN', 'OWNER_ADMIN'] } },
    orderBy: { id: 'asc' },
  });

  if (!adminUser) {
    console.log(
      'No administrator account found yet. Run `npm run init-admins` first, then re-run `npm run seed` to populate sample PDFs, quizzes, and announcements.'
    );
    return;
  }

  // Seed initial Announcements if none exist
  const existingAnnCount = await prisma.announcement.count();
  if (existingAnnCount === 0) {
    await prisma.announcement.createMany({
      data: [
        {
          title: 'Free English Grammar & Spoken English Notes Now Available',
          description:
            'Students can preview sample PDFs directly on EasyEnglish and register for a free account to download complete study materials.',
          isImportant: true,
          status: 'PUBLISHED',
          publishDate: new Date(),
          createdBy: adminUser.id,
        },
        {
          title: 'Weekly Online Tenses & Prepositions MCQ Practice Open',
          description:
            'Attempt our free timed MCQ quizzes to evaluate your grammar accuracy and review detailed explanations after submission.',
          isImportant: false,
          status: 'PUBLISHED',
          publishDate: new Date(),
          createdBy: adminUser.id,
        },
      ],
    });
    console.log('Seeded initial announcements.');
  }

  // Update legacy announcement text if it still mentions Merit Education
  await prisma.announcement.updateMany({
    where: {
      description:
        'Students can preview sample PDFs directly on Merit Education and register for a free account to download complete study materials.',
    },
    data: {
      description:
        'Students can preview sample PDFs directly on EasyEnglish and register for a free account to download complete study materials.',
    },
  });

  // Seed or refresh the 3 initial sample Materials (with EasyEnglish PDF header)
  const grammarCat = await prisma.category.findUnique({ where: { slug: 'english-grammar' } });
  const spokenCat = await prisma.category.findUnique({ where: { slug: 'spoken-english' } });
  const vocabCat = await prisma.category.findUnique({ where: { slug: 'vocabulary' } });

  const sampleDocs = [
    {
      title: 'Complete English Tenses Quick Reference Guide',
      slug: 'complete-english-tenses-quick-reference-guide',
      description:
        'Clear rules, sentence structures (Affirmative, Negative, Interrogative), and examples for all 12 English tenses.',
      category: grammarCat,
      folder: 'grammar',
      lines: [
        '1. Present Simple: Subject + V1 (s/es) + Object (e.g., She speaks English clearly.)',
        '2. Present Continuous: Subject + is/am/are + V1+ing + Object',
        '3. Present Perfect: Subject + has/have + V3 + Object',
        '4. Past Simple: Subject + V2 + Object (e.g., He practiced vocabulary yesterday.)',
        '5. Future Simple: Subject + will/shall + V1 + Object',
      ],
      pages: 3,
    },
    {
      title: 'Daily Use Spoken English Sentences (Part 1)',
      slug: 'daily-use-spoken-english-sentences-part-1',
      description:
        'Essential everyday expressions for classroom, home, and polite conversation practice.',
      category: spokenCat,
      folder: 'spoken-english',
      lines: [
        '1. Could you please repeat that? — Polite request during conversation.',
        '2. I am working on improving my fluency every day.',
        '3. Let us discuss this topic step by step.',
        '4. Please speak a little slower so I can follow clearly.',
        '5. Consistency is the key to confident communication.',
      ],
      pages: 2,
    },
    {
      title: 'High-Frequency Vocabulary & Synonyms Workbook',
      slug: 'high-frequency-vocabulary-synonyms-workbook',
      description:
        'Curated everyday and exam-ready English vocabulary words with clear meanings and usage examples.',
      category: vocabCat,
      folder: 'vocabulary',
      lines: [
        '1. Articulate (adj.) — Able to express ideas clearly and effectively.',
        '2. Diligent (adj.) — Showing steady care and effort in studies.',
        '3. Concise (adj.) — Giving clear information in few words.',
        '4. Resilient (adj.) — Able to recover quickly from difficulties.',
        '5. Pragmatic (adj.) — Dealing with things sensibly and realistically.',
      ],
      pages: 2,
    },
  ];

  const existingMatCount = await prisma.material.count();
  for (const item of sampleDocs) {
    if (!item.category) continue;
    const existingMat = await prisma.material.findUnique({ where: { slug: item.slug } });
    if (existingMatCount > 0 && !existingMat) continue;

    const privateDir = path.join(env.PRIVATE_STORAGE, 'pdfs', item.folder);
    const sampleDir = path.join(env.PUBLIC_STORAGE, 'samples');
    await fs.mkdir(privateDir, { recursive: true });
    await fs.mkdir(sampleDir, { recursive: true });

    const fullBuffer = await createGeneratedPdf({
      title: item.title,
      subtitle: `Category: ${item.category.name} | Complete Study Material`,
      lines: item.lines,
      pageCount: item.pages,
    });

    const sampleBuffer = await createGeneratedPdf({
      title: `${item.title} (Sample)`,
      subtitle: `Category: ${item.category.name} | Free Sample Preview`,
      lines: item.lines.slice(0, 3),
      pageCount: 1,
    });

    const privateRel = path.posix.join('pdfs', item.folder, `${item.slug}.pdf`);
    const sampleRel = path.posix.join('samples', `${item.slug}-sample.pdf`);

    await fs.writeFile(path.join(env.PRIVATE_STORAGE, privateRel), fullBuffer);
    await fs.writeFile(path.join(env.PUBLIC_STORAGE, sampleRel), sampleBuffer);

    if (!existingMat) {
      await prisma.material.create({
        data: {
          title: item.title,
          slug: item.slug,
          description: item.description,
          categoryId: item.category.id,
          originalFilePath: privateRel,
          sampleFilePath: sampleRel,
          pageCount: item.pages,
          fileSizeBytes: fullBuffer.length,
          status: 'PUBLISHED',
          uploadedBy: adminUser.id,
        },
      });
    }
  }
  if (existingMatCount === 0) {
    console.log('Seeded sample study materials (with real generated PDFs).');
  }

  // Seed initial Quizzes if none exist
  const existingQuizCount = await prisma.quiz.count();
  if (existingQuizCount === 0) {
    const tensesCat = await prisma.category.findUnique({ where: { slug: 'tenses' } });
    const prepCat = await prisma.category.findUnique({ where: { slug: 'prepositions' } });

    if (tensesCat) {
      await prisma.quiz.create({
        data: {
          title: 'English Tenses Foundation Quiz',
          description: 'Test your accuracy with Present, Past, and Future tense verb forms.',
          categoryId: tensesCat.id,
          durationMinutes: 10,
          marksPerQuestion: 1,
          negativeMarks: 0,
          passingPercentage: 40,
          maxAttempts: 5,
          shuffleQuestions: false,
          shuffleOptions: false,
          showAnswersAfterSubmission: true,
          status: 'PUBLISHED',
          createdBy: adminUser.id,
          questions: {
            create: [
              {
                questionText: 'She _____ to the library every morning to practice reading.',
                explanation: 'Habitual actions in the present take the Simple Present tense ("goes").',
                marks: 1,
                negativeMarks: 0,
                position: 1,
                options: {
                  create: [
                    { optionText: 'go', isCorrect: false, position: 1 },
                    { optionText: 'goes', isCorrect: true, position: 2 },
                    { optionText: 'going', isCorrect: false, position: 3 },
                    { optionText: 'gone', isCorrect: false, position: 4 },
                  ],
                },
              },
              {
                questionText: 'They _____ their grammar assignment before the class started.',
                explanation: 'An action completed before another past action uses the Past Perfect ("had finished").',
                marks: 1,
                negativeMarks: 0,
                position: 2,
                options: {
                  create: [
                    { optionText: 'have finished', isCorrect: false, position: 1 },
                    { optionText: 'had finished', isCorrect: true, position: 2 },
                    { optionText: 'will finish', isCorrect: false, position: 3 },
                    { optionText: 'are finishing', isCorrect: false, position: 4 },
                  ],
                },
              },
              {
                questionText: 'Listen! Someone _____ at the door.',
                explanation: 'Actions happening right now use the Present Continuous tense ("is knocking").',
                marks: 1,
                negativeMarks: 0,
                position: 3,
                options: {
                  create: [
                    { optionText: 'knocks', isCorrect: false, position: 1 },
                    { optionText: 'knocked', isCorrect: false, position: 2 },
                    { optionText: 'is knocking', isCorrect: true, position: 3 },
                    { optionText: 'has knocked', isCorrect: false, position: 4 },
                  ],
                },
              },
              {
                questionText: 'We _____ in Dumra since 2020.',
                explanation: 'An action starting in the past and continuing into the present uses Present Perfect Continuous ("have been living").',
                marks: 1,
                negativeMarks: 0,
                position: 4,
                options: {
                  create: [
                    { optionText: 'live', isCorrect: false, position: 1 },
                    { optionText: 'lived', isCorrect: false, position: 2 },
                    { optionText: 'have been living', isCorrect: true, position: 3 },
                    { optionText: 'will live', isCorrect: false, position: 4 },
                  ],
                },
              },
            ],
          },
        },
      });
    }

    if (prepCat) {
      await prisma.quiz.create({
        data: {
          title: 'Prepositions & Articles Practice Test',
          description: 'Strengthen your everyday usage of common English prepositions and articles.',
          categoryId: prepCat.id,
          durationMinutes: 10,
          marksPerQuestion: 1,
          negativeMarks: 0.25,
          passingPercentage: 50,
          maxAttempts: 5,
          shuffleQuestions: true,
          shuffleOptions: true,
          showAnswersAfterSubmission: true,
          status: 'PUBLISHED',
          createdBy: adminUser.id,
          questions: {
            create: [
              {
                questionText: 'The institute is located _____ Shanti Nagar, Dumra.',
                explanation: '"In" is used before names of neighborhoods, towns, and cities.',
                marks: 1,
                negativeMarks: 0.25,
                position: 1,
                options: {
                  create: [
                    { optionText: 'in', isCorrect: true, position: 1 },
                    { optionText: 'on', isCorrect: false, position: 2 },
                    { optionText: 'into', isCorrect: false, position: 3 },
                    { optionText: 'over', isCorrect: false, position: 4 },
                  ],
                },
              },
              {
                questionText: 'He has been studying English _____ two hours.',
                explanation: '"For" indicates a duration of time.',
                marks: 1,
                negativeMarks: 0.25,
                position: 2,
                options: {
                  create: [
                    { optionText: 'since', isCorrect: false, position: 1 },
                    { optionText: 'from', isCorrect: false, position: 2 },
                    { optionText: 'for', isCorrect: true, position: 3 },
                    { optionText: 'by', isCorrect: false, position: 4 },
                  ],
                },
              },
              {
                questionText: 'She is _____ honest and hardworking student.',
                explanation: '"Honest" begins with a silent "h" and a vowel sound, so it takes "an".',
                marks: 1,
                negativeMarks: 0.25,
                position: 3,
                options: {
                  create: [
                    { optionText: 'a', isCorrect: false, position: 1 },
                    { optionText: 'an', isCorrect: true, position: 2 },
                    { optionText: 'the', isCorrect: false, position: 3 },
                    { optionText: 'no article', isCorrect: false, position: 4 },
                  ],
                },
              },
            ],
          },
        },
      });
    }
    console.log('Seeded sample interactive quizzes.');
  }

  console.log('Database seeding completed.');
}

seed()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
