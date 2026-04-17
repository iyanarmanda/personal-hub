<script lang="ts">
	import { toast } from '$lib/services/toast.svelte';
</script>

{#if toast.visible}
	<div
		class="animate-in fade-in slide-in-from-top-4 fixed top-6 left-1/2 z-100 transform rounded-md bg-[#2E3440] px-4 py-2 font-mono text-sm text-[#E5E9F0] shadow-xl transition-all"
	>
		<div class="flex items-center gap-2">
			<span class="text-[#A3BE8C]">✓</span>
			<span class="max-w-xs truncate">{toast.message}</span>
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
			transform: translate(-50%, -20px);
		}
		to {
			opacity: 1;
			transform: translate(-50%, 0);
		}
	}
</style>
