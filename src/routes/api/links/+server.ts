import { json } from '@sveltejs/kit';
import fs from 'fs';
import path from 'path';

import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const { newData } = await request.json();

		const filePath = path.resolve('src/lib/data/links.json');

		fs.writeFileSync(filePath, JSON.stringify(newData, null, 2), 'utf-8');

		return json({ success: true });
	} catch (error) {
		console.error(error);
		return json({ success: false }, { status: 500 });
	}
};
