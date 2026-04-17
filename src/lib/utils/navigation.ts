interface NavParams {
	e: KeyboardEvent;
	states: {
		isModalOpen: boolean;
		isInputFocused: boolean;
		activeArea: 'links' | 'categories';
		categoryIndex: number;
		focusedIndex: number;
		displayCategoriesLength: number;
		filteredLinks: { url: string }[];
		cols: number;
	};
	actions: {
		setIsModalOpen: (v: boolean) => void;
		setActiveArea: (v: 'links' | 'categories') => void;
		setCategoryIndex: (v: number) => void;
		setFocusedIndex: (v: number) => void;
		focusSearch: () => void;
		blurSearch: () => void;
		copyUrl: (url: string) => void;
	};
}

export function handleNavigation({ e, states, actions }: NavParams) {
	const {
		isModalOpen,
		isInputFocused,
		activeArea,
		categoryIndex,
		focusedIndex,
		displayCategoriesLength,
		filteredLinks,
		cols
	} = states;

	// Global Shortcuts
	if (e.key === 'Tab') {
		e.preventDefault();
		return;
	}

	if (e.key.toLowerCase() === 'e' && !isInputFocused) {
		e.preventDefault();
		actions.setIsModalOpen(!isModalOpen);
		return;
	}

	if (isModalOpen) {
		if (e.key === 'Escape') actions.setIsModalOpen(false);
		return;
	}

	if (e.key === '/' && !isInputFocused) {
		e.preventDefault();
		actions.focusSearch();
		return;
	}

	// Search Input Mode
	if (isInputFocused) {
		if (e.key === 'Escape' || e.key === 'Enter') {
			actions.blurSearch();
		}
		return;
	}

	// Switch Area (D)
	if (e.key.toLowerCase() === 'd') {
		actions.setActiveArea(activeArea === 'links' ? 'categories' : 'links');
		return;
	}

	// Categories Navigation
	if (activeArea === 'categories') {
		if (e.key === 'Escape') actions.setActiveArea('links');

		const nextKeys = ['ArrowDown', 'j', 'ArrowRight', 'l'];
		const prevKeys = ['ArrowUp', 'k', 'ArrowLeft', 'h'];

		if (nextKeys.includes(e.key.toLowerCase())) {
			actions.setCategoryIndex((categoryIndex + 1) % displayCategoriesLength);
		}
		if (prevKeys.includes(e.key.toLowerCase())) {
			actions.setCategoryIndex(
				(categoryIndex - 1 + displayCategoriesLength) % displayCategoriesLength
			);
		}
		return;
	}

	// Links Navigation
	if (activeArea === 'links') {
		if (filteredLinks.length === 0) return;

		if (e.key.toLowerCase() === 'c') {
			actions.copyUrl(filteredLinks[focusedIndex].url);
			return;
		}

		if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'l') {
			actions.setFocusedIndex((focusedIndex + 1) % filteredLinks.length);
		}
		if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'h') {
			actions.setFocusedIndex((focusedIndex - 1 + filteredLinks.length) % filteredLinks.length);
		}
		if (e.key === 'ArrowDown' || e.key.toLowerCase() === 'j') {
			if (focusedIndex + cols < filteredLinks.length) {
				actions.setFocusedIndex(focusedIndex + cols);
			}
		}
		if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'k') {
			if (focusedIndex - cols >= 0) {
				actions.setFocusedIndex(focusedIndex - cols);
			}
		}
		if (e.key === 'Enter' || e.key === ' ') {
			window.open(filteredLinks[focusedIndex].url, '_blank', 'noopener noreferrer');
		}
	}
}
