import type { PageServerLoad } from './$types';
import { parseLinksMarkdown } from '$lib/common/parseLinks';

export const load: PageServerLoad = () => {
	const linksData = parseLinksMarkdown();

	return {
		linksData
	};
};
