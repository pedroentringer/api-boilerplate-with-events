import { PrismaClient, TemplateType } from '@prisma/client';
import { readdir, readFile } from 'fs/promises';
import * as path from 'path';

const prisma = new PrismaClient();

async function readTemplates(directory: string, folderName: string) {
  const files = await readdir(directory);
  const templates = [];

  for (const file of files) {
    const filePath = path.join(directory, file);
    const content = await readFile(filePath, 'utf-8');
    const templateName = `${path.basename(file, path.extname(file))}`;
    templates.push({
      name: templateName,
      content,
      companySubsidiaryId: 0,
      type: folderName.toUpperCase() as TemplateType,
    });
  }

  return templates;
}

async function main() {
  await prisma.template.deleteMany();
  const baseDir = path.join(__dirname, 'templates');
  const folders = ['email', 'whatsapp', 'sms'];

  let allTemplates: { name: string; content: string; companySubsidiaryId: number; type: TemplateType }[] = [];

  for (const folder of folders) {
    const folderPath = path.join(baseDir, folder);
    const templates = await readTemplates(folderPath, folder);
    allTemplates = allTemplates.concat(templates);
  }

  await prisma.template.createMany({
    data: allTemplates,
    skipDuplicates: true,
  });

  console.log('Done');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
