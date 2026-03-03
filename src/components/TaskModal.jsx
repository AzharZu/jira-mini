import { useEffect, useState } from "react";

const emptyTask = {
  title: "",
  description: "",
  priority: "Medium",
  assignedTo: "",
  status: "Todo"
};

export default function TaskModal({
  isOpen,
  initialTask,
  users,
  onClose,
  onSubmit,
  canAssignUsers = true
}) {
  const [form, setForm] = useState(emptyTask);

  useEffect(() => {
    if (initialTask) {
      setForm({
        title: initialTask.title,
        description: initialTask.description,
        priority: initialTask.priority,
        assignedTo: initialTask.assignedTo || "",
        status: initialTask.status
      });
      return;
    }

    setForm(emptyTask);
  }, [initialTask, isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previousForm) => ({
      ...previousForm,
      [name]: value
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="modal__header">
          <h3>{initialTask ? "Edit task" : "Create task"}</h3>
          <button className="button button-ghost" type="button" onClick={onClose}>
            Close
          </button>
        </div>

        <form className="modal__form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Title</span>
            <input name="title" value={form.title} onChange={handleChange} required />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              name="description"
              rows="4"
              value={form.description}
              onChange={handleChange}
              required
            />
          </label>

          <div className="grid-two">
            <label className="field">
              <span>Priority</span>
              <select name="priority" value={form.priority} onChange={handleChange}>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </label>

            <label className="field">
              <span>Status</span>
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
              </select>
            </label>
          </div>

          <label className="field">
            <span>Assigned to</span>
            <select
              name="assignedTo"
              value={form.assignedTo}
              onChange={handleChange}
              disabled={!canAssignUsers}
            >
              <option value="">Unassigned</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.role})
                </option>
              ))}
            </select>
          </label>

          <div className="modal__actions">
            <button className="button button-secondary" type="button" onClick={onClose}>
              Cancel
            </button>
            <button className="button button-primary" type="submit">
              {initialTask ? "Save changes" : "Create task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
