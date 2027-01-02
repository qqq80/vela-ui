import './empty-state.css';

export default function EmptyState({
  variant = 'default',
  title = '这里还什么都没有',
  description = '创建第一条记录后，它会出现在这里，并按最近更新排序。',
  action = '',
  secondary = '',
  disabled = false,
  onAction,
  onSecondary,
}) {
  return (
    <div className="v-empty" data-variant={variant}>
      <span className="v-empty__art" aria-hidden="true">
        <span className="v-empty__sheet" />
        <span className="v-empty__badge" />
      </span>
      <h3 className="v-empty__title">{title}</h3>
      <p className="v-empty__desc">{description}</p>
      {action || secondary ? (
        <div className="v-empty__actions">
          {action ? (
            <button className="v-empty__action" type="button" disabled={disabled} onClick={onAction}>
              {action}
            </button>
          ) : null}
          {secondary ? (
            <button className="v-empty__action v-empty__action--ghost" type="button" onClick={onSecondary}>
              {secondary}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
