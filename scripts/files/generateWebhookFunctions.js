const { resolve: resolvePath } = require('path');
const { readdir, writeFile } = require('node:fs/promises');

const outputFileName = 'index.ts';

// Função para converter uma string para camelCase
function toCamelCase(str) {
  return str
    .replace(/[-_](.)/g, (_, char) => char.toUpperCase())
    .replace(/[-_]/g, '')
    .replace(/^\w/, (c) => c.toLowerCase());
}

const extensionsDir = resolvePath(__dirname, '..', '..', 'src', 'extensions');
const outputFilePath = resolvePath(extensionsDir, outputFileName);

async function generateWebhookFunctions() {
  try {
    const extensions = await readdir(extensionsDir);
    let importStatements = '';
    let exportEntries = '';

    for (const extensionSlug of extensions) {
      if (extensionSlug === outputFileName) {
        continue;
      }

      const webhooksDir = resolvePath(extensionsDir, extensionSlug, 'webhooks');
      let functionsForExtension = '';
      try {
        const files = await readdir(webhooksDir);

        for (const file of files) {
          if (file !== outputFileName && file.endsWith('.ts')) {
            const functionName = file.split('.')[0];
            const importName = toCamelCase(`${extensionSlug}_${functionName}`);
            const importPath = `./${extensionSlug}/webhooks/${functionName}`;

            // Adiciona a declaração de importação em camelCase
            importStatements += `import * as ${importName} from '${importPath}';\n`;
            // Adiciona a entrada de exportação com o nome original
            functionsForExtension += `    '${functionName}': ${importName},\n`;
          }
        }
      } catch (_err) {}

      if (functionsForExtension) {
        exportEntries += `  '${extensionSlug}': {\n${functionsForExtension}  },\n`;
      }
    }

    const outputContent = `
${importStatements}

export const webhookFunctions = {
${exportEntries}};
`;

    await writeFile(outputFilePath, outputContent.trim());
    console.log(`Arquivo gerado com sucesso: ${outputFilePath}`);
  } catch (err) {
    console.error('Erro ao gerar webhookFunctions.js:', err.message);
  }
}

generateWebhookFunctions();
