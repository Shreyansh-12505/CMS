import "./StatusBadge.scss";

export default function StatusBadge({
  status = "draft",
  onClick,
  disabled = false,
  title,
}) {
  const normalized = status === "published" ? "published" : "draft";
  const classes = `status-badge status-badge--${normalized}${
    onClick ? " status-badge--interactive" : ""
  }`;

  if (onClick) {
    return (
      <button
        type="button"
        className={classes}
        onClick={onClick}
        disabled={disabled}
        title={title}
      >
        {normalized}
      </button>
    );
  }

  return <span className={classes}>{normalized}</span>;
}

