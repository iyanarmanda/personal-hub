<script lang="ts">
	import defaultIcon from '$lib/assets/favicon-placeholder.svg';

	interface Props {
		item: {
			title: string;
			desc: string;
			url: string;
		};
		isFocused: boolean;
		activeArea: string;
		onCopy: (url: string) => void;
	}

	let { item, isFocused, activeArea, onCopy }: Props = $props();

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
</script>

<a
	href={item.url}
	target="_blank"
	rel="external noopener noreferrer"
	class="rounded-lg border-2 bg-white p-5 transition-all duration-200
          {isFocused && activeArea === 'links'
		? 'scale-[1.02] border-[#81A1C1] shadow-lg'
		: 'border-transparent shadow-sm hover:border-[#E5E9F0]'}"
>
	<div class="mb-2 flex items-center">
		<div class="mr-3 flex h-8 w-8 items-center justify-center overflow-hidden rounded bg-[#F8FAFC]">
			<img
				src={getFavicon(item.url)}
				alt=""
				class="h-6 w-6 object-contain"
				onerror={handleImageError}
			/>
		</div>
		<h2 class="text-lg leading-tight font-bold transition-colors group-hover:text-[#5E81AC]">
			{item.title}
		</h2>
	</div>
	<p class="line-clamp-2 h-8 font-mono text-xs leading-relaxed text-[#4C566A]">
		{item.desc}
	</p>
	<div class="mt-3 flex items-center justify-between">
		<span class="max-w-[80%] truncate font-mono text-[10px] text-[#81A1C1] italic opacity-70"
			>{item.url}</span
		>
		{#if isFocused && activeArea === 'links'}
			<button
				onclick={(e) => {
					e.preventDefault();
					onCopy(item.url);
				}}
				class="animate-pulse rounded bg-[#8FBCBB] px-1 font-mono text-[10px] text-[#2E3440]"
			>
				PRESS C
			</button>
		{/if}
	</div>
</a>
