import {Router} from 'express';
import fs from 'fs/promises';
import path from 'path';
import {v4 as uuidv4} from 'uuid';

export const router = Router(); 

export const DATA_DIR = path.resolve('.data');

export const createDBPath = (id = null) => path.join(DATA_DIR, `${id ?? uuidv4()}.duckdb`);

await fs.mkdir(DATA_DIR, { recursive: true });

router.get('/:id', async (req, res) => {
    const { id } = req.params;
    const dbPath = createDBPath(id);
    const fileExists = await fs.access(dbPath).then(() => true).catch(() => false);

    if(!fileExists){
        return res.status(404).send('File not found');
    }

    try {
        // Manually read and send the file
        const fileBuffer = await fs.readFile(dbPath);
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Disposition', `attachment; filename="${id}.duckdb"`);
        res.status(200).send(fileBuffer);
    } catch (error) {
        console.error('Error reading file:', error);
        res.status(500).send('Error reading file');
    }

    setTimeout(async () => {
        try {
            await fs.unlink(dbPath);
        } catch (err) {
            console.error('Error deleting file:', err);
        }
    }, 5 * 60 * 1000); // 5 minutes

});