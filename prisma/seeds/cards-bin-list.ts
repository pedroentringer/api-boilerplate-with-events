import csv from 'csv-parser';
import fs from 'fs';
import path from 'path';

const outputFilePath = path.join(
  '/Users/pedroentringer/Documents/projects/lattechat/api/prisma/seeds/cards-bin/',
  'bin-list-data.sql',
);

const escapeString = (str: string | null | undefined) => {
  if (str === null || str === undefined) return 'NULL';
  return `'${str.replace(/'/g, "''")}'`;
};

(async () => {
  const stream = fs.createReadStream(
    '/Users/pedroentringer/Documents/projects/lattechat/api/prisma/seeds/cards-bin/bin-list-data.csv',
  );

  const writeStream = fs.createWriteStream(outputFilePath);
  writeStream.write(
    'INSERT INTO "CardBin" ("id", "brand", "type", "category", "issuer", "issuerPhone", "issuerUrl", "isoCode2", "isoCode3", "countryName") VALUES\n',
  );

  let isFirstRow = true;

  stream
    .pipe(csv())
    .on('data', (data) => {
      const sql = `(${escapeString(data['BIN'])}, 
        ${escapeString(data['Brand'])}, 
        ${escapeString(data['Type'])}, 
        ${escapeString(data['Category'])}, 
        ${escapeString(data['Issuer'])}, 
        ${escapeString(data['IssuerPhone'])}, 
        ${escapeString(data['IssuerUrl'])}, 
        ${escapeString(data['isoCode2'])}, 
        ${escapeString(data['isoCode3'])}, 
        ${escapeString(data['CountryName'])})`;

      if (!isFirstRow) {
        writeStream.write(',\n');
      } else {
        isFirstRow = false;
      }

      writeStream.write(sql);
    })
    .on('end', () => {
      writeStream.write(';\n');
      console.log('CSV processing completed.');
      writeStream.end();
    })
    .on('error', (error) => {
      console.error('Error reading CSV file:', error);
    });
})();
