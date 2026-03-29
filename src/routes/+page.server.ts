import linksData from '$lib/data/links.json';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return {
		linksData
	};
};
