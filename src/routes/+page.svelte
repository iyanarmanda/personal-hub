<script lang="ts">
	import { untrack } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import { toast } from '$lib/services/toast.svelte';
	import { handleNavigation } from '$lib/utils/navigation';
	import Header from '$lib/components/Header.svelte';
	import Sidebar from '$lib/components/Sidebar.svelte';
	import LinkCard from '$lib/components/LinkCard.svelte';
	import EditModal from '$lib/components/EditModal.svelte';
	import Toast from '$lib/components/Toast.svelte';
	import type { PageData } from './$types';
	import type { Category } from '$lib/data/links.interface';

	let { data }: { data: PageData } = $props();
	const linksData = $derived(data.linksData);

	let displayCategories = $derived([
		{
			category: 'All',
			items: data.linksData.flatMap((cat) => cat.items)
		},
		...linksData
	]);

	let innerWidth = $state(0);
	let itemsContainer = $state<HTMLElement | null>(null);

	// lg = 1024px (2 cols), xl = 1280px (3 cols), else 1 col
	let cols = $derived(innerWidth >= 1280 ? 3 : innerWidth >= 1024 ? 2 : 1);

	let searchQuery = $state('');
	let focusedIndex = $state(0);
	let categoryIndex = $state(0);

	let inputElement = $state<HTMLInputElement | null>(null);
	let isInputFocused = $state(false);
	let activeArea = $state<'links' | 'categories'>('links');

	let activeCategory = $derived(displayCategories[categoryIndex] || displayCategories[0]);
	let navElement = $state<HTMLElement | null>(null);

	let isModalOpen = $state(false);
	let editableData = $state<Category[]>([]);

	let modalPos = $state({ cat: 0, item: 0, field: 0 });
	let isTypingInModal = $state(false);

	let filteredLinks = $derived(
		activeCategory?.items.filter((item) =>
			item.title.toLowerCase().includes(searchQuery.toLowerCase())
		) ?? []
	);

	$effect(() => {
		if (categoryIndex !== -1 || searchQuery !== '') focusedIndex = 0;
	});

	$effect(() => {
		if (activeArea === 'links' && itemsContainer && filteredLinks.length > 0) {
			const activeEl = itemsContainer.children[focusedIndex] as HTMLElement;
			if (activeEl) {
				activeEl.scrollIntoView({
					behavior: 'smooth',
					block: 'nearest'
				});
			}
		}
	});

	$effect(() => {
		if (activeArea === 'categories' && navElement) {
			const buttons = navElement.querySelectorAll('button');
			const targetButton = buttons[categoryIndex] as HTMLElement;

			if (targetButton && document.activeElement !== targetButton) {
				targetButton.focus();
			}
		}
	});

	$effect(() => {
		if (isModalOpen) {
			untrack(() => {
				editableData = JSON.parse(JSON.stringify(data.linksData));
			});
		}
	});

	async function copyToClipboard(text: string) {
		try {
			await navigator.clipboard.writeText(text);
			toast.show(`Copied: ${text}`);
		} catch (err) {
			console.error('Failed to copy: ', err);
		}
	}

	async function saveChanges() {
		const allUrls = editableData.flatMap((cat) =>
			cat.items.map((item) => item.url.trim().toLowerCase())
		);

		const uniqueUrls = new SvelteSet(allUrls);

		if (allUrls.length !== uniqueUrls.size) {
			const seen = new SvelteSet();
			const duplicate = allUrls.find((url) => {
				if (seen.has(url)) return true;
				seen.add(url);
				return false;
			});

			toast.show(`Duplicate URL found: ${duplicate}`, 3000);

			return;
		}

		const response = await fetch('/api/links', {
			method: 'POST',
			body: JSON.stringify({ newData: editableData }),
			headers: { 'Content-Type': 'application/json' }
		});

		if (response.ok) {
			toast.show('Data saved successfully!');
			isModalOpen = false;
			setTimeout(() => window.location.reload(), 1000);
		}
	}

	function handleKeyDown(e: KeyboardEvent) {
		const target = e.target as HTMLElement;
		isTypingInModal = isModalOpen && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');

		handleNavigation({
			e,
			states: {
				isModalOpen,
				isInputFocused,
				isTypingInModal,
				modalPos,
				activeArea,
				categoryIndex,
				focusedIndex,
				displayCategoriesLength: displayCategories.length,
				filteredLinks,
				cols
			},
			actions: {
				setIsModalOpen: (v) => (isModalOpen = v),
				setActiveArea: (v) => (activeArea = v),
				setCategoryIndex: (v) => (categoryIndex = v),
				setFocusedIndex: (v) => (focusedIndex = v),
				setModalPos: (pos) => {
					const catIdx = Math.max(0, Math.min(pos.cat, data.linksData.length - 1));
					const itemIdx = Math.max(
						0,
						Math.min(pos.item, editableData[catIdx]?.items.length - 1 || 0)
					);
					modalPos = { cat: catIdx, item: itemIdx, field: pos.field };
				},
				enterEditMode: () => {
					const id = `input-${modalPos.cat}-${modalPos.item}-${modalPos.field}`;
					document.getElementById(id)?.focus();
				},
				saveChanges: () => saveChanges(),
				focusSearch: () => inputElement?.focus(),
				blurSearch: () => inputElement?.blur(),
				copyUrl: (url) => copyToClipboard(url)
			}
		});
	}
</script>

<svelte:window on:keydown={handleKeyDown} bind:innerWidth />

<Toast />

<div class="relative flex h-screen overflow-hidden bg-[#ECEFF4] font-sans text-[#2E3440]">
	{#if activeArea === 'categories'}
		<button
			onclick={() => (activeArea = 'links')}
			class="fixed inset-0 z-40 bg-[#2E3440]/40 backdrop-blur-sm transition-opacity md:hidden"
			aria-label="Close Sidebar"
		></button>
	{/if}

	<Sidebar {displayCategories} bind:categoryIndex bind:activeArea bind:navElement />

	<main class="flex w-full flex-1 flex-col overflow-hidden">
		<Header
			bind:activeArea
			bind:searchQuery
			bind:isInputFocused
			bind:inputElement
			bind:isModalOpen
			activeCategoryName={activeCategory?.category}
			filteredCount={filteredLinks.length}
		/>

		<section
			bind:this={itemsContainer}
			class="grid grid-cols-1 gap-6 overflow-y-auto p-8 lg:grid-cols-2 xl:grid-cols-3"
		>
			{#each filteredLinks as item, i (item.url)}
				<LinkCard
					{item}
					isFocused={i === focusedIndex && !isInputFocused}
					{activeArea}
					onCopy={copyToClipboard}
				/>
			{:else}
				<div class="col-span-full py-20 text-center font-mono text-[#4C566A]">
					No links found in "{activeCategory?.category}"
				</div>
			{/each}
		</section>
	</main>
</div>

<EditModal bind:isModalOpen bind:editableData {modalPos} onSave={saveChanges} {isTypingInModal} />
