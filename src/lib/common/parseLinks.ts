import { parse } from 'yaml';
import fs from 'node:fs';
import path from 'node:path';

export interface LinkItem {
	title: string;
	url: string;
	icon: string;
	desc: string;
}

export interface LinkCategory {
	category: string;
	items: LinkItem[];
}

export function parseLinksMarkdown(): LinkCategory[] {
	const filePath = path.join(process.cwd(), 'src/lib/data/links.md');
	const fileContent = fs.readFileSync(filePath, 'utf-8');

	const yamlMatch = fileContent.match(/^---\n([\s\S]*?)\n---/);
	if (!yamlMatch) throw new Error('YAML front matter not found');

	const data = parse(yamlMatch[1]);
	return data;
}
