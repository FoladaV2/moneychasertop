import crypto from 'crypto';

const ALGORITHM = 'aes-256-cbc';

// Helper to ensure key is correct length (32 bytes for aes-256)
const getCipherKey = (key: string) => {
    return crypto.createHash('sha256').update(key).digest();
};

export const encrypt = (text: string) => {
    const envKey = process.env.ENCRYPTION_KEY;
    if (!envKey) {
        throw new Error('ENCRYPTION_KEY is not defined in environment variables');
    }

    const iv = crypto.randomBytes(16);
    const key = getCipherKey(envKey);
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);

    return {
        iv: iv.toString('hex'),
        encryptedData: encrypted.toString('hex')
    };
};

export const decrypt = (hash: { iv: string; encryptedData: string }) => {
    const envKey = process.env.ENCRYPTION_KEY;
    if (!envKey) {
        throw new Error('ENCRYPTION_KEY is not defined in environment variables');
    }

    const iv = Buffer.from(hash.iv, 'hex');
    const encryptedText = Buffer.from(hash.encryptedData, 'hex');
    const key = getCipherKey(envKey);

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);

    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);

    return decrypted.toString();
};
