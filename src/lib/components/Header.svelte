<script lang="ts">
	interface Props {
		activeArea: 'links' | 'categories';
		searchQuery: string;
		isInputFocused: boolean;
		inputElement: HTMLInputElement | null;
		isModalOpen: boolean;
		activeCategoryName: string;
		filteredCount: number;
	}

	let {
		// eslint-disable-next-line no-useless-assignment
		activeArea = $bindable(),
		searchQuery = $bindable(),
		// eslint-disable-next-line no-useless-assignment
		isInputFocused = $bindable(),
		inputElement = $bindable(),
		// eslint-disable-next-line no-useless-assignment
		isModalOpen = $bindable(),
		activeCategoryName,
		filteredCount
	}: Props = $props();
</script>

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
			placeholder="Search in {activeCategoryName} category..."
			class="w-full rounded border-2 border-[#D8DEE9] bg-[#F8FAFC] p-3 font-mono outline-none focus:border-[#81A1C1]"
		/>
		<div
			class="absolute top-1/2 right-3 -translate-y-1/2 rounded bg-[#E5E9F0] px-1.5 py-0.5 font-mono text-[10px] text-[#4C566A]"
		>
			{filteredCount} items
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
