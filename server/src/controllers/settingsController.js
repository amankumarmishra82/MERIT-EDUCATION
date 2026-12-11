import { prisma } from '../config/db.js';
import { contactSchema } from '../validators/schemas.js';

const PUBLIC_SETTING_KEYS = [
  'instituteName',
  'tagline',
  'teacherName',
  'teacherPhotoUrl',
  'teacherIntro',
  'teacherQualifications',
  'teacherExperience',
  'teacherPhilosophy',
  'teachingSubjects',
  'instituteIntro',
  'instituteMission',
  'address',
  'phone',
  'whatsapp',
  'email',
  'mapUrl',
];

export async function getPublicSettings(_req, res, next) {
  try {
    const rows = await prisma.siteSetting.findMany({
      where: { settingKey: { in: PUBLIC_SETTING_KEYS } },
    });

    const settings = {};
    for (const row of rows) {
      settings[row.settingKey] = row.settingValue;
    }

    return res.json({ settings });
  } catch (err) {
    return next(err);
  }
}

export async function submitContactForm(req, res, next) {
  try {
    const data = contactSchema.parse(req.body);
    await prisma.contactMessage.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        subject: data.subject,
        message: data.message,
      },
    });
    return res.status(201).json({
      message: 'Thank you for reaching out! Your message has been received by Merit Education.',
    });
  } catch (err) {
    return next(err);
  }
}
