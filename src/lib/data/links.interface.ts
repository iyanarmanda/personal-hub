export interface LinkItem {
	title: string;
	desc: string;
	url: string;
}

export interface Category {
	category: string;
	items: LinkItem[];
}
