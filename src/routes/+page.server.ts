import linksData from '../../data/links.json';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return {
		linksData
	};
};
