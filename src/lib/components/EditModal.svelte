<script lang="ts">
	import type { Category } from '$lib/data/links.interface';

	interface Props {
		isModalOpen: boolean;
		editableData: Category[];
		onSave: (data: Category[]) => Promise<void>;
		modalPos: {
			cat: number;
			item: number;
			field: number;
		};
		isTypingInModal: boolean;
	}

	let {
		isModalOpen = $bindable(),
		editableData = $bindable(),
		onSave,
		modalPos,
		isTypingInModal
	}: Props = $props();

	let scrollContainer = $state<HTMLElement | null>(null);

	$effect(() => {
		if (isModalOpen && scrollContainer) {
			const activeId = `card-${modalPos.cat}-${modalPos.item}`;
			const activeEl = document.getElementById(activeId);

			if (activeEl) {
				activeEl.scrollIntoView({
					behavior: 'smooth',
					block: 'nearest'
				});
			}
		}
	});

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
</script>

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
						onclick={() => onSave(editableData)}
						class="rounded bg-[#A3BE8C] px-4 py-1 font-bold text-[#2E3440] transition-colors hover:bg-[#A3BE8C]/80"
						>SAVE</button
					>
					<!-- INVALID COlORS -->
					<button
						onclick={() => (isModalOpen = false)}
						class="rounded bg-[#BF616A] px-4 py-1 text-white hover:bg-[#BF616A]/80">CLOSE</button
					>
				</div>
			</header>

			<div bind:this={scrollContainer} class="flex-1 space-y-8 overflow-y-auto p-6">
				{#each editableData as cat, ci (ci)}
					<div
						class="rounded border-2 p-4 transition-all
              {modalPos.cat === ci
							? 'border-[#81A1C1] bg-white shadow-sm'
							: 'border-[#D8DEE9] bg-[#ECEFF4]/50'}"
					>
						<!-- INVALID COLORS -->
						<div class="mb-4 flex items-center gap-4">
							<input
								bind:value={cat.category}
								class="flex-1 border-b-2 border-transparent bg-transparent text-xl font-bold outline-none focus:border-[#88C0D0]"
							/>
							<button
								onclick={() => removeCategory(ci)}
								class="font-mono text-xs text-[#BF616A] hover:underline">Delete Category</button
							>
						</div>

						<div class="grid gap-3">
							{#each cat.items as item, ii (ii)}
								<div
									id="card-{ci}-{ii}"
									class="flex items-start gap-2 rounded border-2 p-3 transition-all
									{modalPos.cat === ci && modalPos.item === ii
										? // INVALID COLORS
											'border-[#88C0D0] bg-white shadow-md'
										: 'border-[#E5E9F0] bg-[#F8FAFC]'}"
									style="scroll-margin-top: 100px; scroll-margin-bottom: 50px;"
								>
									<div class="flex-1 space-y-2">
										<input
											id="input-{ci}-{ii}-0"
											bind:value={item.title}
											placeholder="Title"
											class="w-full border-b bg-transparent font-bold transition-colors outline-none
												{modalPos.cat === ci && modalPos.item === ii && modalPos.field === 0 && isTypingInModal
												? 'border-[#81A1C1]'
												: 'border-transparent'}"
										/>
										<input
											id="input-{ci}-{ii}-1"
											bind:value={item.url}
											placeholder="URL"
											class="w-full border-b bg-transparent font-mono text-xs text-[#5E81AC] transition-colors outline-none
												{modalPos.cat === ci && modalPos.item === ii && modalPos.field === 1 && isTypingInModal
												? 'border-[#81A1C1]'
												: 'border-transparent'}"
										/>
										<input
											id="input-{ci}-{ii}-2"
											bind:value={item.desc}
											placeholder="Description"
											class="w-full border-b bg-transparent text-xs text-[#4C566A] transition-colors outline-none
												{modalPos.cat === ci && modalPos.item === ii && modalPos.field === 2 && isTypingInModal
												? 'border-[#81A1C1]'
												: 'border-transparent'}"
										/>
									</div>
									<button
										onclick={() => removeItem(ci, ii)}
										// INVALID COLORS
										class="font-mono text-xl text-[#BF616A] opacity-50 hover:opacity-100">×</button
									>
								</div>
							{:else}
								<div class="py-10 text-center font-mono opacity-50">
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
					<div class="py-10 text-center font-mono opacity-50">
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
