<script lang="ts">
	import type { Category } from '$lib/data/links.interface';

	interface Props {
		displayCategories: Category[];
		categoryIndex: number;
		activeArea: 'links' | 'categories';
		navElement: HTMLElement | null;
	}

	let {
		displayCategories,
		categoryIndex = $bindable(),
		activeArea = $bindable(),
		navElement = $bindable()
	}: Props = $props();
</script>

<aside
	class="fixed inset-y-0 left-0 z-50 w-64 transform bg-[#2E3440] p-6 text-[#E5E9F0] transition-transform duration-300 ease-in-out
		{activeArea === 'categories' ? 'translate-x-0' : '-translate-x-full'}
		md:relative md:flex md:translate-x-0 md:flex-col"
>
	<h1 class="mb-8 border-b border-[#4C566A] pb-2 text-xl font-bold text-[#88C0D0]">Personal Hub</h1>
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
				<span class={category.category === 'All' ? 'font-bold underline decoration-[#5E81AC]' : ''}>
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
