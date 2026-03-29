<script lang="ts">
	import { SvelteSet } from 'svelte/reactivity';
	import defaultIcon from '$lib/assets/favicon-placeholder.svg';

	import type { PageData } from './$types';
	import type { Category } from '$lib/data/links.interface';
	import { untrack } from 'svelte';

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

	let showToast = $state(false);
	let toastMessage = $state('');
	let toastTimer = $state<number | null>(null);

	let activeCategory = $derived(displayCategories[categoryIndex] || displayCategories[0]);
	let navElement = $state<HTMLElement | null>(null);

	let isModalOpen = $state(false);
	let editableData = $state<Category[]>([]);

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

	const getFavicon = (url: string) => {
		try {
			const domain = new URL(url).hostname;
			return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
		} catch {
			return defaultIcon;
		}
	};

	function handleImageError(e: Event) {
		const target = e.currentTarget as HTMLImageElement;
		if (target.src !== defaultIcon) {
			target.src = defaultIcon;
		}
	}

	async function copyToClipboard(text: string) {
		try {
			await navigator.clipboard.writeText(text);

			if (toastTimer) {
				showToast = false;
				clearTimeout(toastTimer);
				toastTimer = null;
			}

			toastMessage = `Copied: ${text}`;
			showToast = true;

			toastTimer = window.setTimeout(() => {
				showToast = false;
				toastTimer = null;
			}, 1500);
		} catch (err) {
			console.error('Failed to copy: ', err);
		}
	}

	function addCategory() {
		editableData = [...editableData, { category: 'New Category', items: [] }];
	}

	function removeCategory(index: number) {
		editableData = editableData.filter((_, i) => i !== index);
	}

	function addItem(catIndex: number) {
		editableData[catIndex].items = [
			...editableData[catIndex].items,
			{ title: 'New Link', desc: 'Description', url: 'https://' }
		];
	}

	function removeItem(catIndex: number, itemIndex: number) {
		editableData[catIndex].items = editableData[catIndex].items.filter((_, i) => i !== itemIndex);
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

			toastMessage = `Duplicate URL found: ${duplicate}`;
			showToast = true;

			return;
		}

		const response = await fetch('/api/links', {
			method: 'POST',
			body: JSON.stringify({ newData: editableData }),
			headers: { 'Content-Type': 'application/json' }
		});

		if (response.ok) {
			toastMessage = 'Data saved successfully! Refreshing...';
			showToast = true;
			isModalOpen = false;
			setTimeout(() => window.location.reload(), 1000);
		}
	}

	function handleKeyDown(e: KeyboardEvent) {
		if (e.key === 'Tab') {
			e.preventDefault();
			return;
		}

		if (e.key.toLowerCase() === 'e' && !isInputFocused) {
			e.preventDefault();
			isModalOpen = !isModalOpen;
			return;
		}
		if (isModalOpen && e.key === 'Escape') {
			isModalOpen = false;
			return;
		}

		if (e.key === '/' && !isInputFocused) {
			e.preventDefault();
			inputElement?.focus();
			return;
		}

		if (isInputFocused) {
			if (e.key === 'Escape' || e.key === 'Enter') {
				inputElement?.blur();
				return;
			}
			return;
		}

		if (e.key.toLowerCase() === 'd') {
			activeArea = activeArea === 'links' ? 'categories' : 'links';
			return;
		}

		if (activeArea === 'categories') {
			if (e.key === 'Escape') {
				activeArea = 'links';
			}
			if (
				e.key === 'ArrowDown' ||
				e.key.toLowerCase() === 'j' ||
				e.key === 'ArrowRight' ||
				e.key.toLowerCase() === 'l'
			)
				categoryIndex = (categoryIndex + 1) % displayCategories.length;
			if (
				e.key === 'ArrowUp' ||
				e.key.toLowerCase() === 'k' ||
				e.key === 'ArrowLeft' ||
				e.key.toLowerCase() === 'h'
			)
				categoryIndex = (categoryIndex - 1 + displayCategories.length) % displayCategories.length;
			return;
		}

		if (activeArea === 'links') {
			if (filteredLinks.length === 0) return;

			if (e.key.toLowerCase() === 'c') {
				copyToClipboard(filteredLinks[focusedIndex].url);
				return;
			}

			if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'l')
				focusedIndex = (focusedIndex + 1) % filteredLinks.length;
			if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'h')
				focusedIndex = (focusedIndex - 1 + filteredLinks.length) % filteredLinks.length;

			if (e.key === 'ArrowDown' || e.key.toLowerCase() === 'j') {
				if (focusedIndex + cols < filteredLinks.length) {
					focusedIndex += cols;
				}
			}
			if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'k') {
				if (focusedIndex - cols >= 0) {
					focusedIndex -= cols;
				}
			}

			if (e.key === 'Enter' || e.key === ' ')
				window.open(filteredLinks[focusedIndex].url, '_blank', 'noopener noreferrer');
		}
	}
</script>

<svelte:window on:keydown={handleKeyDown} bind:innerWidth />

{#if showToast}
	<div
		class="animate-in fade-in slide-in-from-top-4 fixed top-6 left-1/2 z-50 -translate-x-1/2 transform rounded-md bg-[#2E3440] px-4 py-2 font-mono text-sm text-[#E5E9F0] shadow-xl transition-all"
	>
		<div class="flex items-center gap-2">
			<span class="text-[#A3BE8C]">✓</span>
			<span class="max-w-xs truncate">{toastMessage}</span>
		</div>
	</div>
{/if}

<div class="relative flex h-screen overflow-hidden bg-[#ECEFF4] font-sans text-[#2E3440]">
	{#if activeArea === 'categories'}
		<button
			onclick={() => (activeArea = 'links')}
			class="fixed inset-0 z-40 bg-[#2E3440]/40 backdrop-blur-sm transition-opacity md:hidden"
			aria-label="Close Sidebar"
		></button>
	{/if}

	<aside
		class="fixed inset-y-0 left-0 z-50 w-64 transform bg-[#2E3440] p-6 text-[#E5E9F0] transition-transform duration-300 ease-in-out
		{activeArea === 'categories' ? 'translate-x-0' : '-translate-x-full'}
		md:relative md:flex md:translate-x-0 md:flex-col"
	>
		<h1 class="mb-8 border-b border-[#4C566A] pb-2 text-xl font-bold text-[#88C0D0]">
			Personal Hub
		</h1>
		<nav bind:this={navElement} class="space-y-2 font-mono text-sm">
			{#each displayCategories as category, i (category.category)}
				<button
					tabindex="0"
					onclick={() => {
						categoryIndex = i;
						activeArea = 'links';
					}}
					class="flex w-full cursor-pointer items-center gap-2 transition-colors duration-150 focus:outline-none
					{i === categoryIndex
						? 'bg-[#3B4252] text-[#88C0D0]'
						: 'opacity-70 hover:text-[#88C0D0] hover:opacity-100'}
					{i === categoryIndex && activeArea === 'categories' ? 'ring-1 ring-[#88C0D0]' : ''}"
				>
					<span class="w-4">{i === categoryIndex ? '>' : '/'}</span>
					<span
						class={category.category === 'All' ? 'font-bold underline decoration-[#5E81AC]' : ''}
					>
						{category.category === 'All' ? 'ALL' : category.category}
					</span>
				</button>
			{/each}
		</nav>
		<ul class="mt-8 space-y-1 border-t border-[#4C566A] pt-4 font-mono text-[10px] opacity-50">
			<li>[D] Toggle Sidebar</li>
			<li>[/] Search</li>
			<li>[C] Copy URL</li>
			<li>[E] Edit Links</li>
		</ul>
	</aside>

	<main class="flex w-full flex-1 flex-col overflow-hidden">
		<header class="flex items-center justify-center gap-4 border-b border-[#D8DEE9] bg-white p-6">
			<button
				onclick={() => (activeArea = 'categories')}
				class="rounded border border-[#D8DEE9] bg-[#F8FAFC] p-2 hover:bg-[#ECEFF4] md:hidden"
			>
				<span class="font-mono text-xs font-bold">MENU [D]</span>
			</button>

			<div class="relative max-w-2xl flex-1">
				<input
					bind:this={inputElement}
					bind:value={searchQuery}
					onfocus={() => (isInputFocused = true)}
					onblur={() => (isInputFocused = false)}
					type="text"
					placeholder="Search in {activeCategory?.category} category..."
					class="w-full rounded border-2 border-[#D8DEE9] bg-[#F8FAFC] p-3 font-mono outline-none focus:border-[#81A1C1]"
				/>
				<div
					class="absolute top-1/2 right-3 -translate-y-1/2 rounded bg-[#E5E9F0] px-1.5 py-0.5 font-mono text-[10px] text-[#4C566A]"
				>
					{filteredLinks.length} items
				</div>
			</div>
			<button
				onclick={() => (isModalOpen = true)}
				class="group flex items-center gap-2 rounded-md bg-[#81A1C1] px-4 py-3 text-white shadow-sm transition-all hover:bg-[#5E81AC] active:scale-95"
				title="Edit Links [E]"
			>
				<span class="font-bold">+</span>
				<span class="hidden font-mono font-bold sm:block">MANAGE [E]</span>
			</button>
		</header>

		<section
			bind:this={itemsContainer}
			class="grid grid-cols-1 gap-6 overflow-y-auto p-8 lg:grid-cols-2 xl:grid-cols-3"
		>
			{#each filteredLinks as item, i (item.url)}
				<a
					href={item.url}
					target="_blank"
					rel="external noopener noreferrer"
					class="rounded-lg border-2 bg-white p-5 transition-all duration-200
          {i === focusedIndex && activeArea === 'links' && !isInputFocused
						? 'scale-[1.02] border-[#81A1C1] shadow-lg'
						: 'border-transparent shadow-sm hover:border-[#E5E9F0]'}"
				>
					<div class="mb-2 flex items-center">
						<div
							class="mr-3 flex h-8 w-8 items-center justify-center overflow-hidden rounded bg-[#F8FAFC]"
						>
							<img
								src={getFavicon(item.url)}
								alt=""
								class="h-6 w-6 object-contain"
								onerror={handleImageError}
							/>
						</div>
						<h2
							class="text-lg leading-tight font-bold transition-colors group-hover:text-[#5E81AC]"
						>
							{item.title}
						</h2>
					</div>
					<p class="line-clamp-2 h-8 font-mono text-xs leading-relaxed text-[#4C566A]">
						{item.desc}
					</p>
					<div class="mt-3 flex items-center justify-between">
						<span
							class="max-w-[80%] truncate font-mono text-[10px] text-[#81A1C1] italic opacity-70"
							>{item.url}</span
						>
						{#if i === focusedIndex && activeArea === 'links'}
							<span
								class="animate-pulse rounded bg-[#8FBCBB] px-1 font-mono text-[10px] text-[#2E3440]"
								>PRESS C</span
							>
						{/if}
					</div>
				</a>
			{:else}
				<div class="col-span-full py-20 text-center font-mono text-[#4C566A]">
					No links found in "{activeCategory?.category}"
				</div>
			{/each}
		</section>
	</main>
</div>

{#if isModalOpen}
	<div
		class="fixed inset-0 z-20 flex items-center justify-center bg-[#2E3440]/80 p-4 backdrop-blur-md"
	>
		<div
			class="flex h-[80vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-[#D8DEE9] bg-[#ECEFF4] shadow-2xl"
		>
			<header class="flex items-center justify-between bg-[#3B4252] p-4 text-[#E5E9F0]">
				<h2 class="font-mono text-lg font-bold">Manager Hub [CRUD Mode]</h2>
				<div class="flex gap-2">
					<button
						onclick={saveChanges}
						class="rounded bg-[#A3BE8C] px-4 py-1 font-bold text-[#2E3440] transition-colors hover:bg-[#B48EAD]"
						>SAVE</button
					>
					<button
						onclick={() => (isModalOpen = false)}
						class="rounded bg-[#BF616A] px-4 py-1 text-white">CLOSE</button
					>
				</div>
			</header>

			<div class="flex-1 space-y-8 overflow-y-auto p-6">
				{#each editableData as cat, ci (ci)}
					<div class="rounded border-2 border-[#D8DEE9] bg-white p-4">
						<div class="mb-4 flex items-center gap-4">
							<input
								bind:value={cat.category}
								class="flex-1 border-b-2 border-[#81A1C1] text-xl font-bold outline-none focus:border-[#B48EAD]"
							/>
							<button
								onclick={() => removeCategory(ci)}
								class="font-mono text-xs text-[#BF616A] hover:underline">Delete Category</button
							>
						</div>

						<div class="grid gap-3">
							{#each cat.items as item, ii (ii)}
								<div
									class="flex items-start gap-2 rounded border border-[#E5E9F0] bg-[#F8FAFC] p-3"
								>
									<div class="flex-1 space-y-2">
										<input
											bind:value={item.title}
											placeholder="Title"
											class="w-full border-b border-transparent bg-transparent font-bold outline-none focus:border-[#81A1C1]"
										/>
										<input
											bind:value={item.url}
											placeholder="URL"
											class="w-full bg-transparent font-mono text-xs text-[#5E81AC] outline-none"
										/>
										<input
											bind:value={item.desc}
											placeholder="Description"
											class="w-full bg-transparent text-xs text-[#4C566A] outline-none"
										/>
									</div>
									<button
										onclick={() => removeItem(ci, ii)}
										class="font-mono text-xl text-[#BF616A] opacity-50 hover:opacity-100">×</button
									>
								</div>
							{:else}
								<div class="text-center py-10 opacity-50 font-mono">
									Links on this category is empty
								</div>
							{/each}
							<button
								onclick={() => addItem(ci)}
								class="mt-2 w-full border-2 border-dashed border-[#D8DEE9] py-2 text-sm text-[#4C566A] transition-colors hover:bg-[#E5E9F0]"
								>+ Add Item</button
							>
						</div>
					</div>
				{:else}
					<div class="text-center py-10 opacity-50 font-mono">
						Inventory empty. Start by adding a category!
					</div>
				{/each}

				<button
					onclick={addCategory}
					class="w-full rounded-lg bg-[#81A1C1] py-4 font-bold text-white shadow-lg transition-all hover:bg-[#5E81AC]"
					>+ Add New Category</button
				>
			</div>
		</div>
	</div>
{/if}

<style>
	.animate-in {
		animation: slideIn 0.3s ease-out forwards;
	}
	@keyframes slideIn {
		from {
			opacity: 0;
			transform: translate(0, -20px);
		}
		to {
			opacity: 1;
			transform: translate(0, 0);
		}
	}
</style>
