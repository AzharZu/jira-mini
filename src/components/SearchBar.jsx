export default function SearchBar({
  searchValue,
  onSearchChange,
  priorityFilter,
  onPriorityChange
}) {
  return (
    <div className="search-bar">
      <label className="field">
        <span>Поиск</span>
        <input
          type="search"
          value={searchValue}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Название задачи"
        />
      </label>

      <label className="field">
        <span>Приоритет</span>
        <select value={priorityFilter} onChange={(event) => onPriorityChange(event.target.value)}>
          <option value="All">Все</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </label>
    </div>
  );
}
