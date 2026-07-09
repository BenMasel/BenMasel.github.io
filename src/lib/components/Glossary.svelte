<script lang="ts">
	interface Entry {
		number: number;
		term: string;
		definition: string;
	}

	interface Props {
		entries: Entry[];
	}

	let { entries }: Props = $props();
</script>

<section class="glossary">
	<h2>Glossary</h2>
	<dl>
		{#each entries as entry (entry.number)}
			<div class="glossary-entry">
				<dt>
					<span class="glossary-number">{entry.number}.</span>
					<span class="glossary-term">{entry.term}</span>
				</dt>
				<dd>{entry.definition}</dd>
			</div>
		{/each}
	</dl>
</section>

<style>
	.glossary {
		margin-top: 3rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--color-line);
	}

	.glossary h2 {
		color: var(--color-fg);
		font-size: 0.875rem;
		font-weight: 600;
		margin-bottom: 1rem;
	}

	.glossary-entry {
		font-size: 0.6rem;
		line-height: 1.6;
		margin-bottom: 0.5rem;
	}

	.glossary dl {
	    display: grid;
		grid-template-columns: 1fr 1fr;
	}

	.glossary-entry dt {
		display: inline;
	}

	.glossary-entry dd {
		display: inline;
		margin-left: 0.5em;
		color: var(--color-muted);
	}

	.glossary-number {
		color: var(--color-dim);
		margin-right: 0.5em;
	}

	.glossary-term {
		color: var(--color-fg);
		font-weight: 600;
	}
</style>
