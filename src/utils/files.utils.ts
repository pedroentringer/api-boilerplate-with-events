import { FastifyRequestWithFile, File } from '@/@types/fastify';
import prisma from '@/databases/prisma';
import { FileNotFound } from '@/utils/errors';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import multer from 'fastify-multer';
import { StorageEngine } from 'fastify-multer/lib/interfaces';
import multerS3 from 'multer-s3';
import path from 'path';
import crypto from 'node:crypto';

export const BUCKET = 'lattechat-uploads';

type CreateFileOnS3Bucket = {
  isPublic?: boolean;
  bucket: string;
};

export const s3 = new S3Client({
  region: 'us-east-1',
});

export const storage = multerS3({
  s3: s3,
  bucket: function (_req, _file, cb) {
    cb(null, BUCKET);
  },
  contentType: multerS3.AUTO_CONTENT_TYPE,
  acl: 'private',
  key: (_req, file, cb) => {
    crypto.randomBytes(16, (err, hash) => {
      if (err) cb(err);
      cb(null, `${hash.toString('hex')}-${Date.now()}${path.extname(file.originalname)}`);
    });
  },
});

export const upload = multer({
  storage: storage as unknown as StorageEngine, //just to match multer-s3 and fastify-multer types
});

export const createFileOnS3Bucket = async (request: FastifyRequestWithFile, options: CreateFileOnS3Bucket) => {
  const file = request.file;

  if (!file) {
    throw new FileNotFound();
  }

  const { originalname, size, key, mimetype } = file;

  const savedFile = await prisma.file.create({
    data: {
      provider: 's3',
      bucket: options.bucket,
      isPublic: options.isPublic,
      originalName: originalname,
      key: key,
      size: size,
      mimeType: mimetype,
      user: {
        connect: {
          id: request.user.id,
        },
      },
    },
    include: {
      user: true,
    },
  });

  return savedFile;
};

export const createFilesOnS3Bucket = async (request: FastifyRequestWithFile, options: CreateFileOnS3Bucket) => {
  const files = request.files;

  if (!files || !files.length) {
    throw new FileNotFound();
  }

  const savedFiles = [];

  for (const file of files) {
    const { originalname, size, key, mimetype } = file;

    const savedFile = await prisma.file.create({
      data: {
        provider: 's3',
        bucket: options.bucket,
        isPublic: options.isPublic,
        originalName: originalname,
        key: key,
        size: size,
        mimeType: mimetype,
        user: {
          connect: {
            id: request.user.id,
          },
        },
      },
      include: {
        user: true,
      },
    });

    savedFiles.push(savedFile);
  }

  return savedFiles;
};

type UploadFileWithS3ClientProps = {
  filename: string;
  file: Buffer;
};

export const uploadFileWithS3Client = async ({ filename, file }: UploadFileWithS3ClientProps) => {
  const Key = `${crypto.randomBytes(16).toString('hex')}-${Date.now()}${path.extname(filename)}`;

  const params = {
    Bucket: BUCKET,
    Key,
    Body: file,
  };

  const data = await s3.send(new PutObjectCommand(params));

  return { params, data };
};

type createFileOnS3BucketWithoutRequestProps = CreateFileOnS3Bucket & { file: File; userId: number };

export const createFileOnS3BucketWithoutRequest = async ({
  file,
  userId,
  ...options
}: createFileOnS3BucketWithoutRequestProps) => {
  const { originalname, size, key, mimetype } = file;

  const savedFile = await prisma.file.create({
    data: {
      provider: 's3',
      bucket: options.bucket,
      isPublic: options.isPublic,
      originalName: originalname,
      key: key,
      size: size,
      mimeType: mimetype,
      user: {
        connect: {
          id: userId,
        },
      },
    },
    include: {
      user: true,
    },
  });

  return savedFile;
};
