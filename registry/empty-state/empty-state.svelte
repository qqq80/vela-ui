<script>
  import './empty-state.css';

  let {
    variant = 'default',
    title = '这里还什么都没有',
    description = '创建第一条记录后，它会出现在这里，并按最近更新排序。',
    action = '',
    secondary = '',
    disabled = false,
    onaction,
    onsecondary,
  } = $props();
</script>

<div class="v-empty" data-variant={variant}>
  <span class="v-empty__art" aria-hidden="true">
    <span class="v-empty__sheet"></span>
    <span class="v-empty__badge"></span>
  </span>
  <h3 class="v-empty__title">{title}</h3>
  <p class="v-empty__desc">{description}</p>
  {#if action || secondary}
    <div class="v-empty__actions">
      {#if action}
        <button class="v-empty__action" type="button" {disabled} onclick={() => onaction?.()}>{action}</button>
      {/if}
      {#if secondary}
        <button class="v-empty__action v-empty__action--ghost" type="button" onclick={() => onsecondary?.()}>
          {secondary}
        </button>
      {/if}
    </div>
  {/if}
</div>
