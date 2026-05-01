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
		modalPos: {
			cat: number;
			item: number; // Field: 0=title, 1=url, 2=desc
			field: number;
		};
		isTypingInModal: boolean;
	};
	actions: {
		setIsModalOpen: (v: boolean) => void;
		setActiveArea: (v: 'links' | 'categories') => void;
		setCategoryIndex: (v: number) => void;
		setFocusedIndex: (v: number) => void;
		setModalPos: (pos: { cat: number; item: number; field: number }) => void;
		enterEditMode: () => void;
		saveChanges: () => void;
		focusSearch: () => void;
		blurSearch: () => void;
		copyUrl: (url: string) => void;
	};
}

export function handleNavigation({ e, states, actions }: NavParams) {
	const {
		isModalOpen,
		isInputFocused,
		isTypingInModal,
		modalPos,
		activeArea,
		categoryIndex,
		focusedIndex,
		displayCategoriesLength,
		filteredLinks,
		cols
	} = states;

	// global
	if (e.key === 'Tab') {
		e.preventDefault();
		return;
	}

	// search input focus
	if (e.key === '/' && !isInputFocused && !isModalOpen) {
		e.preventDefault();
		actions.focusSearch();
		return;
	}

	// switch area
	if (e.key.toLowerCase() === 'd' && !isModalOpen) {
		actions.setActiveArea(activeArea === 'links' ? 'categories' : 'links');
		return;
	}

	// open edit modal
	if (e.key.toLowerCase() === 'e' && !isInputFocused && !isModalOpen) {
		e.preventDefault();
		actions.setIsModalOpen(!isModalOpen);
		return;
	}

	// links mode
	if (activeArea === 'links' && !isModalOpen) {
		if (filteredLinks.length === 0) return;

		if (e.key.toLowerCase() === 'c' && !isModalOpen) {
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

	// categories mode
	if (activeArea === 'categories' && !isModalOpen) {
		if (e.key === 'Escape') actions.setActiveArea('links');

		if (
			e.key === 'ArrowDown' ||
			e.key.toLowerCase() === 'j' ||
			e.key === 'ArrowRight' ||
			e.key.toLowerCase() === 'l'
		) {
			actions.setCategoryIndex((categoryIndex + 1) % displayCategoriesLength);
		}
		if (
			e.key === 'ArrowUp' ||
			e.key.toLowerCase() === 'k' ||
			e.key === 'ArrowLeft' ||
			e.key.toLowerCase() === 'h'
		) {
			actions.setCategoryIndex(
				(categoryIndex - 1 + displayCategoriesLength) % displayCategoriesLength
			);
		}
		return;
	}

	// search input mode
	if (isInputFocused) {
		if (e.key === 'Escape' || e.key === 'Enter') {
			actions.blurSearch();
		}
		return;
	}

	// edit modal mode
	if (isModalOpen) {
		if (e.key === 'Escape') {
			if (isTypingInModal) {
				(e.target as HTMLElement).blur();
			} else {
				actions.setIsModalOpen(false);
			}
			return;
		}

		if (e.key === '/' && !isTypingInModal) e.preventDefault();

		if (isTypingInModal) {
			if (e.key === 'ArrowDown') {
				e.preventDefault();
				if (modalPos.field < 2)
					actions.setModalPos({
						...modalPos,
						field: modalPos.field + 1
					});
			}

			if (e.key === 'ArrowUp') {
				e.preventDefault();
				if (modalPos.field > 0)
					actions.setModalPos({
						...modalPos,
						field: modalPos.field - 1
					});
			}

			if (e.key === 'Enter') {
				(e.target as HTMLElement).blur();
			}

			return;
		}

		if (e.key === 'ArrowRight' || e.key === 'l') {
			actions.setModalPos({ cat: modalPos.cat + 1, item: 0, field: 0 });
		}
		if (e.key === 'ArrowLeft' || e.key === 'h') {
			if (modalPos.cat > 0) actions.setModalPos({ cat: modalPos.cat - 1, item: 0, field: 0 });
		}
		if (e.key === 'ArrowDown' || e.key === 'j') {
			actions.setModalPos({ ...modalPos, item: modalPos.item + 1, field: 0 });
		}
		if (e.key === 'ArrowUp' || e.key === 'k') {
			if (modalPos.item > 0)
				actions.setModalPos({ ...modalPos, item: modalPos.item - 1, field: 0 });
		}
		if (e.key === 'Enter') {
			e.preventDefault();
			actions.enterEditMode();
		}
		return;
	}
}
